// Package thinkingstates is the native port of DesignMe's ThinkingStates:
// six thinking indicators, each a small mark beside one status line with
// a quiet seconds count.
package thinkingstates

import (
	"strconv"
	"time"

	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Variant picks the indicator, as ThinkingVariant upstream.
type Variant string

const (
	Orbit  Variant = "orbit"
	Morph  Variant = "morph"
	Scan   Variant = "scan"
	Stream Variant = "stream"
	Matrix Variant = "matrix"
	Stack  Variant = "stack"
)

// Live holds the values that may change after the view is made. A nil
// signal falls back to the corresponding static Props field.
type Live struct {
	Variant *ui.Signal[Variant]
	Steps   *ui.Signal[[]string]
	Current *ui.Signal[int]
	Seconds *ui.Signal[int]
}

// Props is the static configuration of the thinking line.
type Props struct {
	Variant Variant
	Steps   []string
	// Current picks the line. nil lets the lines take turns every
	// Interval, as upstream leaving current out does.
	Current *int
	// Interval is how long each line shows when they take turns.
	// Zero uses upstream's 2600ms.
	Interval time.Duration
	// Seconds shows your own count. nil counts by itself.
	Seconds *int
	// HideSeconds is upstream's seconds={false}.
	HideSeconds bool
	// Frozen pins every mark and stops the sweep for static captures.
	Frozen bool
	// NoShimmer hides only the moving highlight band.
	NoShimmer bool
	Live      *Live
}

// New builds the thinking line. It runs once; changes arrive through
// Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Variant == "" {
		p.Variant = Orbit
	}
	if p.Steps == nil {
		p.Steps = []string{"Thinking"}
	}
	interval := p.Interval
	if interval <= 0 {
		interval = 2600 * time.Millisecond
	}

	stepsOf := func() []string {
		if p.Live != nil && p.Live.Steps != nil {
			return p.Live.Steps.Get()
		}
		return p.Steps
	}
	variantOf := func() Variant {
		if p.Live != nil && p.Live.Variant != nil {
			return p.Live.Variant.Get()
		}
		if p.Variant == "" {
			return Orbit
		}
		return p.Variant
	}

	autoCurrent := ui.NewSignal(0)
	autoSeconds := ui.NewSignal(0)
	hasCurrent := p.Current != nil || (p.Live != nil && p.Live.Current != nil)
	currentOf := func() int {
		if p.Live != nil && p.Live.Current != nil {
			return p.Live.Current.Get()
		}
		if p.Current != nil {
			return *p.Current
		}
		return autoCurrent.Get()
	}
	secondsOf := func() int {
		if p.Live != nil && p.Live.Seconds != nil {
			return p.Live.Seconds.Get()
		}
		if p.Seconds != nil {
			return *p.Seconds
		}
		return autoSeconds.Get()
	}
	textOf := func() string {
		steps := stepsOf()
		if len(steps) == 0 {
			return ""
		}
		at := currentOf()
		if at < 0 {
			at = 0
		}
		if at >= len(steps) {
			at = len(steps) - 1
		}
		return steps[at]
	}

	c := ui.Current()
	var cancelCurrent, cancelSeconds func()
	if !hasCurrent && (len(p.Steps) > 1 || (p.Live != nil && p.Live.Steps != nil)) {
		var tick func()
		tick = func() {
			n := len(stepsOf())
			if n > 1 {
				autoCurrent.Set((autoCurrent.Peek() + 1) % n)
			}
			cancelCurrent = c.After(interval, tick)
		}
		cancelCurrent = c.After(interval, tick)
	}
	if p.Seconds == nil && (p.Live == nil || p.Live.Seconds == nil) && !p.HideSeconds {
		var tick func()
		tick = func() {
			autoSeconds.Set(autoSeconds.Peek() + 1)
			cancelSeconds = c.After(time.Second, tick)
		}
		cancelSeconds = c.After(time.Second, tick)
	}
	ui.OnCleanup(func() {
		if cancelCurrent != nil {
			cancelCurrent()
		}
		if cancelSeconds != nil {
			cancelSeconds()
		}
	})

	studio := t.Style == tokens.Studio
	root := ui.Box().Style(s.Of(
		tokens.Font(t, t.WeightRegular),
		s.Width(264), s.MinHeight(84),
		s.Justify(s.Center), s.Gap(12), s.FontSize(14),
	)).Role(ui.RoleStatus).Label(textOf)
	root.Children(func() {
		ui.Row().Style(s.Of(s.Gap(10), s.Align(s.Center))).Children(func() {
			markWrapper(t, variantOf, p.Frozen)
			ui.Row().Style(s.Of(s.Gap(10), s.Align(s.Baseline))).Children(func() {
				labelBox(t, textOf, variantOf, p.Frozen, p.NoShimmer)
				ui.Show(func() bool { return !p.HideSeconds }, func() {
					ui.Text(func() string { return strconv.Itoa(secondsOf()) + "s" }).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
						s.FontSize(13), s.TextColor(t.Muted), s.NoWrap(true),
						s.When(studio, s.FontFeatures("tnum")),
					))
				})
			})
		})
	})
	return root
}

func variantTitle(v Variant) string {
	switch v {
	case Morph:
		return "Morph"
	case Scan:
		return "Scan"
	case Stream:
		return "Stream"
	case Matrix:
		return "Matrix"
	case Stack:
		return "Stack"
	}
	return "Orbit"
}

func markWrapper(t tokens.Theme, variantOf func() Variant, frozen bool) {
	studio := t.Style == tokens.Studio
	accent := t.AccentMark
	if studio {
		accent = t.FG
	}
	outer := ui.Box().Style(s.Of(
		s.Width(20), s.Height(20), s.NoShrink(true),
		s.Align(s.Center), s.Justify(s.Center),
		s.TextColor(accent),
	))
	if t.Style == tokens.Blueprint {
		outer.Style(s.Of(
			s.Width(28), s.Height(28), s.Radius(9),
			s.Background(t.Surface),
			s.Shadow(s.BoxShadow{Spread: 1, Inset: true, Color: tokens.Mix(t.Rail, t.Surface, 0.5)}),
		))
	}
	outer.Role(ui.RoleImage).Label(func() string {
		return variantTitle(variantOf()) + " thinking indicator"
	})
	outer.Children(func() {
		ui.DynamicOn(func() string { return string(variantOf()) }, func(kind string) {
			switch Variant(kind) {
			case Morph:
				morphMark(t, accent)
			case Scan:
				scanMark(t, accent)
			case Stream:
				streamMark(t, accent)
			case Matrix:
				matrixMark(t, accent, frozen)
			case Stack:
				stackMark(t, accent)
			default:
				orbitMark(t, accent)
			}
		})
	})
}

func labelBox(t tokens.Theme, textOf func() string, variantOf func() Variant, frozen, noShimmer bool) {
	studio := t.Style == tokens.Studio
	box := ui.Box().Style(s.Of(
		s.Position(s.Relative), s.ClipInset(s.Inset{}), s.MaxWidth(204),
		s.Height(20),
	))
	box.Children(func() {
		ui.Row().Style(s.Of(s.Align(s.Baseline), s.Gap(2))).Children(func() {
			ui.Text(textOf).Style(tokens.Font(t, t.WeightRegular)).ContentTransition(ui.ContentTransition{
				Morph: true, Animation: ui.Animation{Duration: 320 * time.Millisecond},
			}).Style(s.Of(
				s.FontSize(14), s.FixedLineHeight(20), s.TextColor(t.FG),
				s.MaxLines(1), s.NoWrap(true),
			))
			ui.Show(func() bool { return variantOf() == Stream }, func() {
				caret := ui.Box().Style(s.Of(
					s.Width(2), s.Height(15), s.Margin(0, 0, 0, 2),
					s.Radius(1), s.Translate(0, 3),
					s.Background(func() s.Color {
						if studio {
							return t.FG
						}
						return t.AccentMark
					}()),
				))
				if t.Style == tokens.Blueprint {
					caret.Style(s.Width(7))
				}
				if !frozen {
					blink := ui.Keyframes([]ui.Keyframe{
						{Value: 1}, {At: 500 * time.Millisecond, Value: 0}, {At: 1000 * time.Millisecond, Value: 1},
					}, ui.KeyframeOptions{Repeat: ui.RepeatForever})
					caret.Style(ui.LiveOpacity(blink))
				}
			})
		})
		if !frozen && !noShimmer {
			scan := ui.Keyframes([]ui.Keyframe{
				{Value: -24, Ease: ui.Linear},
				{At: 2200 * time.Millisecond, Value: 260, Ease: ui.Linear},
			}, ui.KeyframeOptions{Repeat: ui.RepeatForever})
			band := ui.LinearGradient{Stops: []ui.GradientStop{
				{Color: s.Transparent, At: 0},
				{Color: fade(t.Faint, 0.55), At: 0.5},
				{Color: s.Transparent, At: 1},
			}, Angle: 90}
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Left(0), s.Top(0), s.Width(24), s.Height(20),
				ui.GradientFill(band), ui.LivePose(ui.AnimatedPose{X: scan}),
			))
		}
	})
}

