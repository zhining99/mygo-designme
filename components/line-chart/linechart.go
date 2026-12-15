// Package linechart is the native port of DesignMe's LineChart: one metric
// over a period against the period before, with a projection to the end, a
// range switch, an optional project picker, line toggles and a readout.
package linechart

import (
	"fmt"
	"math"
	"strconv"
	"strings"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Line names one of the three lines the legend turns on and off.
type Line string

const (
	Main      Line = "main"
	Projected Line = "projected"
	Compare   Line = "compare"
)

// Option is one choice of the source picker.
type Option struct {
	Key   string
	Label string
	Mark  string
}

// Range is one option of the range switch, like Day or Week.
type Range struct {
	Key   string
	Label string
}

// Series is a named set of values, oldest first.
type Series struct {
	Label  string
	Values []float32
}

// View is what the chart draws for one pick of source and range.
type View struct {
	// Points name each point in the readout; Ticks are shorter axis names.
	Points []string
	Ticks  []string
	// Now is the index of the latest point. Defaults to the last point.
	Now int
	// Main is the solid line; it may stop at Now.
	Main Series
	// Compare is the dotted line across every point, like yesterday.
	Compare *Series
	// Projected has one value per point from Now to the last point. Left out,
	// the value at Now is carried along Compare's shape; NoProjection stops
	// the line at Now.
	Projected    []float32
	NoProjection bool
	// Grid holds how many points a gridline may fall every, smallest first.
	Grid []int
	// Each names a point, like "Hour"; What says what is compared, like
	// "today against yesterday".
	Each string
	What string
}

// Live holds the values that may change after the view is made.
type Live struct {
	Source  *ui.Signal[string]
	Range   *ui.Signal[string]
	Visible *ui.Signal[[]Line]
	Point   *ui.Signal[int] // selected point, -1 for none
}

// Props is the static configuration of the chart.
type Props struct {
	Title string
	// Sources adds the project picker; leave it out for no picker.
	Sources []Option
	Source  string
	Ranges  []Range
	Range   string
	// Data gives the view for the picked source and range.
	Data func(source, rangeKey string) View
	// Static is used when Data is nil.
	Static *View

	NowLabel       string
	ProjectedLabel string
	PointName      string
	Visible        []Line
	Format         func(float32) string
	FormatAxis     func(float32) string
	Live           *Live
}

const (
	panelW  = float32(440)
	plotH   = float32(161)
	yLabels = float32(36)
	colGap  = float32(12)
	plotW   = panelW - 2*16 - yLabels - colGap
)

func (p Props) nowLabel() string {
	if p.NowLabel != "" {
		return p.NowLabel
	}
	return "Now"
}

func (p Props) projectedLabel() string {
	if p.ProjectedLabel != "" {
		return p.ProjectedLabel
	}
	return "Projected"
}

func (p Props) format() func(float32) string {
	if p.Format != nil {
		return p.Format
	}
	return formatCount
}

func (p Props) optionIndex(key string) int {
	for i, o := range p.Sources {
		if o.Key == key {
			return i
		}
	}
	return 0
}

func (p Props) formatAxis() func(float32) string {
	if p.FormatAxis != nil {
		return p.FormatAxis
	}
	return shortNumber
}

func sameLines(a, b []Line) bool {
	if len(a) != len(b) {
		return false
	}
	seen := map[Line]int{}
	for _, l := range a {
		seen[l]++
	}
	for _, l := range b {
		seen[l]--
	}
	for _, n := range seen {
		if n != 0 {
			return false
		}
	}
	return true
}

// New builds the chart. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	var src, rng *ui.Signal[string]
	var vis *ui.Signal[[]Line]
	var point *ui.Signal[int]
	if p.Live != nil {
		src, rng, vis, point = p.Live.Source, p.Live.Range, p.Live.Visible, p.Live.Point
	}
	if src == nil {
		initial := p.Source
		if initial == "" && len(p.Sources) > 0 {
			initial = p.Sources[0].Key
		}
		src = ui.NewSignal(initial)
	}
	if rng == nil {
		initial := p.Range
		if initial == "" && len(p.Ranges) > 0 {
			initial = p.Ranges[0].Key
		}
		rng = ui.NewSignal(initial)
	}
	if vis == nil {
		v := p.Visible
		if len(v) == 0 {
			v = []Line{Main, Projected, Compare}
		}
		vis = ui.NewSignalFunc(v, sameLines)
	}
	if point == nil {
		point = ui.NewSignal(-1)
	}
	menu := ui.NewSignal(false)

	viewOf := func() View {
		if p.Data != nil {
			return p.Data(src.Get(), rng.Get())
		}
		if p.Static != nil {
			return *p.Static
		}
		return View{}
	}
	optOf := func() Option {
		key := src.Get()
		for _, o := range p.Sources {
			if o.Key == key {
				return o
			}
		}
		if len(p.Sources) > 0 {
			return p.Sources[0]
		}
		return Option{}
	}
	on := func(l Line) bool {
		for _, x := range vis.Get() {
			if x == l {
				return true
			}
		}
		return false
	}
	toggle := func(l Line) {
		state := map[Line]bool{Main: on(Main), Projected: on(Projected), Compare: on(Compare)}
		others := 0
		for k, v := range state {
			if k != l && v {
				others++
			}
		}
		if state[l] && others == 0 {
			return
		}
		next := make([]Line, 0, 3)
		for _, k := range []Line{Main, Projected, Compare} {
			if (k == l && !state[k]) || (k != l && state[k]) {
				next = append(next, k)
			}
		}
		vis.Set(next)
	}

	studio := t.Style == tokens.Studio
	panelRadius := t.RadiusIn
	if t.Style == tokens.Blueprint {
		panelRadius = 0
	}

	root := ui.Column().Style(s.Of(
		t.CardStyle(),
		s.Width(panelW), s.Padding(t.Space4), s.Gap(t.Space3),
		s.FontSize(13.5), s.ClipInset(s.Inset{}),
		s.Radius(panelRadius),
	))
	root.Children(func() {
		// Head: the quiet title, the picker, and the range switch.
		ui.Row().Style(s.Of(
			s.Width(s.Fill), s.Justify(s.SpaceBetween), s.Align(s.Center),
			s.Gap(t.Space3), s.PaddingBottom(t.Space4),
			s.BorderWidth(0, 0, 1, 0), s.BorderColor(alpha(t.Line, 0.5)),
		)).Children(func() {
			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(6), s.MinWidth(0))).Children(func() {
				ui.Text(p.Title).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13.5), s.TextColor(t.Muted), s.MaxLines(1))
				if len(p.Sources) > 0 {
					picker := ui.ButtonBase().Label(func() string {
						return "Project: " + optOf().Label
					}).Expanded(menu).OnClick(func() {
						menu.Set(!menu.Peek())
					}).Style(s.Of(
						s.Height(28), s.Padding(0, 5, 0, 8), s.Gap(6), s.Radius(t.RadiusSm),
						s.Background(s.Transparent), s.TextColor(t.FG), s.FontWeight(t.WeightMedium),
						s.Hover(s.Background(t.Row)),
						ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
					))
					picker.Children(func() {
						mark := func() string {
							o := optOf()
							if o.Mark != "" {
								return o.Mark
							}
							if o.Label != "" {
								return o.Label[:1]
							}
							return ""
						}
						ui.Box().Style(s.Of(
							s.Width(18), s.Height(18), s.Align(s.Center), s.Justify(s.Center),
							s.Radius(t.RadiusSm), s.TextColor(s.Hex("#ffffff")),
							s.FontSize(10.5), s.FontWeight(t.WeightMedium),
							s.Dynamic(func() s.Attr {
								return s.Of(s.Background(markColor(p.optionIndex(src.Get()))))
							}),
						)).Children(func() {
							ui.Text(mark)
						})
						ui.Text(func() string { return optOf().Label }).Style(s.FontSize(13.5), s.MaxLines(1))
						ui.Icon(glyphs.Get("chevron", studio)).Style(s.Width(12), s.Height(12), s.TextColor(t.Muted))
					})
				}
			})
			if len(p.Ranges) > 0 {
				labels := make([]string, len(p.Ranges))
				for i, r := range p.Ranges {
					labels[i] = r.Label
				}
				ui.Row().Style(s.Of(
					s.Background(t.Chip), s.Radius(t.RadiusField), s.Padding(2), s.Gap(2),
				)).Role(ui.RoleGroup).Label("Range").Children(func() {
					for i, r := range p.Ranges {
						i, r := i, r
						ui.ButtonBase().Label(r.Label).Role(ui.RoleToggleButton).Checked(func() bool {
							return rng.Get() == p.Ranges[i].Key
						}).OnClick(func() {
							rng.Set(p.Ranges[i].Key)
						}).Style(s.Of(
							s.Height(26), s.Padding(0, 9), s.Radius(t.RadiusField), s.FontSize(12),
							ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
							s.Dynamic(func() s.Attr {
								if rng.Get() == p.Ranges[i].Key {
									return s.Of(s.Background(t.Surface), s.TextColor(t.FG), t.ShadowAttr())
								}
								return s.Of(s.Background(s.Transparent), s.TextColor(t.Muted))
							}),
						)).Children(func() { ui.Text(r.Label) })
					}
				})
			}
		})

		// The picker's menu, inline under the head rather than a floating popover.
		ui.Show(menu, func() {
			ui.Column().Style(s.Of(
				s.Width(188), s.Padding(4), s.Gap(2),
				s.Background(t.Raised), s.Radius(t.RadiusField),
				s.Shadow(t.ShadowPops), s.BorderWidth(1), s.BorderColor(t.Line),
				ui.Animate(motion.Transition(t, "out", ui.Transition{Pose: true, Opacity: true})),
				s.Enter(s.Opacity(0), s.Y(6)), s.Exit(s.Opacity(0), s.Y(4)),
			)).Role(ui.RoleMenu).Label("Project").Children(func() {
				for i, o := range p.Sources {
					i, o := i, o
					ui.ButtonBase().Label(o.Label).OnClick(func() {
						src.Set(o.Key)
						menu.Set(false)
					}).Style(s.Of(
						s.Height(32), s.Padding(0, 8), s.Gap(t.Space2), s.Radius(t.RadiusSm),
						s.Background(s.Transparent), s.TextColor(t.FG), s.Justify(s.Start),
						s.Hover(s.Background(t.Row)),
						ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
					)).Children(func() {
						ui.Box().Style(s.Of(
							s.Width(18), s.Height(18), s.Align(s.Center), s.Justify(s.Center), s.Radius(t.RadiusSm),
							s.Background(markColor(i)), s.TextColor(s.Hex("#ffffff")), s.FontSize(10.5),
						)).Children(func() {
							m := o.Mark
							if m == "" && o.Label != "" {
								m = o.Label[:1]
							}
							ui.Text(m)
						})
						ui.Text(o.Label).Style(s.FontSize(13))
						ui.Box().Style(s.Grow(1))
						if src.Peek() == o.Key {
							ui.Icon(glyphs.Get("check", studio)).Style(s.Width(13), s.Height(13), s.TextColor(t.AccentMark))
						}
					})
				}
			})
		})

		// Plot: values on the left, the drawing and its axis on the right.
		ui.Row().Style(s.Of(s.Width(s.Fill), s.Align(s.Start), s.Gap(colGap))).Children(func() {
			ui.Column().Style(s.Of(s.Width(yLabels), s.Height(plotH), s.Justify(s.SpaceBetween), s.Padding(0))).Children(func() {
				ui.Dynamic(func() {
					v := viewOf()
					step, top := scaleOf(viewMax(v))
					n := int(top/step + 0.5)
					for j := 0; j <= n; j++ {
						ui.Text(p.formatAxis()(top - float32(j)*step)).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.FontSize(12), s.TextColor(t.Muted), s.TextAlign(s.End), s.Width(s.Fill), s.MaxLines(1),
						))
					}
				})
			})
			ui.Column().Style(s.Of(s.Width(plotW), s.Gap(t.Space2))).Children(func() {
				chart := ui.Box().Style(s.Of(
					s.Width(plotW), s.Height(plotH), s.Position(s.Relative),
				)).Focusable().FocusRing(true).Role(ui.RoleGroup).RoleDescription("line chart").Label(func() string {
					v := viewOf()
					each := v.Each
					if each == "" {
						each = p.PointName
					}
					if each == "" {
						each = "point"
					}
					what := v.What
					if what == "" {
						what = "the period so far against the period before"
					}
					name := optOf().Label
					if name == "" {
						name = p.Title
					}
					return fmt.Sprintf("%s on %s, %s, the rest projected. The arrow keys read each %s", p.Title, name, what, strings.ToLower(each))
				})
				chart.OnPointerMove(func(x, _ float32) {
					v := viewOf()
					n := len(v.Points) - 1
					if n < 0 {
						return
					}
					i := int(math.Round(float64(x / plotW * float32(n))))
					point.Set(clampInt(i, 0, n))
				}).OnHover(func(in bool) {
					if !in {
						point.Set(-1)
					}
				}).OnKey(func(k ui.KeyEvent) bool {
					v := viewOf()
					n := len(v.Points) - 1
					if n < 0 {
						return false
					}
					at := point.Peek()
					if at < 0 {
						at = clampInt(v.Now, 0, n)
					}
					switch k.Key {
					case ui.KeyLeft:
						point.Set(clampInt(at-1, 0, n))
						return true
					case ui.KeyRight:
						point.Set(clampInt(at+1, 0, n))
						return true
					case ui.KeyHome:
						point.Set(0)
						return true
					case ui.KeyEnd:
						point.Set(n)
						return true
					case ui.KeyEscape:
						point.Set(-1)
						return true
					}
					return false
				})
				chart.Children(func() {
					ui.Dynamic(func() {
						v := viewOf()
						ui.Image(chartSVG(t, v, p, on)).Style(s.Width(plotW), s.Height(plotH))
					})
					// The readout's guide, rings and card.
					ui.Dynamic(func() {
						i := point.Get()
						if i < 0 {
							return
						}
						v := viewOf()
						n := len(v.Points) - 1
						if n < 0 {
							return
						}
						i = clampInt(i, 0, n)
						x := float32(i) / float32(n) * plotW
						ui.Box().Style(s.Of(
							s.Position(s.Absolute), s.Left(x), s.Top(0), s.Width(1), s.Height(plotH),
							s.Background(alpha(t.FG, 0.38)),
							ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
						))
						mainOn := on(Main)
						projOn := on(Projected)
						cmpOn := on(Compare) && v.Compare != nil
						if mainOn || projOn {
							mv, isProj := mainAt(v, i)
							if (isProj && projOn) || (!isProj && mainOn) {
								ui.Box().Style(s.Of(
									s.Position(s.Absolute), s.Left(x-5), s.Top(yAt(v, mv)-5), s.Width(10), s.Height(10),
									s.Radius(t.RadiusPill), s.Background(t.Surface),
									s.BorderWidth(2), s.BorderColor(t.AccentMark),
								))
							}
						}
						if cmpOn && i < len(v.Compare.Values) {
							ui.Box().Style(s.Of(
								s.Position(s.Absolute), s.Left(x-5), s.Top(yAt(v, v.Compare.Values[i])-5), s.Width(10), s.Height(10),
								s.Radius(t.RadiusPill), s.Background(t.Surface),
								s.BorderWidth(2), s.BorderColor(compareColor(t)),
							))
						}
						// The card sits beside the guide, on the side with room.
						cardW := float32(172)
						left := x + 12
						if left+cardW > plotW {
							left = x - 12 - cardW
						}
						left = max32(0, min32(left, plotW-cardW))
						mv, isProj := mainAt(v, i)
						top := yAt(v, mv) - 32
						top = max32(0, min32(top, plotH-72))
						ui.Column().Style(s.Of(
							s.Position(s.Absolute), s.Left(left), s.Top(top), s.Width(cardW),
							s.Background(t.Raised), s.Radius(t.RadiusField), s.Shadow(t.ShadowPops),
							s.BorderWidth(1), s.BorderColor(t.Line), s.Overflow(s.Clip),
							ui.Animate(motion.Transition(t, "out", ui.Transition{Pose: true, Opacity: true})),
							s.Enter(s.Opacity(0), s.Y(6)), s.Exit(s.Opacity(0), s.Y(4)),
						)).Children(func() {
							if i < len(v.Points) {
								ui.Text(v.Points[i]).Style(s.Of(
									s.Padding(6, 10), s.FontSize(12), s.TextColor(t.Muted),
									s.BorderWidth(0, 0, 1, 0), s.BorderColor(alpha(t.Line, 0.5)),
								))
							}
							readoutRow := func(label string, value float32, color s.Color, dotted bool) {
								ui.Row().Style(s.Of(s.Padding(6, 10), s.Gap(t.Space2), s.Align(s.Center))).Children(func() {
									if dotted {
										ui.Row().Style(s.Of(s.Width(12), s.Gap(2), s.Align(s.Center))).Children(func() {
											for k := 0; k < 3; k++ {
												ui.Box().Style(s.Of(s.Width(2), s.Height(2), s.Radius(1), s.Background(color)))
											}
										})
									} else {
										ui.Box().Style(s.Of(s.Width(12), s.Height(2), s.Radius(1), s.Background(color)))
									}
									ui.Text(label).Style(s.Of(s.FontSize(12.5), s.TextColor(t.FG2), s.Grow(1), s.MaxLines(1)))
									ui.Text(p.format()(value)).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
										s.FontSize(12.5), s.TextColor(t.FG), s.TextAlign(s.End),
									))
								})
							}
							if (i <= v.Now && mainOn) || (isProj && projOn) {
								label := v.Main.Label
								if isProj {
									label = p.projectedLabel()
								}
								readoutRow(label, mv, t.AccentMark, isProj)
							}
							if cmpOn && i < len(v.Compare.Values) {
								readoutRow(v.Compare.Label, v.Compare.Values[i], compareColor(t), true)
							}
						})
					})
				})
				// Axis: the first and last points, and the selected point or Now.
				ui.Box().Style(s.Of(s.Width(plotW), s.Height(22), s.Position(s.Relative))).Children(func() {
					ui.Dynamic(func() {
						v := viewOf()
						n := len(v.Points) - 1
						i := point.Get()
						ticks := v.Ticks
						if len(ticks) == 0 {
							ticks = v.Points
						}
						if n < 0 || len(ticks) == 0 {
							return
						}
						ui.Text(ticks[0]).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.Position(s.Absolute), s.Left(0), s.Top(0), s.FontSize(12), s.TextColor(t.Muted), s.MaxLines(1),
						))
						ui.Text(ticks[n]).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.Position(s.Absolute), s.Right(0), s.Top(0), s.FontSize(12), s.TextColor(t.Muted), s.MaxLines(1),
						))
						label := p.nowLabel()
						at := clampInt(v.Now, 0, n)
						if i >= 0 {
							label = ticks[clampInt(i, 0, n)]
							at = clampInt(i, 0, n)
						}
						x := float32(at) / float32(n) * plotW
						ui.Text(label).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.Position(s.Absolute), s.Left(max32(0, min32(x-24, plotW-48))), s.Top(0),
							s.Width(48), s.TextAlign(s.Center), s.TextColor(t.AccentMark), s.FontSize(11), s.MaxLines(1),
						))
					})
				})
			})
		})

		// Legend: each line's toggle; one always stays on.
		ui.Row().Style(s.Of(s.Width(s.Fill), s.Gap(t.Space3), s.Align(s.Center), s.PaddingTop(t.Space1))).Children(func() {
			row := func(l Line, label func() string, color func() s.Color, dotted bool) {
				ui.ButtonBase().Label(label).Role(ui.RoleToggleButton).Checked(func() bool { return on(l) }).OnClick(func() { toggle(l) }).Style(s.Of(
					s.Height(24), s.Padding(0, 2), s.Gap(6), s.Background(s.Transparent),
					ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
					s.Dynamic(func() s.Attr {
						if on(l) {
							return s.Of(s.TextColor(t.FG2))
						}
						return s.Of(s.TextColor(t.Faint))
					}),
				)).Children(func() {
					if dotted {
						ui.Row().Style(s.Of(s.Width(12), s.Gap(2), s.Align(s.Center))).Children(func() {
							for k := 0; k < 3; k++ {
								ui.Box().Style(s.Dynamic(func() s.Attr {
									dot := s.Of(s.Width(2), s.Height(2), s.Radius(1))
									if on(l) {
										return s.Of(dot, s.Background(color()))
									}
									return s.Of(dot, s.Background(t.Faint))
								}))
							}
						})
					} else {
						ui.Box().Style(s.Dynamic(func() s.Attr {
							style := s.Of(s.Width(12), s.Height(2), s.Radius(1))
							if on(l) {
								return s.Of(style, s.Background(color()))
							}
							return s.Of(style, s.Background(t.Faint))
						}))
					}
					ui.Text(label).Style(s.FontSize(12))
				})
			}
			row(Main, func() string { return viewOf().Main.Label }, func() s.Color { return t.AccentMark }, false)
			row(Projected, func() string { return p.projectedLabel() }, func() s.Color { return t.AccentMark }, true)
			row(Compare, func() string {
				if v := viewOf(); v.Compare != nil {
					return v.Compare.Label
				}
				return ""
			}, func() s.Color { return compareColor(t) }, true)
		})
	})

	return root
}

