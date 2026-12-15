// Package agentruntimeline is the native port of DesignMe's AgentRunTimeline:
// every model, tool and app step of an agent run as a Gantt bar on one time
// axis, with a playhead while the run is live and running totals below.
package agentruntimeline

import (
	"fmt"
	"math"
	"strings"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Kind is what a step is: the model thinking or writing, a tool, or an app.
type Kind string

const (
	Model Kind = "model"
	Tool  Kind = "tool"
	App   Kind = "app"
)

// Step is one bar on the axis.
type Step struct {
	Label    string
	Icon     string // a local icon name; "" draws the neutral step mark
	Brand    string // an app mark; drawn as a neutral app tile, never brand artwork
	Kind     Kind
	Start    float32 // seconds into the run
	Duration float32 // seconds
	Cost     float64 // dollars, 0 when the step has no cost
	Failed   bool
	Tag      string // the failed tag, "Failed" by default
	Note     string // added to the bar's tooltip
	Retry    bool   // a retry of the failed step just before it
}

// Stat is one footer figure once the run is done.
type Stat struct {
	Value string
	Label string
	Icon  string
}

// Live holds the values that may change after the view is made. A nil
// signal means the matching static Props field.
type Live struct {
	Time    *ui.Signal[float32]
	Running *ui.Signal[bool]
	Status  *ui.Signal[string]
}

// Props is the static configuration of the timeline.
type Props struct {
	Title      string
	Steps      []Step
	Time       float32 // seconds into the run
	Running    bool    // false once the run is over
	Span       float32 // seconds the axis covers; 0 rounds the end up to a multiple of 4
	Ticks      []float32
	Status     string
	Icon       string // the neutral mark in the head's tile; "bolt" by default
	Stats      []Stat
	KindLabels map[Kind]string
	Bare       bool
	Live       *Live
}

func (p Props) time() func() float32 {
	return func() float32 {
		if p.Live != nil && p.Live.Time != nil {
			return p.Live.Time.Get()
		}
		return p.Time
	}
}

func (p Props) running() func() bool {
	return func() bool {
		if p.Live != nil && p.Live.Running != nil {
			return p.Live.Running.Get()
		}
		return p.Running
	}
}

func (p Props) status() func() string {
	return func() string {
		if p.Live != nil && p.Live.Status != nil {
			return p.Live.Status.Get()
		}
		return p.Status
	}
}

var iconCache = map[string]*ui.SVG{}

// glyph draws a local icon. Brand marks are deliberately neutral: the port
// never copies an app's artwork.
func glyph(name string) *ui.SVG {
	if name == "" {
		name = "bolt"
	}
	if v, ok := iconCache[name]; ok {
		return v
	}
	paths := map[string]string{
		"bolt":    `<path d="M9 1.5 3.5 9H7l-1 5.5L12.5 7H9z"/>`,
		"brain":   `<circle cx="4.5" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="11.5" cy="8" r="1" fill="currentColor" stroke="none"/>`,
		"file":    `<path d="M4 2h5l3 3v9H4z"/><path d="M9 2v3h3M6 8h4M6 10.5h4"/>`,
		"edit":    `<path d="M3 13h3l7-7-3-3-7 7z"/><path d="M10 3.5 12.5 6"/>`,
		"term":    `<rect x="1.5" y="2.5" width="13" height="11" rx="2"/><path d="M4.5 6.5 7 8.5 4.5 10.5"/><path d="M8.5 10.5h3"/>`,
		"dollar":  `<path d="M8 2v12M11 4.5H6.5a2 2 0 0 0 0 4h3a2 2 0 0 1 0 4H5"/>`,
		"layers":  `<path d="M8 2 2 5.5 8 9l6-3.5zM2 8.5 8 12l6-3.5M2 11.5 8 15l6-3.5"/>`,
		"app":     `<rect x="2.5" y="2.5" width="11" height="11" rx="3"/><circle cx="8" cy="8" r="2" fill="currentColor" stroke="none"/>`,
		"dot":     `<circle cx="8" cy="8" r="2" fill="currentColor" stroke="none"/>`,
		"chevron": `<polyline points="4 6 8 10 12 6"/>`,
	}
	p, ok := paths[name]
	if !ok {
		switch name {
		case "refresh":
			return glyphs.Get("refresh", false)
		case "check":
			return glyphs.Get("check", false)
		case "clock":
			return glyphs.Get("clock", false)
		}
		p = paths["bolt"]
	}
	data := []byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">` + p + `</svg>`)
	iconCache[name] = ui.MustParseSVG(data)
	return iconCache[name]
}

func stepIcon(name string, brand bool) *ui.SVG {
	if brand {
		return glyph("app")
	}
	return glyph(name)
}

// palette returns the kind's bar, text and tint colours. The chart colours
// are the upstream CSS variables that tokens do not expose.
func kindColors(t tokens.Theme, k Kind) (bar, text, tint s.Color) {
	dark := t.Mode == tokens.Dark
	var c2, c4, c6 s.Color
	var pl, plbg, pt, ptbg, pp, ppbg s.Color
	if dark {
		c2, c4, c6 = s.Hex("#9b7bff"), s.Hex("#ffa033"), s.Hex("#22cce8")
		pl, plbg, pt, ptbg, pp, ppbg = s.Hex("#c0b6fd"), s.Hex("#302a4f"), s.Hex("#21dce2"), s.Hex("#05373c"), s.Hex("#fdab81"), s.Hex("#472806")
	} else {
		c2, c4, c6 = s.Hex("#7c4dff"), s.Hex("#f76700"), s.Hex("#00a2bf")
		pl, plbg, pt, ptbg, pp, ppbg = s.Hex("#7314fa"), s.Hex("#eae8fe"), s.Hex("#0c7679"), s.Hex("#c5f6fb"), s.Hex("#ab4d0a"), s.Hex("#fee6d3")
	}
	switch k {
	case Model:
		return c2, pl, plbg
	case Tool:
		return tokens.Mix(c6, pt, 0.7), pt, ptbg
	case App:
		return tokens.Mix(c4, pp, 0.75), pp, ppbg
	}
	return t.AccentMark, t.FG2, t.Chip
}

func kindName(k Kind, labels map[Kind]string) string {
	if labels != nil {
		if v, ok := labels[k]; ok && v != "" {
			return v
		}
	}
	return map[Kind]string{Model: "Model", Tool: "Tools", App: "Apps"}[k]
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func tileRadius(t tokens.Theme, base float32) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	return base
}

func pct(v float32) s.Length {
	switch {
	case v < 0:
		return s.Percent(0)
	case v > 100:
		return s.Percent(100)
	}
	return s.Percent(v)
}

func secs(v float32) string {
	return strings.TrimSuffix(fmt.Sprintf("%.1f", v), ".0")
}

func dur(v float32) string { return fmt.Sprintf("%.1fs", v) }

// New builds the timeline. It runs once; the live values arrive through
// Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Icon == "" {
		p.Icon = "bolt"
	}
	end := float32(0)
	hasCost, hasRetry := false, false
	for _, st := range p.Steps {
		if e := st.Start + st.Duration; e > end {
			end = e
		}
		if st.Cost != 0 {
			hasCost = true
		}
		if st.Failed {
			hasRetry = true
		}
	}
	span := p.Span
	if span <= 0 {
		span = max(4, float32(math.Ceil(float64(end)/4))*4)
	}
	ticks := p.Ticks
	if len(ticks) == 0 {
		ticks = []float32{0, span / 4, span / 2, span * 3 / 4, span}
	}

	timeOf, runningOf, statusOf := p.time(), p.running(), p.status()

	rootStyle := s.Of(s.Width(440), s.AlignSelf(s.Center), s.Padding(t.Space4), s.FontSize(13), s.TextColor(t.FG), s.Position(s.Relative))
	if !p.Bare {
		rootStyle = s.Of(rootStyle, t.CardStyle())
	}
	root := ui.Column().Style(rootStyle)

	// Header: neutral tile, title and live line, state tag. The tag is a
	// tinted pill with the spinner while running and a check when done;
	// Blueprint uppercases its words.
	stateTag := func() ui.Element {
		row := ui.Row().Style(s.Of(s.Height(20), s.Padding(0, 7), s.Gap(5), s.Radius(t.RadiusTag), s.Align(s.Center), s.NoShrink(true)))
		row.Style(s.Dynamic(func() s.Attr {
			if runningOf() {
				if t.Style == tokens.Blueprint {
					return s.Of(s.Background(t.OKBg), s.TextColor(t.OK))
				}
				return s.Of(s.Background(t.AccentBG), s.TextColor(t.AccentFG))
			}
			return s.Of(s.Background(t.OKBg), s.TextColor(t.OK))
		}))
		row.Children(func() {
			ui.Show(runningOf, func() {
				col := t.AccentMark
				if t.Style == tokens.Blueprint {
					col = t.OKMark
				}
				ui.Spinner().Style(s.Width(9), s.Height(9), s.TextColor(col))
			}, func() {
				ui.Icon(glyph("check")).Style(s.Width(10), s.Height(10), s.TextColor(t.OKMark))
			})
			ui.Text(func() string {
				word := "Done"
				if runningOf() {
					word = "Running"
				}
				if t.Style == tokens.Blueprint {
					return strings.ToUpper(word)
				}
				return word
			}).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(11.5))
		})
		return row
	}

	root.Children(func() {
		ui.Row().Style(s.Of(s.Gap(6), s.Align(s.Center))).Children(func() {
			ui.Box().Style(s.Of(
				s.Width(22), s.Height(22), s.Radius(tileRadius(t, 7*t.RK)), s.Align(s.Center), s.Justify(s.Center),
				s.Background(t.Chip), s.TextColor(t.FG2),
			)).Children(func() {
				ui.Icon(stepIcon(p.Icon, false)).Style(s.Width(13), s.Height(13))
			})
			ui.Column().Style(s.Of(s.Grow(1), s.MinWidth(0))).Children(func() {
				ui.Text(p.Title).Style(tokens.Font(t, t.WeightSemibold)).Style(s.Of(s.FontSize(15.5), s.MaxLines(1)))
				ui.Text(func() string { return lineOf(p, timeOf, runningOf, statusOf, end) }).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(13.5), s.MaxLines(1), s.Dynamic(func() s.Attr {
						if runningOf() {
							return s.TextColor(t.FG)
						}
						return s.TextColor(t.Muted)
					}),
				))
			})
			stateTag()
		})

		// The key names each kind and totals its live time.
		var kinds []Kind
		for _, k := range []Kind{Model, Tool, App} {
			for _, st := range p.Steps {
				if st.Kind == k {
					kinds = append(kinds, k)
					break
				}
			}
		}
		if len(kinds) > 0 {
			ui.Row().Role(ui.RoleList).Label("Time by kind of step").Style(s.Of(s.Wrap(true), s.GapX(t.Space4), s.GapY(2), s.Margin(10, 0, 0, 30))).Children(func() {
				for _, k := range kinds {
					k := k
					bar, _, _ := kindColors(t, k)
					ui.Row().Role(ui.RoleListItem).Style(s.Of(
						ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
						s.Gap(6), s.Align(s.Center), s.Padding(1, 5), s.Radius(t.RadiusSm),
						s.Hover(s.Background(t.Row)),
					)).Children(func() {
						ui.Box().Style(s.Of(s.Width(8), s.Height(8), s.Radius(t.RadiusTiny), s.Background(bar)))
						ui.Text(kindName(k, p.KindLabels)).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.Muted)))
						ui.Text(func() string {
							var sum float32
							for _, st := range p.Steps {
								if st.Kind == k {
									sum += ranOf(st, timeOf(), runningOf())
								}
							}
							return dur(sum)
						}).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(12), s.TextColor(t.FG2)))
					})
				}
			})
		}

		// Axis and bars.
		ui.Column().Style(s.Of(s.MarginTop(t.Space3))).Children(func() {
			ui.Row().Style(s.Of(s.Height(20), s.Align(s.Center))).Children(func() {
				ui.Box().Style(s.Of(s.Width(176), s.NoShrink(true)))
				ui.Box().Style(s.Of(s.Grow(1), s.Height(16), s.Position(s.Relative))).Children(func() {
					for _, tick := range ticks {
						tick := tick
						ui.Text(secs(tick) + "s").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.Position(s.Absolute), s.Top(0), s.FontSize(11), s.TextColor(t.Muted),
							s.Dynamic(func() s.Attr {
								head := headOf(timeOf(), runningOf(), end)
								if float32(math.Abs(float64(tick-head))) < span*0.13 {
									return s.Opacity(0)
								}
								return s.Of(s.Left(pct(clamp(tick/span*100))), s.Opacity(1))
							}),
						))
					}
					// The playhead's time sits on the axis above its line.
					ui.Box().Style(s.Of(
						s.Position(s.Absolute), s.Top(0), s.Height(16), s.Padding(0, 4),
						s.MarginLeft(-18), s.Align(s.Center), s.Gap(3), s.Radius(t.RadiusTiny), s.NoShrink(true),
						s.Dynamic(func() s.Attr {
							col, fg := t.Accent, t.OnAccent
							if !runningOf() {
								col, fg = t.OKBg, t.OK
							}
							return s.Of(
								s.Background(col), s.TextColor(fg),
								s.Left(pct(clamp(headOf(timeOf(), runningOf(), end)/span*100))),
							)
						}),
					)).Children(func() {
						ui.Show(func() bool { return !runningOf() }, func() {
							ui.Icon(glyph("check")).Style(s.Width(9), s.Height(9))
						})
						ui.Text(func() string { return dur(headOf(timeOf(), runningOf(), end)) }).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(10))
					})
				})
				ui.Box().Style(s.Of(s.Width(44), s.NoShrink(true)))
			})

			for i, st := range p.Steps {
				st := st
				prev := Step{}
				if i > 0 {
					prev = p.Steps[i-1]
				}
				ui.Row().Style(s.Of(
					ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
					s.Height(32), s.Align(s.Center), s.Margin(0, -6), s.Padding(0, 6), s.Radius(t.RadiusSm),
					s.Hover(s.Background(t.Row)),
					s.Dynamic(func() s.Attr {
						if runningOf() && stateOf(t, st, timeOf(), runningOf()) == live {
							return s.Background(alpha(t.Accent, 0.06))
						}
						return s.Attr{}
					}),
				)).Children(func() {
					// Label column.
					ui.Row().Style(s.Of(s.Width(176), s.NoShrink(true), s.PaddingRight(t.Space3), s.Align(s.Center))).Children(func() {
						_, text, tint := kindColors(t, st.Kind)
						tileBg, tileFG := tint, text
						if st.Kind == App {
							tileBg, tileFG = t.Surface, t.FG
						}
						ui.Box().Style(s.Of(
							s.Width(30), s.Height(30), s.Radius(tileRadius(t, 9*t.RK)), s.Align(s.Center), s.Justify(s.Center),
							s.Background(tileBg), s.TextColor(tileFG), s.NoShrink(true),
							s.Dynamic(func() s.Attr {
								if !runningOf() && stateOf(t, st, timeOf(), runningOf()) == wait {
									return s.Opacity(0.45)
								}
								return s.Opacity(1)
							}),
						)).Children(func() {
							ui.Icon(stepIcon(st.Icon, st.Brand != "")).Style(s.Width(13), s.Height(13))
						})
						ui.Text(st.Label).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.FontSize(14), s.MaxLines(1), s.Grow(1),
							s.Dynamic(func() s.Attr {
								if runningOf() && stateOf(t, st, timeOf(), runningOf()) == wait {
									return s.TextColor(t.Muted)
								}
								if runningOf() && stateOf(t, st, timeOf(), runningOf()) == live {
									return s.TextColor(t.FG)
								}
								return s.TextColor(t.FG2)
							}),
						))
						ui.Show(func() bool { return st.Failed && stateOf(t, st, timeOf(), runningOf()) == failed }, func() {
							ui.Text(func() string {
								if st.Tag != "" {
									return st.Tag
								}
								return "Failed"
							}).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
								s.FontSize(10.5), s.Padding(1, 5), s.Radius(t.RadiusTag),
								s.Background(t.BadBg), s.TextColor(t.Bad), s.NoShrink(true),
							))
						})
					})

					// Lane: hairline quarters, passed wash, retry link, bar and playhead.
					lane := ui.Box().Style(s.Of(s.Grow(1), s.Height(32), s.Position(s.Relative)))
					lane.Children(func() {
						for _, q := range []float32{25, 50, 75} {
							ui.Box().Style(s.Of(s.Position(s.Absolute), s.Top(0), s.Bottom(0), s.Width(1), s.Left(pct(q)), s.Background(alpha(t.Line, 0.5))))
						}
						ui.Box().Style(s.Of(
							s.Position(s.Absolute), s.Top(0), s.Bottom(0), s.Left(0),
							s.Background(alpha(t.Accent, 0.07)),
							s.Dynamic(func() s.Attr { return s.Width(pct(clamp(headOf(timeOf(), runningOf(), end) / span * 100))) }),
						))
						if st.Retry && prev.Failed {
							left := (prev.Start + prev.Duration) / span * 100
							width := (st.Start - prev.Start - prev.Duration) / span * 100
							ui.Box().Style(s.Of(
								s.Position(s.Absolute), s.Top(-9), s.Height(25),
								s.Left(pct(left)), s.Width(pct(width)),
								s.BorderWidth(0, 0, 1, 1), s.BorderColor(t.WarnMark), s.BorderStyle(s.Dashed),
								s.Dynamic(func() s.Attr {
									if stateOf(t, st, timeOf(), runningOf()) == wait {
										return s.Opacity(0)
									}
									return s.Opacity(1)
								}),
							))
						}
						bar, _, _ := kindColors(t, st.Kind)
						tip := st.Label + ": " + dur(st.Duration)
						if st.Cost != 0 {
							tip += fmt.Sprintf(", $%.2f", st.Cost)
						}
						if st.Note != "" {
							tip += ", " + st.Note
						}
						lane.Children(func() {
							ui.Box().Style(s.Of(
								s.Position(s.Absolute), s.Top(9), s.Height(14), s.Radius(t.RadiusTiny),
								s.Dynamic(func() s.Attr {
									cur := stateOf(t, st, timeOf(), runningOf())
									bg := bar
									if st.Failed && cur == failed {
										bg = t.BadMark
									}
									base := s.Of(
										s.Left(pct(clamp(st.Start/span*100))),
										s.Width(pct(clamp(barOf(st, timeOf(), runningOf())/span*100))),
										s.Background(bg),
									)
									if t.Style == tokens.Blueprint && cur == live {
										return s.Of(base, ui.GradientFill(ui.Stripes{
											Color: tokens.Mix(bg, t.Surface, 0.5), Width: 2, Gap: 2, Angle: 135,
										}))
									}
									return base
								}),
							)).Tooltip(tip)
						})

						ui.Box().Style(s.Of(
							s.Position(s.Absolute), s.Top(0), s.Bottom(0), s.Width(1.5),
							s.Dynamic(func() s.Attr {
								col := t.AccentMark
								if !runningOf() {
									col = t.OKMark
								}
								return s.Of(s.Left(pct(clamp(headOf(timeOf(), runningOf(), end)/span*100))), s.Background(col))
							}),
						))
					})

					ui.Text(func() string {
						if stateOf(t, st, timeOf(), runningOf()) == wait {
							return ""
						}
						return dur(ranOf(st, timeOf(), runningOf()))
					}).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
						s.Width(44), s.NoShrink(true), s.FontSize(12), s.TextAlign(s.End),
						s.Dynamic(func() s.Attr {
							switch stateOf(t, st, timeOf(), runningOf()) {
							case live:
								return s.TextColor(kindText(t, st.Kind))
							case failed:
								return s.TextColor(t.Bad)
							case done:
								return s.TextColor(t.FG2)
							}
							return s.TextColor(t.Muted)
						}),
					))
				})
			}

		})

		// Footer figures count with the playhead.
		ui.Row().Style(s.Of(
			s.Wrap(true), s.GapX(t.Space5), s.GapY(t.Space2), s.MarginTop(t.Space3),
			s.PaddingTop(t.Space4), s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)),
		)).Children(func() {
			figures := func() []Stat {
				if !runningOf() && len(p.Stats) > 0 {
					return p.Stats
				}
				total := headOf(timeOf(), runningOf(), end)
				cost := 0.0
				n := 0
				retries := 0
				for _, st := range p.Steps {
					if timeOf() >= st.Start || !runningOf() {
						n++
					}
					if st.Cost != 0 {
						cost += st.Cost * float64(ranOf(st, timeOf(), runningOf())) / float64(max(st.Duration, 1))
					}
					if st.Failed && (!runningOf() || timeOf() >= st.Start+st.Duration) {
						retries++
					}
				}
				out := []Stat{{Value: dur(total), Label: "total", Icon: "clock"}}
				if hasCost {
					out = append(out, Stat{Value: fmt.Sprintf("$%.2f", cost), Label: "cost", Icon: "dollar"})
				}
				stepsLabel := "steps"
				if n == 1 {
					stepsLabel = "step"
				}
				out = append(out, Stat{Value: fmt.Sprint(n), Label: stepsLabel, Icon: "layers"})
				if hasRetry {
					retryLabel := "retries"
					if retries == 1 {
						retryLabel = "retry"
					}
					out = append(out, Stat{Value: fmt.Sprint(retries), Label: retryLabel, Icon: "refresh"})
				}
				return out
			}
			ui.Dynamic(func() {
				for _, f := range figures() {
					ui.Row().Style(s.Of(s.Gap(6), s.Align(s.Center))).Children(func() {
						ui.Icon(glyph(f.Icon)).Style(s.Width(12), s.Height(12), s.TextColor(t.Muted))
						ui.Text(f.Value).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(t.FG))
						ui.Text(f.Label).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.Muted))
					})
				}
			})
		})
	})
	return root
}

