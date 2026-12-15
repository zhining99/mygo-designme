// Package eventcalendar is the native port of DesignMe's EventCalendar: a
// work week where the agent can find and book a free slot.
package eventcalendar

import (
	"fmt"
	"math"
	"sort"
	"strconv"
	"time"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Tone is one event colour from upstream's EventCalendarTone.
type Tone string

const (
	Blue   Tone = "blue"
	Purple Tone = "purple"
	Green  Tone = "green"
	Orange Tone = "orange"
	Red    Tone = "red"
	Yellow Tone = "yellow"
	Pink   Tone = "pink"
	Teal   Tone = "teal"
)

// Person is someone invited, with a two-letter monogram and an avatar key.
type Person struct {
	Initials string
	Color    string
}

// Event is one block on the week.
type Event struct {
	ID     string
	Title  string // an empty title reads "New event"
	Start  time.Time
	End    time.Time
	Tone   Tone
	People []Person
}

// Suggestion is a free slot the agent found.
type Suggestion struct {
	ID    string
	Title string
	Start time.Time
	End   time.Time
}

// NewEvent is what a block added by clicking free time starts with.
type NewEvent struct {
	Tone   Tone
	People []Person
	Hours  float64
}

// Live holds the values that may change after the view is made.
type Live struct {
	Events      *ui.Signal[[]Event]
	Selected    *ui.Signal[string]
	Suggestions *ui.Signal[[]Suggestion]
	Finding     *ui.Signal[bool]
	Status      *ui.Signal[string]
	Day         *ui.Signal[int]
}

// Props mirrors EventCalendarProps. Day is accepted for API parity; the
// native port draws the week, not the narrow day view.
type Props struct {
	Events           []Event
	DefaultEvents    []Event
	OnEventsChange   func([]Event)
	Week             time.Time
	Days             int
	StartHour        int
	Hours            int
	Title            string
	Now              *time.Time
	Selected         *string
	DefaultSelected  string
	OnSelectedChange func(string)
	NewEvent         *NewEvent
	OnPrepNotes      func(Event) string
	OnJoin           func(Event)
	AskLabel         string
	OnAsk            func()
	Finding          bool
	Suggestions      []Suggestion
	OnBook           func(Suggestion)
	OnSkip           func(Suggestion)
	Status           string
	Day              int
	DefaultDay       int
	OnDayChange      func(int)
	// Width pins the card's width; zero fills the parent.
	Width float32
	// Compact draws the narrow single-day view, as upstream does under 520px.
	Compact bool
	// NoMotion keeps the scan line and hatching still for static capture.
	NoMotion bool
	Live     *Live
}

// SameEvents compares event lists for a signal.
func SameEvents(a, b []Event) bool { return fmt.Sprint(a) == fmt.Sprint(b) }

// SameSuggestions compares suggestion lists for a signal.
func SameSuggestions(a, b []Suggestion) bool { return fmt.Sprint(a) == fmt.Sprint(b) }

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

const rowHeight = 28

var dayNames = [7]string{"Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"}

func dayOf(d time.Time) time.Time {
	return time.Date(d.Year(), d.Month(), d.Day(), 0, 0, 0, 0, d.Location())
}

func at(week time.Time, day int, hour float64) time.Time {
	d := dayOf(week).AddDate(0, 0, day)
	whole := math.Floor(hour)
	mins := int(math.Round((hour - whole) * 60))
	return d.Add(time.Duration(int(whole)*60+mins) * time.Minute)
}

// hourOf is the fractional hour of a time in the day.
func hourOf(d time.Time) float64 {
	return float64(d.Hour()) + float64(d.Minute())/60
}

func dayIndex(week, d time.Time) int {
	return int(dayOf(d).Sub(dayOf(week)).Hours() / 24)
}

// tm is upstream's 12-hour time with no meridiem: 13.5 is "1:30".
func tm(h float64) string {
	hh := int(math.Floor(h))
	mm := int(math.Round((h - float64(hh)) * 60))
	if mm == 60 {
		hh++
		mm = 0
	}
	if hh > 12 {
		hh -= 12
	}
	if hh == 0 {
		hh = 12
	}
	return strconv.Itoa(hh) + ":" + fmt.Sprintf("%02d", mm)
}

func titleFor(week time.Time, days int) string {
	end := dayOf(week).AddDate(0, 0, days-1)
	if week.Month() == end.Month() {
		return fmt.Sprintf("%s %d – %d, %d", week.Format("Jan"), week.Day(), end.Day(), end.Year())
	}
	return fmt.Sprintf("%s %d – %s %d, %d", week.Format("Jan"), week.Day(), end.Format("Jan"), end.Day(), end.Year())
}

type tonePair struct{ fg, bg s.Color }

// The event tints are measured upstream anchors (designme.css lines 38-39
// and 83-84); tokens.Theme does not expose the --dm-pb family.
func toneColors(t tokens.Theme, tone Tone) tonePair {
	dark := t.Mode == tokens.Dark
	switch tone {
	case Purple:
		if dark {
			return tonePair{s.Hex("#c0b6fd"), s.Hex("#302a4f")}
		}
		return tonePair{s.Hex("#7314fa"), s.Hex("#eae8fe")}
	case Green:
		if dark {
			return tonePair{s.Hex("#6ad485"), s.Hex("#14391e")}
		}
		return tonePair{s.Hex("#0c7a38"), s.Hex("#d5f5da")}
	case Orange:
		if dark {
			return tonePair{s.Hex("#fdab81"), s.Hex("#472806")}
		}
		return tonePair{s.Hex("#ab4d0a"), s.Hex("#fee6d3")}
	case Red:
		if dark {
			return tonePair{s.Hex("#fda8ab"), s.Hex("#4c2124")}
		}
		return tonePair{s.Hex("#ce1141"), s.Hex("#fee4e4")}
	case Yellow:
		if dark {
			return tonePair{s.Hex("#f5b23a"), s.Hex("#3b2f04")}
		}
		return tonePair{s.Hex("#8c610a"), s.Hex("#f7ebc6")}
	case Pink:
		if dark {
			return tonePair{s.Hex("#fda4cb"), s.Hex("#492134")}
		}
		return tonePair{s.Hex("#c6107e"), s.Hex("#fee3ed")}
	case Teal:
		if dark {
			return tonePair{s.Hex("#21dce2"), s.Hex("#05373c")}
		}
		return tonePair{s.Hex("#0c7679"), s.Hex("#c5f6fb")}
	default:
		if dark {
			return tonePair{s.Hex("#9ac1fd"), s.Hex("#1b3051")}
		}
		return tonePair{s.Hex("#0963da"), s.Hex("#e0ecfe")}
	}
}

func avatarColor(t tokens.Theme, key string) (s.Color, s.Color) {
	dark := t.Mode == tokens.Dark
	switch key {
	case "l":
		return s.Hex("#834ff5"), s.Hex("#ffffff")
	case "r":
		return s.Hex("#d73341"), s.Hex("#ffffff")
	case "k":
		return s.Hex("#cf3288"), s.Hex("#ffffff")
	case "m":
		return s.Hex("#27cf86"), s.Hex("#052616")
	case "t":
		return s.Hex("#28c9d8"), s.Hex("#042428")
	case "y":
		return s.Hex("#e9ac1a"), s.Hex("#2a1d03")
	case "p":
		return s.Hex("#fda154"), s.Hex("#301804")
	}
	if dark {
		return s.Hex("#2f86ff"), s.Hex("#ffffff")
	}
	return s.Hex("#126fe6"), s.Hex("#ffffff")
}

var fourDots = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><circle cx="3" cy="8" r="1.3"/><circle cx="6.5" cy="8" r="1.3"/><circle cx="10" cy="8" r="1.3"/><circle cx="13.5" cy="8" r="1.3"/></svg>`))

var sparkIcon = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.5 9.4 6.6 13.5 8 9.4 9.4 8 13.5 6.6 9.4 2.5 8 6.6 6.6z"/></svg>`))

