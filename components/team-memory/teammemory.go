// Package teammemory is the native port of DesignMe's TeamMemory: the rules
// and facts an agent remembers about a team, filtered by kind, editable in
// place and forgotten with an Undo.
package teammemory

import (
	"strings"
	"time"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Kind is one group of memories, with its filter tab and the colour of the
// word written under each of its memories.
type Kind struct {
	Value string
	Label string
	Color s.Color
}

// Memory is one thing the agent remembers.
type Memory struct {
	ID       string
	Kind     string
	Text     string
	Source   string
	Brand    string // an app whose mark stands in for the source, like "figma"
	Icon     string // an icon for sources that are not an app, like "comment"
	IsNew    bool
	Learning bool
	Used     bool
}

// Activity is the line at the foot: what the agent is doing with its memory.
type Activity struct {
	Text  string
	Live  bool
	Brand string
	Icon  string
}

// Live holds the values that may change after the view is made.
type Live struct {
	Memories *ui.Signal[[]Memory]
	Filter   *ui.Signal[string]
	Activity *ui.Signal[*Activity]
}

// Props is the static configuration. New runs once; changes arrive through
// Props.Live or the callbacks.
type Props struct {
	Title        string // defaults to "Team memory"
	Icon         string // defaults to "book"
	Kinds        []Kind
	Memories     []Memory
	Filter       string // "all" or a kind's value; defaults to "all"
	AllLabel     string // defaults to "All"
	Activity     *Activity
	EditedSource string // defaults to "Edited by you, just now"
	NewLabel     string // defaults to "New"
	UsedLabel    string // defaults to "Used"
	UndoFor      time.Duration

	OnMemoriesChange func([]Memory)
	OnFilterChange   func(string)
	OnEdit           func(Memory)
	OnForget         func(Memory)
	OnRestore        func(Memory)

	Live *Live
	// NoShimmer keeps a learning memory's text still for static captures.
	NoShimmer bool
}

// SameMemories is a ui.Signal equality function for []Memory.
func SameMemories(a, b []Memory) bool {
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

type goneItem struct {
	memory Memory
	at     int
}

// listed is one row of the panel: a memory, or the Undo line that holds a
// forgotten memory's place.
type listed struct {
	memory Memory
	at     int
	undone bool
}

func sameGone(a, b []goneItem) bool {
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

func (p Props) activityOf() *Activity {
	if p.Live != nil && p.Live.Activity != nil {
		return p.Live.Activity.Get()
	}
	return p.Activity
}

func kindOf(kinds []Kind, value string) (Kind, bool) {
	for _, k := range kinds {
		if k.Value == value {
			return k, true
		}
	}
	return Kind{}, false
}

// New builds the memory panel. It runs once; changes arrive through
// Props.Live or the callbacks.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Title == "" {
		p.Title = "Team memory"
	}
	if p.Icon == "" {
		p.Icon = "book"
	}
	if p.AllLabel == "" {
		p.AllLabel = "All"
	}
	if p.EditedSource == "" {
		p.EditedSource = "Edited by you, just now"
	}
	if p.NewLabel == "" {
		p.NewLabel = "New"
	}
	if p.UsedLabel == "" {
		p.UsedLabel = "Used"
	}
	if p.Filter == "" {
		p.Filter = "all"
	}
	var memories *ui.Signal[[]Memory]
	if p.Live != nil && p.Live.Memories != nil {
		memories = p.Live.Memories
	} else {
		memories = ui.NewSignalFunc(p.Memories, SameMemories)
	}
	var filter *ui.Signal[string]
	if p.Live != nil && p.Live.Filter != nil {
		filter = p.Live.Filter
	} else {
		filter = ui.NewSignal(p.Filter)
	}
	// Read through the public accessors only inside bound builders; the
	// static fields above keep New free of untracked signal reads.
	setMemories := func(next []Memory) {
		memories.Set(next)
		if p.OnMemoriesChange != nil {
			p.OnMemoriesChange(next)
		}
	}

	editing := ui.NewSignal("")
	draft := ui.NewSignal("")
	gone := ui.NewSignalFunc(nil, sameGone)

	studio := t.Style == tokens.Studio
	radiusRow := 10 * t.RK
	if studio {
		radiusRow = t.RadiusCard - 8
	}

	root := ui.Column().Style(s.Of(
		t.CardStyle(),
		s.Width(440), s.Padding(t.Space4), s.Gap(t.Space1),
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
			bg, ink := headerMark(t)
			tile := s.Of(
				s.Width(32), s.Height(32), s.Align(s.Center), s.Justify(s.Center),
				s.Radius(t.RadiusSm), s.Background(bg), s.TextColor(ink),
			)
			if studio {
				tile = s.Of(tile, s.Background(t.Surface), s.TextColor(t.FG2),
					s.Shadow(s.BoxShadow{Spread: 1, Color: hair(t)}))
			}
			ui.Box().Style(tile).Children(func() {
				ui.Icon(glyph(p.Icon, studio)).Style(s.Width(16), s.Height(16))
			})
			ui.Text(p.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(14), s.FixedLineHeight(20), s.Grow(1), s.TextColor(t.FG)))
		})

		// The filter: underline tabs on a hairline from edge to edge.
		ui.Row().Style(s.Of(
			s.Width(s.Fill), s.Gap(t.Space4), s.BorderWidth(0, 0, 1, 0), s.BorderColor(t.Line),
		)).Role(ui.RoleTabList).Label("Filter").Children(func() {
			tabs := []Kind{{Value: "all", Label: p.AllLabel}}
			tabs = append(tabs, p.Kinds...)
			for _, tab := range tabs {
				value := tab.Value
				ui.ButtonBase().Label(tab.Label).Role(ui.RoleTab).
					AccessSelected(func() bool { return filter.Get() == value }).
					OnClick(func() {
						filter.Set(value)
						if p.OnFilterChange != nil {
							p.OnFilterChange(value)
						}
					}).Style(s.Of(
					s.Height(34), s.Padding(0, 0, 2, 0), s.NoWrap(true),
					s.Background(s.Transparent), s.Radius(0),
					s.BorderWidth(0, 0, 2, 0),
					s.BorderColor(func() s.Color {
						if filter.Get() == value {
							return t.FG
						}
						return s.Transparent
					}),
					s.Hover(s.Background(s.Transparent)),
				)).Children(func() {
					ui.Text(tab.Label).Style(tokens.Font(t, t.WeightRegular)).Style(s.Dynamic(func() s.Attr {
						if filter.Get() == value {
							return s.Of(s.FontSize(13), s.TextColor(t.FG))
						}
						return s.Of(s.FontSize(13), s.TextColor(t.Muted))
					}))
				})
			}
		})

		ui.Box().Style(s.Of(s.Width(s.Fill))).Role(ui.RoleList).Label("Memories").Children(func() {
			ui.Dynamic(func() {
				// Forgotten memories hold their old place with an Undo line
				// until it times out or is used.
				rows := make([]listed, 0, len(memories.Get())+len(gone.Get()))
				for _, m := range memories.Get() {
					rows = append(rows, listed{memory: m})
				}
				for i := range gone.Get() {
					g := gone.Get()[i]
					at := g.at
					if at > len(rows) {
						at = len(rows)
					}
					rows = append(rows, listed{})
					copy(rows[at+1:], rows[at:])
					rows[at] = listed{memory: g.memory, at: g.at, undone: true}
				}
				for _, r := range rows {
					if f := filter.Get(); f != "all" && r.memory.Kind != f {
						continue
					}
					if r.undone {
						undoRow(t, goneItem{memory: r.memory, at: r.at}, memories, gone, p, studio)
						continue
					}
					row(t, p, r.memory, memories, editing, draft, gone, setMemories, studio, radiusRow)
				}
			})
		})

		ui.Show(func() bool { return p.activityOf() != nil }, func() {
			ui.Dynamic(func() {
				a := p.activityOf()
				if a == nil {
					return
				}
				foot := s.Of(
					s.Align(s.Center), s.Gap(t.Space3), s.Padding(t.Space4, 0, 0, 0), s.MarginTop(8),
					s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)),
					s.FontSize(12), s.FixedLineHeight(18), s.TextColor(t.Muted),
				)
				if studio {
					foot = s.Of(foot,
						s.Margin(8, -t.Space4, -t.Space4, -t.Space4),
						s.Padding(12, t.Space4), s.Background(t.Wash), s.BorderColor(t.Line),
						s.Radius(0, 0, t.RadiusCard, t.RadiusCard),
					)
				}
				ui.Row().Style(foot).Children(func() {
					ui.Box().Style(s.Of(s.Width(28), s.Align(s.Center), s.Justify(s.Center), s.TextColor(t.FG2))).Children(func() {
						mark(t, a.Brand, a.Icon, false)
					})
					ui.Text(a.Text).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.FixedLineHeight(18), s.TextColor(t.Muted), s.MaxLines(1)))
				})
			})
		})
	})
	return root
}

