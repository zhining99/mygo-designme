// Package rundrawer is the native port of DesignMe's RunDrawer: a workflow's
// run under its canvas, with its steps' timeline, its log and each step's data.
package rundrawer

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

// Kind is RunKind upstream: the kind of step, each with its own colour.
type Kind string

const (
	Trigger  Kind = "trigger"
	AI       Kind = "ai"
	Model    Kind = "model"
	Tool     Kind = "tool"
	App      Kind = "app"
	Output   Kind = "output"
	Branch   Kind = "branch"
	Wait     Kind = "wait"
	Approval Kind = "approval"
	Retry    Kind = "retry"
)

// State is RunDrawerState upstream.
type State string

const (
	Running State = "running"
	Waiting State = "waiting"
	Passed  State = "passed"
	Failed  State = "failed"
	Stopped State = "stopped"
)

// SpanState is Span.state upstream: a failed try, a wait for a person, or a
// step cut short.
type SpanState string

const (
	SpanOK   SpanState = "ok"
	SpanBad  SpanState = "bad"
	SpanWait SpanState = "wait"
	SpanStop SpanState = "stop"
)

// LogLevel is a log line's level.
type LogLevel string

const (
	Debug LogLevel = "debug"
	Info  LogLevel = "info"
	Warn  LogLevel = "warn"
	Error LogLevel = "error"
)

// Tab is one of the drawer's tabs.
type Tab string

const (
	StepsTab Tab = "steps"
	LogTab   Tab = "log"
	DataTab  Tab = "data"
)

// Filter is the log's level filter.
type Filter string

const (
	AllLevels Filter = "all"
	Warnings  Filter = "warn"
	Errors    Filter = "error"
)

// Field is one row of a step's data: a field and its value.
type Field struct {
	Key   string
	Value string
}

// Step is one RunDrawerStep: its title, kind and the input and output shown
// in Data. Upstream's unknown input/output becomes ordered fields, so the
// native rows keep their order.
type Step struct {
	ID, Title string
	Kind      Kind
	Icon      string
	Input     []Field
	Output    []Field
}

// Span is a bar on the timeline: a step (Level 0) or a call inside it
// (Level 1), in seconds from the start. End 0 means it is still running.
type Span struct {
	ID, Step, Name string
	Kind           Kind
	Icon           string
	Level          int
	Start, End     float32
	State          SpanState
}

// LogLine is one line of the run's log.
type LogLine struct {
	At      float32
	Level   LogLevel
	Title   string
	Message string
}

// Question is the step a run waits on for a person.
type Question struct {
	Step, Title, Detail string
}

// Live holds the values that may change after the view is made. Every field
// is optional; a nil signal means the corresponding static Props field.
type Live struct {
	State    *ui.Signal[State]
	Time     *ui.Signal[float32]
	Tokens   *ui.Signal[int]
	Cost     *ui.Signal[float64]
	Tab      *ui.Signal[Tab]
	Filter   *ui.Signal[Filter]
	Follow   *ui.Signal[bool]
	Expanded *ui.Signal[bool]
	Height   *ui.Signal[float32]
	Selected *ui.Signal[string]
}

// Props is the static configuration of one run drawer.
type Props struct {
	RunID string // shown after the label, like 2088
	Label string // "Test run" by default
	State State
	Time  float32 // seconds since the run started
	// Tokens and Cost are shown beside the time while Tokens is not zero.
	Tokens int
	Cost   float64
	// Width is the card's width; 0 fills its parent.
	Width float32
	// Compact trims the head to the chevron, the state tag, and Stop, as
	// upstream's container queries do in a 440px card.
	Compact bool
	Steps   []Step
	Spans   []Span
	Log     []LogLine
	// Waiting shows the question and Approve / Reject under its step.
	Waiting          *Question
	Tab              Tab
	Filter           Filter
	Follow           *bool // true by default
	Expanded         *bool // true by default
	Height           float32
	Selected         string
	OnApprove        func()
	OnReject         func()
	OnStop           func()
	OnRunAgain       func()
	OnTabChange      func(Tab)
	OnFilterChange   func(Filter)
	OnFollowChange   func(bool)
	OnExpandedChange func(bool)
	OnHeightChange   func(float32)
	OnSelectedChange func(string)
	// FrozenSpinner pins the running spinner to phase zero for captures.
	FrozenSpinner bool
	Live          *Live
}

const (
	headHeight = 45
	tabsHeight = 32
	minHeight  = 120
	maxHeight  = 408
	openHeight = 312
)

type view struct {
	t      tokens.Theme
	p      Props
	tab    *ui.Signal[Tab]
	filt   *ui.Signal[Filter]
	fol    *ui.Signal[bool]
	open   *ui.Signal[bool]
	hgt    *ui.Signal[float32]
	pick   *ui.Signal[string]
	state  func() State
	time   func() float32
	tokens func() int
	cost   func() float64
}

func (p Props) stateAt() func() State {
	return func() State {
		if p.Live != nil && p.Live.State != nil {
			return p.Live.State.Get()
		}
		return p.State
	}
}

func (p Props) timeAt() func() float32 {
	return func() float32 {
		if p.Live != nil && p.Live.Time != nil {
			return p.Live.Time.Get()
		}
		return p.Time
	}
}

func (p Props) tokensAt() func() int {
	return func() int {
		if p.Live != nil && p.Live.Tokens != nil {
			return p.Live.Tokens.Get()
		}
		return p.Tokens
	}
}

func (p Props) costAt() func() float64 {
	return func() float64 {
		if p.Live != nil && p.Live.Cost != nil {
			return p.Live.Cost.Get()
		}
		return p.Cost
	}
}

