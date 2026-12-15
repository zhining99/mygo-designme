package agentruntimeline

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestTimelinePlayheadAndDone(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	now := ui.NewSignal(float32(0))
	running := ui.NewSignal(true)
	status := ui.NewSignal("")

	tt := ui.NewTester(func() {
		New(th, Props{
			Title:   "Run 4821, update the pricing page",
			Steps:   DemoSteps(),
			Span:    12,
			Running: false,
			Status:  "Opened a PR and posted to Slack",
			Live:    &Live{Time: now, Running: running, Status: status},
		})
	}, 760, 460)

	if !tt.HasText("Run 4821, update the pricing page") || !tt.HasText("Running") || !tt.HasText("Plan the change") {
		t.Fatalf("initial texts: %q", tt.Texts())
	}

	now.Set(2)
	if !tt.HasText("Read 6 files, Search Figma") {
		t.Fatalf("live line: %q", tt.Texts())
	}
	if !tt.HasText("2.0s") {
		t.Fatalf("live total: %q", tt.Texts())
	}

	running.Set(false)
	status.Set("Opened a PR and posted to Slack")
	for _, want := range []string{"Done", "Opened a PR and posted to Slack", "11.7s", "$0.17", "retry", "2 failed"} {
		if !tt.HasText(want) {
			t.Errorf("done state missing %q in %q", want, tt.Texts())
		}
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestTimelineSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 760, 460)
			if !tt.HasText("Run 4821, update the pricing page") || !tt.HasText("Plan the change") || !tt.HasText("1.2s") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
