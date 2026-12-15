// Package statuspill is the native port of DesignMe's StatusPill: one live
// line for what the agent is doing now, as a pill or as a bar with a track.
package statuspill

import (
	"time"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// State picks the glyph and color, as StatusPillState upstream.
type State string

const (
	Idle     State = "idle"
	Thinking State = "thinking"
	Reading  State = "reading"
	Working  State = "working"
	Waiting  State = "waiting"
	Done     State = "done"
)

// Variant is the upstream pill or bar shape.
type Variant string

const (
	Pill Variant = "pill"
	Bar  Variant = "bar"
)

// File is the small file chip after the label.
type File struct {
	Name string
	Type string
}

// Action is the button at the end of a line that needs the person.
type Action struct {
	Label   string
	OnClick func()
}

// Live holds the values that may change after the view is made. Every field
// is optional; a nil signal means the corresponding static Props field.
type Live struct {
	Variant  *ui.Signal[Variant]
	State    *ui.Signal[State]
	Label    *ui.Signal[string]
	Meta     *ui.Signal[string]
	Progress *ui.Signal[float32] // percent, 0..100
	Disabled *ui.Signal[bool]
}

// Props is the static configuration of the status line.
type Props struct {
	Variant  Variant
	State    State
	Label    string
	Meta     string
	File     *File
	Action   *Action
	Progress float32
	Disabled bool
	// NoShimmer keeps the static export free of the moving highlight band.
	// Motion proofs construct Props without it, so the sweep still animates.
	NoShimmer bool
	Live      *Live
}

func isLive(st State) bool {
	return st == Thinking || st == Reading || st == Working
}

func (p Props) state() func() State {
	return func() State {
		if p.Live != nil && p.Live.State != nil {
			return p.Live.State.Get()
		}
		return p.State
	}
}

func (p Props) label() func() string {
	return func() string {
		if p.Live != nil && p.Live.Label != nil {
			return p.Live.Label.Get()
		}
		return p.Label
	}
}

func (p Props) meta() func() string {
	return func() string {
		if p.Live != nil && p.Live.Meta != nil {
			return p.Live.Meta.Get()
		}
		return p.Meta
	}
}

func (p Props) progress() func() float32 {
	return func() float32 {
		if p.Live != nil && p.Live.Progress != nil {
			return p.Live.Progress.Get()
		}
		return p.Progress
	}
}

var shimmerFrames = []ui.Keyframe{{Value: 0.58}, {At: 900 * time.Millisecond, Value: 1}}

// New builds the status line. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Variant == "" {
		p.Variant = Pill
	}
	if p.State == "" {
		p.State = Idle
	}

	variantOf := func() Variant {
		if p.Live != nil && p.Live.Variant != nil {
			return p.Live.Variant.Get()
		}
		return p.Variant
	}
	barOf := func() bool { return variantOf() == Bar }
	stateOf := p.state()
	labelOf := p.label()
	metaOf := p.meta()
	progressOf := p.progress()

	studio := t.Style == tokens.Studio
	rowH := float32(18)
	if p.Action != nil {
		rowH = 28
	}
	pillH := float32(40)
	gap := float32(9)
	leftPad, rightPad := float32(14), float32(6)
	fontSize := float32(13.5)
	shadow := t.ShadowAttr()
	if t.Style == tokens.Blueprint {
		// Blueprint replaces every shadow with a hairline outline.
		shadow = s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.Line, 0.5)})
	}
	if studio {
		pillH = 36
		gap = 8
		leftPad, rightPad = 13, 4
		fontSize = 13
		// Studio's pill is a hairline card with a short shadow (upstream
		// 0 0 0 1px rgba(0,0,0,.035) in light, .05 in dark).
		hair := s.RGBA(0, 0, 0, 0.035)
		if t.Mode == tokens.Dark {
			hair = s.RGBA(255, 255, 255, 0.05)
		}
		shadow = s.Shadow(
			s.BoxShadow{Spread: 1, Color: hair},
			s.BoxShadow{Y: 1, Blur: 1, Color: s.RGBA(0, 0, 0, 0.04)},
			s.BoxShadow{Y: 2, Blur: 10, Spread: -4, Color: s.RGBA(0, 0, 0, 0.12)},
		)
	}
	base := s.Of(
		ui.Animate(motion.Transition(t, "base", ui.Transition{Width: true, Height: true, Colors: true, Radius: true})),
		s.Background(t.Surface),
		shadow,
		s.FontSize(fontSize),
		s.NoWrap(true),
	)

	shape := s.Dynamic(func() s.Attr {
		if barOf() {
			return s.Of(s.Width(300), s.Height(rowH+45), s.Radius(t.RadiusCard))
		}
		if t.Style == tokens.Blueprint {
			return s.Of(s.Height(pillH), s.Radius(0))
		}
		return s.Of(s.Height(pillH), s.Radius(t.RadiusPill))
	})

	rowStyle := s.Of(s.Align(s.Center), s.Gap(gap), s.Height(rowH), s.Dynamic(func() s.Attr {
		if barOf() {
			return s.Of(s.Width(s.Fill), s.Padding(0, t.Space4, 0, t.Space4))
		}
		return s.Padding(0, rightPad, 0, leftPad)
	}))

	root := ui.Box().BaseStyle(base).Style(shape).Role(ui.RoleStatus).Label("Agent status")
	disabledStyle := s.Of(s.Opacity(0.64))
	if t.Style == tokens.Blueprint {
		disabledStyle = s.Of(ui.GradientFill(ui.Stripes{
			Color: tokens.HatchColor(t), Width: 1, Gap: 4, Angle: 135,
		}), s.TextColor(t.Disabled))
	}
	if p.Live != nil && p.Live.Disabled != nil {
		root.Disabled(p.Live.Disabled).Style(s.Disabled(disabledStyle))
	} else if p.Disabled {
		root.Disabled(true).Style(s.Disabled(disabledStyle))
	}
	root.Children(func() {
		ui.Row().Style(rowStyle).Children(func() {
			ui.DynamicOn(stateOf, func(st State) {
				glyph(t, st)
			})

			// Live states shimmer in the upstream CSS. A Show keeps the
			// pulsing opacity out of the label's static style.
			ui.Show(func() bool { return isLive(stateOf()) && t.Style != tokens.Blueprint }, func() {
				// Upstream .dm-shim sweeps a faint band across the text every
				// 2.2s with linear timing. A clipped overlay follows an
				// animated X pose; the text itself keeps --dm-fg.
				scan := ui.Keyframes([]ui.Keyframe{
					{At: 0, Value: -24, Ease: ui.Linear},
					{At: 2200 * time.Millisecond, Value: 260, Ease: ui.Linear},
				}, ui.KeyframeOptions{Repeat: ui.RepeatForever})
				if p.NoShimmer {
					scan.Jump(300)
				}
				band := ui.LinearGradient{Stops: []ui.GradientStop{
					{Color: s.Transparent, At: 0},
					{Color: alpha(t.Faint, 0.55), At: 0.5},
					{Color: s.Transparent, At: 1},
				}, Angle: 90}
				label := ui.Box().Style(s.Of(
					s.Position(s.Relative), s.ClipInset(s.Inset{}),
					s.FontWeight(t.WeightRegular), s.MaxLines(1), s.TextColor(t.FG),
					ui.Animate(&ui.Transition{
						Animation: ui.Animation{Duration: motion.ExactDuration(t, "status-state-in"), Ease: motion.Ease(t), Delay: motion.ExactDuration(t, "status-out")},
						Opacity:   true, ExitDuration: motion.ExactDuration(t, "status-out"),
						ExitDelay: -motion.ExactDuration(t, "status-out"),
					}),
					s.Enter(s.Opacity(0), s.Blur(4)), s.Exit(s.Opacity(0), s.Blur(4)),
				))
				label.Children(func() {
					ui.Text(labelOf).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontWeight(t.WeightRegular), s.TextColor(t.FG), s.MaxLines(1))).Role(ui.RoleText)
					if !p.NoShimmer {
						ui.Box().Style(s.Of(
							s.Position(s.Absolute), s.Left(0), s.Top(0), s.Width(24), s.Height(s.Fill),
							ui.GradientFill(band), ui.LivePose(ui.AnimatedPose{X: scan}),
						))
					}
				})
			}, func() {
				ui.Text(labelOf).Style(tokens.Font(t, t.WeightRegular)).ContentTransition(ui.ContentTransition{Morph: true, Animation: motion.Animation(t, "in")}).Style(s.FontWeight(t.WeightRegular)).Style(s.Dynamic(func() s.Attr {
					if stateOf() == Idle {
						return s.TextColor(t.FG2)
					}
					return s.TextColor(t.FG)
				})).Role(ui.RoleText).Style(s.MaxLines(1))
			})

			if p.File != nil {
				fileChip(t, *p.File)
			}

			ui.Show(func() bool { return metaOf() != "" }, func() {
				ui.Text(metaOf).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontWeight(t.WeightRegular), s.TextColor(t.Muted))
			})

			if p.Action != nil {
				action := *p.Action
				ui.Show(barOf, func() {
					ui.Box().Style(s.Grow(1))
				})
				if studio {
					ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(action.Label).OnClick(func() {
						if action.OnClick != nil {
							action.OnClick()
						}
					}).Style(s.Of(
						s.Height(28), s.Padding(0, 12), s.Radius(actionRadius(t)), s.FontSize(13),
						s.Background(t.Ink), s.TextColor(t.OnButton),
						s.Hover(s.Background(t.FG2), s.TextColor(t.OnButton)),
					)).Children(func() {
						ui.Text(action.Label).Style(tokens.Font(t, t.WeightRegular))
					})
				} else {
					ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(action.Label).OnClick(func() {
						if action.OnClick != nil {
							action.OnClick()
						}
					}).Style(s.Of(
						s.Height(28), s.Padding(0, 14), s.Radius(actionRadius(t)), s.FontSize(13),
						s.Background(t.Accent), s.TextColor(t.OnAccent),
						s.Hover(s.Background(t.Accent2), s.TextColor(t.OnAccent)),
					)).Children(func() {
						ui.Text(action.Label).Style(tokens.Font(t, t.WeightRegular))
					})
				}
			}
		})

		ui.Show(barOf, func() {
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Left(t.Space4), s.Right(t.Space4), s.Bottom(t.Space4), s.Height(3),
				s.Radius(2), s.Background(t.Rail), s.Overflow(s.Clip),
			)).Children(func() {
				ui.Box().Style(s.Of(
					ui.Animate(&ui.Transition{Animation: ui.Animation{Duration: motion.ExactDuration(t, "status-progress"), Ease: motion.Ease(t)}, Width: true}),
					s.Height(s.Fill),
					s.Width(func() s.Length {
						v := progressOf()
						if v < 0 {
							v = 0
						}
						if v > 100 {
							v = 100
						}
						return s.Percent(v)
					}),
					s.Background(t.AccentMark), s.Radius(2),
				))
			})
		})
	})
	return root
}