// New builds the week. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Days <= 0 {
		p.Days = 5
	}
	if p.StartHour == 0 {
		p.StartHour = 9
	}
	if p.Hours <= 0 {
		p.Hours = 8
	}
	initialEvents := p.Events
	if initialEvents == nil {
		initialEvents = p.DefaultEvents
	}
	eventsSig := ui.NewSignalFunc(initialEvents, SameEvents)
	if p.Live != nil && p.Live.Events != nil {
		eventsSig = p.Live.Events
	}
	selectedSig := ui.NewSignal(p.DefaultSelected)
	if p.Selected != nil {
		selectedSig = ui.NewSignal(*p.Selected)
	}
	if p.Live != nil && p.Live.Selected != nil {
		selectedSig = p.Live.Selected
	}
	suggestionsSig := ui.NewSignalFunc(p.Suggestions, SameSuggestions)
	if p.Live != nil && p.Live.Suggestions != nil {
		suggestionsSig = p.Live.Suggestions
	}
	findingSig := ui.NewSignal(p.Finding)
	if p.Live != nil && p.Live.Finding != nil {
		findingSig = p.Live.Finding
	}
	statusSig := ui.NewSignal(p.Status)
	if p.Live != nil && p.Live.Status != nil {
		statusSig = p.Live.Status
	}
	daySig := ui.NewSignal(p.Day)
	if p.Day == 0 {
		daySig = ui.NewSignal(p.DefaultDay)
	}
	if p.Now != nil {
		if i := dayIndex(p.Week, *p.Now); i >= 0 && i < p.Days {
			daySig = ui.NewSignal(i)
		}
	}
	if p.Live != nil && p.Live.Day != nil {
		daySig = p.Live.Day
	}
	setDay := func(i int) {
		if i < 0 || i >= p.Days {
			return
		}
		daySig.Set(i)
		if p.OnDayChange != nil {
			p.OnDayChange(i)
		}
	}
	notesSig := ui.NewSignal("")
	notesFor := ui.NewSignal("")
	made := 0

	title := p.Title
	if title == "" {
		title = titleFor(p.Week, p.Days)
	}
	selectEvent := func(id string) {
		selectedSig.Set(id)
		notesSig.Set("")
		notesFor.Set("")
		if p.OnSelectedChange != nil {
			p.OnSelectedChange(id)
		}
	}
	closeCard := func() { selectEvent("") }

	width := s.Fill
	if p.Width > 0 {
		width = s.Px(p.Width)
	}
	root := ui.Column().Style(s.Of(
		s.Width(width), s.Background(t.Surface), s.Radius(t.RadiusCard),
		t.ShadowAttr(), s.Font(t.Sans), s.FontSize(13), s.TextColor(t.FG),
		s.Position(s.Relative),
	))
	if p.Compact {
		root.Style(s.Height(544), s.Overflow(s.Clip))
	}
	root.Role(ui.RoleGroup).Label("Event calendar")

	root.Children(func() {
		head := ui.Row().Style(s.Of(
			s.Width(s.Fill), s.MinHeight(40), s.Padding(8, 12), s.Gap(8),
			s.Align(s.Center), s.Wrap(true),
			s.BorderWidth(0, 0, 1, 0), s.BorderColor(alpha(t.Line, 0.5)),
		))
		if p.Compact {
			head.Style(s.Height(50), s.MinHeight(50), s.Padding(0, 16), s.Wrap(false))
		}
		head.Children(func() {
			ui.Text(title).Style(s.Of(tokens.Font(t, t.WeightMedium), s.FontSize(13.5), s.NoWrap(true)))
			ui.Text(func() string { return statusSig.Get() }).Style(s.Of(
				tokens.Font(t, t.WeightRegular), s.FontSize(12.5), s.TextColor(t.Muted), s.Grow(1),
			))
			if p.OnAsk != nil || p.AskLabel != "" {
				ask := p.AskLabel
				if ask == "" {
					ask = "Find a time"
				}
				b := ui.ButtonBase().Label(ask)
				b.Style(s.Of(
					ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
					s.Gap(6), s.Dynamic(func() s.Attr {
						if findingSig.Get() {
							return s.Of(
								s.Height(28), s.Padding(0), s.Radius(0),
								s.Background(s.Transparent), s.TextColor(t.Accent),
								s.FontSize(13),
							)
						}
						return s.Of(
							s.Height(28), s.Padding(0, 10), s.Radius(t.RadiusPill),
							s.FontSize(12.5), s.TextColor(t.FG2), s.Background(t.Wash),
							s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.Line, 0.6), Inset: true}),
							s.Hover(s.Background(t.Row)),
						)
					}),
				))
				b.OnClick(func() {
					if p.OnAsk != nil {
						p.OnAsk()
					}
				})
				b.Children(func() {
					ui.Show(func() bool { return findingSig.Get() }, func() {
						ui.Icon(fourDots).Style(s.Of(s.Width(14), s.Height(14)))
					})
					ui.Show(func() bool { return !findingSig.Get() }, func() {
						ui.Icon(sparkIcon).Style(s.Of(s.Width(13), s.Height(13)))
					})
					ui.Text(func() string { return ask }).Style(s.Of(tokens.Font(t, t.WeightRegular), s.Dynamic(func() s.Attr {
						if findingSig.Get() {
							return s.FontWeight(s.Weight(t.WeightMedium))
						}
						return s.Attr{}
					})))
				})
			}
		})

		if p.Compact {
			tabs := ui.Row().Style(s.Of(
				s.Width(s.Fill), s.Height(48), s.Padding(0, 16), s.Gap(4), s.Align(s.Center),
				s.BorderWidth(0, 0, 1, 0), s.BorderColor(alpha(t.Line, 0.5)),
			))
			tabs.Role(ui.RoleGroup).Label("Day")
			tabs.Children(func() {
				for i := range p.Days {
					idx := i
					d := dayOf(p.Week).AddDate(0, 0, idx)
					tab := ui.ButtonBase().Label(d.Format("Monday, January 2"))
					tab.Style(s.Of(
						ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
						s.Grow(1), s.Basis(0), s.Height(42), s.Gap(2),
						s.Direction(s.Vertical), s.Align(s.Center), s.Justify(s.Center),
						s.Dynamic(func() s.Attr {
							if daySig.Get() == idx {
								return s.Of(s.Radius(t.RadiusSm), s.Background(t.Surface),
									s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.LineStrong, 0.45), Inset: true}))
							}
							return s.Of(s.Radius(t.RadiusSm), s.Hover(s.Background(t.Row)))
						}),
					))
					tab.AccessSelected(func() bool { return daySig.Get() == idx })
					tab.OnClick(func() { setDay(idx) })
					tab.Children(func() {
						ui.Text(dayNames[d.Weekday()]).Style(s.Of(
							tokens.Font(t, t.WeightRegular), s.FontSize(11.5), s.TextColor(t.Muted),
						))
						num := ui.Box().Style(s.Of(
							s.Width(22), s.Height(22), s.Radius(t.RadiusPill),
							s.Align(s.Center), s.Justify(s.Center),
						))
						if p.Now != nil && sameDay(d, *p.Now) {
							num.Style(s.Of(s.Background(t.Accent), s.TextColor(t.OnAccent)))
						}
						num.Children(func() {
							ui.Text(strconv.Itoa(d.Day())).Style(s.Of(tokens.Font(t, t.WeightMedium), s.FontSize(13)))
						})
					})
				}
			})
		}

		// Day headings in the week view.
		if !p.Compact {
			daysHead := ui.Row().Style(s.Of(s.Width(s.Fill), s.Height(30)))
			daysHead.Children(func() {
				ui.Box().Style(s.Of(s.Width(44), s.NoShrink(true)))
				for i := range p.Days {
					idx := i
					d := dayOf(p.Week).AddDate(0, 0, idx)
					cell := ui.Row().Style(s.Of(
						s.Grow(1), s.Basis(0), s.Height(s.Fill), s.Justify(s.Center), s.Align(s.Center), s.Gap(5),
						s.BorderWidth(0, 0, 0, 1), s.BorderColor(alpha(t.Line, 0.5)),
					))
					cell.Children(func() {
						ui.Text(dayNames[d.Weekday()]).Style(s.Of(tokens.Font(t, t.WeightRegular), s.FontSize(12), s.TextColor(t.FG2)))
						num := ui.Box().Style(s.Of(s.Width(22), s.Height(22), s.Radius(t.RadiusPill), s.Align(s.Center), s.Justify(s.Center)))
						today := p.Now != nil && sameDay(d, *p.Now)
						if today {
							num.Style(s.Of(s.Background(t.Accent), s.TextColor(t.OnAccent)))
						}
						num.Children(func() {
							ui.Text(strconv.Itoa(d.Day())).Style(s.Of(tokens.Font(t, t.WeightMedium), s.FontSize(11.5)))
						})
					})
				}
			})
		}

		ui.DynamicOn(func() int {
			if p.Compact {
				return daySig.Get()
			}
			return -1
		}, func(dayIdx int) {
			cells := p.Hours
			pitch := float32(rowHeight)
			unit := float32(rowHeight)
			if p.Compact {
				cells = p.Hours * 2
				pitch = 27
				unit = 54
			}
			body := ui.Row().Style(s.Of(s.Width(s.Fill), s.Height(float32(cells)*pitch)))
			if p.Compact {
				body.Style(s.Padding(69, 0, 0, 0))
			}
			body.Children(func() {
				timeWidth := float32(44)
				if p.Compact {
					timeWidth = 60
				}
				timeCol := ui.Column().Style(s.Of(s.Width(timeWidth), s.NoShrink(true)))
				timeCol.Children(func() {
					for h := range cells {
						label := tm(float64(p.StartHour + h))
						if p.Compact {
							label = tm(float64(p.StartHour) + float64(h)/2)
						}
						row := ui.Box().Style(s.Of(s.Width(s.Fill), s.Height(pitch), s.Padding(3, 6, 0, 0)))
						row.Children(func() {
							ui.Text(label).Style(s.Of(
								tokens.Font(t, t.WeightRegular), s.FontSize(11), s.TextColor(t.Muted), s.NoShrink(true),
							))
						})
					}
				})

				var shown []int
				if p.Compact {
					shown = []int{dayIdx}
				} else {
					for i := range p.Days {
						shown = append(shown, i)
					}
				}
				for _, di := range shown {
					idx := di
					col := ui.Column().Style(s.Of(
						s.Grow(1), s.Basis(0), s.Height(s.Fill), s.Position(s.Relative),
						s.BorderWidth(0, 0, 0, 1), s.BorderColor(alpha(t.Line, 0.5)),
					))
					col.Children(func() {
						for h := range cells {
							h := h
							cell := ui.Box().Style(s.Of(
								s.Width(s.Fill), s.Height(pitch),
								s.BorderWidth(0, 0, 1, 0), s.BorderColor(alpha(t.Line, 0.5)),
							))
							cell.OnClick(func() {
								hour := float64(p.StartHour) + float64(h)
								if p.Compact {
									hour = float64(p.StartHour) + float64(h)/2
								}
								addEvent(t, p, eventsSig, selectedSig, &made, idx, hour)
							})
							cell.Children(func() {})
						}
						ui.Dynamic(func() {
							day := dayOf(p.Week).AddDate(0, 0, idx)
							var list []Event
							for _, e := range eventsSig.Get() {
								if sameDay(e.Start, day) {
									list = append(list, e)
								}
							}
							sort.SliceStable(list, func(a, b int) bool { return list[a].Start.Before(list[b].Start) })
							for _, e := range list {
								eventBlock(t, p, e, selectedSig, selectEvent, unit)
							}
							for si, sg := range suggestionsSig.Get() {
								if sameDay(sg.Start, day) {
									suggestionBlock(t, p, sg, si == 0, suggestionsSig, unit)
								}
							}
							if p.Now != nil && sameDay(*p.Now, day) {
								h := hourOf(*p.Now)
								if h >= float64(p.StartHour) && h <= float64(p.StartHour+p.Hours) {
									ui.Box().Style(s.Of(
										s.Position(s.Absolute), s.Left(0), s.Right(0), s.Height(2),
										s.Top(float32(h-float64(p.StartHour))*unit-1),
										s.Background(t.BadMark), s.ZIndex(3),
									))
								}
							}
						})
					})
				}
			})
		})

		// The details card floats over the week, as upstream's popover does.
		ui.DynamicOn(func() string { return selectedSig.Get() }, func(id string) {
			if id == "" {
				return
			}
			list := eventsSig.Peek()
			var ev *Event
			for i := range list {
				if list[i].ID == id {
					ev = &list[i]
				}
			}
			if ev == nil {
				return
			}
			card := ui.Column().Style(s.Of(
				ui.Animate(motion.Transition(t, "out", ui.Transition{Pose: true, Opacity: true})),
				s.Enter(s.Opacity(0), s.Y(6)), s.Exit(s.Opacity(0), s.Y(4)),
				s.Position(s.Absolute), s.Top(46), s.Right(10), s.Width(248),
				s.Padding(12), s.Gap(8), s.Background(t.Raised),
				s.Radius(t.RadiusLg), t.ShadowAttr(), s.ZIndex(20),
			))
			card.Role(ui.RoleDialog).Label("Event")
			card.Children(func() {
				head := ui.Row().Style(s.Of(s.Width(s.Fill), s.Gap(8), s.Align(s.Center)))
				head.Children(func() {
					pair := toneColors(t, ev.Tone)
					ui.Box().Style(s.Of(s.Width(10), s.Height(10), s.Radius(t.RadiusTiny), s.Background(pair.fg)))
					ui.Text(ev.title()).Style(s.Of(tokens.Font(t, t.WeightMedium), s.FontSize(13.5), s.Grow(1), s.NoWrap(true)))
					close := ui.ButtonBase().Label("Close")
					close.Style(s.Of(
						ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
						s.Width(24), s.Height(24), s.Radius(t.RadiusPill), s.TextColor(t.Muted), s.Hover(s.Background(t.Row)),
					))
					close.OnClick(closeCard)
					close.Children(func() { ui.Icon(glyphs.Get("x", t.Style == tokens.Studio)).Style(s.Of(s.Width(12), s.Height(12))) })
				})
				ui.Text(fmt.Sprintf("%s · %s – %s", ev.Start.Format("Mon 2 Jan"), tm(hourOf(ev.Start)), tm(hourOf(ev.End)))).Style(s.Of(
					tokens.Font(t, t.WeightRegular), s.FontSize(12), s.TextColor(t.FG2),
				))
				if len(ev.People) > 0 {
					row := ui.Row().Style(s.Of(s.Gap(6), s.Align(s.Center)))
					row.Children(func() {
						for _, person := range ev.People {
							avatar(t, person)
						}
						ui.Text(fmt.Sprintf("%d people", len(ev.People))).Style(s.Of(
							tokens.Font(t, t.WeightRegular), s.FontSize(12), s.TextColor(t.Muted),
						))
					})
				}
				ui.Show(func() bool { return notesFor.Get() == ev.ID && notesSig.Get() != "" }, func() {
					row := ui.Row().Style(s.Of(s.Gap(6), s.Align(s.Start)))
					row.Children(func() {
						ui.Icon(sparkIcon).Style(s.Of(s.Width(12), s.Height(12), s.TextColor(t.AccentMark)))
						ui.Text(func() string { return notesSig.Get() }).Style(s.Of(
							tokens.Font(t, t.WeightRegular), s.FontSize(12), s.TextColor(t.FG2), s.Grow(1),
						))
					})
				})
				if p.OnPrepNotes != nil || p.OnJoin != nil {
					row := ui.Row().Style(s.Of(s.Width(s.Fill), s.Gap(6), s.Justify(s.End)))
					row.Children(func() {
						if p.OnPrepNotes != nil {
							prep := ui.ButtonBase().Label("Prep notes")
							prep.Style(s.Of(
								ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
								s.Height(28), s.Padding(0, 10), s.Gap(5), s.Radius(t.RadiusPill),
								s.FontSize(12), s.TextColor(t.FG2),
								s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.Line, 0.7), Inset: true}),
								s.Hover(s.Background(t.Row)),
							))
							prep.OnClick(func() {
								notesSig.Set(p.OnPrepNotes(*ev))
								notesFor.Set(ev.ID)
							})
							prep.Children(func() {
								ui.Show(func() bool { return notesFor.Get() == ev.ID && notesSig.Get() != "" }, func() {
									ui.Icon(glyphs.Get("check", t.Style == tokens.Studio)).Style(s.Of(s.Width(12), s.Height(12), s.TextColor(t.OKMark)))
								})
								ui.Show(func() bool { return !(notesFor.Get() == ev.ID && notesSig.Get() != "") }, func() {
									ui.Icon(sparkIcon).Style(s.Of(s.Width(12), s.Height(12)))
								})
								ui.Text("Prep notes").Style(tokens.Font(t, t.WeightRegular))
							})
						}
						if p.OnJoin != nil {
							join := ui.ButtonBase().Label("Join")
							join.Style(s.Of(
								ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
								s.Height(28), s.Padding(0, 12), s.Radius(t.RadiusPill),
								s.Background(t.Accent), s.TextColor(t.OnAccent),
								s.FontSize(12), s.Hover(s.Background(t.AccentMark)),
							))
							join.OnClick(func() { p.OnJoin(*ev) })
							join.Children(func() { ui.Text("Join").Style(tokens.Font(t, t.WeightMedium)) })
						}
					})
				}
			})
		})
	})
	return root
}

