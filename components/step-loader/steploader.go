// Package steploader is the native port of DesignMe's StepLoader: named
// steps with a segmented progress track, one compact row and a fold that
// lists every step.
package steploader

import (
	"strconv"
	"time"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Glyph is the loader drawn beside the running step, as
// StepLoaderGlyph upstream.
type Glyph string

const (
	Radar Glyph = "radar"
	Dots  Glyph = "dots"
	Ring  Glyph = "ring"
	Bars  Glyph = "bars"
)

// Step is one named step. Done replaces Label once the step finishes.
type Step struct {
	Label string
	Done  string
}

// Live holds the values that may change after the view is made. A nil
// signal falls back to the corresponding static Props field.
type Live struct {
	Current *ui.Signal[int]
	Loader  *ui.Signal[Glyph]
	Steps   *ui.Signal[[]Step]
	Open    *ui.Signal[bool]
}

// Props is the static configuration of the step loader.
type Props struct {
	Steps   []Step
	Current int
	Loader  Glyph
	// DoneLabel is the row label once every step is done.
	DoneLabel    string
	Open         bool
	DefaultOpen  *bool // nil keeps upstream's false
	OnOpenChange func(bool)
	// Frozen pins the loaders and the entrance motion for static captures.
	// Live demos leave it false.
	Frozen bool
	Live   *Live
}

// New builds the step loader. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Loader == "" {
		p.Loader = Radar
	}
	if p.DoneLabel == "" {
		p.DoneLabel = "Ready for review"
	}
	open := false
	if p.DefaultOpen != nil {
		open = *p.DefaultOpen
	}
	if p.Open {
		open = true
	}
	openSig := (*ui.Signal[bool])(nil)
	if p.Live != nil {
		openSig = p.Live.Open
	}
	if openSig == nil {
		openSig = ui.NewSignal(open)
	}

	currentOf := func() int {
		if p.Live != nil && p.Live.Current != nil {
			return p.Live.Current.Get()
		}
		return p.Current
	}
	loaderOf := func() Glyph {
		if p.Live != nil && p.Live.Loader != nil {
			return p.Live.Loader.Get()
		}
		if p.Loader == "" {
			return Radar
		}
		return p.Loader
	}
	stepsOf := func() []Step {
		if p.Live != nil && p.Live.Steps != nil {
			return p.Live.Steps.Get()
		}
		return p.Steps
	}
	countOf := func() int { return len(stepsOf()) }
	doneOf := func() bool {
		n := countOf()
		return n > 0 && currentOf() >= n
	}
	atOf := func() int {
		n := countOf()
		if n == 0 {
			return 0
		}
		c := currentOf()
		if c < 0 {
			return 0
		}
		if c >= n {
			return n - 1
		}
		return c
	}
	indexOf := func(st Step) int {
		for i, cur := range stepsOf() {
			if cur == st {
				return i
			}
		}
		return 0
	}
	stateOf := func(st Step) int { // 0 upcoming, 1 running, 2 done
		n := countOf()
		i := indexOf(st)
		c := currentOf()
		if doneOf() || i < c {
			return 2
		}
		if i == c && i < n {
			return 1
		}
		return 0
	}

	studio := t.Style == tokens.Studio
	rowH := float32(40)
	rowFont := float32(13.5)
	gap := float32(10)
	lpad, rpad := float32(13), float32(14)
	if studio {
		rowH = 36
		rowFont = 13
		gap = 8
		lpad, rpad = 16, 16
	}

	root := ui.Box().Style(s.Of(
		tokens.Font(t, t.WeightRegular),
		s.Width(250), s.Align(s.Center), s.Gap(10),
	))
	root.Children(func() {
		ui.ButtonBase().Label("Toggle step list").Expanded(openSig).OnClick(func() {
			v := !openSig.Peek()
			openSig.Set(v)
			if p.OnOpenChange != nil {
				p.OnOpenChange(v)
			}
		}).Style(s.Of(
			tokens.Font(t, t.WeightRegular),
			s.Height(rowH), s.MinWidth(250), s.Gap(gap),
			s.Padding(0, rpad, 0, lpad),
			s.Radius(t.RadiusPill), s.Background(t.Surface), t.ShadowAttr(),
			s.FontSize(rowFont), s.TextColor(t.FG), s.Align(s.Center),
			s.Hover(s.Background(tokens.Mix(t.FG, t.Surface, 0.04))),
			s.Pressed(s.Background(t.Press)),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		)).Children(func() {
			ui.Box().Style(s.Of(
				s.Width(16), s.Height(16), s.Align(s.Center), s.Justify(s.Center),
				s.TextColor(func() s.Color {
					if doneOf() {
						return t.OKMark
					}
					if studio {
						return t.AccentMark
					}
					return t.FG
				}),
			)).Role(ui.RoleImage).Label(func() string {
				if doneOf() {
					return "Done mark"
				}
				return glyphTitle(loaderOf()) + " loader"
			}).Children(func() {
				ui.DynamicOn(func() string {
					if doneOf() {
						return "ok"
					}
					return string(loaderOf())
				}, func(kind string) {
					if kind == "ok" {
						ui.Icon(glyphs.Get("check", studio)).Style(s.Width(14), s.Height(14))
						return
					}
					if studio {
						loaderGlyph(t, Glyph(kind), t.AccentMark, p.Frozen)
					} else {
						loaderGlyph(t, Glyph(kind), t.FG, p.Frozen)
					}
				})
			})

			ui.Row().Style(s.Of(
				tokens.Font(t, t.WeightRegular),
				s.Grow(1), s.Align(s.Baseline), s.Gap(10), s.FontSize(rowFont),
			)).Children(func() {
				ui.Text(func() string {
					if doneOf() {
						return p.DoneLabel
					}
					steps := stepsOf()
					if len(steps) == 0 {
						return ""
					}
					return steps[atOf()].Label
				}).Style(tokens.Font(t, t.WeightRegular)).ContentTransition(ui.ContentTransition{
					Morph: true, Animation: motion.Animation(t, "in"),
				}).Style(s.Of(
					s.Grow(1), s.FontWeight(t.WeightRegular), s.TextColor(t.FG),
					s.MaxLines(1), s.NoWrap(true),
				))
				ui.Text(func() string {
					n := countOf()
					if n == 0 {
						return "0/0"
					}
					if doneOf() {
						return strconv.Itoa(n) + "/" + strconv.Itoa(n)
					}
					return strconv.Itoa(atOf()+1) + "/" + strconv.Itoa(n)
				}).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(12.5), s.TextColor(t.Muted), s.NoWrap(true),
				))
			})

			ui.Icon(glyphs.Get("chevron", studio)).Style(s.Of(
				s.Width(14), s.Height(14), s.TextColor(t.Muted),
				ui.Animate(motion.Transition(t, "fast", ui.Transition{Pose: true})),
				s.Dynamic(func() s.Attr {
					if openSig.Get() {
						return s.Rotate(180)
					}
					return s.Rotate(0)
				}),
			))
		})

		ui.DynamicOn(countOf, func(n int) {
			track := ui.Row().Style(s.Of(s.Width(250), s.Gap(4)))
			track.Role(ui.RoleProgress).Label("Step progress").Range(0, float64(n), func() float64 {
				if doneOf() {
					return float64(n)
				}
				return float64(atOf())
			}).Children(func() {
				for i := range n {
					i := i
					seg := ui.Box().Style(s.Of(
						s.Grow(1), s.Height(3), s.Radius(2),
						s.Background(func() s.Color {
							if studio {
								return t.Rail
							}
							return t.Line
						}()),
						s.Overflow(s.Clip),
					))
					seg.Children(func() {
						ui.Box().Style(s.Of(
							s.Height(s.Fill),
							ui.Animate(&ui.Transition{
								Animation: ui.Animation{Duration: 900 * time.Millisecond, Ease: motion.Ease(t)},
								Width:     true,
							}),
							s.Dynamic(func() s.Attr {
								switch {
								case doneOf() || i < currentOf():
									return s.Width(s.Percent(100))
								case i == currentOf():
									return s.Width(s.Percent(45))
								}
								return s.Width(s.Percent(0))
							}),
							s.Background(t.AccentMark), s.Radius(2),
						))
					})
				}
			})
		})

		ui.Show(openSig, func() {
			list := ui.Column().Style(s.Of(
				tokens.Font(t, t.WeightRegular),
				s.Width(250),
				s.Padding(10, 6), s.Margin(6, 0, 18, 0),
				s.Background(t.Surface), s.Radius(14*t.RK), t.ShadowAttr(),
			))
			if studio {
				list.Style(s.Of(
					s.Padding(8), s.Margin(8, 0, 16, 0),
					s.Background(t.Surface), s.Radius(t.RadiusCard), t.ShadowAttr(),
				))
			}
			list.Role(ui.RoleList)
			list.Children(func() {
				ui.For(stepsOf, func(st Step) string {
					return st.Label
				}, func(st Step) {
					rowAt(t, st, stateOf, loaderOf, p.Frozen)
				})
			})
		})
	})
	return root
}

