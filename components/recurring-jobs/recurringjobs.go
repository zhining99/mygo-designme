// Package recurringjobs is the native port of DesignMe's RecurringJobs: the
// agent tasks that run on a schedule, each with its last result and a switch.
package recurringjobs

import (
	"fmt"
	"math"
	"strings"
	"time"

	"github.com/czn574775237/mygo-designme/internal/lane1tokens"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Result is how a run's last attempt went. Running while it runs now; Never
// before its first run.
type Result string

const (
	Passed  Result = "passed"
	Failed  Result = "failed"
	Running Result = "running"
	Never   Result = "never"
)

// Run is one scheduled task.
type Run struct {
	Key      string
	Name     string
	Schedule string // in words, like "Mondays at 9:00"
	Next     string // like "Next in 2 days"; a paused run says Paused instead
	// Enabled is nil for on, upstream's default.
	Enabled *bool
	Result  Result
	Ago     string // "5 days ago", shown as "Passed 5 days ago"
	Error   string // why the last run failed
	Fix     string // label of a button that fixes a failed run
	Fixing  bool
	Icon    string // a package-local icon; "clock" by default
	Color   string // upstream avatar key: b, l, m, t or p
	// Brand marks a run that shows a service's own logo on a white tile.
	// The logo is not copied; the neutral layers glyph stands in for it.
	Brand string
}

func (r Run) on() bool { return r.Enabled == nil || *r.Enabled }

func (r Run) withEnabled(on bool) Run {
	r.Enabled = &on
	return r
}

//	Created is what New schedule hands over: the task, the days it runs on (0 for
//
// Monday to 6 for Sunday), the schedule in words and when it first runs.
type Created struct {
	Task     string
	Repeat   string // "day", "monday" or "custom"
	Days     []int
	Schedule string
	Next     string
}

// Live holds the values that may change after the view is made.
type Live struct {
	Runs *ui.Signal[[]Run]
}

// Props is the static configuration of the card.
type Props struct {
	Runs         []Run
	OnRunsChange func([]Run) // a switch paused or resumed a run
	OnRunNow     func(key string)
	OnFix        func(key string)
	OnCreate     func(Created)
	Time         string // the time new schedules run at, "9:00" by default
	Hour         int    // that time's hour, 9 by default
	Title        string // "Recurring jobs" by default
	Status       string // a line under the title, like "Next run in 17h"
	Live         *Live
	// FrozenSpinner pins the running ring to phase zero for static capture.
	FrozenSpinner bool
}

// SameRuns is a ui.Signal equality function for []Run.
func SameRuns(a, b []Run) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

var (
	fullDays = [7]string{"Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"}
	shortDay = [7]string{"Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"}
	week     = []int{0, 1, 2, 3, 4, 5, 6}
	weekdays = []int{0, 1, 2, 3, 4}
)

// words is upstream's schedule line: "Every day at 9:00", "Weekdays at 9:00",
// "Mondays at 9:00" or "Mon, Wed, Fri at 9:00".
func words(days []int, at string) string {
	switch {
	case len(days) == 7:
		return "Every day at " + at
	case same(days, weekdays):
		return "Weekdays at " + at
	case len(days) == 1:
		return fullDays[days[0]] + "s at " + at
	default:
		names := make([]string, len(days))
		for i, d := range days {
			names[i] = shortDay[d]
		}
		return strings.Join(names, ", ") + " at " + at
	}
}

func same(a, b []int) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

// firstRun is when the first run is from now: in hours within a day,
// otherwise in days.
func firstRun(days []int, hour int) string {
	if len(days) == 0 {
		return "Pick at least one day"
	}
	now := time.Now()
	today := (int(now.Weekday()) + 6) % 7
	var at time.Time
	for i, d := range days {
		t := time.Date(now.Year(), now.Month(), now.Day(), hour, 0, 0, 0, now.Location()).
			AddDate(0, 0, (d-today+7)%7)
		if !t.After(now) {
			t = t.AddDate(0, 0, 7)
		}
		if i == 0 || t.Before(at) {
			at = t
		}
	}
	if h := math.Round(at.Sub(now).Hours()); h < 24 {
		return fmt.Sprintf("First run in %dh", max(1, int(h)))
	}
	midnight := func(t time.Time) time.Time {
		return time.Date(t.Year(), t.Month(), t.Day(), 0, 0, 0, 0, t.Location())
	}
	daysOff := math.Round(midnight(at).Sub(midnight(now)).Hours() / 24)
	return fmt.Sprintf("First run in %d days", int(daysOff))
}

// New builds the card. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Title == "" {
		p.Title = "Recurring jobs"
	}
	if p.Time == "" {
		p.Time = "9:00"
	}
	if p.Hour == 0 {
		p.Hour = 9
	}
	var runsSig *ui.Signal[[]Run]
	if p.Live != nil && p.Live.Runs != nil {
		runsSig = p.Live.Runs
	} else {
		runsSig = ui.NewSignalFunc(append([]Run(nil), p.Runs...), SameRuns)
	}
	runsOf := func() []Run { return runsSig.Get() }

	// Pausing, resuming and a fix rewrite the list, as upstream hands the
	// whole list back through onRunsChange.
	edit := func(key string, fn func(*Run)) {
		all := append([]Run(nil), runsOf()...)
		for i := range all {
			if all[i].Key == key {
				fn(&all[i])
			}
		}
		runsSig.Set(all)
		if p.OnRunsChange != nil {
			p.OnRunsChange(all)
		}
	}

	formOpen := ui.NewSignal(false)
	task := ui.NewSignal("")
	repeat := ui.NewSignal("day")
	var dayOn [7]*ui.Signal[bool]
	for i := range dayOn {
		dayOn[i] = ui.NewSignal(i == 0 || i == 2 || i == 4)
	}
	daysNow := func() []int {
		switch repeat.Get() {
		case "day":
			return week
		case "monday":
			return []int{0}
		}
		var out []int
		for i, on := range dayOn {
			if on.Get() {
				out = append(out, i)
			}
		}
		return out
	}

	studio := t.Style == tokens.Studio
	card := s.Of(
		t.CardStyle(), s.Width(440), s.FontSize(13), s.Font(t.Sans),
		s.TextColor(t.FG), s.Padding(t.Space4), s.Gap(0),
	)
	if studio {
		card = s.Of(
			t.CardStyle(), s.Width(440), s.FontSize(13), s.Font(t.Sans),
			s.TextColor(t.FG), s.Padding(0), s.Gap(0), s.Overflow(s.Clip),
		)
	}
	root := ui.Column().Style(card)

	headStyle := s.Of(s.Align(s.Center), s.Gap(t.Space3), s.Padding(0, 0, t.Space2, 0))
	if studio {
		headStyle = s.Of(
			s.Align(s.Center), s.Gap(t.Space3), s.MinHeight(61),
			s.Padding(16, 16), s.Background(lane1tokens.Strip(t)),
			s.BorderWidth(0, 0, 1, 0), s.BorderColor(t.Line),
			s.Radius(t.RadiusCard, t.RadiusCard, 0, 0),
		)
	}
	headTile := s.Of(
		s.Width(28), s.Height(28), s.Align(s.Center), s.Justify(s.Center),
		s.Radius(8*t.RK), s.Background(t.Chip), s.TextColor(t.FG2),
	)
	if studio {
		headTile = s.Of(
			s.Width(28), s.Height(28), s.Align(s.Center), s.Justify(s.Center),
			s.Radius(10), s.Background(t.Surface), s.TextColor(t.FG2),
			s.Shadow(s.BoxShadow{Spread: 1, Color: t.Hair}),
		)
	}

	root.Children(func() {
		ui.Row().Style(headStyle).Children(func() {
			ui.Box().Style(headTile).Children(func() {
				ui.Icon(localIcon("clock", studio)).Style(s.Width(16), s.Height(16))
			})
			ui.Column().Style(s.Of(s.Grow(1), s.Gap(0))).Children(func() {
				ui.Text(p.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
					s.FontSize(14), s.FixedLineHeight(20), s.TextColor(t.FG),
				))
				if p.Status != "" {
					ui.Text(p.Status).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
						s.FontSize(12), s.FixedLineHeight(18), s.TextColor(t.Muted),
						s.MaxLines(1), s.NoWrap(true),
					))
				}
			})
		})

		listStyle := s.Of(s.Width(s.Fill), s.Gap(0))
		if studio {
			listStyle = s.Of(s.Width(s.Fill), s.Gap(0), s.Padding(t.Space2, t.Space4))
		}
		ui.Column().Style(listStyle).Role(ui.RoleList).Label("Schedules").Children(func() {
			ui.For(runsOf, func(r Run) string { return r.Key }, func(r Run) {
				runRow(t, r, p, studio, edit)
			})
		})

		if p.OnCreate != nil {
			footStyle := s.Of(
				s.Align(s.Center), s.Padding(10, 0, 0, 0),
				s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)),
			)
			if studio {
				footStyle = s.Of(
					s.Align(s.Center), s.Padding(16, 16),
					s.Background(lane1tokens.Strip(t)),
					s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line),
					s.Radius(0, 0, t.RadiusCard, t.RadiusCard),
				)
			}
			ui.Row().Style(footStyle).Children(func() {
				addButton(t, studio, formOpen)
			})
			ui.Show(formOpen, func() {
				newSchedule(t, p, studio, task, repeat, dayOn, daysNow, formOpen)
			})
		}
	})
	return root
}

