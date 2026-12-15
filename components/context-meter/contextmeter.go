// Package contextmeter is the native port of DesignMe's ContextMeter: a pill
// with a ring and the share of the context used opens a panel with one bar
// split by kind, a legend and Compact.
package contextmeter

import (
	"fmt"
	"math"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Tone is upstream's messageTone.
type Tone string

const (
	OK   Tone = "ok"
	Warn Tone = "warn"
)

// Part is one kind of thing in the context.
type Part struct {
	Key    string
	Label  string
	Tokens float64
	// Color is its colour in the bar and legend. The zero Color takes the
	// default palette: accent, violet, teal and neutral, in order.
	Color s.Color
	Items string
}

// Live holds values that may change after the view is made.
type Live struct {
	Parts     *ui.Signal[[]Part]
	Limit     *ui.Signal[float64]
	Message   *ui.Signal[string]
	Tone      *ui.Signal[Tone]
	Busy      *ui.Signal[bool]
	Compacted *ui.Signal[bool]
	Open      *ui.Signal[bool]
}

// Props is the static configuration of the meter.
type Props struct {
	Parts       []Part
	Limit       float64
	WarnAt      float32 // 0 means the upstream 0.85
	Message     string
	MessageTone Tone
	Busy        bool
	Compacted   bool
	Hint        string
	BusyHint    string
	Open        *bool
	DefaultOpen bool
	// OnOpenChange receives the pill's new state; with Live.Open nil the
	// meter keeps the state itself.
	OnOpenChange func(bool)
	OnCompact    func()
	OnUndo       func()
	Placement    string // "top" (default) or "bottom"
	Live         *Live
}

func (p Props) parts() []Part {
	if p.Live != nil && p.Live.Parts != nil {
		return p.Live.Parts.Get()
	}
	return p.Parts
}

func (p Props) limit() float64 {
	if p.Live != nil && p.Live.Limit != nil {
		return p.Live.Limit.Get()
	}
	if p.Limit <= 0 {
		return 1
	}
	return p.Limit
}

func (p Props) message() string {
	if p.Live != nil && p.Live.Message != nil {
		return p.Live.Message.Get()
	}
	return p.Message
}

func (p Props) tone() Tone {
	if p.Live != nil && p.Live.Tone != nil {
		return p.Live.Tone.Get()
	}
	if p.MessageTone == "" {
		return OK
	}
	return p.MessageTone
}

func (p Props) busy() bool {
	if p.Live != nil && p.Live.Busy != nil {
		return p.Live.Busy.Get()
	}
	return p.Busy
}

func (p Props) compacted() bool {
	if p.Live != nil && p.Live.Compacted != nil {
		return p.Live.Compacted.Get()
	}
	return p.Compacted
}

func palette(t tokens.Theme, i int) s.Color {
	switch i % 4 {
	case 0:
		return t.AccentMark
	case 1:
		if t.Mode == tokens.Dark {
			return s.Hex("#9b7bff")
		}
		return s.Hex("#7c4dff")
	case 2:
		if t.Mode == tokens.Dark {
			return s.Hex("#22cce8")
		}
		return s.Hex("#00a2bf")
	}
	return t.Muted
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func k(v float64) string { return fmt.Sprintf("%.1fk", v/1000) }

func strip(t tokens.Theme) s.Color {
	if t.Mode == tokens.Dark {
		return s.Hex("#181818")
	}
	return s.Hex("#fafafa")
}

func hoverRow(t tokens.Theme) s.Color {
	if t.Style == tokens.Studio {
		return t.Row
	}
	return alpha(t.FG, 0.05)
}

// New builds the meter. It runs once; later values arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.WarnAt <= 0 {
		p.WarnAt = 0.85
	}
	if p.Hint == "" {
		p.Hint = "Summarises older turns"
	}
	if p.BusyHint == "" {
		p.BusyHint = "Summarising older turns"
	}
	if p.MessageTone == "" {
		p.MessageTone = OK
	}

	openOf := func() bool {
		if p.Live != nil && p.Live.Open != nil {
			return p.Live.Open.Get()
		}
		return p.DefaultOpen
	}
	var openSig *ui.Signal[bool]
	if p.Live == nil || p.Live.Open == nil {
		initial := p.DefaultOpen
		if p.Open != nil {
			initial = *p.Open
		}
		openSig = ui.NewSignal(initial)
		openOf = openSig.Get
	}
	toggle := func() {
		next := !openOf()
		if openSig != nil {
			openSig.Set(next)
		}
		if p.OnOpenChange != nil {
			p.OnOpenChange(next)
		}
	}

	partsOf := p.parts
	totalOf := func() float64 {
		var sum float64
		for _, v := range partsOf() {
			sum += v.Tokens
		}
		return sum
	}
	pctOf := func() int { return int(math.Round(totalOf() / p.limit() * 100)) }
	hotOf := func() bool {
		return float32(pctOf()) >= float32(math.Round(float64(p.WarnAt*100)))
	}
	colorOf := func(v Part) s.Color {
		if v.Color != (s.Color{}) {
			return v.Color
		}
		for i, q := range partsOf() {
			if q.Key == v.Key {
				return palette(t, i)
			}
		}
		return t.Muted
	}
	compact := func() {
		if p.compacted() {
			if p.OnUndo != nil {
				p.OnUndo()
			}
			return
		}
		if p.OnCompact != nil {
			p.OnCompact()
		}
	}

	studio := t.Style == tokens.Studio
	rootStyle := s.Of(s.Width(s.Fill), s.MaxWidth(340), s.AlignSelf(s.Center), s.Align(s.Start), s.Gap(t.Space2))
	root := ui.Column().Style(rootStyle)

	// The ring: 20px rail with the filled arc, warning near the limit.
	ring := func() ui.Element {
		box := ui.Box().Style(s.Of(s.Width(20), s.Height(20), s.NoShrink(true)))
		var shown int
		var hot bool
		box.Draw(func(p *ui.Painter, r ui.Rect) {
			pct := float32(shown) / 100
			if pct > 1 {
				pct = 1
			}
			if pct < 0 {
				pct = 0
			}
			fill := t.AccentMark
			if hot {
				fill = t.WarnMark
			}
			// Upstream is an 18px SVG in a 20px box; inset the ring to 17.6.
			const inset = 1.2
			outer := ui.Rect{X: r.X + inset, Y: r.Y + inset, W: r.W - 2*inset, H: r.H - 2*inset}
			p.FillConicGradient(outer, ui.ConicGradient{
				Angle: -90,
				Stops: []ui.GradientStop{
					{Color: fill, At: 0},
					{Color: fill, At: pct},
					{Color: t.Rail, At: pct},
					{Color: t.Rail, At: 1},
				},
			}, outer.W/2)
			inner := ui.Rect{X: outer.X + 2.6, Y: outer.Y + 2.6, W: outer.W - 5.2, H: outer.H - 5.2}
			p.Fill(inner, t.Surface, inner.H/2)
		})
		ui.Watch(pctOf, func(v, _ int) { shown = v; box.Repaint() })
		ui.Watch(hotOf, func(v, _ bool) { hot = v; box.Repaint() })
		return box
	}

	toggleButton := func() ui.Element {
		btn := ui.ButtonBase().Label(func() string { return fmt.Sprintf("Context, %d%% used", pctOf()) })
		btnRadius := t.RadiusPill
		if t.Style == tokens.Blueprint {
			btnRadius = 0
		}
		btn.Style(s.Of(
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true, Pose: true})),
			s.Height(32), s.Padding(0, 10, 0, 7), s.Gap(t.Space2), s.Align(s.Center),
			s.Background(t.Surface), s.Radius(btnRadius), t.ShadowAttr(),
			s.FontSize(13), s.TextColor(t.FG2), s.Hover(s.Background(t.Row)),
		)).Expanded(openOf).OnClick(toggle)
		if studio {
			btn.Style(s.Of(s.Shadow(s.BoxShadow{Spread: 1, Color: t.Hair})))
		}
		btn.Children(func() {
			ring()
			ui.Text(func() string { return fmt.Sprintf("%d%%", pctOf()) }).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(13), s.TextColor(t.FG))
			ui.Text("of context used").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.TextColor(t.FG2))
			ui.Icon(glyphs.Get("chevron", studio)).Style(s.Width(12), s.Height(12), s.TextColor(t.Muted))
		})
		return btn
	}

	panel := func() ui.Element {
		panelStyle := s.Of(t.CardStyle(), s.Width(s.Fill))
		if studio {
			panelStyle = s.Of(t.CardStyle(), s.Width(s.Fill), s.Padding(0), s.Gap(0))
		} else {
			panelStyle = s.Of(panelStyle, s.Padding(t.Space4), s.Gap(t.Space3))
		}
		panelStyle = s.Of(panelStyle,
			ui.Animate(motion.Transition(t, "out", ui.Transition{Pose: true, Opacity: true})),
			s.Enter(s.Opacity(0), s.Y(6)), s.Exit(s.Opacity(0), s.Y(4)),
		)
		pop := ui.Column().Style(panelStyle).Role(ui.RoleRegion).Label("What fills the context")
		pop.Children(func() {
			// Head strip.
			headStyle := s.Of(s.Align(s.Baseline), s.Justify(s.SpaceBetween), s.Gap(t.Space3), s.FontSize(13), s.TextColor(t.Muted))
			if studio {
				headStyle = s.Of(headStyle, s.Padding(t.Space4+5, t.Space4), s.Background(strip(t)),
					s.BorderWidth(0, 0, 1, 0), s.BorderColor(t.Line), s.FontSize(12.5))
			}
			ui.Row().Style(headStyle).Children(func() {
				ui.Text("In context").Style(tokens.Font(t, t.WeightRegular))
				ui.Row().Style(s.Of(s.Gap(0))).Children(func() {
					ui.Text(func() string { return k(totalOf()) }).Style(tokens.Font(t, t.WeightMedium)).Style(s.TextColor(t.Muted))
					ui.Text(func() string { return fmt.Sprintf(" of %dk tokens", int(math.Round(p.limit()/1000))) }).Style(tokens.Font(t, t.WeightRegular))
				})
			})

			// One bar split by kind; the hovered part keeps full strength.
			barOuter := s.Of(s.Width(s.Fill))
			if studio {
				barOuter = s.Of(barOuter, s.Padding(t.Space4, t.Space4, 0, t.Space4))
			}
			barStyle := s.Of(s.Width(s.Fill), s.Height(8), s.Gap(2), s.Background(t.Rail), s.Radius(t.RadiusXs), s.Overflow(s.Clip))
			if studio {
				barStyle = s.Of(barStyle, s.Height(6), s.Radius(t.RadiusTiny))
			}
			ui.Box().Style(barOuter).Children(func() {
				ui.Row().Style(barStyle).Children(func() {
					ui.For(func() []Part { return partsOf() }, func(v Part) string { return v.Key }, func(v Part) {
						ui.Box().Style(s.Of(
							ui.Animate(motion.Transition(t, "fast", ui.Transition{Pose: true, Colors: true})),
							s.Height(s.Fill), s.NoShrink(true),
							s.Dynamic(func() s.Attr {
								return s.Of(s.Width(s.Percent(clamp(partsShare(v, p.limit())))), s.Background(colorOf(v)))
							}),
						))
					})
				})
			})

			// Legend: a row per part, with its items on hover.
			legStyle := s.Of(s.Width(s.Fill))
			if studio {
				legStyle = s.Of(legStyle, s.Margin(t.Space4-5, 8, 0, 8))
			} else {
				legStyle = s.Of(legStyle, s.Margin(-5, -t.Space2))
			}
			ui.Column().Style(legStyle).Children(func() {
				ui.For(func() []Part { return partsOf() }, func(v Part) string { return v.Key }, func(v Part) {
					row := ui.Row().Style(s.Of(
						ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
						s.Height(28), s.Padding(5, t.Space2), s.Gap(t.Space2), s.Align(s.Center),
						s.FontSize(13), s.TextColor(t.FG2), s.Radius(t.RadiusSm),
						s.Hover(s.Background(hoverRow(t))),
					))
					if v.Items != "" {
						row.Tooltip(v.Items)
					}
					row.Children(func() {
						ui.Box().Style(s.Of(
							s.Width(8), s.Height(8), s.Radius(t.RadiusTiny), s.NoShrink(true),
							s.Dynamic(func() s.Attr { return s.Background(colorOf(v)) }),
						))
						ui.Text(v.Label).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13))
						ui.Box().Style(s.Of(s.Grow(1)))
						ui.Text(func() string {
							for _, q := range partsOf() {
								if q.Key == v.Key {
									return k(q.Tokens)
								}
							}
							return k(v.Tokens)
						}).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.TextColor(t.FG))
					})
				})
			})

			// Message: warning notice or a plain done line.
			ui.Show(func() bool { return p.message() != "" }, func() {
				msgStyle := s.Of(s.Width(s.Fill), s.Padding(t.Space2, 10), s.Gap(t.Space2), s.Align(s.Start),
					s.FontSize(13), s.TextColor(t.FG), s.Radius(t.RadiusSm),
					s.Dynamic(func() s.Attr {
						if p.tone() == Warn {
							return s.Background(alpha(t.WarnBg, 0.45))
						}
						return s.Background(s.Transparent)
					}))
				ui.Row().Style(msgStyle).Role(ui.RoleStatus).Children(func() {
					ui.Show(func() bool { return p.tone() == Warn }, func() {
						ui.Icon(glyphs.Get("alert", false)).Style(s.Width(16), s.Height(16), s.TextColor(t.WarnMark))
					}, func() {
						ui.Icon(glyphs.Get("check", true)).Style(s.Width(12), s.Height(12), s.TextColor(t.OKMark), s.MarginTop(3))
					})
					ui.Text(func() string { return p.message() }).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13))
				})
			})

			// Foot: hint and Compact, Undo, or the compacting status.
			footStyle := s.Of(s.Width(s.Fill), s.Gap(10), s.Align(s.Center),
				s.PaddingTop(t.Space4), s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)))
			if studio {
				footStyle = s.Of(footStyle, s.MarginTop(11), s.Padding(t.Space4, t.Space4),
					s.Background(strip(t)), s.BorderColor(t.Line),
					s.Radius(0, 0, t.RadiusCard, t.RadiusCard))
			}
			ui.Row().Style(footStyle).Children(func() {
				ui.Text(func() string {
					if p.busy() {
						return p.BusyHint
					}
					return p.Hint
				}).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.Grow(1), s.MinWidth(0), s.FontSize(13), s.TextColor(t.Muted), s.MaxLines(1),
				))
				ui.Show(p.busy, func() {
					ui.Row().Style(s.Of(s.Height(28), s.Gap(6), s.Align(s.Center))).Role(ui.RoleStatus).Children(func() {
						ui.Spinner().Style(s.Width(12), s.Height(12), s.TextColor(t.AccentMark))
						ui.Text("Compacting…").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.TextColor(t.FG))
					})
				}, func() {
					btnStyle := s.Of(
						ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
						s.Height(28), s.NoShrink(true), s.Padding(0, 11), s.Radius(t.RadiusPill), s.FontSize(12.5),
						s.Background(t.Surface), s.TextColor(t.FG),
						s.BorderWidth(1), s.BorderColor(alpha(t.Line, 0.5)),
						s.Hover(s.Background(t.Row)),
					)
					if t.Style == tokens.Blueprint {
						btnStyle = s.Of(btnStyle, s.Radius(0))
					}
					if studio {
						btnStyle = s.Of(btnStyle, s.Background(t.Ink), s.TextColor(t.OnInk), s.BorderWidth(0),
							s.Hover(s.Background(t.FG2), s.TextColor(t.OnInk)))
					}
					btnStyle = s.Of(btnStyle, s.Dynamic(func() s.Attr {
						if p.tone() == Warn {
							return s.Of(s.Background(alpha(t.WarnBg, 0.45)), s.TextColor(t.Warn), s.BorderWidth(0),
								s.Hover(s.Background(t.WarnBg), s.TextColor(t.Warn)))
						}
						return s.Of()
					}))
					labelOf := func() string {
						if p.compacted() {
							return "Undo"
						}
						return "Compact"
					}
					btn := ui.ButtonBase().Style(tokens.Font(t, t.WeightMedium)).Label(labelOf).Style(btnStyle).OnClick(compact)
					btn.Children(func() { ui.Text(labelOf).Style(tokens.Font(t, t.WeightMedium)) })
				})
			})
		})
		return pop
	}

	root.Children(func() {
		if p.Placement == "bottom" {
			toggleButton()
		}
		ui.Show(openOf, func() { panel() })
		if p.Placement != "bottom" {
			toggleButton()
		}
	})
	return root
}

func partsShare(v Part, limit float64) float32 {
	if limit <= 0 {
		return 0
	}
	return float32(v.Tokens / limit * 100)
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
