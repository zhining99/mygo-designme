// Package statuspill is the native port of DesignMe's StatusPill: one live
// line for what the agent is doing now, as a pill or as a bar with a track.
package statuspill

import (
	"strings"
	"time"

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

type snapshot struct {
	state    State
	label    string
	meta     string
	file     *File
	action   *Action
	progress float32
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

func keyOf(snap *snapshot) string {
	var b strings.Builder
	b.WriteString(string(snap.state))
	b.WriteByte(0)
	b.WriteString(snap.label)
	b.WriteByte(0)
	if snap.file != nil {
		b.WriteString(snap.file.Name)
	}
	b.WriteByte(0)
	if snap.action != nil {
		b.WriteString(snap.action.Label)
	}
	return b.String()
}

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
			v := p.Live.Variant.Get()
			if v != "" {
				return v
			}
		}
		return p.Variant
	}
	initialVariant := p.Variant
	if p.Live != nil && p.Live.Variant != nil {
		if v := p.Live.Variant.Peek(); v != "" {
			initialVariant = v
		}
	}
	shape := ui.NewSignal(initialVariant)
	morphing := ui.NewSignal(false)
	shapeRef := initialVariant

	stateOf := p.state()
	labelOf := p.label()
	metaOf := p.meta()
	progressOf := p.progress()

	ctx := ui.Current()
	reduce := func() bool { return ctx.Preferences().ReduceMotion }
	current := func() *snapshot {
		return &snapshot{
			state:    stateOf(),
			label:    labelOf(),
			meta:     metaOf(),
			file:     p.File,
			action:   p.Action,
			progress: progressOf(),
		}
	}
	peekState := func() State {
		if p.Live != nil && p.Live.State != nil {
			if v := p.Live.State.Peek(); v != "" {
				return v
			}
		}
		return p.State
	}
	peekLabel := func() string {
		if p.Live != nil && p.Live.Label != nil {
			return p.Live.Label.Peek()
		}
		return p.Label
	}
	peekMeta := func() string {
		if p.Live != nil && p.Live.Meta != nil {
			return p.Live.Meta.Peek()
		}
		return p.Meta
	}
	peekProgress := func() float32 {
		if p.Live != nil && p.Live.Progress != nil {
			return p.Live.Progress.Peek()
		}
		return p.Progress
	}
	currentPeek := func() *snapshot {
		return &snapshot{
			state:    peekState(),
			label:    peekLabel(),
			meta:     peekMeta(),
			file:     p.File,
			action:   p.Action,
			progress: peekProgress(),
		}
	}
	initial := currentPeek()
	oldSnap := ui.NewSignal[*snapshot](nil)
	out := ui.NewSignal(false)
	viewOf := func() *snapshot {
		if old := oldSnap.Get(); old != nil {
			return old
		}
		return current()
	}

	var fadeCancel func()
	var shapeA, shapeB func()
	cancelTimers := func() {
		if fadeCancel != nil {
			fadeCancel()
			fadeCancel = nil
		}
		if shapeA != nil {
			shapeA()
			shapeA = nil
		}
		if shapeB != nil {
			shapeB()
			shapeB = nil
		}
	}
	ui.OnCleanup(cancelTimers)

	// State snapshot cross-fade: show the previous snapshot as it fades out,
	// then swap to the live one after 180ms, as upstream's createEffect does.
	if p.Live != nil && (p.Live.State != nil || p.Live.Label != nil) {
		lastKey := keyOf(initial)
		lastSnap := initial
		ui.Watch(func() string { return keyOf(current()) }, func(next string, _ string) {
			if next == lastKey {
				return
			}
			if fadeCancel != nil {
				fadeCancel()
				fadeCancel = nil
			}
			oldSnap.Set(lastSnap)
			if reduce() {
				cur := currentPeek()
				lastSnap = cur
				lastKey = keyOf(cur)
				oldSnap.Set(nil)
				out.Set(false)
				return
			}
			out.Set(true)
			fadeCancel = ctx.After(motion.ExactDuration(t, "status-state-out"), func() {
				fadeCancel = nil
				cur := currentPeek()
				lastSnap = cur
				lastKey = keyOf(cur)
				oldSnap.Set(nil)
				out.Set(false)
			})
		})
	}

	// Shape morph: fade the line out, swap pill/bar at 170ms, bring it back
	// after 430ms. Reduced motion swaps at once.
	if p.Live != nil && p.Live.Variant != nil {
		ui.Watch(variantOf, func(next Variant, _ Variant) {
			if next == shapeRef {
				return
			}
			if shapeA != nil {
				shapeA()
				shapeA = nil
			}
			if shapeB != nil {
				shapeB()
				shapeB = nil
			}
			if reduce() {
				shapeRef = next
				shape.Set(next)
				morphing.Set(false)
				return
			}
			morphing.Set(true)
			shapeA = ctx.After(motion.ExactDuration(t, "status-morph"), func() {
				shapeA = nil
				shapeRef = next
				shape.Set(next)
			})
			shapeB = ctx.After(motion.ExactDuration(t, "status-morph-total"), func() {
				shapeB = nil
				morphing.Set(false)
			})
		})
	}

	studio := t.Style == tokens.Studio
	blueprint := t.Style == tokens.Blueprint
	rowH := float32(18)
	if p.Action != nil {
		rowH = 28
	}
	pillH := float32(40)
	gap := float32(9)
	leftPad, rightPad := float32(14), float32(6)
	fontSize := float32(13.5)
	radius := t.RadiusPill
	shadow := t.ShadowAttr()
	if blueprint {
		// Blueprint replaces every shadow with a hairline outline and squares
		// every corner.
		shadow = s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.Line, 0.5)})
		radius = 0
	}
	if studio {
		pillH = 36
		gap = 8
		leftPad, rightPad = 13, 4
		fontSize = 13
		hair := s.RGBA(0, 0, 0, 0.035)
		c1 := s.RGBA(0, 0, 0, 0.04)
		c2 := s.RGBA(0, 0, 0, 0.12)
		if t.Mode == tokens.Dark {
			hair = s.RGBA(255, 255, 255, 0.05)
			c1 = s.RGBA(0, 0, 0, 0.5)
			c2 = s.RGBA(0, 0, 0, 0.6)
		}
		shadow = s.Shadow(
			s.BoxShadow{Spread: 1, Color: hair},
			s.BoxShadow{Y: 1, Blur: 1, Color: c1},
			s.BoxShadow{Y: 2, Blur: 10, Spread: -4, Color: c2},
		)
	}

	shapeAnim := ui.Animation{Duration: 600 * time.Millisecond, Ease: motion.Ease(t)}
	if studio {
		shapeAnim.Duration = motion.ExactDuration(t, "status-morph") * 2 // 340ms, --dm-t
	}
	base := s.Of(
		ui.Animate(&ui.Transition{Animation: shapeAnim, Width: true, Height: true, Radius: true}),
		s.Position(s.Relative),
		s.Background(t.Surface),
		shadow,
		s.FontSize(fontSize),
		s.NoWrap(true),
		s.Overflow(s.Clip),
	)
	shapeStyle := s.Dynamic(func() s.Attr {
		if shape.Get() == Bar {
			return s.Of(s.Width(s.Fit), s.MinWidth(300), s.Height(rowH+45), s.Radius(t.RadiusCard), s.Align(s.Start))
		}
		return s.Of(s.Width(s.Fit), s.Height(pillH), s.Radius(radius), s.Align(s.Start))
	})

	inDur := 320 * time.Millisecond
	if studio {
		inDur = 220 * time.Millisecond
	}
	outDur := 160 * time.Millisecond
	if studio {
		outDur = 150 * time.Millisecond
	}
	rowStyle := s.Of(
		s.Dynamic(func() s.Attr {
			if shape.Get() == Bar {
				return s.Of(s.Width(s.Fill), s.Height(rowH), s.MarginTop(16), s.Padding(0, t.Space4, 0, t.Space4))
			}
			return s.Of(s.Height(s.Fill), s.Padding(0, rightPad, 0, leftPad))
		}),
		s.Gap(gap),
		s.Dynamic(func() s.Attr {
			if !out.Get() && !morphing.Get() {
				return s.Of(
					s.Opacity(1), s.Y(0), s.Blur(0),
					ui.Animate(&ui.Transition{
						Animation: ui.Animation{Duration: inDur, Ease: motion.Ease(t)},
						Opacity:   true,
						Pose:      true,
					}),
				)
			}
			y := float32(0)
			if studio {
				y = -3
			}
			blur := float32(4)
			if studio || blueprint {
				blur = 0
			}
			return s.Of(
				s.Opacity(0), s.Y(y), s.Blur(blur),
				ui.Animate(&ui.Transition{
					Animation: ui.Animation{Duration: outDur, Ease: ui.EaseOut},
					Opacity:   true,
					Pose:      true,
				}),
			)
		}),
	)

	root := ui.Box().BaseStyle(base).Style(shapeStyle).Role(ui.RoleStatus).Label("Agent status")
	disabledStyle := s.Of(s.Opacity(0.64))
	if blueprint {
		disabledStyle = s.Of(ui.GradientFill(ui.Stripes{
			Color: tokens.HatchColor(t), Width: 1, Gap: 4, Angle: 135,
		}), s.TextColor(t.Disabled))
	}
	if p.Live != nil && p.Live.Disabled != nil {
		root.Disabled(p.Live.Disabled).Style(s.Disabled(disabledStyle))
	} else if p.Disabled {
		root.Disabled(true).Style(s.Disabled(disabledStyle))
	}

	bar := func() bool { return shape.Get() == Bar }
	root.Children(func() {
		ui.Row().Style(rowStyle).Children(func() {
			ui.DynamicOn(func() State { return viewOf().state }, func(st State) {
				glyph(t, st)
			})

			labelBox := ui.Box().Style(s.Of(
				s.Position(s.Relative), s.ClipInset(s.Inset{}),
				s.FontWeight(t.WeightRegular), s.MaxLines(1),
				s.Dynamic(func() s.Attr {
					st := viewOf().state
					if st == Idle {
						return s.Of(s.TextColor(t.FG2))
					}
					return s.Of(s.TextColor(t.FG))
				}),
			))
			labelBox.Children(func() {
				ui.Text(func() string { return viewOf().label }).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontWeight(t.WeightRegular), s.LineHeight(1.5), s.MaxLines(1),
				)).Role(ui.RoleText)
				if !p.NoShimmer {
					ui.Show(func() bool { return isLive(viewOf().state) && !reduce() }, func() {
						shimmer(t, func() string { return viewOf().label })
					})
				}
			})

			if p.File != nil {
				fileChip(t, *p.File)
			}

			ui.Show(func() bool { return viewOf().meta != "" }, func() {
				meta := ui.Text(func() string { return viewOf().meta }).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontWeight(t.WeightRegular), s.FontSize(fontSize), s.LineHeight(1.5),
					s.FontFeatures("tnum"), s.TextColor(t.Muted),
					s.Dynamic(func() s.Attr {
						if bar() {
							return s.MarginLeft(s.AutoMargin)
						}
						return s.Of()
					}),
				))
				_ = meta
			})

			if p.Action != nil {
				action := *p.Action
				btn := actionButton(t, action, bar)
				_ = btn
			} else {
				ui.Show(func() bool { return shape.Get() == Pill }, func() {
					ui.Box().Style(s.Width(0), s.Height(0))
				})
			}
		})

		// Progress track (always present; fades in only for the bar shape).
		trackStyle := s.Of(
			s.Position(s.Absolute), s.Left(t.Space4), s.Right(t.Space4), s.Bottom(t.Space4),
			s.Height(3), s.Radius(2), s.Background(t.Rail), s.Overflow(s.Clip),
			s.Dynamic(func() s.Attr {
				if bar() && !morphing.Get() {
					return s.Of(
						s.Opacity(1),
						ui.Animate(&ui.Transition{
							Animation: ui.Animation{Duration: 400 * time.Millisecond, Ease: motion.Ease(t), Delay: 100 * time.Millisecond},
							Opacity:   true,
						}),
					)
				}
				return s.Of(
					s.Opacity(0),
					ui.Animate(&ui.Transition{
						Animation: ui.Animation{Duration: 160 * time.Millisecond, Ease: ui.EaseOut},
						Opacity:   true,
					}),
				)
			}),
		)
		ui.Box().Style(trackStyle).Children(func() {
			fillDur := motion.ExactDuration(t, "status-progress")
			if studio {
				fillDur = 600 * time.Millisecond
			}
			ui.Box().Style(s.Of(
				ui.Animate(&ui.Transition{
					Animation: ui.Animation{Duration: fillDur, Ease: motion.Ease(t)},
					Width:     true,
				}),
				s.Height(s.Fill),
				s.Width(func() s.Length {
					v := viewOf().progress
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
	return root
}

func glyph(t tokens.Theme, st State) {
	story := t.Style == tokens.Studio
	blueprint := t.Style == tokens.Blueprint
	color := t.FG
	switch st {
	case Waiting:
		color = t.WarnMark
	case Done:
		color = t.OKMark
	}
	box := ui.Box().Style(s.Of(
		s.Align(s.Center), s.Justify(s.Center), s.MinWidth(6),
		s.Dynamic(func() s.Attr { return s.TextColor(color) }),
	))
	box.Children(func() {
		switch st {
		case Thinking:
			think(color)
		case Reading:
			radar(t, color)
		case Working:
			spin(t, color)
		case Waiting:
			ui.Box().Style(s.Of(s.Width(6), s.Height(6), s.Radius(t.RadiusPill), s.Background(color)))
		case Done:
			stroke := float32(1.7)
			if story {
				stroke = 1.5
			}
			ui.Box().Style(s.Of(s.Width(14), s.Height(14), s.TextColor(color))).Children(func() {
				ui.Icon(okIcon(stroke)).Style(s.Width(14), s.Height(14), s.TextColor(color))
			})
		default:
			_ = blueprint
			ui.Box().Style(s.Of(s.Width(6), s.Height(6), s.Radius(t.RadiusPill), s.Background(t.Faint)))
		}
	})
}

var (
	okThick = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.2 12.3 2.6 2.6 5-5.2"/></svg>`))
	okThin  = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.2 12.3 2.6 2.6 5-5.2"/></svg>`))
)

func okIcon(stroke float32) *ui.SVG {
	if stroke <= 1.5 {
		return okThin
	}
	return okThick
}

func think(color s.Color) {
	rotate := ui.Keyframes([]ui.Keyframe{
		{At: 0, Value: 0},
		{At: 800 * time.Millisecond, Value: 90, Ease: ui.CubicBezier(0.65, 0, 0.35, 1)},
		{At: 1600 * time.Millisecond, Value: 180, Ease: ui.CubicBezier(0.65, 0, 0.35, 1)},
	}, ui.KeyframeOptions{Repeat: ui.RepeatForever})
	w := ui.Box().Style(s.Of(
		s.Width(14), s.Height(14), s.Position(s.Relative), s.TextColor(color),
		ui.LivePose(ui.AnimatedPose{Rotate: rotate}),
	))
	dots := [][2]float32{{1.7, 1.7}, {8.9, 1.7}, {8.9, 8.9}, {1.7, 8.9}}
	for i, pos := range dots {
		pulse := ui.Keyframes([]ui.Keyframe{
			{At: 0, Value: 1},
			{At: 800 * time.Millisecond, Value: 0.35, Ease: ui.CubicBezier(0.65, 0, 0.35, 1)},
			{At: 1600 * time.Millisecond, Value: 1, Ease: ui.CubicBezier(0.65, 0, 0.35, 1)},
		}, ui.KeyframeOptions{Repeat: ui.RepeatForever, Delay: time.Duration(i) * 200 * time.Millisecond})
		w.Children(func() {
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Left(pos[0]), s.Top(pos[1]),
				s.Width(3.4), s.Height(3.4), s.Radius(999),
				s.Background(color), ui.LiveOpacity(pulse),
			))
		})
	}
}

func stepsEasing(steps int) ui.Easing {
	return func(t float32) float32 {
		if t <= 0 {
			return 0
		}
		i := int(t * float32(steps))
		if i >= steps {
			i = steps - 1
		}
		return float32(i) / float32(steps)
	}
}

func spin(t tokens.Theme, color s.Color) {
	dur := 800 * time.Millisecond
	ease := ui.Linear
	if t.Style == tokens.Blueprint {
		dur = 900 * time.Millisecond
		ease = stepsEasing(8)
	}
	rotate := ui.Keyframes([]ui.Keyframe{
		{At: 0, Value: 0},
		{At: dur, Value: 360, Ease: ease},
	}, ui.KeyframeOptions{Repeat: ui.RepeatForever})
	ring := ui.Box().Style(s.Of(
		s.Width(12), s.Height(12), s.Position(s.Relative),
		s.Radius(t.RadiusPill),
		ui.LivePose(ui.AnimatedPose{Rotate: rotate}),
	))
	ring.Children(func() {
		ui.Box().Style(s.Of(
			s.Position(s.Absolute), s.Left(0), s.Top(0), s.Width(12), s.Height(12),
			s.Radius(t.RadiusPill), s.BorderWidth(1.5), s.BorderColor(color),
		))
		ui.Box().Style(s.Of(
			s.Position(s.Absolute), s.Right(0), s.Top(1.5), s.Width(2), s.Height(9),
			s.Background(t.Surface),
		))
	})
}

// radar is upstream's 13px ring with an open right arc and a solid centre;
// the ring turns .9s linear (.9s steps(8) in Blueprint) while the 6px dot
// stays in the middle.
func radar(t tokens.Theme, color s.Color) {
	dur := 900 * time.Millisecond
	ease := ui.Linear
	if t.Style == tokens.Blueprint {
		dur = 1000 * time.Millisecond
		ease = stepsEasing(8)
	}
	rotate := ui.Keyframes([]ui.Keyframe{
		{At: 0, Value: 0},
		{At: dur, Value: 360, Ease: ease},
	}, ui.KeyframeOptions{Repeat: ui.RepeatForever})
	ui.Box().Style(s.Of(s.Width(13), s.Height(13), s.Position(s.Relative))).Children(func() {
		ring := ui.Box().Style(s.Of(
			s.Position(s.Absolute), s.Left(0), s.Top(0), s.Width(13), s.Height(13),
			ui.LivePose(ui.AnimatedPose{Rotate: rotate}),
		))
		ring.Children(func() {
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Width(13), s.Height(13),
				s.Radius(t.RadiusPill), s.BorderWidth(1.3), s.BorderColor(color),
			))
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Right(0), s.Top(3.5), s.Width(4), s.Height(6),
				s.Background(t.Surface),
			))
		})
		ui.Box().Style(s.Of(
			s.Position(s.Absolute), s.Left(3.5), s.Top(3.5), s.Width(6), s.Height(6),
			s.Radius(t.RadiusPill), s.Background(color),
		))
	})
}

// shimmer overlays the label with three clipped copies of the text in the
// faint colour, giving the text-only sweep of CSS background-clip: text
// without tinting the pill behind it. Its cycle is 2.2s linear infinite;
// the band crosses the label between 158ms and 686ms and then stays offscreen.
func shimmer(t tokens.Theme, label func() string) {
	center := ui.Keyframes([]ui.Keyframe{
		{At: 0, Value: 140},
		{At: 158 * time.Millisecond, Value: 131, Ease: ui.Linear},
		{At: 686 * time.Millisecond, Value: -31, Ease: ui.Linear},
		{At: 2200 * time.Millisecond, Value: -31, Ease: ui.Linear},
	}, ui.KeyframeOptions{Repeat: ui.RepeatForever})
	band := func(half float32, color s.Color) {
		ui.Box().Style(s.Of(
			s.Position(s.Absolute), s.Left(0), s.Top(0),
			s.Dynamic(func() s.Attr {
				c := center.Get()
				l := c - half
				r := c + half
				if r <= 0 || l >= 100 {
					return s.ClipInset(s.Inset{Top: 0, Right: 0, Bottom: 0, Left: 100, Percent: true})
				}
				if l < 0 {
					l = 0
				}
				if r > 100 {
					r = 100
				}
				return s.ClipInset(s.Inset{Top: 0, Right: 100 - r, Bottom: 0, Left: l, Percent: true})
			}),
		)).Children(func() {
			ui.Text(label).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontWeight(t.WeightRegular), s.LineHeight(1.5), s.MaxLines(1),
				s.TextColor(color),
			))
		})
	}
	band(31, alpha(t.Faint, 0.35))
	band(20, alpha(t.Faint, 0.6))
	band(9, t.Faint)
}