func addButton(t tokens.Theme, studio bool, open *ui.Signal[bool]) {
	st := s.Of(
		s.Height(32), s.Align(s.Center), s.Gap(t.Space3),
		s.Padding(0, t.Space3, 0, 0), s.FontSize(13), s.TextColor(t.FG2),
		s.Radius(8*t.RK), s.Cursor(s.CursorPointer),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		s.Hover(s.Background(t.Row), s.TextColor(t.FG)),
	)
	if studio {
		from, to := lane1tokens.Btn2(t)
		st = s.Of(
			s.Height(28), s.Align(s.Center), s.Gap(6), s.Padding(0, 12, 0, 10),
			s.FontSize(13), s.FontWeight(t.WeightMedium), s.TextColor(t.FG),
			s.Radius(t.RadiusPill), s.Cursor(s.CursorPointer),
			ui.GradientFill(ui.LinearGradient{Stops: []ui.GradientStop{
				{Color: from, At: 0}, {Color: to, At: 1},
			}, Angle: 180}),
			lane1tokens.Btn2Depth(t),
			s.Hover(lane1tokens.Btn2Hover(t)),
		)
	}
	ui.ButtonBase().Label("New schedule").Expanded(open).OnClick(func() {
		open.Set(!open.Peek())
	}).Style(st).Children(func() {
		if studio {
			ui.Icon(localIcon("plus", true)).Style(s.Width(12), s.Height(12))
		} else {
			ui.Box().Style(s.Of(s.Width(28), s.Padding(0, 8))).Children(func() {
				ui.Icon(localIcon("plus", false)).Style(s.Width(16), s.Height(16))
			})
		}
		ui.Text("New schedule").Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(13))
	})
}