func row(t tokens.Theme, p Props, m Memory, memories *ui.Signal[[]Memory], editing, draft *ui.Signal[string],
	gone *ui.Signal[[]goneItem], setMemories func([]Memory), studio bool, radiusRow float32) {
	st := s.Of(
		s.Width(s.Fill), s.Position(s.Relative), s.Align(s.Start), s.Gap(t.Space3), s.Padding(8.5, t.Space2),
		s.Radius(radiusRow), s.FontSize(13), s.FixedLineHeight(19),
		ui.Animate(motion.Transition(t, "out", ui.Transition{Colors: true})),
		s.Hover(s.Background(t.Row)),
	)
	if studio {
		st = s.Of(st, s.Hover(s.Background(t.Row)), s.Radius(radiusRow))
	}
	if m.Used {
		st = s.Of(st, ui.Animate(&ui.Transition{
			Animation: ui.Animation{Duration: 1400 * time.Millisecond, Ease: motion.Ease(t)},
			Colors:    true,
		}), s.Enter(s.Background(t.Hover)))
	}
	kind, hasKind := kindOf(p.Kinds, m.Kind)
	hovered := ui.NewSignal(false)
	r := ui.Row().Style(st).Role(ui.RoleListItem)
	r.OnHover(func(in bool) { hovered.Set(in) })
	r.Children(func() {
		ui.Box().Style(s.Of(s.Width(28), s.Height(19), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
			if m.Learning {
				ui.Spinner().Style(s.Width(12), s.Height(12), s.TextColor(t.FG2)).Label("Learning")
				return
			}
			mark(t, m.Brand, m.Icon, studio)
		})

		ui.Column().Style(s.Of(s.Grow(1), s.Gap(0), s.MinWidth(0))).Children(func() {
			ui.Show(func() bool { return editing.Get() == m.ID }, func() {
				input := ui.TextInputBase(draft).Placeholder("Memory")
				input.Label("Edit memory")
				input.OnSubmit(func() { commit(m, p, memories, editing, draft) })
				input.OnFocusLeave(func() { commit(m, p, memories, editing, draft) })
				input.AutoFocus()
				input.Style(s.Of(
					tokens.Font(t, t.WeightRegular), s.Width(s.Fill), s.FontSize(13),
					s.TextColor(t.FG), s.Background(t.Surface), s.Padding(1, 6),
					s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.FieldLineStrong, 0.5)}),
				))
			}, func() {
				ui.Box().Style(s.Of(s.Position(s.Relative), s.ClipInset(s.Inset{}))).Children(func() {
					text := s.Of(tokens.Font(t, t.WeightRegular), s.FontSize(13), s.FixedLineHeight(19), s.TextColor(t.FG))
					if m.Learning {
						text = s.Of(text, s.TextColor(t.Muted))
					}
					ui.Text(m.Text).Style(text)
					if m.Learning && !p.NoShimmer {
						scan := ui.Keyframes([]ui.Keyframe{
							{At: 0, Value: -24, Ease: ui.Linear},
							{At: 2200 * time.Millisecond, Value: 260, Ease: ui.Linear},
						}, ui.KeyframeOptions{Repeat: ui.RepeatForever})
						band := ui.LinearGradient{Stops: []ui.GradientStop{
							{Color: s.Transparent, At: 0},
							{Color: alpha(t.Faint, 0.55), At: 0.5},
							{Color: s.Transparent, At: 1},
						}, Angle: 90}
						ui.Box().Style(s.Of(
							s.Position(s.Absolute), s.Left(0), s.Top(0), s.Width(24), s.Height(s.Fill),
							ui.GradientFill(band), ui.LivePose(ui.AnimatedPose{X: scan}),
						))
					}
				})
			})

			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(6), s.MinWidth(0), s.FontSize(11.5), s.FixedLineHeight(17), s.TextColor(t.Muted))).Children(func() {
				if hasKind {
					ui.Text(kind.Label).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(11.5), s.TextColor(kind.Color)))
				}
				if hasKind && m.Source != "" {
					ui.Text("·").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(11.5), s.TextColor(t.Muted)))
				}
				if m.Source != "" {
					ui.Text(m.Source).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(11.5), s.TextColor(t.Muted), s.MaxLines(1)))
				}
				if m.IsNew {
					tag(t, p.NewLabel)
				}
				if m.Used {
					tag(t, p.UsedLabel)
				}
			})
		})

		// The actions sit over the row, so a title keeps the card's full
		// width as upstream's; they show while the row is hovered.
		ui.Row().Style(s.Of(
			s.Position(s.Absolute), s.Right(t.Space2), s.Top(6),
			s.Align(s.Center), s.Gap(0),
			s.Opacity(func() float32 {
				if hovered.Get() {
					return 1
				}
				return 0
			}),
		)).Children(func() {
			iconButton(t, "Edit", "edit", m.Learning, func() {
				editing.Set(m.ID)
				draft.Set(m.Text)
			})
			iconButton(t, "Forget", "trash", m.Learning, func() {
				forget(m, p, memories, gone, setMemories)
			})
		})
	})
}