func glyph(t tokens.Theme, st State) {
	color := t.FG
	switch st {
	case Reading:
		color = t.FG2
	case Idle:
		color = t.Faint
		ui.Icon(glyphs.Get("dot", t.Style == tokens.Studio)).Style(s.Width(6), s.Height(6), s.TextColor(color))
		return
	case Waiting:
		color = t.WarnMark
	case Done:
		color = t.OKMark
	case Working:
		color = t.AccentMark
	}
	box := ui.Box().Style(s.Of(
		s.Width(18), s.Height(18), s.Align(s.Center), s.Justify(s.Center), s.TextColor(color),
		ui.Animate(motion.Transition(t, "out", ui.Transition{Opacity: true, Pose: true})),
		s.Enter(s.Opacity(0), s.Scale(0.6)), s.Exit(s.Opacity(0)),
	))
	box.Children(func() {
		switch st {
		case Thinking:
			ui.Icon(glyphs.Get("think", t.Style == tokens.Studio)).Style(s.Width(14), s.Height(14))
		case Reading:
			radar(t, color, t.FG)
		case Working:
			ui.Spinner().Style(s.Width(12), s.Height(12), s.TextColor(color)).Label("Working")
		case Waiting:
			ui.Icon(glyphs.Get("clock", t.Style == tokens.Studio)).Style(s.Width(14), s.Height(14))
		case Done:
			ui.Icon(glyphs.Get("check", t.Style == tokens.Studio)).Style(s.Width(14), s.Height(14))
		}
	})
}