// mainAt returns the value at i and whether it is the projected value: i
// itself up to now, otherwise the projection.
func mainAt(v View, i int) (float32, bool) {
	now := clampInt(v.Now, 0, len(v.Points)-1)
	if i <= now {
		if i < len(v.Main.Values) {
			return v.Main.Values[i], false
		}
		return 0, false
	}
	if p, ok := projectedAt(v, i); ok {
		return p, true
	}
	if now < len(v.Main.Values) {
		return v.Main.Values[now], false
	}
	return 0, false
}

// projectedAt gives the projected value at i, if there is one.
func projectedAt(v View, i int) (float32, bool) {
	n := len(v.Points) - 1
	now := clampInt(v.Now, 0, n)
	if now >= n || v.NoProjection || i <= now {
		return 0, false
	}
	if len(v.Projected) == n-now+1 {
		return v.Projected[i-now], true
	}
	if now < len(v.Main.Values) {
		if v.Compare != nil && now < len(v.Compare.Values) && v.Compare.Values[now] != 0 {
			return v.Main.Values[now] * v.Compare.Values[i] / v.Compare.Values[now], true
		}
		return v.Main.Values[now], true
	}
	return 0, false
}

func viewMax(v View) float32 {
	n := len(v.Points) - 1
	now := clampInt(v.Now, 0, n)
	var m float32
	for i, x := range v.Main.Values {
		if i <= now && x > m {
			m = x
		}
	}
	if v.Compare != nil {
		for _, x := range v.Compare.Values {
			if x > m {
				m = x
			}
		}
	}
	for i := now + 1; i <= n; i++ {
		if p, ok := projectedAt(v, i); ok && p > m {
			m = p
		}
	}
	return m
}

func yAt(v View, value float32) float32 {
	_, top := scaleOf(viewMax(v))
	if top <= 0 {
		return plotH
	}
	return plotH - value/top*plotH
}

func scaleOf(m float32) (step, top float32) {
	raw := m / 4
	if raw <= 0 {
		raw = 1
	}
	p := float32(math.Pow(10, math.Floor(math.Log10(float64(raw)))))
	step = 10 * p
	for _, k := range []float32{1, 2, 2.5, 5, 10} {
		if k*p >= raw {
			step = k * p
			break
		}
	}
	top = float32(math.Ceil(float64(m*1.04/step))) * step
	if top < step {
		top = step
	}
	return step, top
}

func chartSVG(t tokens.Theme, v View, p Props, on func(Line) bool) *ui.SVG {
	n := len(v.Points) - 1
	if n < 0 {
		n = 0
	}
	now := clampInt(v.Now, 0, n)
	xr := plotW
	x := func(i int) float32 {
		if n == 0 {
			return 0
		}
		return float32(i) / float32(n) * xr
	}
	_, top := scaleOf(viewMax(v))
	y := func(val float32) float32 {
		if top <= 0 {
			return plotH
		}
		return plotH - val/top*plotH
	}
	lineFrom := func(vals []float32, start int) string {
		var b strings.Builder
		for i, val := range vals {
			if i == 0 {
				fmt.Fprintf(&b, "M%.1f %.1f", x(start+i), y(val))
			} else {
				fmt.Fprintf(&b, "L%.1f %.1f", x(start+i), y(val))
			}
		}
		return b.String()
	}
	line := func(vals []float32) string { return lineFrom(vals, 0) }
	mainColor := css(t.AccentMark)
	cmpColor := css(compareColor(t))
	surface := css(t.Surface)
	lineColor := css(t.Line)

	var b strings.Builder
	fmt.Fprintf(&b, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %.0f %.0f" width="%.0f" height="%.0f">`, plotW, plotH, plotW, plotH)
	// Dashed vertical gridlines, about 40px apart.
	grid := v.Grid
	if len(grid) == 0 {
		grid = []int{1, 2, 3, 4, 6, 12}
	}
	k := grid[len(grid)-1]
	for _, g := range grid {
		if n > 0 && float32(g)*xr/float32(n) >= 40 {
			k = g
			break
		}
	}
	for i := 0; i <= n; i += k {
		fmt.Fprintf(&b, `<line x1="%.1f" y1="0" x2="%.1f" y2="%.0f" stroke="%s" stroke-width="1" stroke-dasharray="3 4"/>`, x(i)+0.5, x(i)+0.5, plotH, lineColor)
	}

	mainEnd := now
	if mainEnd >= len(v.Main.Values) {
		mainEnd = len(v.Main.Values) - 1
	}
	if on(Compare) && v.Compare != nil && len(v.Compare.Values) > 0 {
		b.WriteString(`<path d="` + line(v.Compare.Values) + `" fill="none" stroke="` + cmpColor + `" stroke-width="2" stroke-linecap="round" stroke-dasharray="0 5"/>`)
	}
	// Projection fill, then main fill, then the lines.
	if on(Projected) {
		if pv := projectedValues(v, n); len(pv) > 1 {
			d := lineFrom(pv, now)
			fmt.Fprintf(&b, `<path d="%sL%.1f %.0fL%.1f %.0fZ" fill="%s" fill-opacity="0.03"/>`, d, x(n), plotH, x(now), plotH, mainColor)
		}
	}
	if mainEnd >= 0 && on(Main) {
		d := line(v.Main.Values[:mainEnd+1])
		fmt.Fprintf(&b, `<path d="%sL%.1f %.0fL0 %.0fZ" fill="%s" fill-opacity="0.05"/>`, d, x(mainEnd), plotH, plotH, mainColor)
	}
	if on(Projected) {
		if pv := projectedValues(v, n); len(pv) > 1 {
			fmt.Fprintf(&b, `<path d="%s" fill="none" stroke="%s" stroke-width="2" stroke-linecap="round" stroke-dasharray="0 5"/>`, lineFrom(pv, now), mainColor)
		}
	}
	if mainEnd >= 0 && on(Main) {
		fmt.Fprintf(&b, `<path d="%s" fill="none" stroke="%s" stroke-width="2" stroke-linejoin="miter" stroke-miterlimit="8"/>`, line(v.Main.Values[:mainEnd+1]), mainColor)
	}
	// The open ring at now.
	if mainEnd >= 0 {
		fmt.Fprintf(&b, `<rect x="%.1f" y="%.1f" width="7" height="7" rx="1.5" fill="%s" stroke="%s" stroke-width="1.6"/>`, x(now)-3.5, y(v.Main.Values[mainEnd])-3.5, surface, mainColor)
	}
	b.WriteString(`</svg>`)
	return ui.MustParseSVG([]byte(b.String()))
}

func projectedValues(v View, n int) []float32 {
	now := clampInt(v.Now, 0, n)
	out := make([]float32, 0, n-now+1)
	for i := now; i <= n; i++ {
		if p, ok := projectedAt(v, i); ok {
			out = append(out, p)
		}
	}
	return out
}

// markColor is the picker mark's measured avatar colour, in source order:
// blue, violet, green, as upstream's --dm-av-b, --dm-av-l and --dm-av-m.
func markColor(i int) s.Color {
	switch i % 3 {
	case 1:
		return s.Hex("#834ff5")
	case 2:
		return s.Hex("#27cf86")
	default:
		return s.Hex("#126fe6")
	}
}

func compareColor(t tokens.Theme) s.Color {
	if t.Mode == tokens.Dark {
		return s.Hex("#9b7bff")
	}
	return s.Hex("#7c4dff")
}

func css(c s.Color) string { return fmt.Sprintf("#%02x%02x%02x", c.R, c.G, c.B) }

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func clampInt(v, lo, hi int) int {
	if v < lo {
		return lo
	}
	if v > hi {
		return hi
	}
	return v
}

func min32(a, b float32) float32 {
	if a < b {
		return a
	}
	return b
}

func max32(a, b float32) float32 {
	if a > b {
		return a
	}
	return b
}

// formatCount writes a whole number with thousands separators, like 1,240.
func formatCount(v float32) string {
	n := int64(math.Round(float64(v)))
	sign := ""
	if n < 0 {
		sign, n = "−", -n
	}
	digits := strconv.FormatInt(n, 10)
	var out strings.Builder
	for i, r := range digits {
		if i > 0 && (len(digits)-i)%3 == 0 {
			out.WriteByte(',')
		}
		out.WriteRune(r)
	}
	return sign + out.String()
}

// shortNumber writes a short number for the axis, like 1.5k.
func shortNumber(v float32) string {
	if v >= 1000 {
		k := v / 1000
		text := strconv.FormatFloat(float64(k), 'f', 1, 32)
		text = strings.TrimSuffix(text, ".0")
		return text + "k"
	}
	return strconv.FormatInt(int64(math.Round(float64(v))), 10)
}