func rowAt(t tokens.Theme, st Step, stateOf func(Step) int, loaderOf func() Glyph, frozen bool) {
	studio := t.Style == tokens.Studio
	rowStyle := s.Of(
		tokens.Font(t, t.WeightRegular),
		s.Gap(10), s.Align(s.Center), s.Padding(6, 8, 6, 7),
		s.FontSize(13),
		s.Dynamic(func() s.Attr {
			switch stateOf(st) {
			case 2:
				return s.TextColor(t.FG2)
			case 1:
				return s.TextColor(t.FG)
			}
			return s.TextColor(t.Muted)
		}),
	)
	if !frozen {
		rowStyle = s.Of(rowStyle,
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Opacity: true, Pose: true})),
			s.Enter(s.Opacity(0), s.Y(4)),
		)
	}
	row := ui.Row().Style(rowStyle)
	if studio {
		row.Style(s.Of(s.Gap(8), s.Padding(8), s.FixedLineHeight(20)))
	}
	row.Children(func() {
		ui.Box().Style(s.Of(
			s.Width(16), s.Height(16), s.NoShrink(true),
			s.Align(s.Center), s.Justify(s.Center),
			s.TextColor(func() s.Color {
				switch stateOf(st) {
				case 2:
					return t.OKMark
				case 1:
					if studio {
						return t.AccentMark
					}
					return t.FG
				}
				return t.Faint
			}),
		)).Children(func() {
			ui.DynamicOn(func() int { return stateOf(st) }, func(state int) {
				switch state {
				case 2:
					ui.Icon(glyphs.Get("check", studio)).Style(s.Width(12), s.Height(12))
				case 1:
					ui.DynamicOn(func() string { return string(loaderOf()) }, func(kind string) {
						if studio {
							loaderGlyph(t, Glyph(kind), t.AccentMark, frozen)
						} else {
							loaderGlyph(t, Glyph(kind), t.FG, frozen)
						}
					})
				default:
					ui.Icon(glyphs.Get("dot", studio)).Style(s.Width(6), s.Height(6))
				}
			})
		})
		ui.Text(func() string {
			if stateOf(st) == 2 && st.Done != "" {
				return st.Done
			}
			return st.Label
		}).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.Grow(1), s.MaxLines(1), s.NoWrap(true),
		))
	})
}