func runRow(t tokens.Theme, r Run, p Props, studio bool, edit func(string, func(*Run))) {
	on := r.on()
	running := r.Result == Running
	row := ui.Column().Style(s.Of(s.Width(s.Fill), s.Padding(8, 0))).Role(ui.RoleListItem)
	row.Children(func() {
		ui.Row().Style(s.Of(s.Width(s.Fill), s.Align(s.Center), s.Gap(t.Space3), s.FontSize(13))).Children(func() {
			tile := s.Of(
				s.Width(28), s.Height(28), s.Align(s.Center), s.Justify(s.Center),
				s.NoShrink(true),
				s.Radius(8*t.RK),
				ui.Animate(motion.Transition(t, "fast", ui.Transition{Opacity: true})),
			)
			bg, ink := lane1tokens.AvatarInk(r.Color)
			if r.Color == "" {
				bg, ink = lane1tokens.AvatarInk("b")
			}
			switch {
			case r.Brand != "":
				tile = s.Of(tile, s.Background(t.Surface), s.TextColor(t.FG),
					s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.Line, 0.5)}))
			case studio:
				tile = s.Of(tile, s.Radius(10), s.Background(t.Surface),
					s.TextColor(t.FG2), s.Shadow(s.BoxShadow{Spread: 1, Color: t.Hair}))
			case on:
				tile = s.Of(tile, s.Background(bg), s.TextColor(ink))
			default:
				tile = s.Of(tile, s.Background(bg), s.TextColor(ink), s.Opacity(0.5))
			}
			mark := r.Icon
			if r.Brand != "" {
				mark = "layers"
			}
			ui.Box().Style(tile).Children(func() {
				ui.Icon(localIcon(mark, studio)).Style(s.Width(16), s.Height(16))
			})

			ui.Column().Style(s.Of(s.Grow(1), s.Gap(0), s.MaxLines(1))).Children(func() {
				nameColor := t.FG
				if !on {
					nameColor = t.Muted
				}
				ui.Text(r.Name).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(13), s.FixedLineHeight(20), s.TextColor(nameColor),
					s.MaxLines(1), s.NoWrap(true),
				))
				when := r.Schedule + " · " + r.Next
				if !on {
					when = r.Schedule + " · Paused"
				}
				ui.Text(when).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(12), s.FixedLineHeight(18), s.TextColor(t.Muted),
					s.MaxLines(1), s.NoWrap(true),
				))
				resultLine(t, r, p.FrozenSpinner, studio)
			})

			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space2), s.NoShrink(true))).Children(func() {
				if p.OnRunNow != nil {
					runNow(t, r, on, running, p.OnRunNow)
				}
				pauseSwitch(t, r, on, func(next bool) {
					edit(r.Key, func(x *Run) { *x = x.withEnabled(next) })
				})
			})
		})

		if r.Result == Failed && r.Fix != "" {
			ui.Row().Style(s.Of(s.Width(s.Fill), s.Padding(t.Space2, 0, 0, 40))).Children(func() {
				fixStyle := s.Of(
					s.Height(28), s.Align(s.Center), s.Gap(6), s.Padding(0, 12),
					s.Radius(t.RadiusPill), s.FontSize(12.5), s.FontWeight(t.WeightMedium),
					s.Background(t.Accent), s.TextColor(t.OnAccent), s.Cursor(s.CursorPointer),
				)
				if t.Style == tokens.Blueprint {
					fixStyle = s.Of(fixStyle, s.Radius(0))
				}
				label := r.Fix
				if r.Fixing {
					label = "Reconnecting"
				}
				ui.ButtonBase().Label(label).Disabled(r.Fixing).OnClick(func() {
					if r.Fixing || p.OnFix == nil {
						return
					}
					p.OnFix(r.Key)
				}).Style(fixStyle).Children(func() {
					if r.Fixing {
						ring(t, p.FrozenSpinner, t.OnAccent)
					}
					ui.Text(label).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5))
				})
			})
		}
	})
}

