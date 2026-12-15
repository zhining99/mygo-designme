// Package toolconnections is the native port of DesignMe's ToolConnections:
// the tools an agent can reach, each with an Off, Ask or Allow permission, a
// connection state, a connection test and Connect a tool.
package toolconnections

import (
	"strings"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/lane1tokens"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Permission is how much the agent may do with a tool.
type Permission string

const (
	Off   Permission = "off"
	Ask   Permission = "ask"
	Allow Permission = "allow"
)

// Status is a tool's connection state.
type Status string

const (
	StatusOK           Status = "ok"
	StatusTesting      Status = "testing"
	StatusError        Status = "error"
	StatusReconnecting Status = "reconnecting"
)

// Tool is one tool or connection the agent can reach. Color is an avatar key
// ("b", "l", "m", "p" or "t") for tools without a logo.
type Tool struct {
	Key        string
	Name       string
	Detail     string
	Brand      string
	Icon       string
	Color      string
	Permission Permission
	Status     Status
	Note       string
}

// Live holds the values that may change after the view is made.
type Live struct {
	Tools   *ui.Signal[[]Tool]
	Testing *ui.Signal[bool]
	Status  *ui.Signal[string]
	Healthy *ui.Signal[bool]
}

// Props is the static configuration. New runs once; changes arrive through
// Props.Live or the callbacks.
type Props struct {
	Tools     []Tool
	Available []Tool

	OnToolsChange func([]Tool)
	OnConnect     func(Tool)
	OnTest        func()
	OnReconnect   func(string)

	Title   string // defaults to "Tools and connections"
	Status  string
	Healthy bool
	Testing bool

	Live *Live
}

// SameTools is a ui.Signal equality function for []Tool.
func SameTools(a, b []Tool) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

func (p Props) testingOf() bool {
	if p.Live != nil && p.Live.Testing != nil {
		return p.Live.Testing.Get()
	}
	return p.Testing
}

func (p Props) statusOf() string {
	if p.Live != nil && p.Live.Status != nil {
		return p.Live.Status.Get()
	}
	return p.Status
}

func (p Props) healthyOf() bool {
	if p.Live != nil && p.Live.Healthy != nil {
		return p.Live.Healthy.Get()
	}
	return p.Healthy
}

func permissionOf(t Tool) Permission {
	if t.Permission == "" {
		return Ask
	}
	return t.Permission
}

// New builds the tools card. It runs once; changes arrive through Props.Live
// or the callbacks.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Title == "" {
		p.Title = "Tools and connections"
	}
	var tools *ui.Signal[[]Tool]
	if p.Live != nil && p.Live.Tools != nil {
		tools = p.Live.Tools
	} else {
		tools = ui.NewSignalFunc(p.Tools, SameTools)
	}
	setTools := func(next []Tool) {
		tools.Set(next)
		if p.OnToolsChange != nil {
			p.OnToolsChange(next)
		}
	}
	change := func(key string, perm Permission) {
		next := append([]Tool(nil), tools.Peek()...)
		for i := range next {
			if next[i].Key == key {
				next[i].Permission = perm
				break
			}
		}
		setTools(next)
	}
	connect := func(tool Tool) {
		next := append([]Tool(nil), tools.Peek()...)
		joined := tool
		joined.Detail = "Just connected"
		joined.Permission = Ask
		joined.Status = ""
		joined.Note = ""
		next = append(next, joined)
		setTools(next)
		if p.OnConnect != nil {
			p.OnConnect(tool)
		}
	}

	studio := t.Style == tokens.Studio
	root := ui.Column().Style(s.Of(
		t.CardStyle(), s.Width(440), s.Padding(t.Space4),
		tokens.Font(t, t.WeightRegular), s.FontSize(13), s.TextColor(t.FG),
	))
	root.Children(func() {
		head := s.Of(s.Align(s.Center), s.Gap(t.Space3), s.Padding(0, 0, t.Space2, 0))
		if studio {
			head = s.Of(
				s.Align(s.Center), s.Gap(t.Space3),
				s.Margin(-t.Space4, -t.Space4, 0, -t.Space4),
				s.Padding(14, t.Space4), s.Background(t.Wash),
				s.BorderWidth(0, 0, 1, 0), s.BorderColor(t.Line),
				s.Radius(t.RadiusCard, t.RadiusCard, 0, 0),
			)
		}
		ui.Row().Style(head).Children(func() {
			tile := s.Of(
				s.Width(28), s.Height(28), s.Align(s.Center), s.Justify(s.Center),
				s.Radius(t.RadiusSm), s.Background(t.Chip), s.TextColor(t.FG2),
			)
			if studio {
				tile = s.Of(tile, s.Background(t.Surface), s.Shadow(s.BoxShadow{Spread: 1, Color: hair(t)}))
			}
			ui.Box().Style(tile).Children(func() {
				ui.Icon(glyph("link", studio)).Style(s.Width(16), s.Height(16))
			})
			ui.Text(p.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(14), s.FixedLineHeight(20), s.Grow(1), s.TextColor(t.FG)))
			if p.OnTest != nil {
				testButton(t, p, studio)
			}
		})

		ui.Box().Style(s.Of(s.Width(s.Fill))).Role(ui.RoleList).Label("Tools").Children(func() {
			ui.Dynamic(func() {
				for _, tool := range tools.Get() {
					toolRow(t, p, tool, studio, change)
				}
			})
		})

		foot := s.Of(
			s.Align(s.Center), s.Gap(t.Space3), s.Padding(10, 0, 0, 0),
			s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)), s.Margin(0, 0, -6, 0),
		)
		if studio {
			foot = s.Of(
				s.Align(s.Center), s.Gap(t.Space3), s.Padding(12, t.Space4),
				s.Background(t.Wash), s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line),
				s.Radius(0, 0, t.RadiusCard, t.RadiusCard),
			)
		}
		ui.Row().Style(foot).Children(func() {
			addMenu(t, p, tools, connect, studio)
			ui.Box().Style(s.Grow(1))
			ui.Dynamic(func() {
				text := p.statusOf()
				if text == "" {
					return
				}
				ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(5), s.FontSize(12), s.FixedLineHeight(18), s.TextColor(t.Muted))).Children(func() {
					ui.Show(func() bool { return p.healthyOf() && !p.testingOf() }, func() {
						color := t.OKMark
						if studio {
							color = tokens.Mix(t.OKMark, t.OK, 0.2)
						}
						ui.Icon(glyphs.Get("check", studio)).Style(s.Width(13), s.Height(13), s.TextColor(color))
					})
					ui.Text(text).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.FixedLineHeight(18), s.TextColor(t.Muted), s.MaxLines(1)))
				})
			})
		})
	})
	return root
}