func fade(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

// dot draws one cell of a mark's dot grid.
func dot(t tokens.Theme, size float32, color s.Color, opacity float32) ui.Element {
	radius := size / 2
	if t.Style == tokens.Blueprint {
		radius = 0
	}
	return ui.Box().Style(s.Of(
		s.Width(size), s.Height(size), s.Radius(radius),
		s.Background(color), s.Opacity(opacity), s.NoShrink(true),
	))
}

func grid(cols, rows int, size, gapX, gapY float32, cell func(x, y int)) {
	col := ui.Column().Style(s.Of(s.Gap(gapY)))
	col.Children(func() {
		for y := range rows {
			row := ui.Row().Style(s.Of(s.Gap(gapX)))
			row.Children(func() {
				for x := range cols {
					cell(x, y)
				}
			})
		}
	})
}

// orbitRing is upstream's clockwise walk round a 5 by 5 edge.
func orbitRing() []int {
	order := make([]int, 0, 16)
	at := func(x, y int) int { return y*5 + x }
	for x := range 5 {
		order = append(order, at(x, 0))
	}
	for y := 1; y < 5; y++ {
		order = append(order, at(4, y))
	}
	for x := 3; x >= 0; x-- {
		order = append(order, at(x, 4))
	}
	for y := 3; y > 0; y-- {
		order = append(order, at(0, y))
	}
	return order
}

func orbitMark(t tokens.Theme, color s.Color) {
	ring := orbitRing()
	order := map[int]int{}
	for i, cell := range ring {
		order[cell] = i
	}
	grid(5, 5, 3, 1, 1, func(x, y int) {
		cell := y*5 + x
		opacity := float32(0.14)
		if x == 2 && y == 2 {
			opacity = 0.85
		} else if i, ok := order[cell]; ok && (i == 0 || i >= len(ring)-2) {
			opacity = 1
		}
		dot(t, 3, color, opacity)
	})
}

func morphMark(t tokens.Theme, color s.Color) {
	grid(7, 7, 2, 1, 1, func(x, y int) {
		circ := (x-3)*(x-3)+(y-3)*(y-3) <= 10
		opacity := float32(0.12)
		if circ {
			opacity = 1
		}
		dot(t, 2, color, opacity)
	})
}

func scanMark(t tokens.Theme, color s.Color) {
	length := [6]int{6, 0, 5, 0, 3, 0}
	grid(6, 6, 2, 1, 1, func(x, y int) {
		opacity := float32(0.06)
		if x < length[y] {
			opacity = 0.3
			if x == 2 {
				opacity = 1
			}
		}
		dot(t, 2, color, opacity)
	})
}

func streamMark(t tokens.Theme, color s.Color) {
	grid(4, 3, 3, 2, 4, func(x, y int) {
		opacity := float32(0.14)
		if y < 2 {
			opacity = 1
		}
		dot(t, 3, color, opacity)
	})
}

func matrixMark(t tokens.Theme, color s.Color, frozen bool) {
	lit := map[int]bool{1: true, 4: true, 6: true, 9: true, 11: true, 14: true}
	grid(4, 4, 3, 2, 2, func(x, y int) {
		cell := y*4 + x
		opacity := float32(0.2)
		if lit[cell] {
			opacity = 1
		}
		d := dot(t, 3, color, opacity)
		if !frozen {
			pulse := ui.Keyframes([]ui.Keyframe{
				{Value: 0.2}, {At: 900 * time.Millisecond, Value: 1, Ease: ui.EaseInOut},
				{At: 1800 * time.Millisecond, Value: 0.2, Ease: ui.EaseInOut},
			}, ui.KeyframeOptions{
				Repeat: ui.RepeatForever,
				Delay:  time.Duration(cell) * 97 * time.Millisecond,
			})
			d.Style(ui.LiveOpacity(pulse))
		}
	})
}

func stackMark(t tokens.Theme, color s.Color) {
	box := ui.Box().Style(s.Of(s.Width(20), s.Height(20), s.Position(s.Relative)))
	box.Children(func() {
		type page struct {
			dx, dy  float32
			opacity float32
			front   bool
		}
		pages := []page{
			{6, -3, 0.6, false},
			{3, 0, 0.85, false},
			{0, 3, 1, true},
		}
		for _, pg := range pages {
			border := tokens.Mix(t.FG, t.Surface, 0.34)
			fill := t.Surface
			if pg.front {
				border = color
			}
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Left(3), s.Top(3), s.Width(11), s.Height(13),
				s.Radius(2.5*t.RK), s.Background(fill),
				s.BorderWidth(1.25), s.BorderColor(border),
				s.Translate(pg.dx, pg.dy), s.Opacity(pg.opacity),
			))
		}
	})
}