func fileChip(t tokens.Theme, f File) {
	ftColor := t.Muted
	switch strings.ToLower(f.Type) {
	case "tsx", "jsx":
		ftColor = t.React
	case "csv":
		ftColor = t.PM
	case "pdf":
		ftColor = t.PR
	case "fig":
		ftColor = t.PL
	}
	radius := t.RadiusPill
	if t.Style == tokens.Blueprint {
		radius = 0
	}
	ui.Row().Style(s.Of(
		s.Height(24), s.Gap(6), s.Padding(0, 10, 0, t.Space2), s.Radius(radius),
		s.Background(t.Surface), s.FontSize(12.5), s.TextColor(t.FG),
		s.Shadow(s.BoxShadow{Inset: true, Spread: 1, Color: alpha(t.Line, 0.5)}),
		s.NoWrap(true),
	)).Children(func() {
		if f.Type != "" {
			ui.Text(strings.ToUpper(f.Type)).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
				s.FontSize(9.5), s.FontWeight(t.WeightMedium), s.LineHeight(1.5),
				s.LetterSpacing(0.19), s.TextColor(ftColor),
			))
		}
		ui.Text(f.Name).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontWeight(t.WeightRegular), s.LineHeight(1.5),
		))
	})
}

func actionButton(t tokens.Theme, action Action, bar func() bool) ui.Element {
	studio := t.Style == tokens.Studio
	blueprint := t.Style == tokens.Blueprint
	base := s.Of(
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true, Pose: true, Shadow: true})),
		tokens.Font(t, t.WeightMedium),
		s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill),
		s.Align(s.Center), s.Justify(s.Center), s.FontSize(12.5), s.LineHeight(1.5), s.NoWrap(true),
	)
	if blueprint {
		base = s.Of(base, s.Radius(0))
	}
	if studio {
		hoverMix := tokens.Mix(t.Btn1, s.Hex("#808080"), 0.88)
		base = s.Of(base,
			s.Padding(0, 12), s.MarginLeft(2),
			s.TextColor(t.OnButton),
			ui.GradientFill(ui.LinearGradient{From: t.Btn1, To: t.Btn2, Angle: 180}),
			s.Shadow(t.BtnDepthShadows),
			s.Hover(
				ui.GradientFill(ui.LinearGradient{From: hoverMix, To: t.Btn2, Angle: 180}),
				s.Shadow(t.BtnDepthShadows),
			),
			s.Pressed(s.Scale(0.97), s.Shadow(t.BtnPressShadows)),
			s.Disabled(
				s.TextColor(t.Disabled),
				s.Background(t.DisFill),
				s.Shadow(t.SoftRingShadows),
			),
		)
	} else {
		base = s.Of(base,
			s.Background(t.Accent), s.TextColor(t.OnAccent),
			s.Hover(s.Background(t.Accent2)),
			s.Pressed(s.Scale(1)),
		)
		if blueprint {
			base = s.Of(base, s.Pressed(s.Y(1)))
		}
		dis := s.Of(
			s.TextColor(t.Disabled),
			s.Background(t.DisFill),
			s.Shadow(t.SoftRingShadows),
		)
		if blueprint {
			dis = s.Of(dis,
				ui.GradientFill(ui.Stripes{Color: tokens.HatchColor(t), Width: 1, Gap: 4, Angle: 135}),
			)
		}
		base = s.Of(base, s.Disabled(dis))
	}
	btn := ui.ButtonBase().Label(action.Label).OnClick(func() {
		if action.OnClick != nil {
			action.OnClick()
		}
	}).Style(base).Style(s.Dynamic(func() s.Attr {
		if bar() {
			return s.MarginLeft(s.AutoMargin)
		}
		return s.Of()
	}))
	btn.Children(func() {
		ui.Text(action.Label).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
			s.FontWeight(t.WeightMedium), s.FontSize(12.5), s.LineHeight(1.5),
		))
	})
	return btn
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }
