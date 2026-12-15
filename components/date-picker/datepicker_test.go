package datepicker

import (
	"testing"
	"time"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func fixedToday() *time.Time {
	d := time.Date(2026, 10, 23, 0, 0, 0, 0, time.Local)
	return &d
}

func TestDatePickerOpenSelectAndQuery(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	value := ui.NewSignal[*time.Time](nil)
	query := ui.NewSignal("")
	picked := 0
	tt := ui.NewTester(func() {
		New(th, Props{
			Today: fixedToday(), Placeholder: "Pick a launch date",
			Live:          &Live{Value: value, Query: query},
			OnValueChange: func(*time.Time) { picked++ },
		})
	}, 420, 700)

	if !tt.HasText("Pick a launch date") {
		t.Fatalf("placeholder missing: %q", tt.Texts())
	}
	if tt.HasText("Previous month") {
		t.Fatal("calendar should start closed")
	}
	if err := tt.Click("Pick a launch date"); err != nil {
		t.Fatal(err)
	}
	for _, want := range []string{"Today", "Tomorrow", "In a week", "October 2026", "Fri, Oct 30, 2026"} {
		if !tt.HasText(want) {
			t.Fatalf("open panel missing %q: %q", want, tt.Texts())
		}
	}
	if err := tt.Click("Next month"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("November 2026") {
		t.Fatalf("month did not step: %q", tt.Texts())
	}
	if err := tt.Click("Previous month"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Fri, Oct 30, 2026"); err != nil {
		t.Fatal(err)
	}
	if picked != 1 {
		t.Fatalf("OnValueChange called %d times", picked)
	}
	if !tt.HasText("Fri, Oct 30, 2026") || tt.HasText("In a week") {
		t.Fatalf("pick should close the panel and show the day: %q", tt.Texts())
	}

	// Plain English picks a day as it is typed and keeps the calendar open.
	if err := tt.Click("Fri, Oct 30, 2026"); err != nil {
		t.Fatal(err)
	}
	query.Set("in 2 weeks")
	if !tt.HasText("Fri, Nov 6, 2026") {
		t.Fatalf("typed date did not pick: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestDatePickerSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 420, 720)
			if !tt.HasText(formatMonth(time.Now())) || !tt.HasText("Pick a launch date") || !tt.HasText("In a week") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