func sameDay(a, b time.Time) bool {
	return a.Year() == b.Year() && a.Month() == b.Month() && a.Day() == b.Day()
}

func (e Event) title() string {
	if e.Title == "" {
		return "New event"
	}
	return e.Title
}

func addEvent(t tokens.Theme, p Props, eventsSig *ui.Signal[[]Event], selectedSig *ui.Signal[string],
	made *int, day int, hour float64) {
	*made++
	start := at(p.Week, day, hour)
	hours := 1.0
	tone := Pink
	var people []Person
	if p.NewEvent != nil {
		if p.NewEvent.Hours > 0 {
			hours = p.NewEvent.Hours
		}
		if p.NewEvent.Tone != "" {
			tone = p.NewEvent.Tone
		}
		people = p.NewEvent.People
	}
	ev := Event{ID: "new-" + strconv.Itoa(*made), Title: "New event", Start: start, End: start.Add(time.Duration(hours * float64(time.Hour))), Tone: tone, People: people}
	list := append(append([]Event{}, eventsSig.Peek()...), ev)
	eventsSig.Set(list)
	selectedSig.Set(ev.ID)
	if p.OnEventsChange != nil {
		p.OnEventsChange(list)
	}
	if p.OnSelectedChange != nil {
		p.OnSelectedChange(ev.ID)
	}
}

