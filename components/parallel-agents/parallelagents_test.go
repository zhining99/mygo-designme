package parallelagents

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestParallelAgentsFinished(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	tt := ui.NewTester(func() {
		GalleryDemo(th)
	}, 520, 900)
	if !tt.HasText("All 3 agents finished") || !tt.HasText("0:21") || !tt.HasText("9 of 9 steps") {
		t.Fatalf("header: %q", tt.Texts())
	}
	for _, name := range []string{"Researcher", "Designer", "Reviewer"} {
		if !tt.HasText(name) {
			t.Errorf("missing lane %s: %q", name, tt.Texts())
		}
	}
	if !tt.HasText("Noted 3 patterns") || !tt.HasText("Exported 4 frames") || !tt.HasText("Approved") {
		t.Fatalf("lane activities: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestParallelAgentsWorkingPauseAndExpand(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	paused := ui.NewSignal(false)
	expanded := ui.NewSignalFunc([]string(nil), sameStrings)
	var pauseCalls []bool
	lanes := []AgentLane{
		{Key: "r", Name: "Researcher", Icon: "search", Tone: ToneBlue, Status: LaneWorking, Activity: "Reading competitor sites", Steps: 3, Done: 1, Progress: 0.5,
			Log: []LogEntry{{Text: "Read stripe.com/pricing", Time: "2s"}}},
		{Key: "d", Name: "Designer", Icon: "palette", Tone: TonePurple, Status: LaneWaiting, Activity: "Waiting for the brief", Steps: 3},
		{Key: "v", Name: "Reviewer", Icon: "eye", Tone: ToneGreen, Status: LaneQueued, Activity: "Queued", Steps: 3},
	}
	handoff := &AgentHandoff{From: "r", To: "d", What: "the brief"}
	tt := ui.NewTester(func() {
		New(th, Props{
			Lanes: lanes, Handoff: handoff, Seconds: 4, Settled: true,
			OnPausedChange:   func(v bool) { pauseCalls = append(pauseCalls, v); paused.Set(v) },
			OnExpandedChange: func(keys []string) { expanded.Set(keys) },
			Live:             &Live{Paused: paused, Expanded: expanded, Seconds: ui.NewSignal(4)},
		})
	}, 520, 900)
	if !tt.HasText("3 agents working") || !tt.HasText("Working") || !tt.HasText("Waiting") || !tt.HasText("Queued") {
		t.Fatalf("working lanes: %q", tt.Texts())
	}
	if !tt.HasText("Researcher handed the brief to Designer") {
		t.Fatalf("handoff missing: %q", tt.Texts())
	}
	if tt.HasText("Paused at 0:04") {
		t.Fatalf("unexpected pause line: %q", tt.Texts())
	}

	if err := tt.Click("Pause all"); err != nil {
		t.Fatal(err)
	}
	if len(pauseCalls) != 1 || !pauseCalls[0] {
		t.Fatalf("pause calls: %v", pauseCalls)
	}
	if !tt.HasText("All agents paused") || !tt.HasText("Paused at 0:04") {
		t.Fatalf("paused header/foot: %q", tt.Texts())
	}

	if err := tt.Click("Researcher"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Read stripe.com/pricing") {
		t.Fatalf("expanded log missing: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked: %v", u)
	}
	tt.Close()
}

func TestClock(t *testing.T) {
	if got := clock(65); got != "1:05" {
		t.Fatalf("clock = %q", got)
	}
}

func sameStrings(a, b []string) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}
