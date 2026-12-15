// Package toast is the native port of DesignMe's Toast: one card that holds a
// background job from start to finish, and the plain success/error card that
// shares its head, steps and footer. Close drains a visible countdown; hover,
// focus and a stack hold it; Escape and a swipe dismiss it and hand focus back.
package toast

import (
	"math"
	"time"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Status is ToastStatus upstream. Working sweeps the title and offers Stop.
type Status string

const (
	Working Status = "working"
	Success Status = "success"
	Error   Status = "error"
	Warning Status = "warning"
	Stopped Status = "stopped"
	Info    Status = "info"
)

// StepStatus is ToastStepStatus upstream.
type StepStatus string

const (
	Waiting StepStatus = "waiting"
	Running StepStatus = "running"
	Done    StepStatus = "done"
	Failed  StepStatus = "failed"
	Paused  StepStatus = "paused"
)

// DismissReason is why the card left.
type DismissReason string

const (
	CloseDismiss   DismissReason = "close"
	TimeoutDismiss DismissReason = "timeout"
	SwipeDismiss   DismissReason = "swipe"
	EscapeDismiss  DismissReason = "escape"
)

// ActionVariant is the footer button's weight.
type ActionVariant string

const (
	Secondary ActionVariant = "secondary"
	Primary   ActionVariant = "primary"
	Warn      ActionVariant = "warn"
)

// Step is one line in the card's opened list.
type Step struct {
	Label  string
	Status StepStatus
	Detail string
}

// Action is a footer button.
type Action struct {
	Label   string
	OnClick func()
	Variant ActionVariant
}

// DeckPhase is DeckGlyphPhase upstream.
type DeckPhase string

const (
	DeckIdle      DeckPhase = "idle"
	DeckReading   DeckPhase = "reading"
	DeckOutlining DeckPhase = "outlining"
	DeckDrafting  DeckPhase = "drafting"
	DeckChecking  DeckPhase = "checking"
	DeckDone      DeckPhase = "done"
	DeckGone      DeckPhase = "gone"
)

// Deck describes the native stand-in for the 64×40 hand-of-slides glyph. No
// brand artwork is embedded: the cards are neutral boxes drawn in place.
type Deck struct {
	Phase   DeckPhase
	Slides  int
	Made    int
	Active  int // -1 when none
	Flagged int // -1 when none
}

// Data is one ToastData. Keep ID and the same card changes in place.
type Data struct {
	ID          string
	Status      Status
	Title       string
	Description string
	Steps       []Step
	Actions     []Action
	OnStop      func()
	Duration    time.Duration
	Announce    string
	Deck        *Deck
	// Document draws the upstream file-with-check badge used by plain
	// job toasts in the stack.
	Document bool
	// CloseRing draws the 28px ring around Close used by stacked cards.
	CloseRing bool
	// Ring draws the outlined status disc used by stacked cards.
	Ring bool
}

// Live holds the values that may change after the card is built. A nil signal
// falls back to the static field in Props / Data.
type Live struct {
	Data        *ui.Signal[*Data]
	Title       *ui.Signal[string]
	Description *ui.Signal[string]
	Status      *ui.Signal[Status]
	Steps       *ui.Signal[[]Step]
	Actions     *ui.Signal[[]Action]
	StepsOpen   *ui.Signal[bool]
	Paused      *ui.Signal[bool]
	Disabled    *ui.Signal[bool]
}

// Props is the static configuration of one toast.
type Props struct {
	Toast            *Data
	OnDismiss        func(id string, reason DismissReason)
	StepsOpen        *ui.Signal[bool]
	DefaultStepsOpen bool
	// ReturnFocus focuses the button that started the job on Escape, as
	// upstream's `from` ref does.
	ReturnFocus func()
	Disabled    bool
	// NoMotion keeps the static export free of entrance and exit animation.
	NoMotion bool
	// Countdown is the drained fraction, 0..1, for a static countdown ring.
	// A negative value runs the real timer instead.
	Countdown float32
	Live      *Live
}

func (p Props) dataOf() *Data {
	if p.Live != nil && p.Live.Data != nil {
		if d := p.Live.Data.Peek(); d != nil {
			return d
		}
	}
	return p.Toast
}

func (p Props) titleOf(d *Data) func() string {
	return func() string {
		if p.Live != nil && p.Live.Title != nil {
			return p.Live.Title.Get()
		}
		return d.Title
	}
}

func (p Props) descOf(d *Data) func() string {
	return func() string {
		if p.Live != nil && p.Live.Description != nil {
			return p.Live.Description.Get()
		}
		return d.Description
	}
}

func (p Props) statusOf(d *Data) func() Status {
	return func() Status {
		if p.Live != nil && p.Live.Status != nil {
			return p.Live.Status.Get()
		}
		if d.Status == "" {
			return Success
		}
		return d.Status
	}
}

func (p Props) stepsOf(d *Data) func() []Step {
	return func() []Step {
		if p.Live != nil && p.Live.Steps != nil {
			return p.Live.Steps.Get()
		}
		return d.Steps
	}
}

func (p Props) actionsOf(d *Data) func() []Action {
	return func() []Action {
		if p.Live != nil && p.Live.Actions != nil {
			return p.Live.Actions.Get()
		}
		return d.Actions
	}
}

func (p Props) pausedOf() func() bool {
	return func() bool { return p.Live != nil && p.Live.Paused != nil && p.Live.Paused.Get() }
}

func (p Props) disabledOf() bool { return p.Disabled || (p.Live != nil && p.Live.Disabled != nil) }

// New builds one toast card. Changes arrive through Props.Live; New itself
// stores no element.
func New(t tokens.Theme, p Props) ui.Element {
	d := p.dataOf()
	if d == nil {
		return ui.Box().Style(s.Width(380)).Label("Empty toast slot")
	}
	open := p.StepsOpen
	if open == nil {
		open = ui.NewSignal(p.DefaultStepsOpen)
	}
	closed := ui.NewSignal(false)
	titleOf, descOf := p.titleOf(d), p.descOf(d)
	statusOf, stepsOf, actionsOf := p.statusOf(d), p.stepsOf(d), p.actionsOf(d)
	pausedOf := p.pausedOf()
	working := func() bool { return Status(statusOf()) == Working }
	stoppable := func() bool { return working() && d.OnStop != nil }

	dismiss := func(r DismissReason) {
		if p.disabledOf() || closed.Get() {
			return
		}
		closed.Set(true)
		if p.OnDismiss != nil {
			p.OnDismiss(d.ID, r)
		}
		if r == EscapeDismiss && p.ReturnFocus != nil {
			c := ui.Current()
			if c != nil {
				c.Post(p.ReturnFocus)
			} else {
				p.ReturnFocus()
			}
		}
	}

	hover := ui.NewSignal(false)
	focus := ui.NewSignal(false)
	frac := ui.NewSignal(p.Countdown)
	heldOf := func() bool { return hover.Get() || focus.Get() || pausedOf() }
	// A visible countdown keeps draining unless the pointer or the focus is
	// on the card (or the stack holds it), as upstream's ring does.
	if d.Duration > 0 && !working() && d.OnStop == nil && p.Countdown < 0 {
		c := ui.Current()
		if c != nil {
			start, elapsed := time.Now(), time.Duration(0)
			var cancel, tick func()
			cancel = func() {}
			tick = func() {
				if heldOf() {
					start = time.Now().Add(-elapsed)
				} else {
					elapsed = time.Since(start)
					frac.Set(float32(elapsed) / float32(d.Duration))
				}
				if elapsed >= d.Duration {
					dismiss(TimeoutDismiss)
					return
				}
				cancel = c.After(50*time.Millisecond, tick)
			}
			cancel = c.After(50*time.Millisecond, tick)
			ui.OnCleanup(func() { cancel() })
		}
	}

	// The card's own height carries the motion; steps and footer only fade.
	card := ui.Box().Style(s.Of(
		ui.Animate(motion.Transition(t, "base", ui.Transition{Height: true, Colors: true, Radius: true})),
		s.Width(s.Fill), s.MaxWidth(380),
		s.Background(t.Raised), s.Radius(t.RadiusCard), t.ShadowAttr(),
		s.Overflow(s.Clip),
	)).Role(ui.RoleStatus).Label("Notification")

	divider := func() s.Attr {
		if t.Style == tokens.Studio {
			return s.BorderColor(t.Line)
		}
		return s.BorderColor(alpha(t.FG, 0.1))
	}
	hatch := func() s.Attr {
		if t.Style == tokens.Blueprint {
			return ui.GradientFill(ui.Stripes{Color: tokens.HatchColor(t), Width: 1, Gap: 4, Angle: 135})
		}
		return s.Opacity(0.64)
	}
	card.Disabled(func() bool { return p.disabledOf() }).Style(s.Disabled(hatch()))
	if p.disabledOf() {
		card.Disabled(true)
	}

	card.Children(func() {
		ui.Show(func() bool { return !closed.Get() }, func() {
			// head: glyph / status mark, words, chevron, Stop or Close
			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(12), s.Padding(16))).Children(func() {
				if d.Document {
					documentGlyph(t)
				} else if d.Deck != nil {
					deck(t, *d.Deck, p.NoMotion)
				} else {
					mark(t, Status(statusOf()), d.Ring)
				}
				ui.Column().Style(s.Of(s.Width(s.Fill), s.MinWidth(0), s.Gap(0))).Children(func() {
					ui.Text(titleOf).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
						s.FontSize(13), s.FixedLineHeight(18), s.TextColor(t.FG), s.MaxLines(1),
					)).ContentTransition(ui.ContentTransition{Morph: true, Animation: motion.Animation(t, "in")}).Role(ui.RoleText)
					ui.Show(func() bool { return descOf() != "" }, func() {
						ui.Text(descOf).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.FontSize(12), s.FixedLineHeight(18), s.TextColor(t.Muted), s.NoWrap(false),
						)).ContentTransition(ui.ContentTransition{Morph: true, Animation: motion.Animation(t, "in")}).Role(ui.RoleText)
					})
				})
				ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(4))).Children(func() {
					ui.Show(func() bool { return len(stepsOf()) > 0 }, func() {
						more := ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Show the steps").Expanded(open).
							OnClick(func() { open.Set(!open.Get()) }).Style(iconButtonStyle(t))
						more.Children(func() {
							ui.Icon(glyphs.Get("chevron", t.Style == tokens.Studio)).Style(s.Of(
								s.Width(14), s.Height(14),
								s.Dynamic(func() s.Attr {
									if open.Get() {
										return s.Rotate(180)
									}
									return s.Rotate(0)
								}),
							))
						})
					})
					ui.Show(stoppable, func() {
						stop := ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Stop the job").
							OnClick(func() {
								if d.OnStop != nil {
									d.OnStop()
								}
							}).Style(iconButtonStyle(t))
						stop.Children(func() { ui.Icon(glyphs.Get("stop", t.Style == tokens.Studio)).Style(s.Width(14), s.Height(14)) })
					})
					ui.Show(func() bool { return !stoppable() }, func() {
						closeButton(t, d, p, dismiss, frac)
					})
				})
			})

			ui.Show(func() bool { return len(stepsOf()) > 0 }, func() {
				ui.Show(open, func() {
					ui.Column().Style(s.Of(
						s.BorderWidth(0, 0, 1, 0), divider(), s.Padding(12, 0), s.Gap(0),
						ui.Animate(motion.Transition(t, "fast", ui.Transition{Opacity: true})),
						s.Enter(s.Opacity(0)), s.Exit(s.Opacity(0)),
					)).Role(ui.RoleList).Label("Steps").Children(func() {
						ui.For(stepsOf, func(st Step) string { return st.Label }, func(st Step) {
							step(t, st)
						})
					})
				})
			})

			ui.Show(func() bool { return len(actionsOf()) > 0 }, func() {
				ui.Column().Style(s.Of(s.Gap(0))).Children(func() {
					ui.Box().Style(s.Of(s.Height(1), s.Width(s.Fill), s.Background(dividerColor(t))))
					ui.Row().Style(s.Of(s.Padding(16), s.Justify(s.End), s.Gap(8),
						ui.Animate(motion.Transition(t, "fast", ui.Transition{Opacity: true})),
						s.Enter(s.Opacity(0)), s.Exit(s.Opacity(0)),
					)).Children(func() {
						ui.For(actionsOf, func(a Action) string { return a.Label }, func(a Action) {
							actionButton(t, a)
						})
					})
				})
			})
		}, func() {
			// The card leaves in the style's own way; the host removes it.
			ui.Box().Style(s.Of(s.Height(76), ui.Animate(motion.Transition(t, "fast", ui.Transition{Opacity: true})),
				s.Enter(s.Opacity(0)), s.Exit(s.Opacity(0))))
		})
	})

	card.OnHover(func(in bool) { hover.Set(in) })
	card.OnFocus(func(in bool) { focus.Set(in) })
	card.OnKey(func(k ui.KeyEvent) bool {
		if k.Key == ui.KeyEscape && k.Mods == 0 {
			dismiss(EscapeDismiss)
			return true
		}
		return false
	})
	return card
}