// New builds the run drawer. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Label == "" {
		p.Label = "Test run"
	}
	if p.RunID == "" {
		p.RunID = "2088"
	}
	defTab := p.Tab
	if defTab == "" {
		defTab = StepsTab
	}
	defFilter := p.Filter
	if defFilter == "" {
		defFilter = AllLevels
	}
	follow := true
	if p.Follow != nil {
		follow = *p.Follow
	}
	expanded := true
	if p.Expanded != nil {
		expanded = *p.Expanded
	}
	height := p.Height
	if height == 0 {
		height = openHeight
	}
	v := &view{
		t:    t,
		p:    p,
		tab:  ui.NewSignal(defTab),
		filt: ui.NewSignal(defFilter),
		fol:  ui.NewSignal(follow),
		open: ui.NewSignal(expanded),
		hgt:  ui.NewSignal(height),
		pick: ui.NewSignal(p.Selected),
	}
	if p.Live != nil {
		if p.Live.Tab != nil {
			v.tab = p.Live.Tab
		}
		if p.Live.Filter != nil {
			v.filt = p.Live.Filter
		}
		if p.Live.Follow != nil {
			v.fol = p.Live.Follow
		}
		if p.Live.Expanded != nil {
			v.open = p.Live.Expanded
		}
		if p.Live.Height != nil {
			v.hgt = p.Live.Height
		}
		if p.Live.Selected != nil {
			v.pick = p.Live.Selected
		}
	}
	v.state = p.stateAt()
	v.time = p.timeAt()
	v.tokens = p.tokensAt()
	v.cost = p.costAt()

	width := s.Width(s.Fill)
	if p.Width > 0 {
		width = s.Width(p.Width)
	}
	root := ui.Column().Style(s.Of(
		width, s.Height(472), s.Background(t.Surface), s.Radius(v.cardRadius()),
		t.ShadowAttr(), s.Overflow(s.Clip), s.Font(t.Sans), s.FontSize(13), s.TextColor(t.FG),
	)).Role(ui.RoleRegion).Label("Run")
	root.Children(func() {
		v.canvas()
		v.drawer()
	})
	return root
}

// The accessors are fields of view because handlers read them with Peek.
// tabText follows which tab is chosen, inside a bound property.
func tabText(tab *ui.Signal[Tab], want Tab, on, off s.Color) func() s.Color {
	return func() s.Color {
		if tab.Get() == want {
			return on
		}
		return off
	}
}

func chevronTurn(open *ui.Signal[bool]) func() float32 {
	return func() float32 {
		if open.Get() {
			return 0
		}
		return 180
	}
}

func (v *view) cardRadius() float32 {
	if v.t.Style == tokens.Blueprint {
		return 0
	}
	return v.t.RadiusCard
}

func (v *view) setTab(tab Tab) {
	v.tab.Set(tab)
	if v.p.OnTabChange != nil {
		v.p.OnTabChange(tab)
	}
}

func (v *view) setFilter(f Filter) {
	v.filt.Set(f)
	if v.p.OnFilterChange != nil {
		v.p.OnFilterChange(f)
	}
}

func (v *view) setFollow(on bool) {
	v.fol.Set(on)
	if v.p.OnFollowChange != nil {
		v.p.OnFollowChange(on)
	}
}

func (v *view) setOpen(on bool) {
	if on {
		if v.hgt.Peek() < minHeight {
			v.hgt.Set(openHeight)
		}
	}
	v.open.Set(on)
	if v.p.OnExpandedChange != nil {
		v.p.OnExpandedChange(on)
	}
}

func (v *view) setHeight(h float32) {
	h = float32(math.Max(minHeight, math.Min(maxHeight, float64(h))))
	v.hgt.Set(h)
	if v.p.OnHeightChange != nil {
		v.p.OnHeightChange(h)
	}
}

func (v *view) setPick(id string) {
	v.pick.Set(id)
	if v.p.OnSelectedChange != nil {
		v.p.OnSelectedChange(id)
	}
}

func (v *view) canvas() {
	ui.Box().Style(s.Of(
		s.Grow(1), s.MinHeight(0), s.Align(s.Center), s.Justify(s.Center),
		s.Background(v.t.Stage), s.Overflow(s.Clip), s.Padding(v.t.Space4),
		s.Position(s.Relative),
	)).Children(func() {
		// The dot field is its own layer so it paints over the stage fill.
		ui.Box().Style(s.Of(
			s.Position(s.Absolute), s.Left(0), s.Right(0), s.Top(0), s.Bottom(0),
		)).Draw(func(p *ui.Painter, r ui.Rect) {
			dot := alpha(v.t.FG, 0.09)
			for y := float32(8); y < r.H; y += 16 {
				for x := float32(8); x < r.W; x += 16 {
					p.Fill(ui.Rect{X: r.X + x, Y: r.Y + y, W: 1.4, H: 1.4}, dot, 1)
				}
			}
		})
		v.strip()
	})
}

func (v *view) strip() {
	ui.Row().Style(s.Of(s.Align(s.Center), s.MaxWidth(s.Fill), s.Overflow(s.ClipX), s.Padding(6))).
		Role(ui.RoleGroup).Label("Steps of the workflow").Children(func() {
		ui.Dynamic(func() {
			for i, st := range v.p.Steps {
				if i > 0 {
					done := v.shownSpanFor(st.ID)
					col := v.t.Faint
					if done {
						col = tokens.Mix(v.t.FG, v.t.Faint, 0.4)
					}
					ui.Box().Style(s.Of(s.Width(14), s.Height(1.5), s.Background(col)))
				}
				state := v.stepState(st.ID)
				picked := v.pick.Get() == st.ID
				ring := alpha(v.t.Line, 0.8)
				rw := float32(1)
				switch state {
				case "run":
					ring, rw = v.t.AccentMark, 1.5
				case "retry", "wait":
					ring, rw = v.t.WarnMark, 1.5
				case "bad":
					ring, rw = v.t.BadMark, 1.5
				}
				fill := s.Transparent
				if picked {
					if v.t.Style == tokens.Studio {
						fill = v.rowOn()
					} else {
						ring, rw = v.t.LineStrong, 1.5
					}
				}
				ui.ButtonBase().Label(st.Title).OnClick(func() { v.setPick(st.ID) }).Style(s.Of(
					s.Height(34), s.Padding(0, 7), s.Gap(6), s.Align(s.Center), s.Radius(7*v.t.RK),
					s.Background(fill), s.BorderWidth(rw), s.BorderColor(ring),
					ui.Animate(motion.Transition(v.t, "fast", ui.Transition{Colors: true})),
				)).Children(func() {
					v.tile(st.Kind, st.Icon)
					show := picked || state == "run" || state == "retry" || state == "wait" || state == "bad"
					if show {
						ui.Text(st.Title).Style(tokens.Font(v.t, v.t.WeightRegular)).Style(s.FontSize(12), s.TextColor(v.t.FG), s.NoWrap(true), s.MaxLines(1))
					}
					if state == "ok" {
						ui.Icon(glyphs.Get("check", v.t.Style == tokens.Studio)).Style(s.Width(12), s.Height(12), s.TextColor(v.t.OKMark))
					}
				})
			}
		})
	})
}