func eventBlock(t tokens.Theme, p Props, e Event, selected *ui.Signal[string], selectEvent func(string), unit float32) {
	pair := toneColors(t, e.Tone)
	top := float32(hourOf(e.Start)-float64(p.StartHour)) * unit
	height := float32(hourOf(e.End)-hourOf(e.Start)) * unit
	if unit > rowHeight {
		height += 2
	}
	if height < 20 {
		height = 20
	}
	b := ui.ButtonBase().Label(e.title() + ", " + tm(hourOf(e.Start)) + " to " + tm(hourOf(e.End)))
	b.Style(s.Of(
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Pose: true, Colors: true})),
		s.Position(s.Absolute), s.Left(3), s.Right(3), s.Top(top), s.Height(height),
		s.Padding(2, 6), s.Radius(t.RadiusSm), s.Overflow(s.Clip),
		s.Direction(s.Vertical), s.Align(s.Start), s.Justify(s.Start),
		s.Background(pair.bg), s.TextColor(pair.fg), s.FontSize(11),
		s.BorderWidth(0, 0, 0, 2), s.BorderColor(pair.fg),
		s.Hover(s.Background(tokens.Mix(pair.fg, pair.bg, 0.12))),
		s.Dynamic(func() s.Attr {
			if selected.Get() == e.ID {
				return s.Shadow(s.BoxShadow{Spread: 2, Color: t.AccentMark})
			}
			return s.Attr{}
		}),
		s.ZIndex(2),
	))
	if t.Style == tokens.Studio {
		b.Style(s.Of(s.BorderWidth(0), s.Radius(10), s.Padding(2, 8)))
	}
	b.OnClick(func() {
		if selected.Peek() == e.ID {
			selectEvent("")
			return
		}
		selectEvent(e.ID)
	})
	b.OnKey(func(k ui.KeyEvent) bool {
		if k.Key == ui.KeyEscape && selected.Peek() == e.ID {
			selectEvent("")
			return true
		}
		return false
	})
	b.Children(func() {
		ui.Text(e.title()).Style(s.Of(tokens.Font(t, t.WeightMedium), s.FontSize(11.5), s.NoWrap(true), s.MaxLines(1)))
		ui.Text(tm(hourOf(e.Start)) + " – " + tm(hourOf(e.End))).Style(s.Of(
			tokens.Font(t, t.WeightRegular), s.FontSize(10.5), s.NoWrap(true), s.MaxLines(1),
		))
	})
}