func iconButtonStyle(t tokens.Theme) s.Attr {
	return s.Of(
		s.Width(28), s.Height(28), s.Radius(t.RadiusPill),
		s.Background(s.Transparent), s.TextColor(t.FG2),
		s.Align(s.Center), s.Justify(s.Center),
		s.Hover(s.Background(alpha(t.FG, 0.05))),
	)
}

func actionButton(t tokens.Theme, a Action) {
	style := s.Of(
		s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill),
		s.FontSize(12.5), s.TextColor(t.FG),
		s.Background(t.Surface), s.BorderWidth(1), s.BorderColor(alpha(t.Line, 0.5)),
	)
	switch a.Variant {
	case Primary:
		style = s.Of(s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill),
			s.FontSize(12.5), s.Background(t.Accent), s.TextColor(t.OnAccent))
	case Warn:
		style = s.Of(s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill),
			s.FontSize(12.5), s.Background(t.WarnBg), s.TextColor(t.Warn))
	}
	ui.ButtonBase().Style(tokens.Font(t, t.WeightMedium)).Label(a.Label).OnClick(func() {
		if a.OnClick != nil {
			a.OnClick()
		}
	}).Style(style).Children(func() {
		ui.Text(a.Label).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5))
	})
}

func closeButton(t tokens.Theme, d *Data, p Props, dismiss func(DismissReason), frac *ui.Signal[float32]) {
	timed := d.Duration > 0 && !workingOf(d, p) && d.OnStop == nil
	style := iconButtonStyle(t)
	if d.CloseRing {
		style = s.Of(style, s.BorderWidth(1), s.BorderColor(t.LineStrong))
	}
	btn := ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Close").OnClick(func() {
		dismiss(CloseDismiss)
	}).Style(style)
	btn.Children(func() {
		if timed {
			ring(t, frac)
		}
		ui.Icon(glyphs.Get("x", t.Style == tokens.Studio)).Style(s.Width(14), s.Height(14))
	})
}

