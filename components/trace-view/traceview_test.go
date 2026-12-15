package traceview

import (
	"fmt"
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func fullSpans() []Span {
	return []Span{
		{ID: "plan", Kind: LLM, Name: "Plan the steps", Start: .04, Duration: .62, Tokens: 1240,
			Input: "The task and 2 earlier messages", Output: "Search notes, fetch the page, summarise"},
		{ID: "notes", Kind: Retrieval, Name: "Search saved notes", Start: .70, Duration: .38, Tokens: 910,
			Input: `"northwind pricing", top 4`, Output: "4 notes, best match 0.82"},
		{ID: "fetch", Kind: Tool, Name: "fetch_page", Start: 1.12, Duration: 2.46, Tokens: 3120,
			Input: "GET northwind.app/pricing", Output: "200 OK, 48 KB, 3 plans"},
		{ID: "sum", Kind: Agent, Name: "Summariser", Start: 3.62, Duration: 1.02,
			Input: "The page and 4 notes", Output: "A 120-word summary", Children: []Span{
				{ID: "write", Kind: LLM, Name: "Write the summary", Start: 3.66, Duration: .94, Tokens: 2380,
					Input: "Page text and notes, 2,050 tokens", Output: "120 words, 3 prices"},
			}},
		{ID: "ans", Kind: LLM, Name: "Final answer", Start: 4.66, Duration: .16, Tokens: 560,
			Input: "The summary", Output: "3 prices saved to Pricing research"},
	}
}

func TestTraceViewOpenCloseAndSpansSignal(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	spans := fullSpans()
	spansSig := ui.NewSignalFunc(spans, nil)
	timeSig := ui.NewSignal[*float64](nil)
	selected := ui.NewSignal("")

	tt := ui.NewTester(func() {
		New(th, Props{
			Title: "Pricing research", Axis: 5,
			OnSelectedChange: selected.Set,
			Live:             &Live{Spans: spansSig, Time: timeSig, Selected: selected},
		})
	}, 760, 860)

	for _, want := range []string{"Pricing research", "Done · 6 spans, 1 slow", "fetch_page", "slow", "8.2k tokens"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}

	if err := tt.Click("fetch_page"); err != nil {
		t.Fatal(err)
	}
	if selected.Peek() != "fetch" {
		t.Fatalf("selected = %q", selected.Peek())
	}
	for _, want := range []string{"Span details", "Kind", "Starts at", "Latency", "GET northwind.app/pricing", "200 OK, 48 KB, 3 plans"} {
		if !tt.HasText(want) {
			t.Fatalf("details missing %q in %q", want, tt.Texts())
		}
	}

	if err := tt.Click("Close details"); err != nil {
		t.Fatal(err)
	}
	if selected.Peek() != "" || tt.HasText("Span details") {
		t.Fatalf("details did not close: %q", tt.Texts())
	}

	spansSig.Set([]Span{
		{ID: "plan", Kind: LLM, Name: "Plan the steps", Start: .04, Duration: .62, Tokens: 1240},
		{ID: "fetch", Kind: Tool, Name: "fetch_page", Start: 1.12, Duration: 2.46, Tokens: 3120},
	})
	if tt.HasText("Final answer") {
		t.Fatalf("spans signal did not update: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestTraceViewStreamingTime(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	spans := ui.NewSignalFunc([]Span{
		{ID: "plan", Kind: LLM, Name: "Plan the steps", Start: .04, Duration: .62, Tokens: 1240},
		{ID: "notes", Kind: Retrieval, Name: "Search saved notes", Start: 1.2, Running: true, Tokens: 910},
		{ID: "ans", Kind: LLM, Name: "Final answer", Start: 4.66, Duration: .16, Tokens: 560},
	}, nil)
	now := 2.0
	timeSig := ui.NewSignal[*float64](&now)
	tt := ui.NewTester(func() {
		New(th, Props{Title: "Pricing research", Axis: 5, Live: &Live{Spans: spans, Time: timeSig}})
	}, 760, 600)
	if !tt.HasText("Search saved notes") || tt.HasText("Final answer") {
		t.Fatalf("streamed spans: %q", tt.Texts())
	}
	if !tt.HasText("Running · 2 spans") {
		t.Fatalf("running status: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestTraceViewSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 760, 900)
			now, tokens := demoMoment(th)
			for _, want := range []string{
				"Pricing research", "Running · 1 span",
				fmt.Sprintf("%d tokens", tokens), sec(now), "Plan the steps", sec(now - .04),
			} {
				if !tt.HasText(want) {
					t.Errorf("%v/%v missing %q: %q", style, mode, want, tt.Texts())
				}
			}
			if tt.HasText("fetch_page") || tt.HasText("Span details") {
				t.Errorf("%v/%v demo is not the first span only: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%v/%v untracked: %v", style, mode, u)
			}
			tt.Close()
		}
	}
}