func testButton(t tokens.Theme, p Props, studio bool) {
	b := ui.ButtonBase()
	b.Label(func() string {
		if p.testingOf() {
			return "Testing"
		}
		return "Test all"
	})
	b.Disabled(p.testingOf)
	b.OnClick(func() {
		if p.OnTest != nil {
			p.OnTest()
		}
	})
	st := s.Of(
		s.Height(28), s.Padding(0, 10), s.Radius(t.RadiusPill), s.Align(s.Center), s.Justify(s.Center), s.Gap(6),
		s.FontSize(12.5), s.TextColor(t.FG2), s.Background(s.Transparent), s.Hover(s.Background(t.Row)),
	)
	if studio {
		top, _ := lane1tokens.Btn2(t)
		st = s.Of(
			s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.Align(s.Center), s.Justify(s.Center), s.Gap(6),
			s.FontSize(12.5), s.TextColor(t.FG), s.Background(top),
			s.BorderWidth(1), s.BorderColor(t.Line), lane1tokens.Btn2Depth(t),
			s.Hover(lane1tokens.Btn2Hover(t)),
		)
	}
	b.Style(st)
	b.Children(func() {
		ui.Show(p.testingOf, func() {
			ui.Spinner().Style(s.Width(11), s.Height(11), s.TextColor(t.FG2)).Label("Testing")
		}, func() {
			ui.Icon(glyphs.Get("refresh", studio)).Style(s.Width(12), s.Height(12))
		})
		ui.Text(func() string {
			if p.testingOf() {
				return "Testing"
			}
			return "Test all"
		}).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5))
	})
}

