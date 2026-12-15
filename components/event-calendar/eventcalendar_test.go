package eventcalendar

import (
	"testing"
	"time"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func testWeek() time.Time { return time.Date(2026, 10, 19, 0, 0, 0, 0, time.Local) }

func TestEventCalendarOpenDetailsAndBookSlot(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	week := testWeek()
	now := time.Date(2026, 10, 19, 10, 42, 0, 0, time.Local)
	events := ui.NewSignalFunc([]Event{
		{ID: "e1", Title: "Standup", Start: at(week, 0, 9), End: at(week, 0, 10), Tone: Blue},
	}, SameEvents)
	suggestions := ui.NewSignalFunc([]Suggestion{
		{ID: "wed", Title: "Design review", Start: at(week, 2, 13.5), End: at(week, 2, 14.25)},
		{ID: "fri", Title: "Design review", Start: at(week, 4, 13), End: at(week, 4, 13.75)},
	}, SameSuggestions)
	asked, booked, skipped := 0, "", ""
	tt := ui.NewTester(func() {
		New(th, Props{
			Week: week, Now: &now,
			AskLabel: "Find 45 min for a design review",
			OnAsk:    func() { asked++ },
			OnBook:   func(s Suggestion) { booked = s.ID },
			OnSkip:   func(s Suggestion) { skipped = s.ID },
			Live:     &Live{Events: events, Suggestions: suggestions},
		})
	}, 720, 460)

	for _, want := range []string{"Oct 19 – 23, 2026", "Standup", "Design review", "Book", "Other", "Find 45 min for a design review"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q: %q", want, tt.Texts())
		}
	}
	if err := tt.Click("Book"); err != nil {
		t.Fatal(err)
	}
	if booked != "wed" {
		t.Fatalf("booked %q", booked)
	}
	if err := tt.Click("Other"); err != nil {
		t.Fatal(err)
	}
	if skipped != "wed" {
		t.Fatalf("skipped %q", skipped)
	}
	if err := tt.Click("Find 45 min for a design review"); err != nil {
		t.Fatal(err)
	}
	if asked != 1 {
		t.Fatalf("ask pressed %d times", asked)
	}
	if err := tt.Click("Standup"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Mon 19 Oct · 9:00 – 10:00") {
		t.Fatalf("details card missing: %q", tt.Texts())
	}
	if err := tt.Click("Close"); err != nil {
		t.Fatal(err)
	}
	if tt.HasText("Mon 19 Oct · 9:00 – 10:00") {
		t.Fatalf("details card should close: %q", tt.Texts())
	}

	// Clicking free time adds a block with the new-event default.
	r, ok := tt.Find("Standup")
	if !ok {
		t.Fatal("Standup has no box")
	}
	tt.ClickAt(ui.Point{X: r.Center().X, Y: r.Y + r.H + rowHeight})
	if len(events.Peek()) != 2 || events.Peek()[1].Title != "New event" {
		t.Fatalf("free time did not add an event: %+v", events.Peek())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestEventCalendarSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 760, 500)
			if !tt.HasText("Oct 19 – 23, 2026") || !tt.HasText("Checking 4 calendars") || !tt.HasText("Standup") || !tt.HasText("Pricing workshop") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