func resultLine(t tokens.Theme, r Run, frozen, studio bool) {
	color := t.Muted
	if r.Result == Failed {
		color = t.Bad
	}
	ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(5), s.FixedLineHeight(18))).Children(func() {
		switch r.Result {
		case Running:
			ring(t, frozen, t.AccentMark)
		case Passed:
			ui.Icon(localIcon("ok", studio)).Style(s.Width(16), s.Height(16), s.TextColor(t.OKMark))
		case Failed:
			ui.Icon(localIcon("alert", studio)).Style(s.Width(16), s.Height(16), s.TextColor(t.BadMark))
		}
		ui.Text(resultText(r)).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(12), s.TextColor(color), s.MaxLines(2),
		))
	})
}

func resultText(r Run) string {
	switch r.Result {
	case Running:
		return "Running now"
	case Passed:
		if r.Ago != "" {
			return "Passed " + r.Ago
		}
		return "Passed"
	case Failed:
		if r.Error != "" {
			return "Failed: " + r.Error
		}
		return "Failed"
	default:
		return "No runs yet"
	}
}

func runNow(t tokens.Theme, r Run, on, running bool, fn func(string)) {
	st := s.Of(
		s.Height(28), s.Align(s.Center), s.Padding(0, t.Space2),
		s.Radius(t.RadiusPill), s.FontSize(12.5), s.TextColor(t.FG2),
		s.Cursor(s.CursorPointer),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		s.Hover(s.Background(t.Row), s.TextColor(t.FG)),
	)
	if t.Style == tokens.Blueprint {
		st = s.Of(st, s.Radius(0))
	}
	if running || !on {
		st = s.Of(st, s.TextColor(t.Disabled), s.Hover(s.Background(s.Transparent)))
	}
	ui.ButtonBase().Label("Run " + r.Name + " now").Disabled(running || !on).OnClick(func() {
		fn(r.Key)
	}).Style(st).Children(func() {
		ui.Text("Run now").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5))
	})
}

func pauseSwitch(t tokens.Theme, r Run, on bool, onChange func(bool)) {
	state := ui.NewSignal(on)
	first := true
	ui.Watch(state.Get, func(v, _ bool) {
		// The signal begins at the row's own value; only a change of the
		// person's is handed back.
		if first {
			first = false
			return
		}
		onChange(v)
	})
	el := ui.SwitchBase(state).Label(r.Name)
	el.Style(s.Of(
		s.Width(30), s.Height(18), s.Radius(9*t.RK), s.NoShrink(true),
		s.Position(s.Relative), s.Cursor(s.CursorPointer),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
	)).Style(s.Dynamic(func() s.Attr {
		if state.Get() {
			return s.Background(t.Accent)
		}
		return s.Background(tokens.Mix(t.Muted, t.Surface, 0.8))
	})).Children(func() {
		ui.Box().Style(s.Of(
			s.Position(s.Absolute), s.Top(2), s.Width(14), s.Height(14),
			s.Radius(t.RadiusPill),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Position: true, Colors: true})),
			s.Dynamic(func() s.Attr {
				if state.Get() {
					return s.Of(s.Left(14), s.Background(t.OnAccent))
				}
				return s.Of(s.Left(2), s.Background(s.RGB(255, 255, 255)))
			}),
			s.Shadow(s.BoxShadow{Y: 1, Blur: 2, Color: s.RGBA(0, 0, 0, 0.2)}),
		))
	})
}