func toolRow(t tokens.Theme, p Props, tool Tool, studio bool, change func(string, Permission)) {
	perm := permissionOf(tool)
	err := tool.Status == StatusError || tool.Status == StatusReconnecting
	off := perm == Off
	line := tool.Note
	if line == "" {
		line = tool.Detail
	}

	ui.Row().Style(s.Of(
		s.Width(s.Fill), s.Align(s.Center), s.Gap(t.Space3), s.Padding(t.Space2, 0),
		s.FontSize(13),
	)).Role(ui.RoleListItem).Children(func() {
		toolMark(t, tool, studio, off)

		ui.Column().Style(s.Of(s.Grow(1), s.Gap(0), s.MinWidth(0))).Children(func() {
			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(6), s.MinWidth(0), s.FixedLineHeight(20))).Children(func() {
				name := s.Of(tokens.Font(t, t.WeightRegular), s.FontSize(13), s.TextColor(t.FG), s.MaxLines(1))
				if off {
					name = s.Of(name, s.TextColor(t.Muted))
				}
				ui.Text(tool.Name).Style(name)
				dot(t, tool, studio, off)
			})
			if line != "" {
				col := t.Muted
				if err {
					col = t.Bad
				}
				ui.Text(line).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(12), s.FixedLineHeight(18), s.TextColor(col),
					s.MaxLines(2),
				))
			}
		})

		if err {
			reconnect(t, tool, p, studio)
		} else {
			permissionSwitch(t, tool, perm, studio, change)
		}
	})
}

func toolMark(t tokens.Theme, tool Tool, studio, off bool) {
	outer := s.Of(s.Width(28), s.Height(28), s.Align(s.Center), s.Justify(s.Center))
	if off {
		outer = s.Of(outer, s.Opacity(0.5))
	}
	// A tool without a logo gets a tinted 18px letter tile centered in the
	// marks' 28px column, as upstream's brand marks are small.
	if tool.Brand != "" {
		ui.Box().Style(outer).Children(func() {
			ui.Box().Style(s.Of(
				s.Width(18), s.Height(18), s.Align(s.Center), s.Justify(s.Center),
				s.Radius(5), s.Background(t.Chip),
			)).Children(func() {
				ui.Text(initial(tool.Brand)).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
					s.FontSize(10), s.TextColor(t.FG2),
				))
			})
		})
		return
	}
	st := s.Of(outer, s.Radius(t.RadiusSm))
	if studio {
		st = s.Of(st, s.Background(t.Surface), s.TextColor(t.FG2),
			s.Shadow(s.BoxShadow{Spread: 1, Color: hair(t)}))
	} else {
		bg, fg := lane1tokens.AvatarInk(tool.Color)
		st = s.Of(st, s.Background(bg), s.TextColor(fg))
	}
	ui.Box().Style(st).Children(func() {
		name := tool.Icon
		if name == "" {
			name = "db"
		}
		ui.Icon(glyph(name, studio)).Style(s.Width(15), s.Height(15))
	})
}

func dot(t tokens.Theme, tool Tool, studio, off bool) {
	switch tool.Status {
	case StatusTesting:
		if off {
			return
		}
		ui.Spinner().Style(s.Width(10), s.Height(10), s.TextColor(t.AccentMark)).Label("Testing " + tool.Name)
	case StatusError, StatusReconnecting:
		ui.Box().Style(s.Of(s.Width(6), s.Height(6), s.Radius(t.RadiusPill), s.Background(t.BadMark)))
	default:
		if off {
			return
		}
		ui.Box().Style(s.Of(s.Width(6), s.Height(6), s.Radius(t.RadiusPill), s.Background(t.OKMark)))
	}
}

