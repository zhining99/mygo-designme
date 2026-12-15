// Package notifications is the native port of DesignMe's Notifications: an
// inbox where agent updates and mentions arrive, split by filter tabs.
package notifications

import (
	"fmt"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/lane1tokens"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Item is one line of the inbox. Subject is drawn in medium weight, Text in
// regular, and Time sits under them.
type Item struct {
	ID      string
	Kind    string
	Subject string
	Text    string
	Time    string
	// Icon names a glyph, shown on a tile in the tint of Tone.
	Icon string
	// Tone is ok, warn, bad, accent or neutral.
	Tone string
	// Avatar replaces the icon with a person's initials.
	AvatarInitials string
	AvatarColor    string
	Read           bool
}

// Filter is one underline tab.
type Filter struct {
	Value string
	Label string
}

// Live holds values that may change after the view is made.
type Live struct {
	Items  *ui.Signal[[]Item]
	Filter *ui.Signal[string]
}

// Props is the static configuration of the inbox.
type Props struct {
	Items           []Item
	Filters         []Filter
	Filter          string
	Title           string
	MarkAllLabel    string
	EmptyLabel      string
	EmptyDetail     string
	MarkUnreadLabel string
	OnItemsChange   func([]Item)
	OnOpen          func(Item)
	OnFilterChange  func(string)
	Live            *Live
}

// SameItems is a ui.Signal equality function for []Item.
func SameItems(a, b []Item) bool {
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

var defaultFilters = []Filter{{"all", "All"}, {"agent", "Agent"}, {"mention", "Mentions"}}

func (p Props) filters() []Filter {
	if len(p.Filters) > 0 {
		return p.Filters
	}
	return defaultFilters
}

func toneColors(t tokens.Theme, tone string) (s.Color, s.Color) {
	switch tone {
	case "ok":
		return t.OKBg, t.OKMark
	case "warn":
		return t.WarnBg, t.WarnMark
	case "bad":
		return t.BadBg, t.BadMark
	case "accent":
		return t.AccentBG, t.AccentMark
	}
	return t.Chip, t.Muted
}

// New builds the inbox. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Title == "" {
		p.Title = "Inbox"
	}
	if p.MarkAllLabel == "" {
		p.MarkAllLabel = "Mark all read"
	}
	if p.EmptyLabel == "" {
		p.EmptyLabel = "Nothing here yet"
	}
	if p.EmptyDetail == "" {
		p.EmptyDetail = "New updates and mentions show up here"
	}
	if p.MarkUnreadLabel == "" {
		p.MarkUnreadLabel = "Mark as unread"
	}
	var filterSig *ui.Signal[string]
	var itemsSig *ui.Signal[[]Item]
	if p.Live != nil {
		filterSig, itemsSig = p.Live.Filter, p.Live.Items
	}
	if filterSig == nil {
		initial := p.Filter
		if initial == "" {
			initial = "all"
		}
		filterSig = ui.NewSignal(initial)
	}
	if itemsSig == nil {
		itemsSig = ui.NewSignalFunc(p.Items, SameItems)
	}
	studio := t.Style == tokens.Studio
	filters := p.filters()

	shownOf := func() []Item {
		cur := filterSig.Get()
		all := itemsSig.Get()
		if cur == "all" {
			return all
		}
		out := make([]Item, 0, len(all))
		for _, x := range all {
			if x.Kind == cur {
				out = append(out, x)
			}
		}
		return out
	}
	unreadOf := func() int {
		n := 0
		for _, x := range itemsSig.Get() {
			if !x.Read {
				n++
			}
		}
		return n
	}
	update := func(fn func([]Item)) {
		next := append([]Item(nil), itemsSig.Get()...)
		fn(next)
		itemsSig.Set(next)
		if p.OnItemsChange != nil {
			p.OnItemsChange(next)
		}
	}
	mark := func(id string, read bool) {
		update(func(list []Item) {
			for i := range list {
				if list[i].ID == id {
					list[i].Read = read
				}
			}
		})
	}
	markAll := func() {
		update(func(list []Item) {
			for i := range list {
				list[i].Read = true
			}
		})
	}

	root := ui.Box().Style(s.Of(t.CardStyle(), s.Width(436), tokens.Font(t, t.WeightRegular), s.FontSize(13), s.TextColor(t.FG))).Role(ui.RoleRegion).Label("Notifications")
	root.Children(func() {
		ui.Column().Style(s.Of(s.Padding(t.Space2, 0, 0, 0))).Children(func() {
			// head: the bell, the title, the unread count and Mark all read
			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(8), s.Padding(8, t.Space4, 8, t.Space4))).Children(func() {
				ui.Box().Style(s.Of(
					s.Width(28), s.Height(28), s.Radius(t.RadiusSm), s.Align(s.Center), s.Justify(s.Center),
					s.Background(t.Chip), s.TextColor(t.FG2),
				)).Children(func() {
					ui.Icon(bellIcon(studio)).Style(s.Width(15), s.Height(15))
				})
				ui.Text(p.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(14), s.TextColor(t.FG)))
				ui.Show(func() bool { return unreadOf() > 0 }, func() {
					ui.Text(func() string { return fmt.Sprintf("%d", unreadOf()) }).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
						s.MinWidth(18), s.Height(18), s.Padding(0, 5), s.Radius(t.RadiusXs),
						s.Background(t.Accent), s.TextColor(t.OnAccent), s.FontSize(11), s.Align(s.Center),
					)).Label(func() string { return fmt.Sprintf("%d unread", unreadOf()) })
				})
				ui.Box().Style(s.Grow(1))
				ui.ButtonBase().Style(tokens.Font(t, t.WeightMedium)).Label(p.MarkAllLabel).OnClick(markAll).Style(s.Of(
					s.Height(28), s.Padding(0, 10), s.Radius(actionRadius(t)), s.FontSize(12),
					s.Background(s.Transparent), s.TextColor(t.FG2), s.Hover(s.Background(t.Row)),
				)).Children(func() {
					ui.Text(p.MarkAllLabel).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(12), s.TextColor(t.FG2)))
				})
			})

			// underline filter tabs on a hairline
			ui.Row().Style(s.Of(s.Gap(2), s.Padding(0, t.Space4))).Role(ui.RoleTabList).Label("Filter").Children(func() {
				for _, f := range filters {
					f := f
					ui.ButtonBase().Style(tokens.Font(t, t.WeightMedium)).Label(f.Label).Role(ui.RoleTab).OnClick(func() {
						filterSig.Set(f.Value)
						if p.OnFilterChange != nil {
							p.OnFilterChange(f.Value)
						}
					}).Style(s.Of(
						s.Height(34), s.Padding(0, 10), s.FontSize(12.5), s.Align(s.Center),
						s.Background(s.Transparent),
						s.TextColor(func() s.Color {
							if filterSig.Get() == f.Value {
								return t.FG
							}
							return t.Muted
						}),
						s.BorderWidth(0, 0, 2, 0), s.BorderColor(func() s.Color {
							if filterSig.Get() == f.Value {
								return t.FG
							}
							return s.Transparent
						}),
						s.Hover(s.TextColor(t.FG)),
					)).Children(func() {
						ui.Text(f.Label).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(12.5), s.TextColor(func() s.Color {
							if filterSig.Get() == f.Value {
								return t.FG
							}
							return t.Muted
						})))
					})
				}
			})
			ui.Box().Style(s.Of(s.Width(s.Fill), s.Height(1), s.Background(t.Line)))

			// the list
			ui.Column().Style(s.Of(s.Padding(4, t.Space2, t.Space2, t.Space2))).Role(ui.RoleTabPanel).Label("Notifications").Children(func() {
				ui.Show(func() bool { return len(shownOf()) > 0 }, func() {
					ui.For(shownOf, func(x Item) string { return x.ID }, func(x Item) {
						row(t, x, p, mark)
					})
				}, func() {
					ui.Column().Style(s.Of(s.Align(s.Center), s.Gap(4), s.Padding(t.Space5, 0))).Children(func() {
						ui.Row().Style(s.Of(s.Gap(4), s.Height(16))).Children(func() {
							for _, w := range []float32{26, 38, 20} {
								ui.Box().Style(s.Of(s.Width(w), s.Height(4), s.Radius(2), s.Background(t.Rail)))
							}
						})
						ui.Text(p.EmptyLabel).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(13), s.TextColor(t.FG)))
						ui.Text(p.EmptyDetail).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.Muted)))
					})
				})
			})
		})
	})
	return root
}

func row(t tokens.Theme, x Item, p Props, mark func(string, bool)) {
	studio := t.Style == tokens.Studio
	rowBox := ui.Row().Style(s.Of(
		s.Align(s.Center), s.Gap(4), s.Padding(0, 6, 0, 0), s.Radius(t.RadiusSm),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		s.Hover(s.Background(t.Row)),
	)).Group()
	rowBox.Children(func() {
		ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(x.Subject + " " + x.Text).OnClick(func() {
			mark(x.ID, true)
			if p.OnOpen != nil {
				y := x
				y.Read = true
				p.OnOpen(y)
			}
		}).Style(s.Of(
			s.Grow(1), s.Padding(7, 8, 7, 4), s.Gap(9), s.Radius(t.RadiusSm),
			s.Background(s.Transparent), s.Align(s.Center),
		)).Children(func() {
			tile(t, x, studio)
			ui.Column().Style(s.Of(s.Grow(1), s.Gap(1))).Children(func() {
				ui.Row().Style(s.Of(s.Wrap(true), s.Gap(4))).Children(func() {
					ui.Text(x.Subject).Style(tokens.Font(t, t.WeightSemibold)).Style(s.Of(s.FontSize(13.5), s.TextColor(t.FG)))
					if x.Text != "" {
						ui.Text(x.Text).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13.5), s.TextColor(t.FG2)))
					}
				})
				ui.Text(x.Time).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(11.5), s.TextColor(t.Muted)))
			})
		})
		if x.Read {
			ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(p.MarkUnreadLabel).OnClick(func() { mark(x.ID, false) }).Style(s.Of(
				s.Width(24), s.Height(24), s.Radius(t.RadiusPill), s.Align(s.Center), s.Justify(s.Center),
				s.Background(s.Transparent), s.Hover(s.Background(t.Hover)),
				s.Opacity(0), s.GroupHover(s.Opacity(1)), s.Focused(s.Opacity(1)),
			)).Children(func() {
				ui.Box().Style(s.Of(s.Width(9), s.Height(9), s.Radius(t.RadiusPill), s.BorderWidth(1.4), s.BorderColor(t.Muted)))
			})
		} else {
			ui.Box().Style(s.Of(s.Width(24), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
				ui.Box().Style(s.Of(s.Width(8), s.Height(8), s.Radius(t.RadiusPill), s.Background(t.AccentMark)))
			})
		}
	})
}

func tile(t tokens.Theme, x Item, studio bool) {
	ui.Box().Style(s.Of(
		s.Width(28), s.Height(28), s.Radius(t.RadiusSm), s.Align(s.Center), s.Justify(s.Center),
		s.FontSize(10.5),
	)).Children(func() {
		if x.AvatarInitials != "" {
			bg, _ := lane1tokens.AvatarInk(x.AvatarColor)
			tint := tokens.Mix(bg, t.Surface, 0.16)
			ui.Box().Style(s.Of(s.Width(28), s.Height(28), s.Radius(t.RadiusPill), s.Align(s.Center), s.Justify(s.Center), s.Background(tint), s.TextColor(bg))).Children(func() {
				ui.Text(x.AvatarInitials).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(10.5), s.TextColor(bg)))
			})
			return
		}
		bg, ink := toneColors(t, x.Tone)
		ui.Box().Style(s.Of(s.Width(28), s.Height(28), s.Radius(t.RadiusSm), s.Align(s.Center), s.Justify(s.Center), s.Background(bg), s.TextColor(ink))).Children(func() {
			name := x.Icon
			if name == "" {
				name = "alert"
			}
			ui.Icon(statusIcon(name, studio)).Style(s.Width(14), s.Height(14))
		})
	})
}

func actionRadius(t tokens.Theme) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	if t.Style == tokens.Studio {
		return t.RadiusSm
	}
	return t.RadiusPill
}

func bellIcon(studio bool) *ui.SVG {
	stroke := 1.6
	if studio {
		stroke = 1.5
	}
	return ui.MustParseSVG([]byte(fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="%g" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5a4 4 0 0 1 8 0c0 3 1.3 4.5 1.3 4.5H2.7S4 9.5 4 6.5z"/><path d="M6.5 13.5a1.6 1.6 0 0 0 3 0"/></svg>`, stroke)))
}

func statusIcon(name string, studio bool) *ui.SVG {
	stroke := 1.5
	if studio {
		stroke = 1.4
	}
	switch name {
	case "check":
		return ui.MustParseSVG([]byte(fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="%g" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><polyline points="5.2 8.2 7.2 10.2 10.9 6"/></svg>`, stroke)))
	case "alert":
		return ui.MustParseSVG([]byte(fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="%g" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><path d="M8 4.8V9M8 11.2v.3"/></svg>`, stroke)))
	}
	return glyphs.Get(name, studio)
}
