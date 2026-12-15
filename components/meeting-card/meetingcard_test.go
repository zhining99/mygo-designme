package meetingcard

import (
	"strings"
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestMeetingCardCountdownAndJoin(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	now := ui.NewSignal("10:20")
	joined, copied, action := 0, 0, ""
	tt := ui.NewTester(func() {
		New(th, Props{
			Title: "Pricing review", Start: "10:30", End: "11:15",
			Now: "10:20", From: "10:15", To: "11:30",
			People:   []Person{{"MK", "l", "Maya Kim"}, {"JO", "b", "Jon Ortiz"}},
			Link:     "meet.google.com/nax-wqkf-stu",
			OnJoin:   func() { joined++ },
			OnCopy:   func(string) { copied++ },
			OnAction: func(k string) { action = k },
			Live:     &Live{Now: now},
		})
	}, 460, 320)

	for _, want := range []string{"Pricing review", "Today, 10:30 to 11:15", "In 10 min", "10:30", "11:15"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q: %q", want, tt.Texts())
		}
	}
	if err := tt.Click("Join"); err != nil {
		t.Fatal(err)
	}
	if joined != 1 {
		t.Fatalf("Join called %d times", joined)
	}
	if err := tt.Click("Copy Google Meet link"); err != nil {
		t.Fatal(err)
	}
	if copied != 1 {
		t.Fatalf("Copy called %d times", copied)
	}

	now.Set("10:30")
	if !tt.HasText("Starting now") {
		t.Fatalf("starting: %q", tt.Texts())
	}
	now.Set("10:40")
	if !tt.HasText("Live, 35 min left") {
		t.Fatalf("live: %q", tt.Texts())
	}
	now.Set("11:20")
	if !tt.HasText("Ended") {
		t.Fatalf("ended: %q", tt.Texts())
	}
	if err := tt.Click("Join"); err == nil && joined != 1 {
		t.Fatal("Join should be disabled once the meeting ended")
	}
	if joined != 1 {
		t.Fatalf("ended Join still called: %d", joined)
	}

	now.Set("10:40")
	if err := tt.Click("More for this meeting"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Add to calendar"); err != nil {
		t.Fatal(err)
	}
	if action != "calendar" {
		t.Fatalf("action %q", action)
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestMeetingCardSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 460, 320)
			if !tt.HasText("Pricing review") || !tt.HasText("In 10 min") || !tt.HasText("Maya Kim") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}

func TestMeetingCardPhaseText(t *testing.T) {
	cases := []struct {
		now, want string
	}{
		{"10:20", "In 10 min"},
		{"10:30", "Starting now"},
		{"10:40", "Live, 35 min left"},
		{"11:15", "Ended"},
	}
	for _, c := range cases {
		if got := statusOf(clock(c.now), clock("10:30"), clock("11:15"), ""); got != c.want {
			t.Errorf("%s: %q, want %q", c.now, got, c.want)
		}
	}
	if strings.TrimSpace(tm(630)) != "10:30" {
		t.Errorf("clock format %q", tm(630))
	}
}