func permissionSwitch(t tokens.Theme, tool Tool, value Permission, studio bool, change func(string, Permission)) {
	track := s.Of(
		s.Align(s.Center), s.Padding(2), s.Radius(t.RadiusPill), s.Background(t.Chip), s.Gap(0),
	)
	if studio {
		track = s.Of(track, s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.Line, 0.6)}))
	}
	ui.Row().Style(track).Role(ui.RoleGroup).Label(tool.Name + " permission").Children(func() {
		for _, opt := range []Permission{Off, Ask, Allow} {
			opt := opt
			selected := value == opt
			st := s.Of(
				s.Height(24), s.Padding(0, 9), s.Radius(t.RadiusPill),
				s.FontSize(11.5), s.FontWeight(t.WeightRegular),
				s.Background(s.Transparent),
				s.Hover(s.TextColor(t.FG2)),
			)
			if selected {
				st = s.Of(st, s.Background(t.Surface), s.TextColor(t.FG),
					s.Shadow(s.BoxShadow{Y: 1, Blur: 2, Color: s.RGBA(0, 0, 0, 0.08)}))
				if studio {
					st = s.Of(st, s.Shadow(s.BoxShadow{Spread: 1, Color: hair(t)}))
				}
			} else {
				st = s.Of(st, s.TextColor(t.Muted))
			}
			label := permLabel(opt)
			ink := t.Muted
			if selected {
				ink = t.FG
			}
			ui.ButtonBase().Label(label).Tooltip(permTip(opt)).OnClick(func() { change(tool.Key, opt) }).Style(st).Children(func() {
				ui.Text(label).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(11.5), s.TextColor(ink)))
			})
		}
	})
}

func permLabel(p Permission) string {
	switch p {
	case Off:
		return "Off"
	case Allow:
		return "Allow"
	}
	return "Ask"
}

func permTip(p Permission) string {
	switch p {
	case Off:
		return "Agent cannot use it"
	case Allow:
		return "Agent uses it freely"
	}
	return "Agent asks first"
}

func reconnect(t tokens.Theme, tool Tool, p Props, studio bool) {
	fn := func() {
		if p.OnReconnect != nil {
			p.OnReconnect(tool.Key)
		}
	}
	bg, fg := lane1tokens.Primary(t)
	st := s.Of(
		s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.Align(s.Center), s.Justify(s.Center), s.Gap(6),
		s.FontSize(12.5), s.Background(bg), s.TextColor(fg), s.Hover(s.Background(t.Accent2)),
	)
	if tool.Status == StatusReconnecting {
		ui.ButtonBase().Label("Reconnecting").Disabled(true).Style(s.Of(st, s.Opacity(1))).Children(func() {
			ui.Spinner().Style(s.Width(11), s.Height(11), s.TextColor(fg)).Label("Reconnecting")
		})
		return
	}
	ui.ButtonBase().Label("Reconnect").OnClick(fn).Style(st).Children(func() {
		ui.Text("Reconnect").Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(12.5), s.TextColor(fg)))
	})
}

func addMenu(t tokens.Theme, p Props, tools *ui.Signal[[]Tool], connect func(Tool), studio bool) {
	open := ui.NewSignal(false)
	m := ui.MenuBase(open)
	st := s.Of(
		s.Height(32), s.Gap(t.Space3), s.Radius(t.RadiusSm), s.Align(s.Center),
		s.FontSize(13), s.TextColor(t.FG2), s.Background(s.Transparent),
		s.Hover(s.Background(t.Row)),
	)
	if studio {
		top, _ := lane1tokens.Btn2(t)
		st = s.Of(
			s.Height(28), s.Gap(6), s.Padding(0, 12), s.Radius(t.RadiusPill), s.Align(s.Center),
			s.FontSize(13), s.FontWeight(t.WeightMedium), s.TextColor(t.FG), s.Background(top),
			s.BorderWidth(1), s.BorderColor(t.Line), lane1tokens.Btn2Depth(t),
			s.Hover(lane1tokens.Btn2Hover(t)),
		)
	}
	m.Trigger.Label("Connect a tool").Style(st).Children(func() {
		if studio {
			ui.Icon(glyph("plus", true)).Style(s.Width(12), s.Height(12))
		} else {
			ui.Box().Style(s.Of(s.Width(28), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
				ui.Icon(glyph("plus", false)).Style(s.Width(13), s.Height(13))
			})
		}
		ui.Text("Connect a tool").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13), s.TextColor(t.FG2)))
	})
	m.Popup(func(panel ui.Element) {
		panel.Style(menuStyle(t))
		ui.Dynamic(func() {
			used := map[string]bool{}
			for _, tool := range tools.Get() {
				used[tool.Key] = true
			}
			any := false
			for _, a := range p.Available {
				if used[a.Key] {
					continue
				}
				any = true
				tool := a
				m.Item().Label(tool.Name).Style(itemStyle(t)).OnClick(func() { connect(tool) }).Children(func() {
					ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space2), s.Width(s.Fill))).Children(func() {
						ui.Box().Style(s.Of(s.Width(20), s.Height(20), s.Align(s.Center), s.Justify(s.Center), s.TextColor(t.FG2))).Children(func() {
							if tool.Brand != "" {
								ui.Text(initial(tool.Brand)).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(10), s.TextColor(t.FG2)))
							} else {
								name := tool.Icon
								if name == "" {
									name = "db"
								}
								ui.Icon(glyph(name, studio)).Style(s.Width(13), s.Height(13))
							}
						})
						ui.Text(tool.Name).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13), s.TextColor(t.FG)))
					})
				})
			}
			if !any {
				ui.Text("All tools connected").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(12), s.TextColor(t.Muted), s.Padding(t.Space2, 10),
				))
			}
		})
	})
}

