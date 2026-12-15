package rundrawer

import (
	"testing"
	"time"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestRunDrawerTabsApprovalAndSelection(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	tab := ui.NewSignal(StepsTab)
	filter := ui.NewSignal(AllLevels)
	follow := ui.NewSignal(true)
	expanded := ui.NewSignal(true)
	height := ui.NewSignal(float32(openHeight))
	selected := ui.NewSignal("")
	st := ui.NewSignal(Waiting)
	clock := ui.NewSignal(float32(7.6))
	approved, rejected, stopped, again := 0, 0, 0, 0

	props := StageProps(th)
	// The tests keep the richer, wide drawer; the settled demo is the 440px
	// compact card.
	props.Width = 0
	props.Compact = false
	props.Tokens = 2600
	props.Cost = 0.0117
	props.Waiting = &Question{
		Step:   "approve",
		Title:  "Rep approves is waiting for you",
		Detail: "Live runs ask Maya Kim or Theo Reed in Slack. In a test, you decide.",
	}
	props.OnApprove = func() { approved++ }
	props.OnReject = func() { rejected++ }
	props.OnStop = func() { stopped++ }
	props.OnRunAgain = func() { again++ }
	props.Live = &Live{
		Tab: tab, Filter: filter, Follow: follow, Expanded: expanded,
		Height: height, Selected: selected, State: st, Time: clock,
	}
	tt := ui.NewTester(func() { New(th, props) }, 940, 540)

	for _, want := range []string{"Test run", "#2088", "Waiting", "7.6s, 2.6k tokens, $0.012", "Demo request form", "Company lookup", "Rep approves is waiting for you"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q: %q", want, tt.Texts())
		}
	}

	// The notice sits under the waiting step, below the drawer's first view;
	// scroll the body to it as a person would.
	tt.Scroll(ui.Point{X: 450, Y: 300}, 0, 600)
	if err := tt.Click("Approve"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Reject"); err != nil {
		t.Fatal(err)
	}
	if approved != 1 || rejected != 1 {
		t.Fatalf("approve=%d reject=%d", approved, rejected)
	}

	if err := tt.Click("Log"); err != nil {
		t.Fatal(err)
	}
	if tab.Get() != LogTab {
		t.Fatalf("tab = %q", tab.Get())
	}
	for _, want := range []string{"Time", "Message", "All levels", "Run started", "429 Too many requests"} {
		if !tt.HasText(want) {
			t.Fatalf("log missing %q: %q", want, tt.Texts())
		}
	}

	filter.Set(Warnings)
	if !tt.HasText("Trying again in 2s, try 2 of 2") {
		t.Fatalf("warnings missing: %q", tt.Texts())
	}
	if tt.HasText("429 Too many requests") {
		t.Fatalf("errors should be filtered out: %q", tt.Texts())
	}
	filter.Set(Errors)
	if !tt.HasText("429 Too many requests") || tt.HasText("Trying again in 2s, try 2 of 2") {
		t.Fatalf("errors filter: %q", tt.Texts())
	}
	filter.Set(AllLevels)

	if err := tt.Click("Data"); err != nil {
		t.Fatal(err)
	}
	if tab.Get() != DataTab {
		t.Fatalf("tab = %q", tab.Get())
	}
	for _, want := range []string{"Input", "Output", "Field", "Value", "Draft a reply", "Priya Shah"} {
		if !tt.HasText(want) {
			t.Fatalf("data missing %q: %q", want, tt.Texts())
		}
	}
	if err := tt.Click("Research and score"); err != nil {
		t.Fatal(err)
	}
	if selected.Get() != "research" {
		t.Fatalf("selected = %q", selected.Get())
	}
	if !tt.HasText("Asked for 240 seats") {
		t.Fatalf("data did not follow the step: %q", tt.Texts())
	}

	if err := tt.Click("Steps"); err != nil {
		t.Fatal(err)
	}
	if tab.Get() != StepsTab || !tt.HasText("Time") {
		t.Fatalf("steps tab: %q", tt.Texts())
	}

	if err := tt.Click("Follow the run"); err != nil {
		t.Fatal(err)
	}
	if follow.Get() {
		t.Fatal("Follow should be off")
	}

	if err := tt.Click("Test run #2088, Waiting"); err != nil {
		t.Fatal(err)
	}
	if expanded.Get() {
		t.Fatal("fold should close the drawer")
	}
	if tt.HasText("Time") || tt.HasText("Follow the run") {
		t.Fatalf("tabs and Follow should be hidden while folded: %q", tt.Texts())
	}
	if err := tt.Click("Test run #2088, Waiting"); err != nil {
		t.Fatal(err)
	}
	if !expanded.Get() {
		t.Fatal("fold should open the drawer again")
	}
	tt.Advance(600 * time.Millisecond)

	if err := tt.Click("Stop the run"); err != nil {
		t.Fatal(err)
	}
	if stopped != 1 {
		t.Fatalf("stop = %d", stopped)
	}

	st.Set(Passed)
	clock.Set(9.5)
	tt.Advance(100 * time.Millisecond)
	if tt.HasText("Stop the run") || !tt.HasText("Run again") {
		t.Fatalf("ended run: %q", tt.Texts())
	}
	if err := tt.Click("Run again"); err != nil {
		t.Fatal(err)
	}
	if again != 1 {
		t.Fatalf("run again = %d", again)
	}

	if err := tt.Focus("Resize the run drawer"); err != nil {
		t.Fatal(err)
	}
	before := height.Get()
	tt.Key(ui.Modifiers(0), ui.KeyUp)
	if height.Get() != before+24 {
		t.Fatalf("height = %v, want %v", height.Get(), before+24)
	}

	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestRunDrawerSixThemes(t *testing.T) {
	styles := []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio}
	modes := []tokens.Mode{tokens.Light, tokens.Dark}
	for _, style := range styles {
		for _, mode := range modes {
			th := tokens.Resolve(style, mode)
			p := StageProps(th)
			p.State = Running
			p.Waiting = nil
			tt := ui.NewTester(func() { New(th, p) }, 940, 540)
			for _, want := range []string{"Demo request form", "Research and score", "Running"} {
				if !tt.HasText(want) {
					t.Errorf("%v/%v missing %q: %q", style, mode, want, tt.Texts())
				}
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%v/%v untracked: %v", style, mode, u)
			}
			tt.Close()
		}
	}
}

func TestRunDrawerDefaultsAndEmptyData(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	// No callbacks, nothing finished yet: no Stop / Run again / Approve, and
	// Data says so.
	p := Props{
		RunID:    "77",
		State:    Running,
		Time:     0.1,
		Steps:    Steps,
		Spans:    []Span{{ID: "a", Step: "form", Name: "Demo request form", Kind: Trigger, Start: 0}},
		Log:      nil,
		Selected: "",
		Follow:   new(false),
		Expanded: new(true),
	}
	p.Live = &Live{}
	tt := ui.NewTester(func() { New(th, p) }, 940, 540)
	for _, gone := range []string{"Stop the run", "Run again", "Approve", "Reject"} {
		if tt.HasText(gone) {
			t.Errorf("%q should not show without its callback: %q", gone, tt.Texts())
		}
	}
	if err := tt.Click("Data"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("No step has finished yet.") {
		t.Fatalf("empty data: %q", tt.Texts())
	}
	if err := tt.Click("Log"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("No lines in this run yet.") {
		t.Fatalf("empty log: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}
