// Package segmentedcontrol is the native port of DesignMe's SegmentedControl:
// one choice from a few views, on a raised knob that slides to the pick. Its
// Demo is the upstream month card, with the pricing launch's calendar and list.
package segmentedcontrol

import (
	"fmt"
	"strconv"
	"time"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// View is the panel the upstream demo switches between.
type View string

const (
	ViewList View = "list"
	ViewCal  View = "cal"
)

// As mirrors upstream's as prop: tabs switch a panel, radio sets an option.
type As string

const (
	Tabs  As = "tabs"
	Radio As = "radio"
)

// Option is one choice. Icon-only options name themselves through Title.
type Option struct {
	Value string
	Label string
	Title string
	Icon  string
}

// Event is one day of the demo month. Launch marks the one accent event.
type Event struct {
	Day    int
	Name   string
	Time   string
	Launch bool
}

// Demo is the month card around the control.
type MonthDemo struct {
	Year, Month int
	View        View
	Day         int
	Events      []Event
	NoMotion    bool
}

// Live holds the values that may change after the view is made.
type Live struct {
	Value *ui.Signal[string]
	Day   *ui.Signal[int]
	Month *ui.Signal[int]
}

// Props mirrors SegmentedControlProps and adds the demo state used by
// StageProps. ClassName is kept for API parity; native layout has no CSS.
type Props struct {
	Options       []Option
	Value         string
	DefaultValue  string
	OnValueChange func(string)
	Label         string
	As            As
	ID            string
	ClassName     string
	Demo          *MonthDemo
	Live          *Live
}

var listIcon = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 4h10M3 8h10M3 12h7"/></svg>`))
var calIcon = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="12" height="11" rx="1.5"/><path d="M2 6.5h12M5 2v3M11 2v3"/></svg>`))

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func pillRadius(t tokens.Theme) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	return t.RadiusPill
}

func optionWidth(o Option) float32 {
	if o.Icon != "" && o.Label == "" {
		return 36
	}
	w := float32(len([]rune(o.Label)))*7 + 28
	if o.Icon != "" {
		w += 20
	}
	if w < 36 {
		return 36
	}
	return w
}

type state struct {
	value *ui.Signal[string]
	day   *ui.Signal[int]
	month *ui.Signal[int]
}

func newState(p Props) *state {
	st := &state{}
	if p.Live != nil && p.Live.Value != nil {
		st.value = p.Live.Value
	} else {
		v := p.Value
		if v == "" {
			v = p.DefaultValue
		}
		if v == "" && len(p.Options) > 0 {
			v = p.Options[0].Value
		}
		st.value = ui.NewSignal(v)
	}
	if p.Live != nil && p.Live.Day != nil {
		st.day = p.Live.Day
	} else {
		d := 1
		if p.Demo != nil {
			d = p.Demo.Day
		}
		st.day = ui.NewSignal(d)
	}
	if p.Live != nil && p.Live.Month != nil {
		st.month = p.Live.Month
	} else {
		m := 1
		if p.Demo != nil {
			m = p.Demo.Month
		}
		st.month = ui.NewSignal(m)
	}
	return st
}

// New builds the control, or the full upstream month card when Demo is set.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Demo != nil {
		return monthCard(t, p)
	}
	return control(t, p)
}

func control(t tokens.Theme, p Props) ui.Element {
	return controlWithState(t, p, newState(p))
}

func controlWithState(t tokens.Theme, p Props, st *state) ui.Element {
	root := ui.Row().Style(s.Of(
		s.Position(s.Relative), s.Height(36), s.Padding(3),
		s.Background(t.Chip), s.Radius(pillRadius(t)), s.NoShrink(true),
	))
	root.Role(ui.RoleTabList).Label(p.Label)
	if p.As == Radio {
		root.Role(ui.RoleRadioGroup)
	}

	knobWidth := func() float32 {
		for _, o := range p.Options {
			if o.Value == st.value.Get() {
				return optionWidth(o)
			}
		}
		return 36
	}
	knobLeft := func() float32 {
		x := float32(3)
		for _, o := range p.Options {
			if o.Value == st.value.Get() {
				return x
			}
			x += optionWidth(o)
		}
		return 3
	}

	root.Children(func() {
		knob := ui.Box().Style(s.Of(
			s.Position(s.Absolute), s.Top(3), s.Height(30),
			s.Left(knobLeft), s.Width(knobWidth),
			s.Background(t.Raised), s.Radius(pillRadius(t)),
			s.Shadow(t.ShadowPops),
		))
		if p.Demo == nil || !p.Demo.NoMotion {
			knob.Style(ui.Animate(motion.Transition(t, "base", ui.Transition{Position: true, Size: true})))
		}
		knob.AccessHidden(true)

		for _, o := range p.Options {
			option := o
			set := func() {
				st.value.Set(option.Value)
				if p.OnValueChange != nil {
					p.OnValueChange(option.Value)
				}
			}
			label := option.Title
			if label == "" {
				label = option.Label
			}
			b := ui.ButtonBase().Label(label)
			b.Style(s.Of(
				s.Width(optionWidth(option)), s.Height(30), s.Radius(pillRadius(t)),
				s.FontSize(13), ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
				s.Dynamic(func() s.Attr {
					if option.Value == st.value.Get() {
						return s.TextColor(t.FG)
					}
					return s.Of(s.TextColor(t.FG2), s.Hover(s.TextColor(t.FG)))
				}),
			))
			if p.As == Radio {
				b.Role(ui.RoleRadio).Checked(func() bool { return option.Value == st.value.Get() })
			} else {
				b.Role(ui.RoleTab).AccessSelected(func() bool { return option.Value == st.value.Get() })
			}
			b.OnClick(set)
			b.Children(func() {
				switch option.Icon {
				case "list":
					ui.Icon(listIcon).Style(s.Of(s.Width(14), s.Height(14)))
				case "cal":
					ui.Icon(calIcon).Style(s.Of(s.Width(14), s.Height(14)))
				default:
					ui.Text(option.Label).Style(tokens.Font(t, t.WeightRegular))
				}
			})
		}
	})
	root.OnKey(func(k ui.KeyEvent) bool {
		i := -1
		for j, o := range p.Options {
			if o.Value == st.value.Peek() {
				i = j
			}
		}
		if i < 0 {
			return false
		}
		to := -1
		switch k.Key {
		case ui.KeyRight:
			to = (i + 1) % len(p.Options)
		case ui.KeyLeft:
			to = (i - 1 + len(p.Options)) % len(p.Options)
		case ui.KeyHome:
			to = 0
		case ui.KeyEnd:
			to = len(p.Options) - 1
		default:
			return false
		}
		st.value.Set(p.Options[to].Value)
		if p.OnValueChange != nil {
			p.OnValueChange(p.Options[to].Value)
		}
		return true
	})
	return root
}

func monthCard(t tokens.Theme, p Props) ui.Element {
	st := newState(p)
	card := ui.Column().Style(s.Of(
		s.Width(400), s.Height(274), s.Gap(4), s.Background(t.Surface), s.Radius(t.RadiusCard),
		t.ShadowAttr(), s.Padding(12, 16, 4, 16), s.Overflow(s.Clip), s.Font(t.Sans), s.FontSize(13), s.TextColor(t.FG),
	))
	card.Role(ui.RoleGroup).Label("Pricing launch month")

	card.Children(func() {
		head := ui.Row().Style(s.Of(s.Width(s.Fill), s.Height(36), s.Gap(12), s.Align(s.Center), s.Justify(s.SpaceBetween)))
		if t.Style == tokens.Studio {
			head.Style(s.Of(
				s.Height(52), s.Padding(0, 16), s.Background(t.Wash),
				s.BorderWidth(0, 0, 1, 0), s.BorderColor(t.Line),
			))
		}
		head.Children(func() {
			titleRow := ui.Row().Style(s.Of(s.Height(28), s.Gap(2), s.Align(s.Center)))
			titleRow.Children(func() {
				prev := ui.ButtonBase().Label("Previous month")
				prev.Style(s.Of(s.Width(28), s.Height(28), s.Radius(pillRadius(t)), s.TextColor(t.FG2), s.Hover(s.Background(t.Row))))
				prev.OnClick(func() { stepMonth(p, st, -1) })
				prev.Children(func() {
					ui.Icon(glyphs.Get("chevron", t.Style == tokens.Studio)).Style(s.Of(s.Width(12), s.Height(12), s.Pose(s.Transform{Rotate: 90})))
				})
				ui.Text(func() string { return monthLabel(p, st) }).Style(s.Of(
					tokens.Font(t, t.WeightMedium), s.FontSize(14), s.NoWrap(true), s.Padding(0, 4),
				))
				next := ui.ButtonBase().Label("Next month")
				next.Style(s.Of(s.Width(28), s.Height(28), s.Radius(pillRadius(t)), s.TextColor(t.FG2), s.Hover(s.Background(t.Row))))
				next.OnClick(func() { stepMonth(p, st, 1) })
				next.Children(func() {
					ui.Icon(glyphs.Get("chevron", t.Style == tokens.Studio)).Style(s.Of(s.Width(12), s.Height(12), s.Pose(s.Transform{Rotate: -90})))
				})
			})
			controlWithState(t, p, st)
		})
		ui.Dynamic(func() {
			if View(st.value.Get()) == ViewList {
				eventList(t, p, st)
			} else {
				calendar(t, p, st)
			}
		})
	})
	return card
}

func monthLabel(p Props, st *state) string {
	return time.Date(p.Demo.Year, time.Month(st.month.Get()), 1, 12, 0, 0, 0, time.UTC).Format("January 2006")
}

func eventOn(p Props, st *state, day int) *Event {
	if st.month.Get() != p.Demo.Month {
		return nil
	}
	for i := range p.Demo.Events {
		if p.Demo.Events[i].Day == day {
			return &p.Demo.Events[i]
		}
	}
	return nil
}

func shortDate(p Props, st *state, day int) string {
	return time.Date(p.Demo.Year, time.Month(st.month.Get()), day, 12, 0, 0, 0, time.UTC).Format("Jan 2")
}

func stepMonth(p Props, st *state, delta int) {
	m := st.month.Peek() + delta
	if m < 1 {
		m = 12
	}
	if m > 12 {
		m = 1
	}
	st.month.Set(m)
	st.day.Set(firstPick(p, m))
}

func firstPick(p Props, month int) int {
	if month == p.Demo.Month {
		for _, e := range p.Demo.Events {
			if e.Launch {
				return e.Day
			}
		}
		for _, e := range p.Demo.Events {
			return e.Day
		}
	}
	return 1
}

func calendar(t tokens.Theme, p Props, st *state) ui.Element {
	col := ui.Column().Style(s.Of(s.Width(s.Fill), s.Gap(14)))
	col.Children(func() {
		inner := ui.Column().Style(s.Of(s.Width(s.Fill), s.Gap(0)))
		inner.Children(func() {
			week := ui.Row().Style(s.Of(s.Width(s.Fill), s.Height(14)))
			week.Children(func() {
				for _, w := range []string{"M", "T", "W", "T", "F", "S", "S"} {
					cell := ui.Box().Style(s.Of(s.Grow(1), s.Basis(0), s.Align(s.Center), s.Justify(s.Center)))
					cell.Children(func() {
						ui.Text(w).Style(s.Of(tokens.Font(t, t.WeightRegular), s.FontSize(11), s.LineHeight(18), s.TextColor(t.Muted)))
					})
				}
			})

			ui.Dynamic(func() {
				month := st.month.Get()
				first := time.Date(p.Demo.Year, time.Month(month), 1, 12, 0, 0, 0, time.UTC)
				lead := (int(first.Weekday()) + 6) % 7
				last := first.AddDate(0, 1, -1).Day()
				cells := make([]int, 0, 42)
				for range lead {
					cells = append(cells, 0)
				}
				for d := 1; d <= last; d++ {
					cells = append(cells, d)
				}
				for len(cells)%7 != 0 {
					cells = append(cells, 0)
				}
				for w := range len(cells) / 7 {
					row := ui.Row().Style(s.Of(s.Width(s.Fill), s.Height(34)))
					row.Children(func() {
						for i := range 7 {
							d := cells[w*7+i]
							cell := ui.Box().Style(s.Of(s.Grow(1), s.Basis(0), s.Height(34), s.Align(s.Center), s.Justify(s.Center)))
							cell.Children(func() {
								if d > 0 {
									dayCell(t, p, st, d)
								}
							})
						}
					})
				}
			})
		})
		selection(t, p, st)
	})
	return col
}

func dayCell(t tokens.Theme, p Props, st *state, day int) {
	date := time.Date(p.Demo.Year, time.Month(st.month.Peek()), day, 12, 0, 0, 0, time.UTC)
	ev := eventOn(p, st, day)
	name := "nothing planned"
	if ev != nil {
		name = ev.Name
	}
	radius := float32(10)
	if t.Style == tokens.Blueprint {
		radius = 0
	}
	b := ui.ButtonBase().Label(fmt.Sprintf("%s, %s", date.Format("Monday, January 2"), name))
	b.Style(s.Of(
		s.Width(32), s.Height(32), s.Radius(radius), s.Position(s.Relative),
		s.Align(s.Center), s.Justify(s.Center),
		s.Dynamic(func() s.Attr {
			switch {
			case day == st.day.Get():
				return s.Of(s.Background(t.Accent), s.TextColor(t.OnAccent), s.FontWeight(s.Weight(t.WeightMedium)))
			case day == 23 && st.month.Peek() == 10 && p.Demo.Year == 2026:
				return s.TextColor(t.FG)
			default:
				return s.Of(s.TextColor(t.FG2), s.Hover(s.Background(t.Row)))
			}
		}),
	))
	b.Selected(func() bool { return day == st.day.Get() })
	b.OnClick(func() { st.day.Set(day) })
	b.Children(func() {
		ui.Dynamic(func() {
			if day == 23 && st.month.Peek() == 10 && p.Demo.Year == 2026 && day != st.day.Get() {
				ring := ui.Box().Style(s.Of(
					s.Width(26), s.Height(26), s.Radius(t.RadiusPill),
					s.Align(s.Center), s.Justify(s.Center),
					s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.LineStrong, 0.5), Inset: true}),
				))
				ring.Children(func() {
					ui.Text(strconv.Itoa(day)).Style(s.Of(tokens.Font(t, t.WeightRegular), s.FontSize(12)))
				})
			} else {
				ui.Text(strconv.Itoa(day)).Style(s.Of(tokens.Font(t, t.WeightRegular), s.FontSize(12)))
			}
			if ev != nil {
				ui.Box().Style(s.Of(
					s.Position(s.Absolute), s.Left(0), s.Right(0), s.Bottom(2), s.Height(4),
					s.Align(s.Center), s.Justify(s.Center),
				)).Children(func() {
					ui.Box().Style(s.Of(s.Width(4), s.Height(4), s.Radius(t.RadiusPill), s.Dynamic(func() s.Attr {
						if day == st.day.Get() {
							return s.Opacity(0)
						}
						if ev.Launch {
							return s.Background(t.AccentMark)
						}
						return s.Background(t.Faint)
					})))
				})
			}
		})
	})
}

func selection(t tokens.Theme, p Props, st *state) ui.Element {
	row := ui.Row().Style(s.Of(
		s.Width(s.Fill), s.Height(26), s.Gap(12), s.Padding(0),
		s.Align(s.Center), s.Justify(s.Start),
		s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)),
		s.FontSize(13), s.LineHeight(18),
	))
	row.Children(func() {
		ui.Text(func() string { return shortDate(p, st, st.day.Get()) }).Style(s.Of(
			tokens.Font(t, t.WeightRegular), s.TextColor(t.Muted), s.Width(42),
		))
		ui.Text(func() string {
			if e := eventOn(p, st, st.day.Get()); e != nil {
				return e.Name + " "
			}
			return "Nothing planned"
		}).Style(s.Of(tokens.Font(t, t.WeightRegular)))
		ui.Show(func() bool { e := eventOn(p, st, st.day.Get()); return e != nil }, func() {
			ui.Text(func() string {
				if e := eventOn(p, st, st.day.Get()); e != nil {
					return "· " + e.Time
				}
				return ""
			}).Style(s.Of(tokens.Font(t, t.WeightRegular), s.TextColor(t.Muted)))
			ui.Show(func() bool { e := eventOn(p, st, st.day.Get()); return e != nil && e.Launch }, func() {
				ui.Box().Style(s.Of(s.Width(6), s.Height(6), s.Radius(t.RadiusPill), s.Background(t.AccentMark)))
			})
		})
	})
	return row
}

func eventList(t tokens.Theme, p Props, st *state) ui.Element {
	col := ui.Column().Style(s.Of(s.Width(s.Fill)))
	col.Children(func() {
		ui.Dynamic(func() {
			month := st.month.Get()
			if month != p.Demo.Month || len(p.Demo.Events) == 0 {
				ui.Text("Nothing planned this month").Style(s.Of(tokens.Font(t, t.WeightRegular), s.FontSize(13), s.TextColor(t.Muted)))
				return
			}
			for _, e := range p.Demo.Events {
				ev := e
				row := ui.ButtonBase().Label(ev.Name)
				row.Style(s.Of(
					s.Width(s.Fill), s.Height(32), s.Padding(0, 8), s.Gap(12),
					s.Radius(t.RadiusSm), s.FontSize(13),
					s.Hover(s.Background(t.Row)),
				))
				row.OnClick(func() {
					st.day.Set(ev.Day)
					st.value.Set(string(ViewCal))
					if p.OnValueChange != nil {
						p.OnValueChange(string(ViewCal))
					}
				})
				row.Children(func() {
					ui.Text(shortDate(p, st, ev.Day)).Style(s.Of(tokens.Font(t, t.WeightRegular), s.TextColor(t.Muted), s.Width(42)))
					ui.Text(ev.Name).Style(s.Of(tokens.Font(t, t.WeightRegular), s.Grow(1)))
					if ev.Launch {
						ui.Box().Style(s.Of(s.Width(6), s.Height(6), s.Radius(t.RadiusPill), s.Background(t.AccentMark)))
					}
					ui.Text(ev.Time).Style(s.Of(tokens.Font(t, t.WeightRegular), s.TextColor(t.Muted)))
				})
			}
		})
	})
	return col
}
