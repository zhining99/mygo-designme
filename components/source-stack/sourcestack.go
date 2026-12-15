// Package sourcestack is the native port of DesignMe's SourceStack: an
// answer with everything the agent read folded into one quiet pill, which
// opens into a filterable list with each source's relevance.
package sourcestack

import (
	"fmt"
	"math"
	"strconv"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Source is one thing the agent read.
type Source struct {
	Kind      string
	Title     string
	Host      string
	Relevance float32
	Mark      string
	Color     s.Color
	// OnOpen adds the open button on the row.
	OnOpen func()
}

// Filter is one chip above the list.
type Filter struct {
	Value string
	Label string
}

// DefaultFilters are upstream's All, Web, Files and Figma.
var DefaultFilters = []Filter{
	{Value: "all", Label: "All"},
	{Value: "web", Label: "Web"},
	{Value: "file", Label: "Files"},
	{Value: "figma", Label: "Figma"},
}

// Live holds values that may change after the view is made.
type Live struct {
	Open    *ui.Signal[bool]
	Filter  *ui.Signal[string]
	Sources *ui.Signal[[]Source]
}

// Props is the static configuration. New runs once.
type Props struct {
	Answer         string
	Sources        []Source
	Filters        []Filter
	Filter         string
	DefaultFilter  string
	OnFilterChange func(string)
	Open           bool
	DefaultOpen    bool
	OnOpenChange   func(bool)
	Live           *Live
}

func (p Props) sourcesOf() func() []Source {
	return func() []Source {
		if p.Live != nil && p.Live.Sources != nil {
			return p.Live.Sources.Get()
		}
		return p.Sources
	}
}

func round(t tokens.Theme) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	return t.RadiusPill
}

func markInk(c s.Color) s.Color {
	lum := 0.2126*float32(c.R)/255 + 0.7152*float32(c.G)/255 + 0.0722*float32(c.B)/255
	if lum > 0.55 {
		return s.RGBA(10, 10, 10, 0.92)
	}
	return s.RGBA(255, 255, 255, 1)
}

func markStyle(t tokens.Theme, c s.Color) s.Attr {
	if t.Style == tokens.Studio {
		return s.Of(s.Background(t.Chip), s.TextColor(t.FG2), s.Shadow(s.BoxShadow{Spread: 1, Color: t.Hair, Inset: true}))
	}
	return s.Of(s.Background(c), s.TextColor(markInk(c)))
}

func ext() *ui.SVG {
	return ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5H3v9.5h9.5V9.5"/><path d="M8 8l5-5M9 3h4v4"/></svg>`))
}

// New builds the answer and its source pill. It runs once; changes arrive
// through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	filters := p.Filters
	if len(filters) == 0 {
		filters = DefaultFilters
	}
	f := p.Filter
	if f == "" {
		f = p.DefaultFilter
	}
	if f == "" {
		f = "all"
	}
	filter := ui.NewSignal(f)
	if p.Live != nil && p.Live.Filter != nil {
		filter = p.Live.Filter
	}
	open := ui.NewSignal(p.Open || p.DefaultOpen)
	if p.Live != nil && p.Live.Open != nil {
		open = p.Live.Open
	}
	sourcesOf := p.sourcesOf()
	hovered := ui.NewSignal("")

	setOpen := func(v bool) {
		open.Set(v)
		if p.OnOpenChange != nil {
			p.OnOpenChange(v)
		}
	}
	setFilter := func(v string) {
		filter.Set(v)
		if p.OnFilterChange != nil {
			p.OnFilterChange(v)
		}
	}

	studio := t.Style == tokens.Studio
	chipFill := t.Hover
	chipFillH := t.Press
	if studio {
		chipFill, chipFillH = t.Chip, t.Hover
	}
	markRadius := 7 * t.RK
	rowRadius := 10 * t.RK
	if t.Style == tokens.Blueprint {
		markRadius, rowRadius = 0, 0
	}
	r := round(t)
	countLabel := func() string {
		n := len(sourcesOf())
		if n == 1 {
			return "1 source"
		}
		return strconv.Itoa(n) + " sources"
	}

	outer := ui.Box().Style(s.Of(s.Width(s.Fill), s.Align(s.Center)))
	outer.Children(func() {
		root := ui.Box().Style(s.Of(s.Width(440), s.Gap(10), s.Align(s.Start)))
		root.Children(func() {
			if p.Answer != "" {
				ui.Text(p.Answer).Role(ui.RoleText).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.Width(s.Fill), s.FontSize(14), s.LineHeight(1.6), s.TextColor(t.FG),
				))
			}

			pill := ui.ButtonBase().Label(countLabel).Expanded(func() bool { return open.Get() })
			pill.OnClick(func() { setOpen(!open.Peek()) })
			pill.Style(s.Of(
				s.Height(30), s.Padding(0, 10, 0, 6), s.Gap(8), s.Align(s.Center),
				s.Radius(r), s.Background(chipFill), s.TextColor(t.FG2),
				s.Font(t.Sans), s.FontWeight(t.WeightRegular), s.FontSize(12.5),
				s.Hover(s.Background(chipFillH), s.TextColor(t.FG)),
				s.Pressed(s.Background(t.Press)),
				ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
			))
			pill.Children(func() {
				ui.Box().Style(s.Of(s.Direction(s.Horizontal), s.Gap(2))).Children(func() {
					ui.Dynamic(func() {
						for i, src := range sourcesOf() {
							if i >= 4 {
								break
							}
							src := src
							ui.Box().Style(s.Of(
								s.Width(18), s.Height(18), s.Radius(t.RadiusPill),
								s.Align(s.Center), s.Justify(s.Center),
								s.Font(t.Sans), s.FontWeight(t.WeightMedium), s.FontSize(9),
							)).Style(markStyle(t, src.Color)).Children(func() {
								mark := src.Mark
								if mark == "" {
									return
								}
								ui.Text(string([]rune(mark)[0]))
							})
						}
					})
				})
				ui.Text(func() string { return countLabel() }).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5))
				ui.Icon(glyphs.Get("chevron", studio)).Style(s.Of(
					s.Width(11), s.Height(11), s.TextColor(t.Muted),
					s.Dynamic(func() s.Attr {
						if open.Get() {
							return s.Rotate(180)
						}
						return s.Attr{}
					}),
					ui.Animate(motion.Transition(t, "fast", ui.Transition{Pose: true})),
				))
			})

			ui.Show(func() bool { return open.Get() }, func() {
				ui.Box().Style(s.Of(s.Width(s.Fill), s.Gap(8), s.PaddingTop(2), s.PaddingBottom(t.Space1))).Children(func() {
					ui.Box().Style(s.Of(s.Direction(s.Horizontal), s.Gap(8), s.Wrap(true))).Children(func() {
						for _, x := range filters {
							x := x
							on := func() bool { return filter.Get() == x.Value }
							chip := ui.ButtonBase().Label(x.Label).Role(ui.RoleToggleButton).Checked(on)
							chip.OnClick(func() { setFilter(x.Value) })
							chip.Style(s.Of(
								s.Height(24), s.Padding(0, 9), s.Radius(r),
								s.Font(t.Sans), s.FontWeight(t.WeightRegular), s.FontSize(12),
								s.Dynamic(func() s.Attr {
									if on() {
										return s.Of(s.Background(t.Surface), s.TextColor(t.FG),
											s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.Rail, 0.5), Inset: true}))
									}
									return s.Of(s.Background(chipFill), s.TextColor(t.FG2))
								}),
								s.Hover(s.Background(chipFillH), s.TextColor(t.FG)),
								s.Pressed(s.Background(t.Press)),
								ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
							))
							chip.Children(func() {
								ui.Text(x.Label).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12))
							})
						}
					})

					list := ui.Box().Style(s.Of(s.Direction(s.Vertical), s.Gap(2), s.MarginLeft(-6), s.MarginRight(-6)))
					list.Children(func() {
						ui.For(func() []Source {
							out := []Source{}
							chosen := filter.Get()
							for _, src := range sourcesOf() {
								if chosen == "all" || src.Kind == chosen {
									out = append(out, src)
								}
							}
							return out
						}, func(src Source) string { return src.Title }, func(src Source) {
							sourceRow(t, src, hovered, markStyle, markRadius, rowRadius)
						})
					})
				})
			})
		})
	})
	return outer
}

func sourceRow(t tokens.Theme, src Source, hovered *ui.Signal[string], markStyle func(tokens.Theme, s.Color) s.Attr, markRadius, rowRadius float32) {
	title := src.Title
	rel := src.Relevance
	if rel < 0 {
		rel = 0
	}
	if rel > 1 {
		rel = 1
	}
	pct := int(math.Round(float64(rel) * 100))
	on := func() bool { return hovered.Get() == title }
	row := ui.Box().Style(s.Of(
		s.Direction(s.Horizontal), s.Align(s.Center), s.Gap(10),
		s.Padding(7, 6), s.Radius(rowRadius),
		s.Font(t.Sans), s.FontWeight(t.WeightRegular), s.FontSize(13),
		s.Hover(s.Background(t.Row)),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
	))
	row.OnHover(func(in bool) {
		if in {
			hovered.Set(title)
		} else if hovered.Peek() == title {
			hovered.Set("")
		}
	})
	row.Children(func() {
		ui.Box().Style(s.Of(
			s.Width(22), s.Height(22), s.Radius(markRadius), s.Align(s.Center), s.Justify(s.Center),
			s.Font(t.Sans), s.FontWeight(t.WeightMedium), s.FontSize(9.5),
		)).Style(markStyle(t, src.Color)).Children(func() {
			ui.Text(src.Mark)
		})
		ui.Box().Style(s.Of(s.Direction(s.Horizontal), s.Grow(1), s.Shrink(1), s.Align(s.Center))).Children(func() {
			ui.Text(src.Title).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(13), s.TextColor(t.FG), s.MaxLines(1), s.Shrink(1),
			))
			ui.Text(" · " + src.Host).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(12), s.TextColor(t.Muted), s.NoWrap(true),
			))
		})
		ui.Box().Style(s.Of(
			s.Width(36), s.Height(4), s.Radius(t.RadiusTiny), s.Background(t.Line), s.Overflow(s.Clip),
		)).Role(ui.RoleMeter).Label("Relevance").Range(0, 100, func() float64 { return float64(pct) }).
			Tooltip(fmt.Sprintf("Relevance %d%%", pct)).Children(func() {
			ui.Box().Style(s.Of(
				s.Width(s.Percent(float32(pct))), s.Height(s.Fill), s.Radius(t.RadiusTiny), s.Background(t.AccentMark),
			))
		})
		if src.OnOpen != nil {
			open := src.OnOpen
			b := ui.ButtonBase().Label("Open source").OnClick(open)
			b.Style(s.Of(
				s.Width(24), s.Height(24), s.Radius(t.RadiusPill),
				s.Background(s.Transparent), s.TextColor(t.FG2),
				s.Dynamic(func() s.Attr {
					if on() {
						return s.Of(s.Opacity(1))
					}
					return s.Of(s.Opacity(0.5))
				}),
				s.Hover(s.Background(t.Row), s.TextColor(t.FG)),
				s.Pressed(s.Background(t.Press)),
				ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
			))
			b.Children(func() {
				ui.Icon(ext()).Style(s.Of(s.Width(14), s.Height(14)))
			})
		}
	})
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }
