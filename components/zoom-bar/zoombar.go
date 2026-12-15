// Package zoombar is the native port of DesignMe's ZoomBar: undo, redo,
// zoom and fit in one floating pill for a canvas.
package zoombar

import (
	"math"
	"strconv"

	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// ZoomSteps are the levels Zoom out and Zoom in step through, as the
// Whiteboard's. 1 is 100%.
var ZoomSteps = []float32{0.25, 0.33, 0.5, 0.67, 0.75, 0.9, 1, 1.25, 1.5, 2, 3, 4}

// Live holds values that may change after the view is made.
type Live struct {
	Zoom *ui.Signal[float32]
}

// Props is the static configuration. New runs once.
type Props struct {
	Zoom         float32
	DefaultZoom  float32
	OnZoomChange func(float32)
	Steps        []float32
	OnUndo       func()
	OnRedo       func()
	OnFit        func()
	// NoUndo and NoRedo grey Undo and Redo out, as upstream's
	// canUndo={false} and canRedo={false}.
	NoUndo bool
	NoRedo bool
	Live   *Live
}

func icon(data string) *ui.SVG {
	return ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">` + data + `</svg>`))
}

var (
	undoIcon = icon(`<path d="M4 7h6a3.5 3.5 0 0 1 0 7H7"/><polyline points="6.5 3.5 3 7 6.5 10.5"/>`)
	redoIcon = icon(`<path d="M12 7H6a3.5 3.5 0 0 0 0 7h3"/><polyline points="9.5 3.5 13 7 9.5 10.5"/>`)
	minus    = icon(`<path d="M3 8h10"/>`)
	plus     = icon(`<path d="M3 8h10M8 3v10"/>`)
	fitIcon  = icon(`<path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10"/><rect x="5.6" y="6" width="4.8" height="4" rx="0.8"/>`)
)

func round(t tokens.Theme) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	return t.RadiusPill
}

// New builds the bar. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	steps := p.Steps
	if len(steps) == 0 {
		steps = ZoomSteps
	}
	z := p.Zoom
	if z == 0 {
		z = p.DefaultZoom
	}
	if z == 0 {
		z = 1
	}
	zoom := ui.NewSignal(z)
	if p.Live != nil && p.Live.Zoom != nil {
		zoom = p.Live.Zoom
	}
	said := ui.NewSignal("")

	set := func(v float32) {
		zoom.Set(v)
		said.Set("Zoom " + strconv.Itoa(int(math.Round(float64(v)*100))) + "%")
		if p.OnZoomChange != nil {
			p.OnZoomChange(v)
		}
	}
	step := func(d int) {
		cur := zoom.Peek()
		if d > 0 {
			for _, v := range steps {
				if v > cur+1e-3 {
					set(v)
					return
				}
			}
			return
		}
		for i := len(steps) - 1; i >= 0; i-- {
			if steps[i] < cur-1e-3 {
				set(steps[i])
				return
			}
		}
	}
	pct := func() string { return strconv.Itoa(int(math.Round(float64(zoom.Get())*100))) + "%" }
	lo := func() bool { return zoom.Get() <= steps[0]+1e-3 }
	hi := func() bool { return zoom.Get() >= steps[len(steps)-1]-1e-3 }

	r := round(t)
	button := func(svg *ui.SVG, label, tooltip, kbd string, fn func(), disabled func() bool) ui.Element {
		b := ui.ButtonBase().Label(label)
		b.OnClick(fn)
		if disabled != nil {
			b.AccessDisabled(disabled)
		}
		b.Style(s.Of(
			s.Width(32), s.Height(32), s.Radius(r),
			s.Background(s.Transparent),
			s.Font(t.Sans), s.FontWeight(t.WeightRegular),
			s.Dynamic(func() s.Attr {
				if disabled != nil && disabled() {
					return s.Of(s.TextColor(t.Disabled))
				}
				return s.Of(s.TextColor(t.FG2), s.Hover(s.Background(t.Row), s.TextColor(t.FG)), s.Pressed(s.Background(t.Press)))
			}),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		))
		b.Children(func() {
			ui.Icon(svg).Style(s.Of(s.Width(16), s.Height(16), s.Dynamic(func() s.Attr {
				if disabled != nil && disabled() {
					return s.TextColor(t.Disabled)
				}
				return s.TextColor(t.FG2)
			})))
		})
		tip(b, t, tooltip, kbd)
		return b
	}
	stepButton := func(svg *ui.SVG, label, tooltip, kbd string, d int, off func() bool) ui.Element {
		b := ui.ButtonBase().Label(label)
		b.OnClick(func() {
			if !off() {
				step(d)
			}
		})
		b.AccessDisabled(func() bool { return off() })
		b.Style(s.Of(
			s.Width(32), s.Height(32), s.Radius(r),
			s.Background(s.Transparent),
			s.Font(t.Sans), s.FontWeight(t.WeightRegular),
			s.Dynamic(func() s.Attr {
				if off() {
					return s.Of(s.TextColor(t.Disabled))
				}
				return s.Of(s.TextColor(t.FG2), s.Hover(s.Background(t.Row), s.TextColor(t.FG)), s.Pressed(s.Background(t.Press)))
			}),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		))
		b.Children(func() {
			ui.Icon(svg).Style(s.Of(s.Width(16), s.Height(16)))
		})
		tip(b, t, tooltip, kbd)
		return b
	}
	off := func(on bool, fn func()) func() {
		return func() {
			if on && fn != nil {
				fn()
			}
		}
	}

	root := ui.Box().Style(s.Of(s.Width(s.Fill), s.Align(s.Center)))
	root.Children(func() {
		bar := ui.Box().Style(s.Of(
			s.Direction(s.Horizontal), s.Align(s.Center), s.Justify(s.Center),
			s.Padding(t.Space1), s.Radius(r), s.Background(t.Raised), t.ShadowAttr(), s.NoWrap(true),
		)).Role(ui.RoleToolbar).Label("View").Orientation(ui.Horizontal)
		bar.OnKey(func(ev ui.KeyEvent) bool {
			if ev.Mods&(ui.Cmd|ui.Ctrl|ui.Alt) != 0 {
				return false
			}
			switch ev.Key {
			case ui.KeyMinus:
				step(-1)
				return true
			case ui.KeyEqual:
				step(1)
				return true
			case ui.Key0:
				if ev.Mods&ui.Shift != 0 {
					set(1)
					return true
				}
			}
			return false
		})
		bar.Children(func() {
			button(undoIcon, "Undo", "Undo", "⌘Z", off(!p.NoUndo, p.OnUndo), func() bool { return p.NoUndo })
			button(redoIcon, "Redo", "Redo", "⇧⌘Z", off(!p.NoRedo, p.OnRedo), func() bool { return p.NoRedo })
			sep(t)
			stepButton(minus, "Zoom out", "Zoom out", "−", -1, lo)
			level := ui.ButtonBase().Label(func() string { return "Zoom " + pct() + ", zoom to 100%" })
			level.OnClick(func() { set(1) })
			level.Style(s.Of(
				s.MinWidth(55), s.Height(32), s.Padding(0, t.Space1), s.Radius(r),
				s.Background(s.Transparent), s.TextColor(t.FG2),
				s.Font(t.Sans), s.FontWeight(t.WeightRegular), s.FontSize(12.5), s.FontFeatures("tnum"),
				s.Hover(s.Background(t.Row), s.TextColor(t.FG)),
				s.Pressed(s.Background(t.Press)),
				ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
			))
			level.Children(func() {
				ui.Text(func() string { return pct() }).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.FontFeatures("tnum"))
			})
			tip(level, t, "Zoom to 100%", "⇧0")
			stepButton(plus, "Zoom in", "Zoom in", "+", 1, hi)
			sep(t)
			button(fitIcon, "Fit to screen", "Fit to screen", "⇧1", func() {
				if p.OnFit != nil {
					p.OnFit()
				}
			}, nil)
			ui.Text(func() string { return said.Get() }).Role(ui.RoleStatus).Style(s.Of(
				s.Position(s.Absolute), s.Width(1), s.Height(1), s.ClipInset(s.Inset{}), s.Overflow(s.Clip),
			))
		})
	})
	return root
}

func sep(t tokens.Theme) {
	ui.Box().Style(s.Of(s.Width(1), s.Height(16), s.Margin(0, t.Space1), s.Background(t.Line)))
}

func tip(anchor ui.Element, t tokens.Theme, label, kbd string) {
	ui.TooltipBase(anchor, label, func(box ui.Element) {
		box.Style(s.Of(
			s.Direction(s.Horizontal), s.Align(s.Center), s.Gap(6),
			s.Padding(5, 8), s.Radius(t.RadiusSm),
			s.Background(t.Ink), s.TextColor(t.OnInk), s.Font(t.Sans),
			s.FontSize(12), s.LineHeight(1.35),
		))
		ui.Text(label).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12), s.TextColor(t.OnInk))
		ui.Text(kbd).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.OnInk), s.Opacity(0.72))
	})
}