func workingOf(d *Data, p Props) bool {
	if p.Live != nil && p.Live.Status != nil {
		return p.Live.Status.Peek() == Working
	}
	return d.Status == Working
}

// ring is upstream's 28px countdown: a 1.5px rounded track with a draining
// stroke. The conic border is a local stand-in for the SVG dash ring.
func ring(t tokens.Theme, frac *ui.Signal[float32]) {
	ui.Box().Style(s.Of(
		s.Position(s.Absolute), s.Left(0), s.Top(0), s.Width(28), s.Height(28),
		s.BorderWidth(1.5), s.BorderColor(alpha(t.Line, 0.7)), s.Radius(13.25),
	))
	stroke := t.Muted
	ui.Box().Style(s.Of(
		s.Position(s.Absolute), s.Left(0), s.Top(0), s.Width(28), s.Height(28),
		s.BorderWidth(1.5), s.Radius(13.25),
		s.Dynamic(func() s.Attr {
			p := frac.Get()
			if p < 0 {
				p = 0
			}
			if p > 1 {
				p = 1
			}
			return ui.BorderGradient(ui.ConicGradient{Stops: []ui.GradientStop{
				{Color: stroke, At: 0}, {Color: stroke, At: p},
				{Color: s.Transparent, At: p}, {Color: s.Transparent, At: 1},
			}, Angle: -90})
		}),
	))
}