func (v *view) drawer() {
	studio := v.t.Style == tokens.Studio
	hairline := alpha(v.t.Line, 0.5)
	drawerH := func() float32 {
		if v.open.Get() {
			return v.hgt.Get()
		}
		return headHeight
	}
	ui.Column().Style(s.Of(
		s.Position(s.Relative), s.Width(s.Fill), s.Background(v.t.Surface), s.NoShrink(true),
		s.BorderWidth(s.Pad(1, 0, 0, 0)), s.BorderColor(hairline),
		s.Height(drawerH),
		ui.Animate(motion.Transition(v.t, "base", ui.Transition{Height: true})),
	)).Children(func() {
		// The grip is the drawer's top edge: drag it, or use the arrows.
		grip := ui.Box().Style(s.Of(
			s.Position(s.Absolute), s.Left(0), s.Right(0), s.Top(-6), s.Height(12),
			s.Align(s.Center), s.Justify(s.Center), s.Cursor(s.CursorResizeNS),
		)).Role(ui.RoleSeparator).Orientation(ui.Horizontal).Label("Resize the run drawer").
			Range(minHeight, maxHeight, func() float64 { return float64(v.hgt.Get()) })
		grip.Focusable().OnKey(func(k ui.KeyEvent) bool {
			switch k.Key {
			case ui.KeyUp:
				v.setHeight(v.hgt.Peek() + 24)
			case ui.KeyDown:
				v.setHeight(v.hgt.Peek() - 24)
			case ui.KeyHome:
				v.setHeight(minHeight)
			case ui.KeyEnd:
				v.setHeight(maxHeight)
			default:
				return false
			}
			if !v.open.Peek() {
				v.setOpen(true)
			}
			return true
		})
		drag := struct {
			on bool
			y  float32
			h  float32
		}{}
		grip.OnPointer(func(ev ui.PointerEvent) {
			switch ev.Kind {
			case ui.PointerPress:
				drag.on, drag.y, drag.h = true, ev.Window.Y, v.hgt.Peek()
				if !v.open.Peek() {
					v.setOpen(true)
				}
			case ui.PointerMove:
				if drag.on {
					v.setHeight(drag.h - (ev.Window.Y - drag.y))
				}
			case ui.PointerRelease, ui.PointerCancel:
				drag.on = false
			}
		})

		v.head(hairline)

		if studio {
			// Studio's head is an off-white strip and its tabs end it.
			ui.Box().Style(s.Of(s.Height(1), s.Background(hairline)))
		}
		ui.Show(v.open, func() {
			v.tabs(hairline)
			v.body()
		})
	})
}

