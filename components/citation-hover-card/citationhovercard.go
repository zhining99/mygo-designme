// Package citationhovercard is the native port of DesignMe's
// CitationHoverCard: an answer with numbered citations, each showing the
// exact source passage on hover, focus or a tap.
package citationhovercard

import (
	"regexp"
	"strconv"
	"strings"

	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Source is one numbered citation target.
type Source struct {
	// Mark is one or two letters on the source's coloured mark.
	Mark string
	// Color is the mark's fill.
	Color s.Color
	Site  string
	Title string
	// Quote is the passage the answer relies on.
	Quote string
	// Highlight is the part of Quote the answer relies on, drawn in the
	// accent's tint.
	Highlight string
	// Meta is the quiet line in the card's foot, like "Read 4 days ago".
	Meta string
	// Href is kept for parity; native views have no browser to open it in.
	Href string
}

// Live holds values that may change after the view is made. Open is the
// open source's index, or -1.
type Live struct {
	Open *ui.Signal[int]
}

// Props is the static configuration. New runs once.
type Props struct {
	Text         string
	Sources      []Source
	OpenLabel    string
	OnOpenSource func(Source, int)
	// Open opens a source's card from outside, or closes it with -1.
	// Nil means closed until a citation is hovered, focused or tapped.
	Open         *int
	OnOpenChange func(int)
	Live         *Live
}

var marker = regexp.MustCompile(`\[(\d+)\]`)

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func markInk(c s.Color) s.Color {
	lum := 0.2126*float32(c.R)/255 + 0.7152*float32(c.G)/255 + 0.0722*float32(c.B)/255
	if lum > 0.55 {
		return s.RGBA(10, 10, 10, 0.92)
	}
	return s.RGBA(255, 255, 255, 1)
}

func ext() *ui.SVG {
	return ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5H3v9.5h9.5V9.5"/><path d="M8 8l5-5M9 3h4v4"/></svg>`))
}

func bpPick(t tokens.Theme) s.Color {
	if t.Mode == tokens.Dark {
		return alpha(t.AccentMark, 0.12)
	}
	return alpha(t.Accent, 0.32)
}

// New builds the answer and its citation cards. It runs once; changes
// arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.OpenLabel == "" {
		p.OpenLabel = "Open source"
	}
	initial := -1
	if p.Open != nil {
		initial = *p.Open
	}
	open := ui.NewSignal(initial)
	if p.Live != nil && p.Live.Open != nil {
		open = p.Live.Open
	}
	set := func(i int) {
		if open.Peek() == i {
			return
		}
		open.Set(i)
		if p.OnOpenChange != nil {
			p.OnOpenChange(i)
		}
	}
	current := func() int {
		v := open.Get()
		if v < 0 || v >= len(p.Sources) {
			return -1
		}
		return v
	}

	studio := t.Style == tokens.Studio
	openBG := func() s.Color {
		if t.Style == tokens.Blueprint {
			return bpPick(t)
		}
		return t.AccentBG
	}

	citation := func(n int) ui.Element {
		i := n - 1
		b := ui.ButtonBase().Label("Source " + strconv.Itoa(n) + ": " + p.Sources[i].Title)
		b.OnClick(func() { set(i) })
		b.OnHover(func(in bool) {
			if in {
				set(i)
			}
		})
		b.OnFocus(func(in bool) {
			if in {
				set(i)
			}
		})
		b.Style(s.Of(
			s.MinWidth(12), s.Height(12), s.Padding(0, 1), s.Y(-3),
			s.Radius(4*t.RK), s.Background(t.Hover), s.TextColor(t.FG2),
			s.Font(t.Sans), s.FontWeight(t.WeightRegular), s.FontSize(9), s.FontFeatures("tnum"),
			s.Dynamic(func() s.Attr {
				if current() == i {
					return s.Of(s.Background(openBG()), s.TextColor(t.AccentFG))
				}
				return s.Attr{}
			}),
			s.Hover(s.Background(openBG()), s.TextColor(t.AccentFG)),
			s.Pressed(s.Background(t.Press)),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		))
		b.Children(func() {
			ui.Text(strconv.Itoa(n)).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(9), s.FontFeatures("tnum"))
		})
		return b
	}

	outer := ui.Box().Style(s.Of(s.Width(s.Fill), s.Align(s.Center)))
	outer.Children(func() {
		root := ui.Box().Style(s.Of(s.Width(440), s.Gap(8), s.Align(s.Start)))
		root.OnKey(func(ev ui.KeyEvent) bool {
			if ev.Key == ui.KeyEscape && open.Peek() >= 0 {
				set(-1)
				return true
			}
			return false
		})
		root.Children(func() {
			paragraphs := strings.Split(p.Text, "\n\n")
			for pi, par := range paragraphs {
				if par == "" {
					continue
				}
				if pi > 0 {
					ui.Box().Style(s.Of(s.Height(4)))
				}
				row := ui.Box().Style(s.Of(
					s.Direction(s.Horizontal), s.Wrap(true), s.GapX(4), s.Width(s.Fill),
					s.Font(t.Sans), s.FontSize(12.5), s.LineHeight(1.9), s.TextColor(t.FG),
				))
				row.Children(func() {
					for _, tok := range strings.Fields(par) {
						word, cites, tail := parseWord(tok, len(p.Sources))
						cell := ui.Box().Style(s.Of(s.Direction(s.Horizontal), s.Align(s.Center), s.NoWrap(true)))
						cell.Children(func() {
							if word != "" {
								ui.Text(word).Role(ui.RoleText).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
									s.FontSize(12.5), s.LineHeight(1.9), s.TextColor(t.FG),
								))
							}
							for _, n := range cites {
								citation(n)
							}
							if tail != "" {
								ui.Text(tail).Role(ui.RoleText).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
									s.FontSize(12.5), s.LineHeight(1.9), s.TextColor(t.FG),
								))
							}
						})
					}
				})
			}

			ui.Show(func() bool { return current() >= 0 }, func() {
				ui.Dynamic(func() {
					i := current()
					if i < 0 {
						return
					}
					src := p.Sources[i]
					card := ui.Box().Style(t.CardStyle()).Style(s.Of(
						s.Width(290), s.Padding(t.Space4), s.Gap(0),
						motion.Reveal(t),
					)).Role(ui.RoleDialog).Label("Source")
					card.Children(func() {
						header := ui.Box().Style(s.Of(s.Direction(s.Horizontal), s.Align(s.Center), s.Gap(t.Space2)))
						header.Children(func() {
							mark := ui.Box().Style(s.Of(
								s.Width(20), s.Height(20), s.Radius(6*t.RK), s.Align(s.Center), s.Justify(s.Center),
								s.Font(t.Sans), s.FontWeight(t.WeightMedium), s.FontSize(9),
							))
							if studio {
								mark.Style(s.Of(s.Background(t.Chip), s.TextColor(t.FG2), s.Shadow(s.BoxShadow{Spread: 1, Color: t.Hair, Inset: true})))
							} else {
								mark.Style(s.Of(s.Background(src.Color), s.TextColor(markInk(src.Color))))
							}
							mark.Children(func() { ui.Text(src.Mark) })
							ui.Text(src.Site).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.Muted)))
						})
						ui.Text(src.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
							s.FontSize(13), s.TextColor(t.FG), s.MarginTop(t.Space2), s.MarginBottom(6),
						))
						quoteStyle := s.Of(
							s.Width(s.Fill), s.FontSize(12.5), s.LineHeight(1.55), s.TextColor(t.FG2),
							s.PaddingLeft(10), s.BorderWidth(0, 0, 0, 2), s.BorderColor(t.Faint),
						)
						if src.Highlight != "" && strings.Contains(src.Quote, src.Highlight) {
							ui.RichText(func() {
								before, after, _ := strings.Cut(src.Quote, src.Highlight)
								if before != "" {
									ui.Text(before)
								}
								ui.Text(src.Highlight).Style(s.Of(
									s.Background(t.AccentBG), s.TextColor(t.AccentFG),
									s.Padding(0, 2), s.Radius(t.RadiusTiny),
								))
								if after != "" {
									ui.Text(after)
								}
							}).Style(tokens.Font(t, t.WeightRegular)).Style(quoteStyle)
						} else {
							ui.Text(src.Quote).Style(tokens.Font(t, t.WeightRegular)).Style(quoteStyle)
						}
						foot := ui.Box().Style(s.Of(
							s.Direction(s.Horizontal), s.Align(s.Center), s.Justify(s.SpaceBetween),
							s.MarginTop(t.Space3), s.PaddingTop(t.Space4),
							s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)),
							s.Font(t.Sans), s.FontSize(12),
						))
						if studio {
							foot.Style(s.Of(s.PaddingBottom(2)))
						}
						foot.Children(func() {
							ui.Text(src.Meta).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted))
							link := ui.ButtonBase().Label(p.OpenLabel).Role(ui.RoleLink)
							link.OnClick(func() {
								if p.OnOpenSource != nil {
									p.OnOpenSource(src, i)
								}
							})
							link.Style(s.Of(
								s.Direction(s.Horizontal), s.Align(s.Center), s.Gap(t.Space1),
								s.Padding(0), s.Background(s.Transparent), s.TextColor(t.AccentFG),
								s.Font(t.Sans), s.FontWeight(t.WeightRegular), s.FontSize(12),
								s.Hover(s.Underline(true)),
								ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
							))
							link.Children(func() {
								ui.Text(p.OpenLabel).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.AccentFG))
								ui.Icon(ext()).Style(s.Of(s.Width(12), s.Height(12), s.TextColor(t.AccentFG)))
							})
						})
					})
				})
			})
		})
	})
	return outer
}

// parseWord splits a whitespace-free token into its word, the citations
// that point at a real source, and the punctuation after them.
func parseWord(tok string, sources int) (string, []int, string) {
	locs := marker.FindAllStringSubmatchIndex(tok, -1)
	if len(locs) == 0 {
		return tok, nil, ""
	}
	base, tail := "", ""
	cites := []int{}
	at := 0
	for _, loc := range locs {
		n, _ := strconv.Atoi(tok[loc[2]:loc[3]])
		if n < 1 || n > sources {
			continue
		}
		if len(cites) == 0 {
			base = tok[at:loc[0]]
		} else {
			tail += tok[at:loc[0]]
		}
		cites = append(cites, n)
		at = loc[1]
	}
	if len(cites) == 0 {
		return tok, nil, ""
	}
	tail += tok[at:]
	return base, cites, tail
}