func commit(m Memory, p Props, memories *ui.Signal[[]Memory], editing, draft *ui.Signal[string]) {
	if editing.Peek() != m.ID {
		return
	}
	text := strings.TrimSpace(draft.Peek())
	if text == "" {
		text = m.Text
	}
	next := m
	next.Text = text
	next.Source = p.EditedSource
	next.Brand = ""
	next.Icon = "edit"
	editing.Set("")
	list := append([]Memory(nil), memories.Peek()...)
	for i := range list {
		if list[i].ID == m.ID {
			list[i] = next
			break
		}
	}
	memories.Set(list)
	if p.OnMemoriesChange != nil {
		p.OnMemoriesChange(list)
	}
	if p.OnEdit != nil {
		p.OnEdit(next)
	}
}

func forget(m Memory, p Props, memories *ui.Signal[[]Memory], gone *ui.Signal[[]goneItem], setMemories func([]Memory)) {
	list := memories.Peek()
	at := 0
	next := make([]Memory, 0, len(list)-1)
	for _, x := range list {
		if x.ID == m.ID {
			at = len(next)
			continue
		}
		next = append(next, x)
	}
	setMemories(next)
	if p.OnForget != nil {
		p.OnForget(m)
	}
	items := append([]goneItem(nil), gone.Get()...)
	items = append(items, goneItem{memory: m, at: at})
	gone.Set(items)

	c := ui.Current()
	cancel := c.After(undoDuration(p), func() {
		gone.Set(removeGone(gone.Peek(), m.ID))
	})
	ui.OnCleanup(cancel)
}

func undoRow(t tokens.Theme, g goneItem, memories *ui.Signal[[]Memory], gone *ui.Signal[[]goneItem], p Props, studio bool) {
	ui.Row().Style(s.Of(
		s.Width(s.Fill), s.Align(s.Center), s.Justify(s.SpaceBetween), s.Gap(t.Space2),
		s.MinHeight(32), s.Padding(4, t.Space2),
		s.Radius(10*t.RK), s.Background(t.Chip),
		s.FontSize(12.5), s.TextColor(t.Muted),
	)).Children(func() {
		ui.Text("Forgot “" + excerpt(g.memory.Text) + "”").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12.5), s.TextColor(t.Muted), s.MaxLines(1)))
		ui.ButtonBase().Label("Undo").OnClick(func() {
			gone.Set(removeGone(gone.Get(), g.memory.ID))
			list := append([]Memory(nil), memories.Peek()...)
			at := g.at
			if at > len(list) {
				at = len(list)
			}
			list = append(list, Memory{})
			copy(list[at+1:], list[at:])
			list[at] = g.memory
			memories.Set(list)
			if p.OnMemoriesChange != nil {
				p.OnMemoriesChange(list)
			}
			if p.OnRestore != nil {
				p.OnRestore(g.memory)
			}
		}).Style(s.Of(
			tokens.Font(t, t.WeightMedium), s.Height(24), s.Padding(0, 6), s.Radius(t.RadiusTiny),
			s.TextColor(t.AccentFG), s.Background(s.Transparent), s.Hover(s.Background(t.Hover)),
		))
	})
}

func undoDuration(p Props) time.Duration {
	if p.UndoFor > 0 {
		return p.UndoFor
	}
	return 4 * time.Second
}

func removeGone(items []goneItem, id string) []goneItem {
	out := items[:0]
	for _, g := range items {
		if g.memory.ID != id {
			out = append(out, g)
		}
	}
	return out
}

func excerpt(text string) string {
	r := []rune(text)
	if len(r) > 32 {
		return string(r[:32]) + "…"
	}
	return text
}

func tag(t tokens.Theme, label string) {
	ui.Text(label).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
		s.FontSize(11), s.FixedLineHeight(16), s.Padding(0, 5), s.Radius(t.RadiusTag),
		s.Background(t.AccentBG), s.TextColor(t.AccentFG),
	))
}

func iconButton(t tokens.Theme, label, name string, disabled bool, fn func()) {
	b := ui.ButtonBase().Label(label).Tooltip(label).OnClick(fn).Disabled(disabled)
	b.Style(s.Of(
		s.Width(24), s.Height(24), s.Align(s.Center), s.Justify(s.Center),
		s.Radius(t.RadiusPill), s.TextColor(t.FG2),
		s.Background(s.Transparent), s.Hover(s.Background(t.Hover)),
		s.Disabled(s.Opacity(0.4)),
	)).Children(func() {
		ui.Icon(glyph(name, false)).Style(s.Width(13), s.Height(13))
	})
}

// mark draws where a memory came from. Brand marks are neutral monogram
// tiles rather than third-party artwork; the visible mark is 16-18px, as
// upstream's source logos are.
func mark(t tokens.Theme, brand, name string, studio bool) {
	if brand != "" {
		ui.Box().Style(s.Of(
			s.Width(18), s.Height(18), s.Align(s.Center), s.Justify(s.Center),
			s.Radius(5), s.Background(t.Chip),
		)).Children(func() {
			ui.Text(initial(brand)).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
				s.FontSize(10), s.TextColor(t.FG2),
			))
		})
		return
	}
	if name == "" {
		name = "spark"
	}
	ui.Icon(glyph(name, studio)).Style(s.Width(16), s.Height(16))
}

func initial(v string) string {
	for _, r := range v {
		return strings.ToUpper(string(r))
	}
	return "?"
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

// headerMark is the header tile's soft peach: --dm-pp / --dm-pp-bg in
// designme.css:38 (light) and :83 (dark).
func headerMark(t tokens.Theme) (s.Color, s.Color) {
	if t.Mode == tokens.Dark {
		return s.Hex("#472806"), s.Hex("#fdab81")
	}
	return s.Hex("#fee6d3"), s.Hex("#ab4d0a")
}

func hair(t tokens.Theme) s.Color {
	if t.Mode == tokens.Dark {
		return s.RGBA(255, 255, 255, 0.09)
	}
	return s.RGBA(0, 0, 0, 0.08)
}

// glyph draws the few icons this panel needs, as neutral stand-ins for the
// upstream set.
func glyph(name string, thin bool) *ui.SVG {
	stroke := 1.7
	if thin {
		stroke = 1.5
	}
	if name == "edit" {
		return glyphs.Get("edit", thin)
	}
	path, ok := localPaths[name]
	if !ok {
		path = localPaths["spark"]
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
	"book":    `<path d="M3 3.5h4.2c.7 0 1.3.6 1.3 1.3v8.7c0-.8-.6-1.5-1.4-1.5H3z"/><path d="M13 3.5H8.8c-.7 0-1.3.6-1.3 1.3v8.7c0-.8.6-1.5 1.4-1.5H13z"/>`,
	"comment": `<path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z"/>`,
	"spark":   `<path d="M8 2.5 9.3 6.7 13.5 8 9.3 9.3 8 13.5 6.7 9.3 2.5 8 6.7 6.7z"/>`,
	"trash":   `<path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"/><path d="M6.7 6.8v4M9.3 6.8v4"/>`,
}