func menuStyle(t tokens.Theme) s.Attr {
	return s.Of(
		ui.Animate(motion.Transition(t, "in", ui.Transition{Opacity: true, Pose: true})),
		s.Enter(s.Opacity(0), s.Y(-6), s.Scale(0.96)), s.Exit(s.Opacity(0)),
		s.MinWidth(220), s.Padding(4), s.Background(t.Surface), s.Radius(t.RadiusCard),
		t.ShadowAttr(), s.FontSize(13), tokens.Font(t, t.WeightRegular),
	)
}

func itemStyle(t tokens.Theme) s.Attr {
	return s.Of(
		s.Padding(t.Space2), s.Radius(t.RadiusSm), s.Gap(t.Space2), s.Align(s.Center),
		s.Background(s.Transparent), s.Hover(s.Background(t.Row)),
	)
}

func initial(v string) string {
	for _, r := range v {
		return strings.ToUpper(string(r))
	}
	return "?"
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func hair(t tokens.Theme) s.Color {
	if t.Mode == tokens.Dark {
		return s.RGBA(255, 255, 255, 0.09)
	}
	return s.RGBA(0, 0, 0, 0.08)
}

func glyph(name string, thin bool) *ui.SVG {
	stroke := 1.7
	if thin {
		stroke = 1.5
	}
	path, ok := localPaths[name]
	if !ok {
		path = localPaths["db"]
	}
	key := name + "/" + string(rune('0'+int(stroke*10)))
	if v, ok := iconCache[key]; ok {
		return v
	}
	data := []byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="` + floatString(stroke) + `" stroke-linecap="round" stroke-linejoin="round">` + path + `</svg>`)
	v := ui.MustParseSVG(data)
	iconCache[key] = v
	return v
}

func floatString(v float64) string {
	if v == 1.5 {
		return "1.5"
	}
	return "1.7"
}

var iconCache = map[string]*ui.SVG{}

var localPaths = map[string]string{
	"link":  `<path d="M6.5 9.5 9.5 6.5"/><path d="M7 4.5 8.4 3a2.6 2.6 0 0 1 3.7 3.7L10.5 8.3"/><path d="M9 11.5 7.6 13a2.6 2.6 0 0 1-3.7-3.7L5.5 7.7"/>`,
	"plus":  `<polyline points="8 3 8 13"/><polyline points="3 8 13 8"/>`,
	"db":    `<ellipse cx="8" cy="4" rx="4.5" ry="2"/><path d="M3.5 4v8c0 1.1 2 2 4.5 2s4.5-.9 4.5-2V4"/><path d="M3.5 8c0 1.1 2 2 4.5 2s4.5-.9 4.5-2"/>`,
	"globe": `<circle cx="8" cy="8" r="5.5"/><path d="M2.5 8h11M8 2.5c1.6 1.6 2.4 3.4 2.4 5.5S9.6 12.4 8 13.5C6.4 12.4 5.6 10.6 5.6 8S6.4 4.1 8 2.5z"/>`,
	"table": `<rect x="2.5" y="3" width="11" height="10" rx="1"/><path d="M2.5 6.5h11M6.5 6.5V13"/>`,
}
