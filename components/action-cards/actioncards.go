// Package actioncards is the native port of DesignMe's ActionCards: what is
// waiting on a person, each card with a button and a small picture of what
// that button opens.
package actioncards

import (
	"fmt"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// PictureKind picks what a card's preview lists.
type PictureKind string

const (
	Commit PictureKind = "commit"
	Dates  PictureKind = "dates"
	Follow PictureKind = "follow"
)

// Move is one close-date change in a dates picture.
type Move struct {
	Name, Was, To string
}

// Picture is the small list drawn beside the words. Only the fields its Kind
// uses are read.
type Picture struct {
	Kind     PictureKind
	Teams    []string
	Moves    []Move
	Accounts []string
}

// Card is one next step.
type Card struct {
	ID      string
	Title   string
	Detail  string
	Action  string
	Picture Picture
	Handled bool
}

// Live holds the values that may change after the view is made.
type Live struct {
	Cards *ui.Signal[[]Card]
}

// Props is the static configuration. Handled cards show Undo instead of the
// action; clicking writes the change through Live.Cards when one is given.
type Props struct {
	Cards    []Card
	OnAction func(string)
	OnUndo   func(string)
	Live     *Live
}

// SameCards is a ui.Signal equality function for []Card.
func SameCards(a, b []Card) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		x, y := a[i], b[i]
		if x.ID != y.ID || x.Title != y.Title || x.Detail != y.Detail || x.Action != y.Action || x.Handled != y.Handled {
			return false
		}
		if x.Picture.Kind != y.Picture.Kind || len(x.Picture.Teams) != len(y.Picture.Teams) || len(x.Picture.Moves) != len(y.Picture.Moves) || len(x.Picture.Accounts) != len(y.Picture.Accounts) {
			return false
		}
		for j := range x.Picture.Teams {
			if x.Picture.Teams[j] != y.Picture.Teams[j] {
				return false
			}
		}
		for j := range x.Picture.Moves {
			if x.Picture.Moves[j] != y.Picture.Moves[j] {
				return false
			}
		}
		for j := range x.Picture.Accounts {
			if x.Picture.Accounts[j] != y.Picture.Accounts[j] {
				return false
			}
		}
	}
	return true
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func hair(t tokens.Theme) s.Color {
	return alpha(tokens.Mix(t.Line, t.FG, 0.91), 0.5)
}

func radius(t tokens.Theme, base float32) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	return base
}

// New builds the cards. State changes through Props.Live or the callbacks.
func New(t tokens.Theme, p Props) ui.Element {
	cardsSig := ui.NewSignalFunc(p.Cards, SameCards)
	if p.Live != nil && p.Live.Cards != nil {
		cardsSig = p.Live.Cards
	}
	write := func(id string, handled bool) {
		list := append([]Card{}, cardsSig.Peek()...)
		for i := range list {
			if list[i].ID == id {
				list[i].Handled = handled
			}
		}
		cardsSig.Set(list)
	}
	act := func(id string) {
		write(id, true)
		if p.OnAction != nil {
			p.OnAction(id)
		}
	}
	undo := func(id string) {
		write(id, false)
		if p.OnUndo != nil {
			p.OnUndo(id)
		}
	}

	root := ui.Column().Style(s.Of(s.Width(s.Fill), s.Gap(t.Space3), s.Align(s.Center), s.Font(t.Sans), s.TextColor(t.FG)))
	root.Children(func() {
		ui.Dynamic(func() {
			for _, c := range cardsSig.Get() {
				card(t, c, act, undo)
			}
		})
	})
	return root
}

