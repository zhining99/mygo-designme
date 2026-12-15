package recurringjobs

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestRecurringJobsPauseRunAndCreate(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	runs := ui.NewSignalFunc(Runs(), SameRuns)
	var changed []Run
	ran, fixed := "", ""
	var created *Created
	tt := ui.NewTester(func() {
		New(th, Props{
			Live: &Live{Runs: runs},
			OnRunsChange: func(next []Run) {
				changed = next
			},
			OnRunNow:      func(key string) { ran = key },
			OnFix:         func(key string) { fixed = key },
			OnCreate:      func(n Created) { created = &n },
			Status:        "Next run in 17h",
			FrozenSpinner: true,
		})
	}, 460, 800)

	for _, want := range []string{
		"Recurring jobs", "Next run in 17h", "Weekly design QA",
		"Mondays at 9:00 · Next in 2 days", "Passed 5 days ago",
		"Failed: Figma token expired", "Reconnect Figma", "New schedule",
	} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}

	// The switch pauses the run and hands the whole list back.
	if err := tt.Click("Weekly design QA"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Mondays at 9:00 · Paused") {
		t.Fatalf("paused line did not render: %q", tt.Texts())
	}
	if len(changed) != 3 || changed[0].on() {
		t.Fatalf("onRunsChange got %+v", changed)
	}

	// Resume it, then Run now calls back with the run's key.
	if err := tt.Click("Weekly design QA"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Run Weekly design QA now"); err != nil {
		t.Fatal(err)
	}
	if ran != "qa" {
		t.Fatalf("onRunNow got %q", ran)
	}
	runs.Set([]Run{
		{Key: "qa", Name: "Weekly design QA", Schedule: "Mondays at 9:00", Next: "Next in 2 days", Result: Running},
		runs.Peek()[1], runs.Peek()[2],
	})
	if !tt.HasText("Running now") {
		t.Fatalf("running result missing: %q", tt.Texts())
	}

	// The failed run's fix button calls back with its key.
	if err := tt.Click("Reconnect Figma"); err != nil {
		t.Fatal(err)
	}
	if fixed != "tokens" {
		t.Fatalf("onFix got %q", fixed)
	}

	// New schedule opens its form and hands the task over.
	if err := tt.Click("New schedule"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("What should the agent do?") {
		t.Fatalf("form did not open: %q", tt.Texts())
	}
	if err := tt.Focus("What should the agent do?"); err != nil {
		t.Fatal(err)
	}
	tt.Type("Check the pricing page")
	if err := tt.Click("Create"); err != nil {
		t.Fatal(err)
	}
	if created == nil || created.Task != "Check the pricing page" || len(created.Days) != 7 {
		t.Fatalf("onCreate got %+v", created)
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestRecurringJobsThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, StageProps(th)) }, 460, 800)
			if !tt.HasText("Weekly design QA") || !tt.HasText("New schedule") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}

func TestScheduleWords(t *testing.T) {
	for _, c := range []struct {
		days []int
		want string
	}{
		{[]int{0, 1, 2, 3, 4, 5, 6}, "Every day at 9:00"},
		{[]int{0, 1, 2, 3, 4}, "Weekdays at 9:00"},
		{[]int{0}, "Mondays at 9:00"},
		{[]int{0, 2, 4}, "Mon, Wed, Fri at 9:00"},
	} {
		if got := words(c.days, "9:00"); got != c.want {
			t.Errorf("words(%v) = %q, want %q", c.days, got, c.want)
		}
	}
}