func mark(t tokens.Theme, st Status, ring bool) {
	color := t.FG2
	name := "info"
	switch st {
	case Success:
		color, name = t.OKMark, "check"
	case Error:
		color, name = t.BadMark, "alert"
	case Warning:
		color, name = t.WarnMark, "alert"
	case Stopped:
		color, name = t.Muted, "stop"
	case Working:
		color = t.AccentMark
	}
	box := s.Of(s.Width(20), s.Height(20), s.Align(s.Center), s.Justify(s.Center), s.TextColor(color))
	if ring && (st == Success || st == Error || st == Warning) {
		box = s.Of(box, s.BorderWidth(1.4), s.BorderColor(color), s.Radius(t.RadiusPill))
	}
	ui.Box().Style(box).Children(func() {
		if st == Working {
			ui.Spinner().Style(s.Width(14), s.Height(14))
		} else {
			size := float32(20)
			if ring {
				size = 14
			}
			ui.Icon(glyphs.Get(name, t.Style == tokens.Studio)).Style(s.Width(size), s.Height(size))
		}
	})
}

func step(t tokens.Theme, st Step) {
	color := t.FG2
	switch st.Status {
	case Done:
		color = t.OKMark
	case Running:
		color = t.AccentMark
	case Failed:
		color = t.BadMark
	case Paused, Waiting:
		color = t.Muted
	}
	ui.Row().Style(s.Of(s.Height(28), s.Gap(12), s.Padding(0, 16), s.Align(s.Center))).Children(func() {
		ui.Box().Style(s.Of(s.Width(20), s.Align(s.Center), s.Justify(s.Center), s.TextColor(color))).Children(func() {
			switch st.Status {
			case Done:
				ui.Icon(glyphs.Get("check", t.Style == tokens.Studio)).Style(s.Width(16), s.Height(16))
			case Running:
				ui.Spinner().Style(s.Width(12), s.Height(12))
			case Failed:
				ui.Icon(glyphs.Get("alert", t.Style == tokens.Studio)).Style(s.Width(16), s.Height(16))
			case Paused:
				ui.Icon(glyphs.Get("stop", t.Style == tokens.Studio)).Style(s.Width(14), s.Height(14))
			case Waiting:
				ui.Box().Style(s.Of(s.Width(8), s.Height(8), s.Radius(t.RadiusPill),
					s.BorderWidth(1.5), s.BorderColor(t.LineStrong)))
			}
		})
		ui.Text(st.Label).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(12.5), s.FixedLineHeight(18), s.TextColor(color), s.Grow(1),
		)).Role(ui.RoleText)
		if st.Detail != "" {
			ui.Text(st.Detail).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12.5), s.FixedLineHeight(18), s.TextColor(t.Muted)))
		}
	})
}

// deck draws the upstream hand of twelve slide cards: thin rectangles fanned
// around the point (32,56) in a 64x40 box, the drafted card in the accent and
// the flagged card in red. Every card is a local neutral box; no SVG artwork
// or brand mark is embedded.
func deck(t tokens.Theme, d Deck, noMotion bool) {
	slides := d.Slides
	if slides <= 0 {
		slides = 12
	}
	order := make([]int, 0, slides)
	for i := range slides {
		if i != d.Flagged && i != d.Active {
			order = append(order, i)
		}
	}
	if d.Active >= 0 && d.Active < slides {
		order = append(order, d.Active)
	}
	if d.Flagged >= 0 && d.Flagged < slides {
		order = append(order, d.Flagged)
	}
	ui.Box().Style(s.Of(s.Width(64), s.Height(40), s.Position(s.Relative))).Children(func() {
		for _, idx := range order {
			ang := -32 + float32(idx)*64/float32(max(slides-1, 1))
			rad := float64(ang) * math.Pi / 180
			left := float32(32 + 40*math.Sin(rad) - 6)
			top := float32(56 - 40*math.Cos(rad) - 10)
			stroke, fill, lift := t.Faint, s.Transparent, float32(0)
			line := t.Faint
			switch {
			case idx == d.Flagged:
				stroke, fill, line, lift = t.BadMark, t.BadMark, s.RGBA(255, 255, 255, 1), -4
			case idx == d.Active:
				stroke, fill, line, lift = t.AccentMark, alpha(t.AccentMark, 0.10), t.AccentMark, -3
			case idx < d.Made:
				stroke, line = t.FG2, alpha(t.Muted, 0.7)
			}
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Left(left), s.Top(top), s.Width(12), s.Height(20),
				s.Radius(t.RadiusTiny), s.Background(fill), s.BorderWidth(1.2), s.BorderColor(stroke),
				s.Rotate(ang), s.Y(lift),
			)).Children(func() {
				ui.Box().Style(s.Of(s.Position(s.Absolute), s.Left(2.5), s.Top(4), s.Width(7), s.Height(1),
					s.Background(line)))
				ui.Box().Style(s.Of(s.Position(s.Absolute), s.Left(2.5), s.Top(7), s.Width(8), s.Height(1),
					s.Background(line)))
			})
		}
		if d.Phase == DeckDone {
			ui.Box().Style(s.Of(s.Position(s.Absolute), s.Left(34), s.Top(20), s.Width(13), s.Height(13),
				s.Radius(t.RadiusPill), s.Background(t.OKMark))).Children(func() {
				ui.Icon(glyphs.Get("check", true)).Style(s.Width(9), s.Height(9), s.TextColor(s.RGBA(255, 255, 255, 1)))
			})
		}
	})
	_ = noMotion
}