func suggestionBlock(t tokens.Theme, p Props, sg Suggestion, pick bool, suggestionsSig *ui.Signal[[]Suggestion], unit float32) {
	top := float32(hourOf(sg.Start)-float64(p.StartHour)) * unit
	height := float32(hourOf(sg.End)-hourOf(sg.Start)) * unit
	if height < 24 {
		height = 24
	}
	box := ui.Column().Style(s.Of(
		s.Position(s.Absolute), s.Left(3), s.Right(3), s.Top(top), s.MinHeight(height),
		s.Padding(2, 5), s.Radius(t.RadiusSm), s.Background(t.Surface),
		s.BorderWidth(1.5, 1.5, 1.5, 1.5), s.BorderColor(t.AccentMark),
		s.FontSize(10.5), s.ZIndex(4),
	))
	if !pick {
		box.Style(s.BorderWidth(1), s.BorderColor(alpha(t.AccentMark, 0.4)), s.Opacity(0.72))
	}
	box.Children(func() {
		ui.Text(sg.Title).Style(s.Of(tokens.Font(t, t.WeightMedium), s.FontSize(11), s.TextColor(t.AccentFG), s.NoWrap(true)))
		ui.Text(tm(hourOf(sg.Start)) + " – " + tm(hourOf(sg.End))).Style(s.Of(
			tokens.Font(t, t.WeightRegular), s.FontSize(10), s.TextColor(t.AccentFG), s.NoWrap(true),
		))
		if pick {
			row := ui.Row().Style(s.Of(s.Gap(2)))
			row.Children(func() {
				book := ui.ButtonBase().Label("Book")
				book.Style(s.Of(s.Height(18), s.Padding(0, 6), s.Radius(t.RadiusTiny), s.Background(t.Accent), s.TextColor(t.OnAccent), s.FontSize(10.5)))
				book.OnClick(func() {
					if p.OnBook != nil {
						p.OnBook(sg)
					}
				})
				book.Children(func() { ui.Text("Book").Style(tokens.Font(t, t.WeightMedium)) })
				if len(suggestionsSig.Peek()) > 1 {
					other := ui.ButtonBase().Label("Other")
					other.Style(s.Of(s.Height(18), s.Padding(0, 6), s.Radius(t.RadiusTiny), s.Background(s.Transparent), s.TextColor(t.AccentFG), s.FontSize(10.5)))
					other.OnClick(func() {
						if p.OnSkip != nil {
							p.OnSkip(sg)
						} else {
							suggestionsSig.Set(suggestionsSig.Peek()[1:])
						}
					})
					other.Children(func() { ui.Text("Other").Style(tokens.Font(t, t.WeightRegular)) })
				}
			})
		}
	})
}

func avatar(t tokens.Theme, person Person) {
	bg, ink := avatarColor(t, person.Color)
	el := ui.Box().Style(s.Of(
		s.Width(22), s.Height(22), s.Radius(t.RadiusPill), s.Background(bg), s.TextColor(ink),
		s.Align(s.Center), s.Justify(s.Center), s.FontSize(9),
	)).Role(ui.RoleImage).Label(person.Initials)
	el.Children(func() {
		ui.Text(person.Initials).Style(s.Of(tokens.Font(t, t.WeightMedium), s.FontSize(9), s.TextColor(ink)))
	})
}