func glyphTitle(kind Glyph) string {
	switch kind {
	case Dots:
		return "Dots"
	case Ring:
		return "Ring"
	case Bars:
		return "Bars"
	}
	return "Radar"
}

func loaderGlyph(t tokens.Theme, kind Glyph, color s.Color, frozen bool) {
	switch kind {
	case Dots:
		glyphDots(t, color, frozen)
	case Ring:
		glyphRing(t, color, frozen)
	case Bars:
		glyphBars(t, color, frozen)
	default:
		glyphRadar(t, color, frozen)
	}
}

func glyphRadar(t tokens.Theme, color s.Color, frozen bool) {
	wrap := ui.Box().Style(s.Of(
		s.Width(16), s.Height(16), s.Position(s.Relative),
		s.Align(s.Center), s.Justify(s.Center),
	))
	wrap.Children(func() {
		group := ui.Box().Style(s.Of(s.Width(16), s.Height(16)))
		if !frozen {
			spin := ui.Keyframes([]ui.Keyframe{
				{Value: 0}, {At: 900 * time.Millisecond, Value: 360, Ease: ui.Linear},
			}, ui.KeyframeOptions{Repeat: ui.RepeatForever})
			group.Style(ui.LivePose(ui.AnimatedPose{Rotate: spin}))
		}
		group.Children(func() {
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Left(1.5), s.Top(1.5), s.Width(13), s.Height(13),
				s.Radius(t.RadiusPill), s.BorderWidth(1.3), s.BorderColor(color),
			))
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Right(0), s.Top(4.8), s.Width(4), s.Height(7),
				s.Background(t.Surface),
			))
		})
		ui.Box().Style(s.Of(
			s.Position(s.Absolute), s.Left(5.5), s.Top(5.5), s.Width(5), s.Height(5),
			s.Radius(t.RadiusPill), s.Background(color),
		))
	})
}