func (v *view) head(hairline s.Color) {
	studio := v.t.Style == tokens.Studio
	pad := s.Padding(0, v.t.Space4)
	if studio {
		pad = s.Padding(v.t.Space2, v.t.Space4, v.t.Space1, v.t.Space4)
	}
	headGap := v.t.Space2
	if v.p.Compact {
		headGap = v.t.Space1
	}
	ui.Row().Style(s.Of(
		s.Height(headHeight-1), s.Align(s.Center), s.Gap(headGap), s.NoShrink(true),
		pad, s.Background(v.headFill()),
	)).Children(func() {
		ui.ButtonBase().
			Label(func() string { return v.p.Label + " #" + v.p.RunID + ", " + stateWord(v.state()) }).
			Expanded(v.open).
			OnClick(func() { v.setOpen(!v.open.Peek()) }).
			Style(s.Of(
				s.Height(30), s.Gap(v.t.Space2), s.Align(s.Center), s.Margin(0, 0, 0, -v.t.Space2),
				s.Padding(0, v.t.Space2), s.Radius(smRadius(v.t)), s.Background(s.Transparent),
				s.Hover(s.Background(v.t.Row)),
			)).Children(func() {
			ui.Icon(glyphs.Get("chevron", studio)).Style(s.Of(
				s.Width(12), s.Height(12), s.TextColor(v.t.Muted),
				s.Rotate(chevronTurn(v.open)),
				ui.Animate(motion.Transition(v.t, "base", ui.Transition{Pose: true})),
			))
			if !v.p.Compact {
				ui.Text(v.p.Label).Style(tokens.Font(v.t, v.t.WeightMedium)).Style(s.FontSize(13), s.TextColor(v.t.FG), s.NoWrap(true))
				ui.Text("#"+v.p.RunID).Style(tokens.Font(v.t, v.t.WeightMedium)).Style(s.FontSize(13), s.TextColor(v.t.FG2), s.NoWrap(true))
			}
			v.tag()
		})

		if !v.p.Compact {
			ui.Text(func() string { return v.meta() }).Style(tokens.Font(v.t, v.t.WeightRegular)).Style(
				s.FontSize(12.5), s.TextColor(v.t.Muted), s.NoWrap(true), s.MaxLines(1))
		}

		ui.Box().Style(s.Grow(1))

		ui.Show(func() bool {
			st := v.state()
			return (st == Running || st == Waiting) && v.p.OnStop != nil
		}, func() {
			ui.ButtonBase().Label("Stop the run").OnClick(func() {
				if v.p.OnStop != nil {
					v.p.OnStop()
				}
			}).Style(v.headButton()).Children(func() {
				ui.Icon(glyphs.Get("stop", studio)).Style(s.Width(12), s.Height(12))
				if !v.p.Compact {
					ui.Text("Stop").Style(tokens.Font(v.t, v.t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(v.t.FG))
				}
			})
		})
		ui.Show(func() bool {
			st := v.state()
			return st != Running && st != Waiting && v.p.OnRunAgain != nil
		}, func() {
			ui.ButtonBase().Label("Run again").OnClick(func() {
				if v.p.OnRunAgain != nil {
					v.p.OnRunAgain()
				}
			}).Style(v.headButton()).Children(func() {
				ui.Icon(glyphs.Get("refresh", studio)).Style(s.Width(12), s.Height(12))
				if !v.p.Compact {
					ui.Text("Run again").Style(tokens.Font(v.t, v.t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(v.t.FG))
				}
			})
		})

		ui.Show(func() bool { return v.open.Get() && !v.p.Compact }, func() {
			ui.ButtonBase().Role(ui.RoleToggleButton).Label("Follow the run").Checked(v.fol).
				OnClick(func() { v.setFollow(!v.fol.Peek()) }).
				Style(s.Of(
					s.Width(28), s.Height(28), s.Align(s.Center), s.Justify(s.Center), s.Radius(v.t.RadiusPill),
					s.Background(func() s.Color {
						if v.fol.Get() {
							return v.hoverFill()
						}
						return s.Transparent
					}), s.TextColor(v.t.Muted),
					ui.Animate(motion.Transition(v.t, "fast", ui.Transition{Colors: true})),
				)).Children(func() {
				ui.Icon(icon("target", studio)).Style(s.Width(14), s.Height(14))
			})
		})
	})
}

func (v *view) tag() {
	ui.Row().Style(s.Of(
		s.Height(20), s.Padding(0, 7), s.Gap(5), s.Align(s.Center), s.Radius(v.t.RadiusTag),
		s.Background(func() s.Color { bg, _ := v.tagColors(v.state()); return bg }),
		s.TextColor(func() s.Color { _, fg := v.tagColors(v.state()); return fg }),
	)).Children(func() {
		ui.Show(func() bool { return v.state() == Running }, func() {
			fg := v.t.AccentFG
			if v.p.FrozenSpinner {
				frozenSpinner(fg)()
			} else {
				ui.Spinner().Style(s.Width(9), s.Height(9), s.TextColor(fg))
			}
		})
		ui.Text(func() string { return stateWord(v.state()) }).Style(tokens.Font(v.t, v.t.WeightMedium)).Style(
			s.FontSize(11.5), s.NoWrap(true))
	})
}

func (v *view) tabs(hairline s.Color) {
	opts := []struct {
		v Tab
		l string
	}{{StepsTab, "Steps"}, {LogTab, "Log"}, {DataTab, "Data"}}
	ui.Row().Style(s.Of(
		s.Height(tabsHeight), s.Align(s.Stretch), s.Gap(v.t.Space4), s.NoShrink(true),
		s.BorderWidth(s.Pad(0, 0, 1, 0)), s.BorderColor(hairline),
		s.Padding(0, v.t.Space4),
	)).Role(ui.RoleTabList).Label("Show").Children(func() {
		for _, o := range opts {
			o := o
			ui.ButtonBase().Role(ui.RoleTab).Label(o.l).Checked(func() bool { return v.tab.Get() == o.v }).
				OnClick(func() { v.setTab(o.v) }).Style(s.Of(
				s.Height(tabsHeight), s.Padding(0), s.Justify(s.Center),
				s.Background(s.Transparent), s.TextColor(tabText(v.tab, o.v, v.t.FG, v.t.Muted)),
				s.BorderWidth(s.Pad(0, 0, 2, 0)), s.BorderColor(tabText(v.tab, o.v, v.t.FG, s.Transparent)),
			)).Children(func() {
				ui.Text(o.l).Style(tokens.Font(v.t, v.t.WeightRegular)).Style(s.FontSize(13))
			})
		}
	})
}

func (v *view) body() {
	ui.Box().Style(s.Of(
		s.Grow(1), s.MinHeight(0), s.Overflow(s.Scroll), s.Padding(0, v.t.Space2, v.t.Space4, v.t.Space2),
	)).Role(ui.RoleTabPanel).Label(func() string { return tabLabel(v.tab.Get()) }).Children(func() {
		ui.Dynamic(func() {
			switch v.tab.Get() {
			case LogTab:
				v.logPanel()
			case DataTab:
				v.dataPanel()
			default:
				v.stepsPanel()
			}
		})
	})
}

func (v *view) stepsPanel() {
	hairline := alpha(v.t.Line, 0.5)
	ui.Column().Style(s.Of(s.Width(s.Fill))).Children(func() {
		ui.Row().Style(s.Of(
			s.Height(29), s.Align(s.Center), s.Gap(v.t.Space2), s.Padding(0, v.t.Space2, 1, v.t.Space2),
			s.BorderWidth(s.Pad(0, 0, 1, 0)), s.BorderColor(hairline),
			s.FontSize(12), s.TextColor(v.t.Muted), s.NoWrap(true),
		)).Children(func() {
			if v.p.Compact {
				ui.Box().Style(s.Grow(1))
			} else {
				ui.Box().Style(s.Width(s.Percent(42)))
			}
			axisStyle := s.Of(s.Width(s.Percent(30)), s.Height(16), s.Position(s.Relative))
			timeW := float32(48)
			if !v.p.Compact {
				axisStyle = s.Of(s.Grow(1), s.Height(16), s.Position(s.Relative))
				timeW = 56
			}
			ui.Box().Style(axisStyle).Children(func() {
				ui.Dynamic(func() {
					span := v.span()
					tick := v.tick(span)
					n := int(span / tick)
					for i := 0; i < n; i++ {
						ui.Text(fmt.Sprintf("%ds", int(float32(i)*tick))).Style(tokens.Font(v.t, v.t.WeightRegular)).Style(
							s.Position(s.Absolute), s.Left(s.Percent(float32(i)*tick/span*100)),
							s.FontSize(12), s.TextColor(v.t.Muted))
					}
				})
			})
			ui.Text("Time").Style(tokens.Font(v.t, v.t.WeightRegular)).Style(s.Width(timeW), s.TextAlign(s.End), s.FontSize(12), s.TextColor(v.t.Muted))
		})
		ui.Column().Style(s.Of(s.Width(s.Fill), s.Padding(v.t.Space1, 0, 0, 0))).Children(func() {
			ui.Dynamic(func() {
				now := v.time()
				state := v.state()
				picked := v.pick.Get()
				notice := false
				for _, sp := range v.shownSpans() {
					st := spanState(sp, state, now)
					v.spanRow(sp, st, picked)
					if v.p.Waiting != nil && state == Waiting && v.p.Waiting.Step == sp.Step && sp.Level == 0 && !notice {
						notice = true
						v.notice()
					}
				}
			})
		})
	})
}

func (v *view) spanRow(sp Span, st string, picked string) {
	studio := v.t.Style == tokens.Studio
	now := v.time()
	e := sp.End
	if e == 0 || e > now {
		e = now
	}
	dur := float32(math.Max(0, float64(e-sp.Start)))
	selected := picked == sp.Step && sp.Level == 0
	bg := s.Transparent
	if selected {
		bg = v.t.AccentBG
		if studio {
			bg = v.rowOn()
		}
	}
	ms := secs(dur)
	word := "done"
	switch st {
	case "run":
		word, ms = "running", ""
	case "retry":
		word, ms = "waiting to try again", "Waiting"
	case "wait":
		word, ms = "waiting for approval", "Waiting"
	case "bad":
		word, ms = "failed", "Failed"
	case "stop":
		word, ms = "stopped", "Stopped"
	}
	if ms == "" {
		ms = secs(dur)
	}
	label := fmt.Sprintf("%s, %s, %s", sp.Name, word, secs(dur))
	ui.ButtonBase().Label(label).OnClick(func() { v.setPick(sp.Step) }).Style(s.Of(
		s.Width(s.Fill), s.MinHeight(30), s.Align(s.Center), s.Gap(v.t.Space2),
		s.Padding(0, v.t.Space2), s.Radius(8*v.t.RK), s.Background(bg), s.FontSize(12.5),
		ui.Animate(motion.Transition(v.t, "fast", ui.Transition{Colors: true})),
		s.Hover(s.Background(v.t.Row)),
	)).Children(func() {
		nameStyle := s.Of(
			s.Align(s.Center), s.Gap(6), s.MinWidth(0),
			s.Padding(0, 0, 0, float32(sp.Level)*18),
		)
		if v.p.Compact {
			nameStyle = s.Of(nameStyle, s.Grow(1))
		} else {
			nameStyle = s.Of(nameStyle, s.Width(s.Percent(42)))
		}
		ui.Row().Style(nameStyle).Children(func() {
			v.tile(sp.Kind, sp.Icon)
			w := v.t.WeightRegular
			if sp.Level == 0 {
				w = v.t.WeightMedium
			}
			ui.Text(sp.Name).Style(tokens.Font(v.t, w)).Style(
				s.FontSize(12.5), s.TextColor(v.t.FG), s.NoWrap(true), s.MaxLines(1))
		})

		// The track: its time grid, then the bar in its kind's colour.
		ticks := v.ticks()
		col, hatch := v.barColor(sp, st)
		trackStyle := s.Of(s.Grow(1), s.Height(18), s.Position(s.Relative))
		msWidth := float32(56)
		if v.p.Compact {
			trackStyle = s.Of(s.Width(s.Percent(30)), s.Height(18), s.Position(s.Relative))
			msWidth = 48
		}
		ui.Box().Style(trackStyle).Draw(func(p *ui.Painter, r ui.Rect) {
			line := alpha(v.t.Line, 0.7)
			for i := 0; i <= ticks; i++ {
				x := r.X + r.W*float32(i)/float32(ticks)
				p.Fill(ui.Rect{X: x, Y: r.Y, W: 1, H: r.H}, line, 1)
			}
		}).Children(func() {
			bar := s.Of(
				s.Position(s.Absolute), s.Top(5), s.Height(8),
				s.Left(s.Percent(sp.Start/v.span()*100)),
				s.Width(s.Percent(float32(math.Max(0.6, float64((e-sp.Start)/v.span()*100))))),
				s.Radius(2.5*v.t.RK),
			)
			if hatch {
				bar = s.Of(bar, ui.GradientFill(ui.Stripes{Color: v.t.WarnMark, Width: 3, Gap: 3, Angle: 135}))
			} else {
				bar = s.Of(bar, s.Background(col))
			}
			ui.Box().Style(bar)
		})

		ui.Text(ms).Style(tokens.Font(v.t, v.t.WeightRegular)).Style(
			s.Width(msWidth), s.TextAlign(s.End), s.FontSize(12), s.TextColor(func() s.Color {
				switch st {
				case "bad":
					return v.t.Bad
				case "retry", "wait":
					return v.t.Warn
				}
				return v.t.FG2
			}()))
	})
}

func (v *view) notice() {
	w := *v.p.Waiting
	ui.Row().Style(s.Of(
		s.Align(s.Center), s.Gap(v.t.Space2), s.Padding(10, v.t.Space2),
		s.Margin(6, 0, v.t.Space1, 0), s.Radius(8*v.t.RK),
		s.Background(tokens.Mix(v.t.WarnBg, v.t.Surface, 0.45)),
	)).Role(ui.RoleGroup).Label(w.Title + " waits for you").Children(func() {
		ui.Icon(icon("alert", v.t.Style == tokens.Studio)).Style(s.Width(16), s.Height(16), s.TextColor(v.t.WarnMark))
		ui.Column().Style(s.Of(s.Grow(1), s.MinWidth(0))).Children(func() {
			ui.Text(w.Title).Style(tokens.Font(v.t, v.t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(v.t.FG))
			if w.Detail != "" {
				ui.Text(w.Detail).Style(tokens.Font(v.t, v.t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(v.t.FG))
			}
		})
		ui.Row().Style(s.Of(s.Gap(6), s.Align(s.Center))).Children(func() {
			if v.p.OnReject != nil {
				ui.ButtonBase().Label("Reject").OnClick(v.p.OnReject).Style(s.Of(
					s.Height(28), s.Padding(0, 11), s.Radius(v.t.RadiusPill), s.Background(v.t.Surface),
					s.TextColor(v.t.FG), s.FontSize(12.5),
					s.BorderWidth(1), s.BorderColor(hairlineOf(v.t)),
					s.Hover(s.Background(v.t.Hover)),
				)).Children(func() {
					ui.Text("Reject").Style(tokens.Font(v.t, v.t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(v.t.FG))
				})
			}
			if v.p.OnApprove != nil {
				ui.ButtonBase().Label("Approve").OnClick(v.p.OnApprove).Style(s.Of(
					s.Height(28), s.Padding(0, 11), s.Gap(6), s.Radius(v.t.RadiusPill), s.Align(s.Center),
					s.Background(v.t.WarnBg), s.TextColor(v.t.Warn), s.FontSize(12.5),
					s.Hover(s.Background(v.t.WarnBg)),
				)).Children(func() {
					ui.Icon(glyphs.Get("check", v.t.Style == tokens.Studio)).Style(s.Width(12), s.Height(12), s.TextColor(v.t.Warn))
					ui.Text("Approve").Style(tokens.Font(v.t, v.t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(v.t.Warn))
				})
			}
		})
	})
}

func (v *view) logPanel() {
	hairline := alpha(v.t.Line, 0.5)
	ui.Column().Style(s.Of(s.Width(s.Fill))).Children(func() {
		ui.Row().Style(s.Of(
			s.Height(29), s.Align(s.Center), s.Gap(v.t.Space2), s.Padding(0, v.t.Space2, 1, v.t.Space2),
			s.BorderWidth(s.Pad(0, 0, 1, 0)), s.BorderColor(hairline),
			s.FontSize(12), s.TextColor(v.t.Muted),
		)).Children(func() {
			ui.Text("Time").Style(tokens.Font(v.t, v.t.WeightRegular)).Style(s.Width(62), s.FontSize(12), s.TextColor(v.t.Muted))
			ui.Text("Message").Style(tokens.Font(v.t, v.t.WeightRegular)).Style(s.Grow(1), s.FontSize(12), s.TextColor(v.t.Muted))
			v.filterButton()
		})
		ui.Dynamic(func() {
			lines := v.seenLines()
			if len(lines) == 0 {
				ui.Text(v.emptyLog()).Style(tokens.Font(v.t, v.t.WeightRegular)).Style(
					s.Padding(v.t.Space4, v.t.Space2), s.FontSize(12.5), s.TextColor(v.t.Muted))
				return
			}
			ui.Column().Style(s.Of(s.Width(s.Fill), s.Padding(v.t.Space1, 0, 0, 0))).Role(ui.RoleLog).Label("Run log").Children(func() {
				for _, l := range lines {
					v.logRow(l)
				}
			})
		})
	})
}

func (v *view) logRow(l LogLine) {
	bg := s.Transparent
	if l.Level == Error {
		bg = tokens.Mix(v.t.BadBg, v.t.Surface, 0.45)
	}
	ui.Row().Style(s.Of(
		s.Align(s.Center), s.Gap(v.t.Space2), s.Padding(5, v.t.Space2),
		s.Radius(8*v.t.RK), s.FontSize(12.5), s.Background(bg),
	)).Children(func() {
		ui.Text(stamp(l.At)).Style(tokens.Font(v.t, v.t.WeightRegular)).Style(
			s.Width(62), s.FontSize(12), s.TextColor(v.t.Muted))
		lbg, lfg := v.levelColors(l.Level)
		ui.Box().Style(s.Of(
			s.Width(56), s.Height(20), s.Align(s.Center), s.Justify(s.Center),
			s.Radius(v.t.RadiusTag), s.Background(lbg), s.TextColor(lfg),
		)).Children(func() {
			ui.Text(string(l.Level)).Style(tokens.Font(v.t, v.t.WeightMedium)).Style(s.FontSize(10.5), s.NoWrap(true))
		})
		ui.Row().Style(s.Of(s.Grow(1), s.MinWidth(0))).Children(func() {
			ui.Text(l.Title).Style(tokens.Font(v.t, v.t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(v.t.FG))
			if l.Message != "" {
				ui.Text(" "+l.Message).Style(tokens.Font(v.t, v.t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(v.t.FG2))
			}
		})
	})
}

func (v *view) filterButton() {
	ui.ButtonBase().Label(func() string { return "Show: " + filterLabel(v.filt.Get()) }).Style(s.Of(
		s.Height(24), s.Padding(0, v.t.Space2), s.Gap(v.t.Space1), s.Align(s.Center),
		s.Radius(smRadius(v.t)), s.Background(s.Transparent), s.TextColor(v.t.FG2),
		s.FontSize(12), s.NoWrap(true), s.Hover(s.Background(v.t.Row)),
	)).Children(func() {
		ui.Text(func() string { return filterLabel(v.filt.Get()) }).Style(tokens.Font(v.t, v.t.WeightRegular)).Style(
			s.FontSize(12), s.TextColor(v.t.FG2))
		ui.Icon(glyphs.Get("chevron", v.t.Style == tokens.Studio)).Style(s.Width(11), s.Height(11), s.TextColor(v.t.Muted))
	}).PopoverMenuButton(func(m *ui.Menu) {
		lines := v.lines()
		for _, o := range []struct {
			v Filter
			l string
		}{{AllLevels, "All levels"}, {Warnings, "Warnings"}, {Errors, "Errors"}} {
			o := o
			n := len(lines)
			if o.v != AllLevels {
				n = 0
				for _, l := range lines {
					if string(l.Level) == string(o.v) {
						n++
					}
				}
			}
			m.Item(o.l).Radio(v.filt.Peek() == o.v).Trailing(strconv.Itoa(n)).OnClick(func() { v.setFilter(o.v) })
		}
	})
}

func (v *view) dataPanel() {
	hairline := alpha(v.t.Line, 0.5)
	studio := v.t.Style == tokens.Studio
	ui.Column().Style(s.Of(s.Width(s.Fill))).Children(func() {
		ui.Row().Style(s.Of(
			s.Height(29), s.Align(s.Center), s.Padding(0, v.t.Space2, 1, v.t.Space2),
			s.BorderWidth(s.Pad(0, 0, 1, 0)), s.BorderColor(hairline),
			s.FontSize(12), s.TextColor(v.t.Muted),
		)).Children(func() {
			ui.Box().Style(s.Width(176))
			ui.Row().Style(s.Of(s.Grow(1), s.Gap(v.t.Space3))).Children(func() {
				ui.Text("Field").Style(tokens.Font(v.t, v.t.WeightRegular)).Style(s.Width(s.Percent(40)), s.FontSize(12), s.TextColor(v.t.Muted))
				ui.Text("Value").Style(tokens.Font(v.t, v.t.WeightRegular)).Style(s.Grow(1), s.FontSize(12), s.TextColor(v.t.Muted))
			})
		})
		ui.Dynamic(func() {
			done := v.doneSteps()
			if len(done) == 0 {
				ui.Text("No step has finished yet.").Style(tokens.Font(v.t, v.t.WeightRegular)).Style(
					s.Padding(v.t.Space4, v.t.Space2), s.FontSize(12.5), s.TextColor(v.t.Muted))
				return
			}
			cur := done[len(done)-1]
			for _, st := range done {
				if st.ID == v.pick.Get() {
					cur = st
				}
			}
			ui.Row().Style(s.Of(s.Align(s.Start), s.Gap(v.t.Space3), s.Padding(v.t.Space1, 0, 0, 0))).Children(func() {
				ui.Column().Style(s.Of(s.Width(176), s.Gap(v.t.Space1))).Children(func() {
					for _, st := range done {
						st := st
						pressed := st.ID == cur.ID
						bg := s.Transparent
						if pressed {
							bg = v.t.AccentBG
							if studio {
								bg = v.rowOn()
							}
						}
						ui.ButtonBase().Role(ui.RoleToggleButton).Label(st.Title).Checked(pressed).
							OnClick(func() { v.setPick(st.ID) }).Style(s.Of(
							s.Width(s.Fill), s.Height(30), s.Align(s.Center), s.Gap(v.t.Space2),
							s.Padding(0, v.t.Space2), s.Radius(smRadius(v.t)), s.Background(bg),
							s.FontSize(12.5), s.Hover(s.Background(v.t.Row)),
						)).Children(func() {
							v.tile(st.Kind, st.Icon)
							ui.Text(st.Title).Style(tokens.Font(v.t, v.t.WeightRegular)).Style(
								s.Grow(1), s.FontSize(12.5), s.TextColor(v.t.FG), s.NoWrap(true), s.MaxLines(1))
						})
					}
				})
				ui.Column().Style(s.Of(s.Grow(1), s.MinWidth(0), s.Padding(0, v.t.Space2, 0, 0))).Children(func() {
					ui.Text("Input").Style(tokens.Font(v.t, v.t.WeightMedium)).Style(
						s.FontSize(12), s.FixedLineHeight(18), s.Padding(6, 0, 2, 0), s.TextColor(v.t.Muted))
					v.fields(cur.Input)
					ui.Text("Output").Style(tokens.Font(v.t, v.t.WeightMedium)).Style(
						s.FontSize(12), s.FixedLineHeight(18), s.Padding(6, 0, 2, 0), s.TextColor(v.t.Muted))
					v.fields(cur.Output)
				})
			})
		})
	})
}

func (v *view) fields(list []Field) {
	ui.Column().Style(s.Of(s.Width(s.Fill), s.Margin(0, 0, v.t.Space2, 0), s.FontSize(12.5))).
		Role(ui.RoleList).Children(func() {
		for _, f := range list {
			ui.Row().Style(s.Of(s.Width(s.Fill), s.Padding(5, 0))).Children(func() {
				ui.Text(f.Key).Style(tokens.Font(v.t, v.t.WeightRegular)).Style(
					s.Width(s.Percent(40)), s.FontSize(12.5), s.TextColor(v.t.FG2))
				ui.Text(f.Value).Style(tokens.Font(v.t, v.t.WeightRegular)).Style(
					s.Grow(1), s.FontSize(12.5), s.TextColor(v.t.FG))
			})
		}
	})
}

// ---------------------------------------------------------------- state

func (v *view) span() float32 {
	return float32(math.Max(10, math.Ceil((float64(v.time())+0.5)/2)*2))
}

func (v *view) tick(span float32) float32 {
	maxW := float32(240) // the wide timeline's track
	if v.p.Compact {
		maxW = 122 // 30% of the 440px card's rows
	}
	for _, x := range []float32{2, 5, 10, 20} {
		if span/x*34 <= maxW {
			return x
		}
	}
	return 20
}

func (v *view) ticks() int {
	span, tick := v.span(), v.tick(v.span())
	n := int(span / tick)
	if n < 1 {
		n = 1
	}
	return n
}

func (v *view) shownSpans() []Span {
	now := v.time()
	out := make([]Span, 0, len(v.p.Spans))
	for _, sp := range v.p.Spans {
		if sp.Start <= now+1e-6 {
			out = append(out, sp)
		}
	}
	return out
}

func (v *view) shownSpanFor(step string) bool {
	for _, sp := range v.p.Spans {
		if sp.Step == step && sp.Start <= v.time()+1e-6 {
			return true
		}
	}
	return false
}

func spanState(sp Span, state State, time float32) string {
	if sp.End == 0 {
		if state == Stopped {
			return "stop"
		}
		if sp.State == SpanWait {
			return "wait"
		}
		return "run"
	}
	if time < sp.End {
		if sp.Kind == Retry {
			return "retry"
		}
		return "run"
	}
	if sp.State != "" {
		return string(sp.State)
	}
	return "ok"
}

func (v *view) stepState(id string) string {
	now := v.time()
	mine := []Span{}
	for _, sp := range v.p.Spans {
		if sp.Step == id && sp.Start <= now+1e-6 {
			mine = append(mine, sp)
		}
	}
	var main *Span
	for i := range mine {
		if mine[i].Level == 0 {
			main = &mine[i]
			break
		}
	}
	if main == nil {
		return ""
	}
	st := spanState(*main, v.state(), now)
	if st != "run" {
		return st
	}
	var cur *Span
	for i := range mine {
		if mine[i].Level > 0 {
			cur = &mine[i]
		}
	}
	if cur != nil && (cur.Kind == Retry || (cur.State == SpanBad && cur.End != 0 && now >= cur.End)) {
		return "retry"
	}
	return "run"
}

func (v *view) lines() []LogLine {
	now := v.time()
	out := make([]LogLine, 0, len(v.p.Log))
	for _, l := range v.p.Log {
		if l.At <= now+1e-6 {
			out = append(out, l)
		}
	}
	return out
}

func (v *view) seenLines() []LogLine {
	f := v.filt.Get()
	out := []LogLine{}
	for _, l := range v.lines() {
		if f == AllLevels || string(l.Level) == string(f) {
			out = append(out, l)
		}
	}
	return out
}

func (v *view) emptyLog() string {
	switch v.filt.Get() {
	case Warnings:
		return "No warnings in this run yet."
	case Errors:
		return "No errors in this run yet."
	}
	return "No lines in this run yet."
}

func (v *view) doneSteps() []Step {
	now := v.time()
	out := []Step{}
	for _, st := range v.p.Steps {
		for _, sp := range v.p.Spans {
			if sp.Step == st.ID && sp.Level == 0 && sp.End != 0 && sp.End <= now+1e-6 && (sp.State == "" || sp.State == SpanOK) {
				out = append(out, st)
				break
			}
		}
	}
	return out
}

func (v *view) meta() string {
	parts := []string{secs(v.time())}
	if n := v.tokens(); n > 0 {
		parts = append(parts, fmt.Sprintf("%.1fk tokens", float64(n)/1000))
		if c := v.cost(); c != 0 {
			parts = append(parts, "$"+fmt.Sprintf("%.3f", c))
		}
	}
	out := parts[0]
	for _, x := range parts[1:] {
		out += ", " + x
	}
	return out
}

func (v *view) headFill() s.Color {
	if v.t.Style == tokens.Studio {
		return v.t.Wash
	}
	return v.t.Surface
}

func (v *view) hoverFill() s.Color {
	if v.t.Style == tokens.Studio {
		return v.rowOn()
	}
	return v.t.Hover
}

func (v *view) rowOn() s.Color {
	if v.t.Mode == tokens.Dark {
		return s.RGBA(255, 255, 255, 0.12)
	}
	return s.RGBA(0, 0, 0, 0.065)
}

func (v *view) tagColors(st State) (bg, fg s.Color) {
	switch st {
	case Running:
		if v.t.Style == tokens.Blueprint {
			return tokens.Mix(v.t.AccentMark, v.t.Surface, 0.2), v.t.AccentFG
		}
		return v.t.AccentBG, v.t.AccentFG
	case Waiting:
		return v.t.WarnBg, v.t.Warn
	case Passed:
		return v.t.OKBg, v.t.OK
	case Failed:
		return v.t.BadBg, v.t.Bad
	}
	return v.t.Disabled, v.t.FG2
}

func (v *view) levelColors(l LogLevel) (bg, fg s.Color) {
	switch l {
	case Debug:
		return v.t.Hover, v.t.FG2
	case Info:
		return toneAt(v.t, "blue")
	case Warn:
		return v.t.WarnBg, v.t.Warn
	case Error:
		return v.t.BadBg, v.t.Bad
	}
	return v.t.Chip, v.t.FG2
}

func (v *view) headButton() s.Attr {
	if v.p.Compact {
		return s.Of(
			s.Width(28), s.Height(28), s.Align(s.Center), s.Justify(s.Center), s.Radius(v.t.RadiusPill),
			s.Background(s.Transparent), s.TextColor(v.t.Muted),
			s.Hover(s.Background(v.t.Row)), s.Hover(s.TextColor(v.t.FG)),
		)
	}
	return s.Of(
		s.Height(28), s.Padding(0, 11), s.Gap(6), s.Align(s.Center), s.Radius(v.t.RadiusPill),
		s.Background(s.Transparent), s.TextColor(v.t.FG2), s.FontSize(12.5),
		s.Hover(s.Background(v.t.Row)), s.Hover(s.TextColor(v.t.FG)),
	)
}

// tile draws a step's 18px mark in its kind's hue; Studio uses one grey.
func (v *view) tile(kind Kind, name string) {
	fg, bg := v.tileColors(kind)
	ui.Box().Style(s.Of(
		s.Width(18), s.Height(18), s.Align(s.Center), s.Justify(s.Center),
		s.Radius(5*v.t.RK), s.Background(bg), s.TextColor(fg),
	)).Children(func() {
		if name == "" {
			name = kindIcon(kind)
		}
		ui.Icon(stepIcon(name, v.t.Style == tokens.Studio)).Style(s.Width(11), s.Height(11))
	})
}

func (v *view) tileColors(kind Kind) (fg, bg s.Color) {
	if v.t.Style == tokens.Studio {
		return v.t.FG2, v.t.Chip
	}
	switch kind {
	case Trigger:
		return tonePair(v.t, "#ab4d0a", "#fee6d3", "#fdab81", "#472806")
	case AI, Model:
		return tonePair(v.t, "#7314fa", "#eae8fe", "#c0b6fd", "#302a4f")
	case Tool:
		return tonePair(v.t, "#0c7679", "#c5f6fb", "#21dce2", "#05373c")
	case App, Output:
		return tonePair(v.t, "#0963da", "#e0ecfe", "#9ac1fd", "#1b3051")
	case Branch:
		return tonePair(v.t, "#8c610a", "#f7ebc6", "#f5b23a", "#3b2f04")
	case Wait:
		return tonePair(v.t, "#c6107e", "#fee3ed", "#fda4cb", "#492134")
	case Approval:
		return tonePair(v.t, "#0c7a38", "#d5f5da", "#6ad485", "#14391e")
	case Retry:
		return v.t.Warn, v.t.WarnBg
	}
	return v.t.FG2, v.t.Chip
}

func (v *view) barColor(sp Span, st string) (col s.Color, hatch bool) {
	if st == "bad" {
		return v.t.BadMark, false
	}
	if st == "stop" {
		return v.t.Faint, false
	}
	if sp.Kind == Retry || st == "wait" {
		return v.t.WarnMark, true
	}
	studio := v.t.Style == tokens.Studio
	if studio {
		if st == "run" {
			return v.t.AccentMark, false
		}
		if sp.Level > 0 {
			return v.t.Muted, false
		}
		return v.t.FG2, false
	}
	fg, _ := v.tileColors(sp.Kind)
	if sp.Kind == Model {
		fg = tokens.Mix(fg, v.t.Surface, 0.75)
	}
	return fg, false
}

func toneAt(t tokens.Theme, key string) (bg, fg s.Color) {
	switch key {
	case "blue":
		return tonePair(t, "#0963da", "#e0ecfe", "#9ac1fd", "#1b3051")
	}
	return t.Chip, t.FG2
}

func tonePair(t tokens.Theme, lightFG, lightBG, darkFG, darkBG string) (fg, bg s.Color) {
	if t.Mode == tokens.Dark {
		return s.Hex(darkFG), s.Hex(darkBG)
	}
	return s.Hex(lightFG), s.Hex(lightBG)
}

func kindIcon(k Kind) string {
	switch k {
	case Trigger:
		return "bolt"
	case AI, Model:
		return "spark"
	case Tool:
		return "globe"
	case App:
		return "send"
	case Output:
		return "hash"
	case Branch:
		return "branch"
	case Wait:
		return "clock"
	case Approval:
		return "user"
	case Retry:
		return "refresh"
	}
	return "spark"
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func hairlineOf(t tokens.Theme) s.Color { return alpha(t.Line, 0.5) }

func smRadius(t tokens.Theme) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	return t.RadiusSm
}

func stateWord(st State) string {
	switch st {
	case Running:
		return "Running"
	case Waiting:
		return "Waiting"
	case Passed:
		return "Passed"
	case Failed:
		return "Failed"
	}
	return "Stopped"
}

func tabLabel(t Tab) string {
	switch t {
	case LogTab:
		return "Log"
	case DataTab:
		return "Data"
	}
	return "Steps"
}

func filterLabel(f Filter) string {
	switch f {
	case Warnings:
		return "Warnings"
	case Errors:
		return "Errors"
	}
	return "All levels"
}

// secs is upstream's secs(): one decimal under ten seconds, whole seconds on.
func secs(v float32) string {
	if v < 0 {
		v = 0
	}
	if v < 10 {
		return strconv.FormatFloat(math.Round(float64(v)*10)/10, 'f', 1, 64) + "s"
	}
	return strconv.Itoa(int(math.Round(float64(v)))) + "s"
}

// stamp is upstream's stamp(): mm:ss.ss.
func stamp(v float32) string {
	if v < 0 {
		v = 0
	}
	m := math.Floor(float64(v) / 60)
	sec := float64(v) - m*60
	return fmt.Sprintf("%02d:%05.2f", int(m), sec)
}

// frozenSpinner paints a three-quarter ring at phase zero for static
// captures, as upstream's .dm-spin border does.
func frozenSpinner(c s.Color) func() {
	return func() {
		ui.Box().Style(s.Of(s.Width(9), s.Height(9))).Draw(func(p *ui.Painter, r ui.Rect) {
			cx, cy := r.X+r.W/2, r.Y+r.H/2
			rad := r.W * 0.42
			var path ui.Path
			steps := 20
			for i := 0; i <= steps; i++ {
				a := -math.Pi/2 + 1.5*math.Pi*float64(i)/float64(steps)
				x, y := cx+rad*float32(math.Cos(a)), cy+rad*float32(math.Sin(a))
				if i == 0 {
					path.MoveTo(x, y)
				} else {
					path.LineTo(x, y)
				}
			}
			p.StrokePath(&path, 1.5, c)
		})
	}
}
