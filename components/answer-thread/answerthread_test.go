package answerthread

import (
	"strings"
	"testing"
	"time"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestAnswerThreadRendersEveryTheme(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, StageProps(th)) }, 460, 680)
			texts := strings.Join(tt.Texts(), " ")
			if texts == "" {
				t.Fatalf("%s/%s painted no text", style, mode)
			}
			for _, want := range []string{
				"Which pricing frame should we ship?",
				"Pricing / Desktop",
				"Sonnet 5.5",
				"1.8s · 2,140 tokens",
				"Thought for 4s",
				"Read the pricing frame",
				"Ship Pricing / Desktop",
				"Running · 2s",
			} {
				if !strings.Contains(texts, want) {
					t.Errorf("%s/%s: missing %q in %q", style, mode, want, texts)
				}
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked reads: %v", style, mode, u)
			}
			tt.Close()
		}
	}
}

func TestAnswerThreadTogglesThinking(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	p := StageProps(th)
	open := p.Live.ThinkingOpen
	tt := ui.NewTester(func() { New(th, p) }, 460, 680)
	thought := demoThoughts[0]
	if tt.HasText(thought) {
		t.Fatalf("thinking is expanded before the click: %q", tt.Texts())
	}
	if err := tt.Click("Toggle thinking"); err != nil {
		t.Fatal(err)
	}
	tt.Advance(400 * time.Millisecond)
	if !open.Peek() || !tt.HasText(thought) {
		t.Fatalf("expanded: signal=%v texts=%q", open.Peek(), tt.Texts())
	}
	if err := tt.Click("Toggle thinking"); err != nil {
		t.Fatal(err)
	}
	tt.Advance(400 * time.Millisecond)
	if open.Peek() || tt.HasText(thought) {
		t.Fatalf("collapsed: signal=%v texts=%q", open.Peek(), tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestAnswerThreadCitationHover(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	p := StageProps(th)
	hover := p.Live.CitationHover
	tt := ui.NewTester(func() { New(th, p) }, 460, 680)
	if err := tt.Hover("Source 1"); err != nil {
		t.Fatal(err)
	}
	if hover.Peek() != 1 {
		t.Fatalf("hover signal = %d, want 1", hover.Peek())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestAnswerThreadRunningElapsedAdvances(t *testing.T) {
	th := tokens.Resolve(tokens.Blueprint, tokens.Light)
	p := StageProps(th)
	elapsed := ui.NewSignal(0)
	p.Live.Elapsed = elapsed
	tt := ui.NewTester(func() { New(th, p) }, 460, 680)
	if !tt.HasText("Running · 0s") {
		t.Fatalf("initial elapsed: %q", tt.Texts())
	}
	tt.Advance(1200 * time.Millisecond)
	if elapsed.Peek() == 0 {
		t.Fatal("elapsed did not advance")
	}
	if !tt.HasText("Running · " + itoa(elapsed.Peek()) + "s") {
		t.Fatalf("elapsed %d not shown: %q", elapsed.Peek(), tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestAnswerThreadActions(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	var copied string
	var rated string
	retried := 0
	p := StageProps(th)
	p.OnCopy = func(text string) { copied = text }
	p.OnRate = func(r string) { rated = r }
	p.OnRetry = func() { retried++ }
	tt := ui.NewTester(func() { New(th, p) }, 460, 680)
	if err := tt.Click("Copy"); err != nil {
		t.Fatal(err)
	}
	if copied == "" || strings.Contains(copied, "[1]") {
		t.Fatalf("copied = %q", copied)
	}
	if err := tt.Click("Good answer"); err != nil {
		t.Fatal(err)
	}
	if rated != "good" {
		t.Fatalf("rating = %q", rated)
	}
	if err := tt.Click("Try again"); err != nil {
		t.Fatal(err)
	}
	if retried != 1 {
		t.Fatalf("retried = %d", retried)
	}
	tt.Close()
}