func card(t tokens.Theme, c Card, act, undo func(string)) {
	cardRadius := radius(t, t.RadiusCard)
	shadows := append([]s.BoxShadow{}, t.CardShadows...)
	shadows = append(shadows, s.BoxShadow{Inset: true, Spread: 1, Color: hair(t)})
	ui.Row().Style(s.Of(
		s.Width(440), s.Height(165), s.Radius(cardRadius),
		s.Background(t.Surface), s.Shadow(shadows[0], shadows[1:]...), s.Overflow(s.Clip),
		ui.Animate(motion.Transition(t, "base", ui.Transition{Colors: true})),
	)).Role(ui.RoleGroup).Label(c.Title).Children(func() {
		ui.Column().Style(s.Of(
			s.Grow(1), s.Height(s.Fill), s.Align(s.Start), s.Justify(s.Start),
			s.Gap(6), s.Padding(t.Space4),
		)).Children(func() {
			ui.Text(c.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(14), s.FixedLineHeight(19), s.TextColor(t.FG))
			ui.Text(c.Detail).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.FixedLineHeight(19), s.TextColor(t.Muted))
			ui.Box().Style(s.Grow(1))
			if c.Handled {
				ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(5))).Children(func() {
					ui.Icon(glyphs.Get("check", t.Style == tokens.Studio)).Style(s.Width(12), s.Height(12), s.TextColor(t.OKMark))
					ui.Text("Handled").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted))
				})
			}
			if c.Handled {
				secondary(t, "Undo "+c.Title, "Undo", func() { undo(c.ID) })
			} else {
				secondary(t, c.Action, c.Action, func() { act(c.ID) })
			}
		})
		ui.Column().Style(s.Of(
			s.Width(200), s.Height(s.Fill), s.Padding(0, 14, 0, 8),
			s.Gap(15), s.Justify(s.Start), s.Overflow(s.Clip),
		)).AccessHidden(true).Children(func() {
			slip(t, -22)
			window(t, c.Picture, 0, c.Handled)
			slip(t, 0)
		})
	})
}

func slip(t tokens.Theme, top float32) {
	ui.Box().Style(s.Of(
		s.Width(s.Fill), s.Height(44), s.MarginTop(top),
		s.Radius(radius(t, t.RadiusCard-10)),
		s.Background(t.Row), s.Opacity(0.7),
		s.Shadow(s.BoxShadow{Spread: 1, Color: hair(t)}),
	))
}

func secondary(t tokens.Theme, label, text string, fn func()) {
	st := s.Of(
		s.Height(28), s.Padding(0, 12), s.Radius(t.RadiusPill), s.FontSize(12.5),
		s.Background(t.Surface), s.TextColor(t.FG),
		s.Shadow(s.BoxShadow{Inset: true, Spread: 1, Color: hair(t)}),
		s.Hover(s.Background(t.Row)),
		ui.Animate(motion.Transition(t, "base", ui.Transition{Colors: true})),
	)
	if t.Style == tokens.Studio {
		st = s.Of(
			s.Height(28), s.Padding(0, 12), s.Radius(t.RadiusPill), s.FontSize(12.5),
			s.Background(t.Surface), s.TextColor(t.FG),
			s.Shadow(s.BoxShadow{Spread: 1, Color: t.Hair}),
			s.Hover(s.Background(t.Row)),
			ui.Animate(motion.Transition(t, "base", ui.Transition{Colors: true})),
		)
	}
	ui.ButtonBase().Label(label).OnClick(fn).Style(st).Children(func() {
		ui.Text(text).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(t.FG))
	})
}

// windows draws one focused item and its grey neighbour.
func window(t tokens.Theme, p Picture, index int, handled bool) {
	item := s.Of(
		s.Width(s.Fill), s.Gap(8), s.Padding(10, 12),
		s.Radius(radius(t, t.RadiusCard-10)),
		s.Background(t.Surface),
		s.Shadow(
			s.BoxShadow{Spread: 1, Color: hair(t)},
			s.BoxShadow{Y: 2, Blur: 4, Spread: -2, Color: s.RGBA(0, 0, 0, 0.025)},
			s.BoxShadow{Y: 6, Blur: 12, Spread: -6, Color: s.RGBA(0, 0, 0, 0.03)},
		),
	)
	if t.Style == tokens.Blueprint {
		item = s.Of(
			s.Width(s.Fill), s.Gap(8), s.Padding(10, 12), s.Radius(0),
			s.Background(t.Surface),
			s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.FG, 0.18)}),
		)
	}
	ui.Column().Style(item).Children(func() {
		switch p.Kind {
		case Dates:
			if index < len(p.Moves) {
				m := p.Moves[index]
				ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(8), s.MinHeight(18))).Children(func() {
					tile(t, icon("cal"), s.Hex("#d73341"), s.Hex("#ffffff"))
					ui.Text(m.Name).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12), s.TextColor(t.FG), s.MaxLines(1))
				})
				ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(6))).Children(func() {
					ui.Text(m.Was).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted), s.Strikethrough(true))
					ui.Icon(icon("right")).Style(s.Width(12), s.Height(12), s.TextColor(t.Muted))
					tag(t, m.To, "", handled)
				})
				ui.Box().Style(s.Of(s.Width(s.Percent(72)), s.Height(6), s.Radius(3), s.Background(t.Chip)))
			}
		case Follow:
			if index < len(p.Accounts) {
				ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(8), s.MinHeight(18))).Children(func() {
					tile(t, icon("mail"), s.Hex("#126fe6"), s.Hex("#ffffff"))
					ui.Text(p.Accounts[index]).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12), s.TextColor(t.FG), s.MaxLines(1))
				})
				ui.Box().Style(s.Of(s.Width(s.Percent(88)), s.Height(6), s.Radius(3), s.Background(t.Chip)))
				ui.Row().Style(s.Of(s.Align(s.Center))).Children(func() {
					label := "Drafted"
					if handled {
						label = "Sent"
					}
					tag(t, label, "spark", handled)
				})
			}
		default:
			if index < len(p.Teams) {
				ui.Text(p.Teams[index]).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12), s.FixedLineHeight(15), s.TextColor(t.FG))
				for r := range 2 {
					ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(8), s.MinHeight(18))).Children(func() {
						w := float32(0.6)
						if r == 1 {
							w = 0.44
						}
						ui.Box().Style(s.Of(s.Width(s.Percent(w*100)), s.Height(6), s.Radius(3), s.Background(t.Chip)))
						ui.Box().Style(s.Grow(1))
						done := r == 0 || handled
						mark := s.Of(
							s.Width(14), s.Height(14), s.Radius(t.RadiusPill),
							s.Align(s.Center), s.Justify(s.Center),
							s.Shadow(s.BoxShadow{Inset: true, Spread: 1.5, Color: t.Faint}),
							s.TextColor(t.Surface),
						)
						if done {
							mark = s.Of(
								s.Width(14), s.Height(14), s.Radius(t.RadiusPill),
								s.Align(s.Center), s.Justify(s.Center),
								s.Background(t.Faint), s.TextColor(t.Surface),
							)
						}
						ui.Box().Style(mark).Children(func() {
							if done {
								ui.Icon(glyphs.Get("check", t.Style == tokens.Studio)).Style(s.Width(9), s.Height(9), s.TextColor(t.Surface))
							}
						})
					})
				}
			}
		}
	})
}

func tile(t tokens.Theme, svg *ui.SVG, bg, ink s.Color) {
	ui.Box().Style(s.Of(
		s.Width(22), s.Height(22), s.Radius(radius(t, 6*t.RK)),
		s.Background(bg), s.TextColor(ink),
		s.Align(s.Center), s.Justify(s.Center),
	)).Children(func() {
		ui.Icon(svg).Style(s.Width(12), s.Height(12))
	})
}

func tag(t tokens.Theme, label, iconName string, ok bool) {
	st := s.Of(
		s.Height(20), s.Padding(0, 7), s.Radius(t.RadiusTag), s.Gap(4),
		s.Align(s.Center), s.FontSize(11),
		s.Background(t.Chip), s.TextColor(t.Muted),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
	)
	if ok {
		st = s.Of(
			s.Height(20), s.Padding(0, 7), s.Radius(t.RadiusTag), s.Gap(4),
			s.Align(s.Center), s.FontSize(11),
			s.Background(t.OKBg), s.TextColor(t.OK),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		)
	} else if iconName != "" {
		st = s.Of(st, s.Background(t.AccentBG), s.TextColor(t.AccentFG))
	}
	ui.Row().Style(st).Children(func() {
		if iconName != "" {
			ui.Icon(icon(iconName)).Style(s.Width(10), s.Height(10))
		}
		ui.Text(label).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(11), s.TextColor(func() s.Color {
			if ok {
				return t.OK
			}
			if iconName != "" {
				return t.AccentFG
			}
			return t.Muted
		}()))
	})
}

var icons = map[string]string{
	"cal":   `<rect x="2.5" y="3.5" width="11" height="10" rx="1"/><path d="M2.5 6.5h11M5.5 2.5v2M10.5 2.5v2"/>`,
	"right": `<polyline points="6 4 10 8 6 12"/>`,
	"mail":  `<rect x="2" y="3.5" width="12" height="9" rx="1"/><polyline points="2.5 4.5 8 9 13.5 4.5"/>`,
	"spark": `<path d="M8 2l1.4 4.6L14 8l-4.6 1.4L8 14l-1.4-4.6L2 8l4.6-1.4z" fill="currentColor" stroke="none"/>`,
}

var iconCache = map[string]*ui.SVG{}

func icon(name string) *ui.SVG {
	if v, ok := iconCache[name]; ok {
		return v
	}
	v := ui.MustParseSVG([]byte(fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">%s</svg>`, icons[name])))
	iconCache[name] = v
	return v
}
