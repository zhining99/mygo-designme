package segmentedcontrol

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestSegmentedControlSwitchesViewsAndMonths(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	value := ui.NewSignal("cal")
	day := ui.NewSignal(28)
	month := ui.NewSignal(10)
	tt := ui.NewTester(func() {
		p := StageProps(th)
		p.Live = &Live{Value: value, Day: day, Month: month}
		New(th, p)
	}, 460, 620)

	for _, want := range []string{"October 2026", "Pricing goes live", "Oct 28"} {
		if !tt.HasText(want) {
			t.Fatalf("calendar missing %q: %q", want, tt.Texts())
		}
	}
	if err := tt.Click("List"); err != nil {
		t.Fatal(err)
	}
	if value.Peek() != "list" {
		t.Fatalf("control value %q", value.Peek())
	}
	for _, want := range []string{"Kickoff", "Brief review", "Design sign-off", "10:00"} {
		if !tt.HasText(want) {
			t.Fatalf("list missing %q: %q", want, tt.Texts())
		}
	}
	if err := tt.Click("Kickoff"); err != nil {
		t.Fatal(err)
	}
	if value.Peek() != "cal" || day.Peek() != 6 {
		t.Fatalf("row should open its day in the calendar: value=%q day=%d", value.Peek(), day.Peek())
	}
	if !tt.HasText("Oct 6") || !tt.HasText("Kickoff") {
		t.Fatalf("picked day line: %q", tt.Texts())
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
	if !tt.HasText("October 2026") {
		t.Fatalf("month did not step back: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestSegmentedControlRadioAndSixThemes(t *testing.T) {
	th := tokens.Resolve(tokens.Blueprint, tokens.Dark)
	value := ui.NewSignal("b")
	tt := ui.NewTester(func() {
		New(th, Props{
			Label: "Period", As: Radio,
			Options: []Option{{Value: "a", Label: "Monthly"}, {Value: "b", Label: "Yearly"}},
			Live:    &Live{Value: value},
		})
	}, 360, 120)
	if !tt.HasText("Monthly") || !tt.HasText("Yearly") {
		t.Fatalf("labels: %q", tt.Texts())
	}
	if err := tt.Click("Monthly"); err != nil {
		t.Fatal(err)
	}
	if value.Peek() != "a" {
		t.Fatalf("radio value %q", value.Peek())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}

	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			theme := tokens.Resolve(style, mode)
			w := ui.NewTester(func() { Demo(theme) }, 460, 620)
			if !w.HasText("October 2026") || !w.HasText("Pricing goes live") {
				t.Errorf("%s/%s: %q", style, mode, w.Texts())
			}
			if u := w.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
