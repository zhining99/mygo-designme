// Package datepicker is the native port of DesignMe's DatePicker: a field that
// opens a calendar, with quick picks and a box that reads plain English dates.
package datepicker

import (
	"regexp"
	"strconv"
	"strings"
	"time"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Preset is a quick pick under the natural-language box: days after today.
type Preset struct {
	Label string
	Days  int
}

// Live holds the values that may change after the view is made. A nil signal
// means the corresponding static Props field is used.
type Live struct {
	Value *ui.Signal[*time.Time]
	Month *ui.Signal[time.Time]
	Open  *ui.Signal[bool]
	Query *ui.Signal[string]
}

// Props mirrors the upstream DatePickerProps. Dates are local midnight.
type Props struct {
	Value         *time.Time
	DefaultValue  *time.Time
	OnValueChange func(*time.Time)

	Month         *time.Time
	DefaultMonth  *time.Time
	OnMonthChange func(time.Time)

	Open         *bool
	DefaultOpen  bool
	OnOpenChange func(bool)

	Query            *string
	DefaultQuery     string
	OnQueryChange    func(string)
	Parse            func(string, time.Time) *time.Time
	Today            *time.Time
	Placeholder      string
	QueryPlaceholder string
	Presets          []Preset
	Format           func(time.Time) string
	Locale           string
	WeekStartsOn     *int
	// NoMotion keeps the chevron and the calendar still for static capture.
	NoMotion bool
	Live     *Live
}

const (
	defaultPlaceholder      = "Pick a date"
	defaultQueryPlaceholder = `Try “next friday” or “in 2 weeks”`
)

var defaultPresets = []Preset{{"Today", 0}, {"Tomorrow", 1}, {"In a week", 7}}

func dayOf(d time.Time) time.Time {
	return time.Date(d.Year(), d.Month(), d.Day(), 0, 0, 0, 0, d.Location())
}

func startOfMonth(d time.Time) time.Time {
	return time.Date(d.Year(), d.Month(), 1, 0, 0, 0, 0, d.Location())
}

func addMonths(d time.Time, n int) time.Time {
	return time.Date(d.Year(), d.Month()+time.Month(n), 1, 0, 0, 0, 0, d.Location())
}

// addMonthsDay keeps the day when the month has one, as upstream's addMonths.
func addMonthsDay(d time.Time, n int) time.Time {
	last := time.Date(d.Year(), d.Month()+time.Month(n)+1, 0, 0, 0, 0, 0, d.Location()).Day()
	day := d.Day()
	if day > last {
		day = last
	}
	return time.Date(d.Year(), d.Month()+time.Month(n), day, 0, 0, 0, 0, d.Location())
}

func sameDay(a, b time.Time) bool {
	return a.Year() == b.Year() && a.Month() == b.Month() && a.Day() == b.Day()
}

func sameMonth(a, b time.Time) bool { return a.Year() == b.Year() && a.Month() == b.Month() }

func weekdayIndex(d time.Time, weekStart int) int { return (int(d.Weekday()) - weekStart + 7) % 7 }

// monthGrid is upstream's six full weeks from the week holding the 1st.
func monthGrid(month time.Time, weekStart int) []time.Time {
	first := startOfMonth(month).AddDate(0, 0, -weekdayIndex(month, weekStart))
	days := make([]time.Time, 42)
	for i := range days {
		days[i] = first.AddDate(0, 0, i)
	}
	return days
}

func formatMonth(d time.Time) string { return d.Month().String() + " " + strconv.Itoa(d.Year()) }
func formatDay(d time.Time) string   { return d.Format("Mon, Jan 2, 2006") }

var narrowWeekdays = [7]string{"S", "M", "T", "W", "T", "F", "S"}
var longWeekdays = [7]string{"sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"}

func weekdayNames(weekStart int) []string {
	out := make([]string, 7)
	for i := range out {
		out[i] = narrowWeekdays[(weekStart+i)%7]
	}
	return out
}

var relativeRe = regexp.MustCompile(`(?i)in\s+(\d+)\s+(day|week|month)s?`)

// parseRelativeDay is upstream's plain-English parser: "in N days/weeks/months",
// a weekday ("next friday" is the coming Friday, never today), today, tomorrow.
func parseRelativeDay(text string, today time.Time) *time.Time {
	low := strings.ToLower(strings.TrimSpace(text))
	if m := relativeRe.FindStringSubmatch(low); m != nil {
		n, _ := strconv.Atoi(m[1])
		var d time.Time
		switch m[2] {
		case "month":
			d = addMonthsDay(today, n)
		case "week":
			d = today.AddDate(0, 0, n*7)
		default:
			d = today.AddDate(0, 0, n)
		}
		return &d
	}
	for i, name := range longWeekdays {
		if strings.Contains(low, name) {
			add := (i - int(today.Weekday()) + 7) % 7
			if add == 0 {
				add = 7
			}
			d := today.AddDate(0, 0, add)
			return &d
		}
	}
	switch low {
	case "today":
		d := dayOf(today)
		return &d
	case "tomorrow":
		d := today.AddDate(0, 0, 1)
		return &d
	}
	return nil
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func icon(name string, t tokens.Theme) ui.Element {
	svg := glyphs.Get(name, t.Style == tokens.Studio)
	return ui.Icon(svg)
}

var calIcon = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3.5" width="11" height="10" rx="1.5"/><path d="M5.5 2v3M10.5 2v3M2.5 7h11"/></svg>`))

// New builds the picker. It runs once; changes arrive through Props.Live or
// through its own field, quick picks and day buttons.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Placeholder == "" {
		p.Placeholder = defaultPlaceholder
	}
	if p.QueryPlaceholder == "" {
		p.QueryPlaceholder = defaultQueryPlaceholder
	}
	if len(p.Presets) == 0 {
		p.Presets = defaultPresets
	}
	weekStart := 1
	if p.WeekStartsOn != nil {
		weekStart = *p.WeekStartsOn
		if weekStart != 0 && weekStart != 1 {
			weekStart = 1
		}
	}
	parse := p.Parse
	if parse == nil {
		parse = parseRelativeDay
	}
	format := p.Format
	if format == nil {
		format = formatDay
	}
	today := dayOf(time.Now())
	if p.Today != nil {
		today = dayOf(*p.Today)
	}

	var initialValue *time.Time
	if p.Value != nil {
		initialValue = p.Value
	} else if p.DefaultValue != nil {
		initialValue = p.DefaultValue
	}
	valueSig := ui.NewSignal(initialValue)
	if p.Live != nil && p.Live.Value != nil {
		valueSig = p.Live.Value
	}

	monthBase := today
	if p.Month != nil {
		monthBase = *p.Month
	} else if p.DefaultMonth != nil {
		monthBase = *p.DefaultMonth
	} else if v := valueSig.Peek(); v != nil {
		monthBase = *v
	}
	viewSig := ui.NewSignal(startOfMonth(monthBase))
	if p.Live != nil && p.Live.Month != nil {
		viewSig = p.Live.Month
	}

	initialOpen := p.DefaultOpen
	if p.Open != nil {
		initialOpen = *p.Open
	}
	openSig := ui.NewSignal(initialOpen)
	if p.Live != nil && p.Live.Open != nil {
		openSig = p.Live.Open
	}

	initialQuery := p.DefaultQuery
	if p.Query != nil {
		initialQuery = *p.Query
	}
	querySig := ui.NewSignal(initialQuery)
	if p.Live != nil && p.Live.Query != nil {
		querySig = p.Live.Query
	}

	setValue := func(d *time.Time) {
		valueSig.Set(d)
		if p.OnValueChange != nil {
			p.OnValueChange(d)
		}
	}
	setMonth := func(d time.Time) {
		m := startOfMonth(d)
		viewSig.Set(m)
		if p.OnMonthChange != nil {
			p.OnMonthChange(m)
		}
	}
	setOpen := func(v bool) {
		openSig.Set(v)
		if p.OnOpenChange != nil {
			p.OnOpenChange(v)
		}
	}
	pick := func(d time.Time, keep bool) {
		day := dayOf(d)
		setValue(&day)
		if !sameMonth(day, viewSig.Peek()) {
			setMonth(day)
		}
		if !keep {
			setOpen(false)
		}
	}
	valueOf := func() *time.Time { return valueSig.Get() }

	root := ui.Column().Style(s.Of(s.Width(320), s.FontSize(13), s.Font(t.Sans), s.TextColor(t.FG)))
	root.Children(func() {
		studio := t.Style == tokens.Studio
		field := ui.ButtonBase().Label(func() string {
			if v := valueOf(); v != nil {
				return format(*v)
			}
			return p.Placeholder
		})
		field.Style(s.Of(
			s.Width(s.Fill), s.Height(t.FieldH), s.Gap(10), s.Padding(0, t.Space3),
			s.Radius(t.RadiusField), s.Background(t.Surface),
			s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.FieldLine, 0.5), Inset: true}),
			s.FontSize(13.5), s.TextColor(t.FG),
			s.Dynamic(func() s.Attr {
				if !openSig.Get() {
					return s.Attr{}
				}
				if studio {
					return s.Of(s.Background(t.Chip), s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.FG, 0.14), Inset: true}))
				}
				return s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.FieldLineStrong, 0.5), Inset: true})
			}),
		))
		field.Expanded(func() bool { return openSig.Get() })
		field.HasPopup(ui.PopupDialog)
		field.OnClick(func() { setOpen(!openSig.Peek()) })
		field.Children(func() {
			ui.Icon(calIcon).Style(s.Of(s.Width(14), s.Height(14), s.TextColor(t.Muted)))
			ui.Text(func() string {
				if v := valueOf(); v != nil {
					return format(*v)
				}
				return p.Placeholder
			}).Style(s.Of(tokens.Font(t, t.WeightRegular), s.Grow(1), s.FontSize(13.5), s.Dynamic(func() s.Attr {
				if valueOf() == nil {
					return s.TextColor(t.Muted)
				}
				return s.TextColor(t.FG)
			})))
			ui.Box().Style(s.Of(s.Width(12), s.Height(12), s.TextColor(t.Muted), ui.Animate(motion.Transition(t, "fast", ui.Transition{Pose: true})),
				s.Pose(func() s.Transform {
					if openSig.Get() {
						return s.Transform{Rotate: 180}
					}
					return s.Transform{}
				}),
			)).Children(func() {
				ui.Icon(glyphs.Get("chevron", studio)).Style(s.Of(s.Width(12), s.Height(12)))
			})
		})

		// Typed text picks a day as soon as it reads as one. Watch runs the
		// parser in its untracked step, so the pick cannot feed itself.
		ui.Watch(func() string { return querySig.Get() }, func(text, prev string) {
			if text == prev {
				return
			}
			if p.OnQueryChange != nil {
				p.OnQueryChange(text)
			}
			if d := parse(text, today); d != nil {
				pick(*d, true)
			}
		})

		ui.Show(func() bool { return openSig.Get() }, func() {
			panel := ui.Column().Style(s.Of(
				s.Width(s.Fill),
				s.Margin(1, 0, 0, 0), s.Padding(16), s.Gap(0),
				s.Background(t.Surface),
				s.Radius(t.RadiusLg), t.ShadowAttr(),
			)).Role(ui.RoleDialog).Label("Choose a date")
			if studio {
				panel.Style(s.Padding(12, 16, 16))
			}
			panel.Children(func() {
				query := ui.TextInputBase(querySig).Placeholder(p.QueryPlaceholder)
				query.Label("Type a date")
				query.Style(s.Of(
					s.Width(s.Fill), s.Height(32), s.Padding(0, 10),
					s.Radius(t.RadiusField), s.Background(t.Surface),
					s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.FieldLine, 0.5), Inset: true}),
					s.FontSize(13), s.TextColor(t.FG),
				))
				query.OnSubmit(func() {
					if valueSig.Peek() != nil {
						setOpen(false)
					}
				})

				chipRow := ui.Row().Style(s.Of(s.Gap(t.Space1), s.Padding(t.Space2, 0)))
				chipRow.Children(func() {
					for _, preset := range p.Presets {
						label, days := preset.Label, preset.Days
						chip := ui.ButtonBase().Label(label)
						chip.Style(s.Of(
							s.Height(24), s.Padding(0, 9), s.Radius(t.RadiusPill),
							s.FontSize(12), s.TextColor(t.FG2), s.Background(t.Hover),
							s.Hover(s.Background(t.Press)),
						))
						if studio {
							chip.Style(s.Of(
								s.Height(28), s.Padding(0, 12), s.FontSize(12.5), s.TextColor(t.FG),
								s.Background(t.Surface),
								s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.FG, 0.08), Inset: true}),
								s.Hover(s.Background(t.Chip), s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.FG, 0.16), Inset: true})),
							))
						}
						chip.OnClick(func() { pick(today.AddDate(0, 0, days), false) })
						chip.Children(func() {
							ui.Text(label).Style(tokens.Font(t, t.WeightRegular))
						})
					}
				})

				nav := ui.Row().Style(s.Of(s.Align(s.Center), s.Justify(s.SpaceBetween), s.Padding(4, 0)))
				nav.Children(func() {
					prev := ui.ButtonBase().Label("Previous month")
					prev.Style(s.Of(s.Width(26), s.Height(26), s.Radius(t.RadiusPill), s.TextColor(t.FG2), s.Hover(s.Background(t.Row))))
					prev.OnClick(func() { setMonth(addMonths(viewSig.Peek(), -1)) })
					prev.Children(func() {
						ui.Icon(glyphs.Get("chevron", studio)).Style(s.Of(s.Width(12), s.Height(12), s.Pose(s.Transform{Rotate: 90})))
					})
					month := ui.Text(func() string { return formatMonth(viewSig.Get()) })
					month.Style(s.Of(tokens.Font(t, t.WeightMedium), s.FontSize(13)))
					next := ui.ButtonBase().Label("Next month")
					next.Style(s.Of(s.Width(26), s.Height(26), s.Radius(t.RadiusPill), s.TextColor(t.FG2), s.Hover(s.Background(t.Row))))
					next.OnClick(func() { setMonth(addMonths(viewSig.Peek(), 1)) })
					next.Children(func() {
						ui.Icon(glyphs.Get("chevron", studio)).Style(s.Of(s.Width(12), s.Height(12), s.Pose(s.Transform{Rotate: -90})))
					})
				})

				week := ui.Row().Style(s.Of(s.Width(s.Fill), s.Height(20), s.Padding(0, 0, 2, 0)))
				week.Children(func() {
					for _, w := range weekdayNames(weekStart) {
						cell := ui.Box().Style(s.Of(s.Grow(1), s.Basis(0), s.Align(s.Center), s.Justify(s.Center)))
						cell.Children(func() {
							ui.Text(w).Style(s.Of(tokens.Font(t, t.WeightRegular), s.FontSize(11), s.LineHeight(18), s.TextColor(t.Muted)))
						})
					}
				})

				grid := ui.Column().Style(s.Of(s.Width(s.Fill)))
				grid.Role(ui.RoleGrid).Label("Days")
				grid.OnKey(func(k ui.KeyEvent) bool {
					base := valueSig.Peek()
					if base == nil {
						d := today
						base = &d
					}
					step := 0
					switch k.Key {
					case ui.KeyLeft:
						step = -1
					case ui.KeyRight:
						step = 1
					case ui.KeyUp:
						step = -7
					case ui.KeyDown:
						step = 7
					case ui.KeyHome:
						step = -weekdayIndex(*base, weekStart)
					case ui.KeyEnd:
						step = 6 - weekdayIndex(*base, weekStart)
					default:
						return false
					}
					d := base.AddDate(0, 0, step)
					pick(d, true)
					return true
				})
				grid.Children(func() {
					ui.Dynamic(func() {
						month := viewSig.Get()
						days := monthGrid(month, weekStart)
						for w := 0; w < 6; w++ {
							row := ui.Row().Style(s.Of(s.Width(s.Fill), s.Height(34)))
							row.Children(func() {
								for i := range 7 {
									d := days[w*7+i]
									cell := ui.Box().Style(s.Of(s.Grow(1), s.Basis(0), s.Height(34), s.Align(s.Center), s.Justify(s.Center)))
									cell.Children(func() {
										day(t, d, month, today, valueSig, format, pick)
									})
								}
							})
						}
					})
				})
			})
		})
	})
	return root
}

