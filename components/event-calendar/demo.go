package eventcalendar

import (
	"strconv"
	"time"

	"github.com/czn574775237/mygo-designme/tokens"
)

// StageProps is the settled upstream story: the agent has looked at four
// calendars and suggests Wednesday 1:30 in one 45-minute block, with a
// second slot waiting behind it.
func StageProps(t tokens.Theme) Props {
	_ = t
	now := time.Date(2026, 10, 19, 10, 30, 0, 0, time.Local)
	week := time.Date(2026, 10, 19, 0, 0, 0, 0, time.Local)
	who := []Person{{"MK", "l"}, {"JO", "m"}, {"DA", "b"}, {"AR", "p"}}
	people := func(title string) []Person { return who[:2+len([]rune(title))%3] }
	base := []struct {
		day, hour float64
		length    float64
		name      string
		tone      Tone
	}{
		{0, 9, 1, "Standup", Blue}, {0, 13, 1.5, "Pricing workshop", Orange},
		{1, 10, 1, "1:1 with Maya", Purple}, {1, 14, 2, "Focus: checkout", Teal},
		{2, 9, 1, "Standup", Blue}, {2, 11.5, 1, "Agent demo", Yellow},
		{3, 9, 1, "Standup", Blue}, {3, 12, 1, "Lunch & learn", Green},
		{3, 15, 1.5, "Launch review", Red}, {4, 10, 1.5, "Planning", Orange},
	}
	events := make([]Event, 0, len(base))
	for i, e := range base {
		events = append(events, Event{
			ID: "e" + strconv.Itoa(i), Title: e.name,
			Start: at(week, int(e.day), e.hour), End: at(week, int(e.day), e.hour+e.length),
			Tone: e.tone, People: people(e.name),
		})
	}
	return Props{
		Week: week, Days: 5, StartHour: 9, Hours: 8, Now: &now,
		Events: events, Width: 440, Compact: true, Finding: true,
		AskLabel: "Checking 4 calendars", DefaultDay: 0,
		NoMotion: true,
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