// documentGlyph is the upstream file-with-check badge used by plain job
// toasts: a 17x22 outlined sheet with three lines and a green check disc.
func documentGlyph(t tokens.Theme) {
	ui.Box().Style(s.Of(s.Width(20), s.Height(20), s.Position(s.Relative))).Children(func() {
		ui.Box().Style(s.Of(s.Position(s.Absolute), s.Left(1), s.Top(0), s.Width(13), s.Height(17),
			s.Radius(t.RadiusTiny), s.Background(t.FG2))).Children(func() {
			for i, w := range []float32{5, 7, 4} {
				ui.Box().Style(s.Of(s.Position(s.Absolute), s.Left(3), s.Top(float32(4+i*4)), s.Width(w), s.Height(1),
					s.Background(t.Surface)))
			}
		})
		ui.Box().Style(s.Of(s.Position(s.Absolute), s.Left(7), s.Top(10), s.Width(11), s.Height(11),
			s.Radius(t.RadiusPill), s.Background(t.OKMark))).Children(func() {
			ui.Icon(glyphs.Get("check", true)).Style(s.Width(7), s.Height(7), s.TextColor(s.RGBA(255, 255, 255, 1)))
		})
	})
}

func dividerColor(t tokens.Theme) s.Color {
	if t.Style == tokens.Studio {
		return t.Line
	}
	return alpha(t.FG, 0.1)
}

func max(a, b int) int {
	if a > b {
		return a
	}
	return b
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }
