package approvalqueue

import (
	"testing"
	"time"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestApprovalQueueActionsAndLiveRuns(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	runs := ui.NewSignalFunc([]Run{
		{ID: "pub", Title: "Publish the pricing page", Agent: "Design agent", Group: Needs, Detail: "Waiting for your approval"},
		{ID: "tok", Title: "Export tokens to CSS", Agent: "Build agent", Group: Needs, Failed: true, Detail: "Failed: rate limited by Figma"},
		{ID: "cards", Title: "Rework the plan cards", Agent: "Design agent", Group: Running, Detail: "Editing frame 3 of 6", Seconds: 102},
	}, SameRuns)
	approved, retried := []string{}, []string{}

	tt := ui.NewTester(func() {
		New(th, Props{
			Live:      &Live{Runs: runs},
			OnApprove: func(id string) { approved = append(approved, id) },
			OnRetry:   func(id string) { retried = append(retried, id) },
		})
	}, 520, 480)

	for _, want := range []string{"Needs you", "Running", "Publish the pricing page", "Failed: rate limited by Figma", "1:42"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}
	if err := tt.Click("Approve Publish the pricing page"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Retry Export tokens to CSS"); err != nil {
		t.Fatal(err)
	}
	if len(approved) != 1 || approved[0] != "pub" || len(retried) != 1 || retried[0] != "tok" {
		t.Fatalf("approve=%v retry=%v", approved, retried)
	}

	// A run that lands in Done loses its button and shows its agent + end.
	runs.Set([]Run{
		{ID: "pub", Title: "Publish the pricing page", Agent: "Design agent", Group: Done, Ended: "Just now"},
		{ID: "cards", Title: "Rework the plan cards", Agent: "Design agent", Group: Running, Detail: "Editing frame 4 of 6", Seconds: 102},
	})
	if !tt.HasText("Just now") || tt.HasText("Waiting for your approval") {
		t.Fatalf("done state: %q", tt.Texts())
	}
	if err := tt.Click("Approve Publish the pricing page"); err == nil {
		t.Fatal("Approve should be gone for a finished run")
	}

	tt.Advance(1500 * time.Millisecond)
	if !tt.HasText("1:43") && !tt.HasText("1:44") {
		t.Fatalf("clock did not tick: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestApprovalQueueGroupsAndDisabledButtons(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	// No callbacks: upstream draws no button when the handler is absent.
	tt := ui.NewTester(func() {
		New(th, Props{Runs: []Run{
			{ID: "x", Title: "Only a finished run", Agent: "QA agent", Group: Done, Ended: "1m ago"},
		}})
	}, 520, 360)
	for _, want := range []string{"Done", "Only a finished run", "QA agent", "1m ago"} {
		if !tt.HasText(want) {
			t.Errorf("missing %q: %q", want, tt.Texts())
		}
	}
	if tt.HasText("Needs you") || tt.HasText("Running") {
		t.Errorf("empty groups must be hidden: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}