func glyphDots(t tokens.Theme, color s.Color, frozen bool) {
	wrap := ui.Box().Style(s.Of(s.Width(16), s.Height(16), s.Align(s.Center), s.Justify(s.Center)))
	wrap.Children(func() {
		group := ui.Box().Style(s.Of(s.Width(14), s.Height(14), s.Position(s.Relative)))
		if !frozen {
			turn := ui.Keyframes([]ui.Keyframe{
				{Value: 0}, {At: 1600 * time.Millisecond, Value: 90, Ease: motion.Ease(t)},
			}, ui.KeyframeOptions{Repeat: ui.RepeatForever})
			group.Style(ui.LivePose(ui.AnimatedPose{Rotate: turn}))
		}
		group.Children(func() {
			for i := range 4 {
				x, y := float32(3.6), float32(3.6)
				if i == 0 || i == 3 {
					x = -3.6
				}
				if i < 2 {
					y = -3.6
				}
				ui.Box().Style(s.Of(
					s.Position(s.Absolute), s.Left(7+x-1.7), s.Top(7+y-1.7),
					s.Width(3.4), s.Height(3.4), s.Radius(t.RadiusPill),
					s.Background(color),
				))
			}
		})
	})
}

func glyphRing(t tokens.Theme, color s.Color, frozen bool) {
	wrap := ui.Box().Style(s.Of(s.Width(16), s.Height(16), s.Align(s.Center), s.Justify(s.Center)))
	wrap.Children(func() {
		group := ui.Box().Style(s.Of(s.Width(12), s.Height(12), s.Position(s.Relative)))
		if !frozen {
			spin := ui.Keyframes([]ui.Keyframe{
				{Value: 0}, {At: 800 * time.Millisecond, Value: 360, Ease: ui.Linear},
			}, ui.KeyframeOptions{Repeat: ui.RepeatForever})
			group.Style(ui.LivePose(ui.AnimatedPose{Rotate: spin}))
		}
		group.Children(func() {
			ui.Box().Style(s.Of(
				s.Width(12), s.Height(12), s.Radius(t.RadiusPill),
				s.BorderWidth(1.5), s.BorderColor(color),
			))
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Right(-1), s.Top(3), s.Width(4), s.Height(6),
				s.Background(t.Surface),
			))
		})
	})
}

func glyphBars(t tokens.Theme, color s.Color, frozen bool) {
	wrap := ui.Box().Style(s.Of(s.Width(16), s.Height(16), s.Align(s.Center), s.Justify(s.Center)))
	wrap.Children(func() {
		row := ui.Row().Style(s.Of(s.Gap(2), s.Height(12), s.Align(s.Center)))
		row.Children(func() {
			for i := range 3 {
				opacity := float32(0.7)
				if i == 1 {
					opacity = 0.85
				} else if i == 2 {
					opacity = 1
				}
				bar := ui.Box().Style(s.Of(
					s.Width(2.5), s.Height(s.Fill), s.Radius(t.RadiusTiny),
					s.Background(color), s.Origin(0.5, 0.5),
				))
				if frozen {
					bar.Style(s.ScaleY(opacity))
				} else {
					pulse := ui.Keyframes([]ui.Keyframe{
						{Value: 0.35}, {At: 450 * time.Millisecond, Value: 1, Ease: ui.EaseInOut},
						{At: 900 * time.Millisecond, Value: 0.35, Ease: ui.EaseInOut},
					}, ui.KeyframeOptions{Repeat: ui.RepeatForever, Delay: time.Duration(i) * 150 * time.Millisecond})
					bar.Style(s.ScaleY(1), ui.LivePose(ui.AnimatedPose{Scale: pulse}))
				}
			}
		})
	})
}