func newSchedule(t tokens.Theme, p Props, studio bool, task, repeat *ui.Signal[string], dayOn [7]*ui.Signal[bool], daysNow func() []int, open *ui.Signal[bool]) {
	panel := s.Of(
		s.Width(272), s.Padding(t.Space3), s.Gap(t.Space2),
		s.Background(t.Surface), s.BorderWidth(1), s.BorderColor(t.Line),
		s.Radius(t.RadiusIn), s.Shadow(t.ShadowPops),
	)
	if studio {
		panel = s.Of(
			s.Width(288), s.Padding(t.Space4), s.Gap(t.Space2),
			s.Background(t.Surface), s.BorderWidth(1), s.BorderColor(t.Line),
			s.Radius(t.RadiusCard), s.Shadow(t.ShadowPops),
		)
	}
	bottom := float32(0)
	if studio {
		bottom = t.Space4
	}
	ui.Box().Style(s.Of(s.Width(s.Fill), s.Padding(0, t.Space4, bottom, t.Space4))).Children(func() {
		ui.Column().Style(panel).Role(ui.RoleDialog).Label("New schedule").Children(func() {
			ui.Text("New schedule").Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
				s.FontSize(13), s.FixedLineHeight(18), s.TextColor(t.FG),
			))
			ui.TextInputBase(task).Placeholder("What should the agent do?").
				Label("What should the agent do?").Style(s.Of(
				s.Width(s.Fill), s.Height(32), s.FontSize(13), s.TextColor(t.FG),
				s.Padding(0, 10), s.Radius(t.RadiusField), s.Background(t.Surface),
				s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.FieldLine, 0.5)}),
			))

			ui.Row().Style(s.Of(s.Width(s.Fill), s.Gap(0), s.Padding(2), s.Background(t.Chip), s.Radius(t.RadiusField))).
				Role(ui.RoleGroup).Label("Repeat").Children(func() {
				for _, o := range []struct{ key, label string }{
					{"day", "Every day"}, {"monday", "Every Monday"}, {"custom", "Custom"},
				} {
					o := o
					ui.ButtonBase().Label(o.label).OnClick(func() { repeat.Set(o.key) }).Style(s.Of(
						s.Grow(1), s.Height(28), s.Align(s.Center), s.Justify(s.Center),
						s.Radius(8*t.RK), s.FontSize(12.5), s.Cursor(s.CursorPointer),
						ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
						s.Dynamic(func() s.Attr {
							if repeat.Get() == o.key {
								return s.Of(s.Background(t.Surface), s.TextColor(t.FG))
							}
							return s.Of(s.Background(s.Transparent), s.TextColor(t.FG2))
						}),
					)).Children(func() {
						ui.Text(o.label).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5))
					})
				}
			})

			ui.Show(func() bool { return repeat.Get() == "custom" }, func() {
				ui.Row().Style(s.Of(s.Width(s.Fill), s.Gap(t.Space1))).Role(ui.RoleGroup).Label("Days").Children(func() {
					for i := range dayOn {
						i := i
						ui.ToggleBase(dayOn[i]).Label(fullDays[i]).Style(s.Of(
							s.Grow(1), s.Height(28), s.Align(s.Center), s.Justify(s.Center),
							s.Radius(t.RadiusSm), s.FontSize(12), s.Cursor(s.CursorPointer),
							ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
							s.Dynamic(func() s.Attr {
								if dayOn[i].Get() {
									return s.Of(s.Background(t.AccentBG), s.TextColor(t.AccentFG))
								}
								return s.Of(s.Background(t.Chip), s.TextColor(t.FG2))
							}),
						)).Children(func() {
							ui.Text(shortDay[i][:1]).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12))
						})
					}
				})
			})

			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space2), s.Padding(2, 0, 0, 0))).Children(func() {
				ui.Text(func() string { return firstRun(daysNow(), p.Hour) }).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.Grow(1), s.FontSize(12), s.TextColor(t.Muted), s.MaxLines(1), s.NoWrap(true),
				))
				create := s.Of(
					s.Height(28), s.Padding(0, 12), s.Align(s.Center), s.Justify(s.Center),
					s.Radius(t.RadiusPill), s.FontSize(12.5), s.FontWeight(t.WeightMedium),
					s.Cursor(s.CursorPointer),
				)
				ui.ButtonBase().Label("Create").Disabled(func() bool {
					return strings.TrimSpace(task.Get()) == "" || len(daysNow()) == 0
				}).OnClick(func() {
					name := strings.TrimSpace(task.Peek())
					days := daysNow()
					if name == "" || len(days) == 0 {
						return
					}
					run := Created{
						Task:     name,
						Repeat:   repeat.Peek(),
						Days:     append([]int(nil), days...),
						Schedule: words(days, p.Time),
						Next:     strings.Replace(firstRun(days, p.Hour), "First run", "Next", 1),
					}
					if p.OnCreate != nil {
						p.OnCreate(run)
					}
					task.Set("")
					open.Set(false)
				}).Style(s.Dynamic(func() s.Attr {
					if strings.TrimSpace(task.Get()) == "" || len(daysNow()) == 0 {
						return s.Of(create, s.Background(t.Soft), s.TextColor(t.Disabled))
					}
					return s.Of(create, s.Background(t.Accent), s.TextColor(t.OnAccent))
				})).Children(func() {
					ui.Text("Create").Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5))
				})
			})
		})
	})
}

// ring is upstream's turning ring while a run is at work; frozen in static
// captures.
func ring(t tokens.Theme, frozen bool, color s.Color) {
	if !frozen {
		ui.Spinner().Style(s.Width(11), s.Height(11), s.TextColor(color))
		return
	}
	ui.Box().Style(s.Of(s.Width(11), s.Height(11), s.TextColor(color))).Draw(func(p *ui.Painter, r ui.Rect) {
		cx, cy := r.X+r.W/2, r.Y+r.H/2
		in, out, w := r.W*0.22, r.W*0.46, r.W*0.09
		for i := range 12 {
			sin, cos := math.Sincos(float64(i) * 2 * math.Pi / 12)
			sx, sy := float32(sin), -float32(cos)
			var path ui.Path
			path.MoveTo(cx+sx*in, cy+sy*in).LineTo(cx+sx*out, cy+sy*out)
			age := (12 - i) % 12
			p.StrokePath(&path, w, color.Alpha(1-float32(age)/12*0.85))
		}
	})
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }
