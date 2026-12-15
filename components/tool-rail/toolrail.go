// Package toolrail is the native port of DesignMe's ToolRail: a board's
// tools in one vertical raised rail, one picked at a time, with each tool's
// name and key on hover.
package toolrail

import (
	"strings"

	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Tool is a tool on the rail, by its upstream id.
type Tool string

const (
	Select  Tool = "select"
	Hand    Tool = "hand"
	Sticky  Tool = "sticky"
	Pen     Tool = "pen"
	Eraser  Tool = "eraser"
	Shape   Tool = "shape"
	Arrow   Tool = "arrow"
	Text    Tool = "text"
	Comment Tool = "comment"
)

// Live holds values that may change after the view is made.
type Live struct {
	Value *ui.Signal[Tool]
}

// Props is the static configuration. New runs once.
type Props struct {
	Value        Tool
	DefaultValue Tool
	OnChange     func(Tool)
	Live         *Live
}

type spec struct {
	tool Tool
	icon *ui.SVG
	name string
	key  string
}

// The Whiteboard's tools in their three groups: moving round, making
// things, talking about them.
var groups = [][]spec{
	{{Select, cursorIcon, "Select", "V"}, {Hand, handIcon, "Pan", "H"}},
	{{Sticky, stickyIcon, "Sticky note", "S"}, {Pen, penIcon, "Pen", "P"}, {Eraser, eraserIcon, "Eraser", "E"},
		{Shape, shapeIcon, "Shape", "R"}, {Arrow, connectorIcon, "Connector", "A"}, {Text, textIcon, "Text", "T"}},
	{{Comment, commentIcon, "Comment", "C"}},
}

var all = func() []spec {
	var out []spec
	for _, g := range groups {
		out = append(out, g...)
	}
	return out
}()

func icon(data string) *ui.SVG {
	return ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">` + data + `</svg>`))
}

var (
	cursorIcon    = icon(`<path d="M4 2.5 12.5 8l-4 1.2-1.7 4z"/>`)
	handIcon      = icon(`<path d="M6 8V3.5a1 1 0 0 1 2 0V7m0-3.5a1 1 0 0 1 2 0V7m0-2.5a1 1 0 0 1 2 0V8m0-1.5a1 1 0 0 1 2 0V10a4 4 0 0 1-4 4H8.5a4 4 0 0 1-3.3-1.8L3.2 9.6a1 1 0 0 1 1.6-1.1L6 10"/>`)
	stickyIcon    = icon(`<path d="M3 2.5h10v7l-3 3H3z"/><path d="M13 9.5H10v3"/>`)
	penIcon       = icon(`<path d="M2.5 13.5 4 9.5l7-7 2.5 2.5-7 7z"/><path d="M9.5 4 12 6.5"/>`)
	eraserIcon    = icon(`<path d="M2.5 10.5 8 5l4.5 4.5-2.5 2.5H6z"/><path d="M8 12.5h5.5"/>`)
	shapeIcon     = icon(`<rect x="2.5" y="2.5" width="6" height="6"/><circle cx="11" cy="11" r="3"/>`)
	connectorIcon = icon(`<path d="M4 12 12 4"/><circle cx="3" cy="13" r="1.2"/><circle cx="13" cy="3" r="1.2"/>`)
	textIcon      = icon(`<path d="M3 3h10M8 3v10"/>`)
	commentIcon   = icon(`<path d="M2.5 3h11v7h-6l-3 3v-3h-2z"/>`)
)

func round(t tokens.Theme) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	return t.RadiusPill
}

// New builds the rail. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	v := p.Value
	if v == "" {
		v = p.DefaultValue
	}
	if v == "" {
		v = Select
	}
	value := ui.NewSignal(v)
	if p.Live != nil && p.Live.Value != nil {
		value = p.Live.Value
	}
	set := func(tool Tool) {
		value.Set(tool)
		if p.OnChange != nil {
			p.OnChange(tool)
		}
	}

	r := round(t)
	buttons := map[Tool]ui.Element{}
	pick := func(tool Tool) {
		set(tool)
		if b, ok := buttons[tool]; ok {
			b.Focus()
		}
	}
	selected := func(tool Tool) bool { return value.Get() == tool }

	root := ui.Box().Style(s.Of(s.Width(s.Fill), s.Align(s.Center)))
	root.Children(func() {
		bar := ui.Box().Style(s.Of(
			s.Direction(s.Vertical), s.Align(s.Center), s.Padding(8, 6),
			s.Radius(r), s.Background(t.Raised), t.ShadowAttr(),
		)).Role(ui.RoleToolbar).Label("Tools").Orientation(ui.Vertical)
		bar.OnKey(func(ev ui.KeyEvent) bool {
			if ev.Mods&(ui.Cmd|ui.Ctrl|ui.Alt) != 0 {
				return false
			}
			at := 0
			for i, x := range all {
				if x.tool == value.Peek() {
					at = i
					break
				}
			}
			d := 0
			switch ev.Key {
			case ui.KeyDown, ui.KeyRight:
				d = 1
			case ui.KeyUp, ui.KeyLeft:
				d = -1
			}
			if d != 0 {
				pick(all[(at+d+len(all))%len(all)].tool)
				return true
			}
			if ev.Key >= ui.KeyA && ev.Key <= ui.KeyZ {
				letter := strings.ToLower(string(rune('a' + int(ev.Key-ui.KeyA))))
				for _, x := range all {
					if strings.ToLower(x.key) == letter {
						pick(x.tool)
						return true
					}
				}
			}
			return false
		})
		bar.Children(func() {
			tools := ui.Box().Style(s.Of(s.Direction(s.Vertical), s.Align(s.Center), s.Gap(3.5))).Role(ui.RoleRadioGroup).Label("Tool")
			tools.Children(func() {
				for gi, g := range groups {
					if gi > 0 {
						ui.Box().Style(s.Of(s.Width(16), s.Height(1), s.Margin(8, 0), s.Background(t.Line)))
					}
					group := ui.Box().Style(s.Of(s.Direction(s.Vertical), s.Align(s.Center)))
					group.Children(func() {
						for _, x := range g {
							x := x
							b := ui.ButtonBase().Label(x.name).Role(ui.RoleRadio).Checked(func() bool { return selected(x.tool) })
							b.OnClick(func() { pick(x.tool) })
							b.Style(s.Of(
								s.Width(32), s.Height(32),
								s.Radius(r), s.Background(s.Transparent), s.TextColor(t.FG2),
								s.Font(t.Sans), s.FontWeight(t.WeightRegular),
								s.Dynamic(func() s.Attr {
									if selected(x.tool) {
										if t.Style == tokens.Studio {
											return s.Of(s.Background(rowOn(t)), s.TextColor(t.FG))
										}
										return s.Of(s.Background(tint(t)), s.TextColor(t.AccentFG))
									}
									return s.Attr{}
								}),
								s.Hover(s.Background(t.Row), s.TextColor(t.FG)),
								s.Pressed(s.Background(t.Press)),
								ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
							))
							b.Children(func() {
								ui.Icon(x.icon).Style(s.Of(s.Width(16), s.Height(16)))
							})
							ui.TooltipBase(b, x.name, func(tip ui.Element) {
								tip.Style(s.Of(
									s.Direction(s.Horizontal), s.Align(s.Center), s.Gap(6),
									s.Padding(5, 8), s.Radius(t.RadiusSm),
									s.Background(t.Ink), s.TextColor(t.OnInk), s.Font(t.Sans),
									s.FontSize(12), s.LineHeight(1.35),
								))
								ui.Text(x.name).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12), s.TextColor(t.OnInk))
								ui.Text(x.key).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.OnInk), s.Opacity(0.72))
							})
							buttons[x.tool] = b
						}
					})
				}
			})
		})
	})
	return root
}

func tint(t tokens.Theme) s.Color {
	if t.Style == tokens.Blueprint && t.Mode == tokens.Dark {
		return s.RGBA(t.AccentMark.R, t.AccentMark.G, t.AccentMark.B, 0.12)
	}
	if t.Style == tokens.Blueprint {
		return s.RGBA(t.Accent.R, t.Accent.G, t.Accent.B, 0.32)
	}
	return s.RGBA(t.Accent.R, t.Accent.G, t.Accent.B, 0.12)
}

func rowOn(t tokens.Theme) s.Color {
	if t.Mode == tokens.Dark {
		return s.RGBA(255, 255, 255, 0.12)
	}
	return s.RGBA(0, 0, 0, 0.065)
}