func fileChip(t tokens.Theme, f File) {
	ui.Row().Style(s.Of(
		s.FontWeight(t.WeightRegular),
		s.Height(24), s.Gap(4), s.Padding(0, 6), s.Radius(t.RadiusTag),
		s.Background(t.Chip), s.FontSize(12), s.TextColor(t.FG2),
	)).Children(func() {
		if f.Type != "" {
			ui.Text(f.Type).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(10), s.FontWeight(t.WeightMedium), s.TextColor(t.Muted))
		}
		ui.Text(f.Name).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontWeight(t.WeightRegular))
	})
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func actionRadius(t tokens.Theme) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	return t.RadiusPill
}

// radar is upstream's 13px ring with an open right arc and a solid centre.
// It is drawn with native boxes so the open arc stays crisp at small sizes.
func radar(t tokens.Theme, ring, dot s.Color) {
	ui.Box().Style(s.Of(s.Width(13), s.Height(13))).Children(func() {
		ui.Box().Style(s.Of(
			s.Position(s.Absolute), s.Width(13), s.Height(13),
			s.Radius(t.RadiusPill), s.BorderWidth(1.3), s.BorderColor(ring),
		))
		ui.Box().Style(s.Of(
			s.Position(s.Absolute), s.Right(0), s.Top(3.5), s.Width(4), s.Height(6),
			s.Background(t.Surface),
		))
		ui.Box().Style(s.Of(
			s.Position(s.Absolute), s.Left(4), s.Top(4), s.Width(5), s.Height(5),
			s.Radius(t.RadiusPill), s.Background(dot),
		))
	})
}