type stepState uint8

const (
	wait stepState = iota
	live
	done
	failed
)

func stateOf(t tokens.Theme, st Step, now float32, running bool) stepState {
	if running && now < st.Start {
		return wait
	}
	if running && now < st.Start+st.Duration {
		return live
	}
	if st.Failed {
		return failed
	}
	return done
}

func headOf(now float32, running bool, end float32) float32 {
	if !running {
		return end
	}
	return max(0, now)
}

func ranOf(st Step, now float32, running bool) float32 {
	if !running {
		return st.Duration
	}
	return max(0, min(st.Duration, now-st.Start))
}

func barOf(st Step, now float32, running bool) float32 {
	return ranOf(st, now, running)
}

func lineOf(p Props, now func() float32, running func() bool, status func() string, end float32) string {
	if !running() {
		if s := status(); s != "" {
			return s
		}
		var names []string
		for _, st := range p.Steps {
			if st.Start+st.Duration >= end-0.001 {
				names = append(names, st.Label)
			}
		}
		return strings.Join(names, ", ")
	}
	if s := status(); s != "" {
		return s
	}
	var names []string
	t := now()
	for _, st := range p.Steps {
		if t >= st.Start && t < st.Start+st.Duration {
			names = append(names, st.Label)
		}
	}
	if len(names) > 0 {
		return strings.Join(names, ", ")
	}
	var last string
	for _, st := range p.Steps {
		if t >= st.Start+st.Duration {
			last = st.Label
		}
	}
	if last != "" {
		return last
	}
	return "Starting"
}

func kindText(t tokens.Theme, k Kind) s.Color {
	_, text, _ := kindColors(t, k)
	return text
}

func clamp(v float32) float32 {
	if v < 0 {
		return 0
	}
	if v > 100 {
		return 100
	}
	return v
}