func day(t tokens.Theme, d, month, today time.Time, valueSig *ui.Signal[*time.Time],
	format func(time.Time) string, pick func(time.Time, bool)) {
	studio := t.Style == tokens.Studio
	outside := !sameMonth(d, month)
	isToday := sameDay(d, today)
	b := ui.ButtonBase().Label(format(d))
	rad := 9 * t.RK
	if studio {
		rad = t.RadiusPill
	}
	b.Style(s.Of(
		s.Width(32), s.Height(32), s.Radius(rad), s.Position(s.Relative),
		s.FontSize(12.5), s.NoWrap(true),
		s.Dynamic(func() s.Attr {
			if v := valueSig.Get(); v != nil && sameDay(d, *v) {
				return s.Of(s.Background(t.Accent), s.TextColor(t.OnAccent))
			}
			fg := t.FG
			if outside {
				fg = t.Muted
			}
			return s.Of(s.TextColor(fg), s.Hover(s.Background(t.Row)))
		}),
	))
	b.OnClick(func() { pick(d, false) })
	b.Children(func() {
		ui.Text(strconv.Itoa(d.Day())).Style(s.Of(tokens.Font(t, t.WeightRegular), s.FontSize(12.5)))
		if isToday {
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Left(0), s.Right(0), s.Bottom(3), s.Height(4),
				s.Align(s.Center), s.Justify(s.Center),
			)).Children(func() {
				ui.Box().Style(s.Of(s.Width(4), s.Height(4), s.Radius(t.RadiusPill), s.Dynamic(func() s.Attr {
					if v := valueSig.Get(); v != nil && sameDay(d, *v) {
						return s.Background(t.OnAccent)
					}
					return s.Background(t.AccentMark)
				})))
			})
		}
	})
}
