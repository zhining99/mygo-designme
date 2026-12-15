package websearch

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func fullStageProps() Props {
	return Props{
		Done:     true,
		Open:     true,
		Expanded: []string{"a", "b", "c"},
		Queries: []WebQuery{
			{Key: "a", Query: "stripe usage based billing limits 2026 enterprise tier", Status: QueryDone, Results: 0, Time: "0.6s"},
			{Key: "b", Query: "stripe usage-based billing limits", Status: QueryDone, Results: 5, Time: "0.9s", Rewritten: true,
				Pages: []WebPage{
					{Title: "Usage-based billing", Domain: "stripe.com", Date: "Oct 2026", Status: Read},
					{Title: "Meters and billing thresholds", Domain: "stripe.com", Date: "Sep 2026", Status: Read, Cite: 1},
					{Title: "How we moved 40k customers to usage billing", Domain: "medium.com", Date: "Mar 2026", Status: Skimmed},
					{Title: "Why SaaS pricing is moving to usage", Domain: "ft.com", Date: "Aug 2026", Status: Paywall},
				}},
			{Key: "c", Query: "metronome vs orb usage billing", Status: QueryDone, Results: 6, Time: "1.1s",
				Pages: []WebPage{
					{Title: "Metronome vs Orb: a fair comparison", Domain: "metronome.com", Date: "Jul 2026", Status: Read, Cite: 2},
					{Title: "Orb pricing and plans", Domain: "withorb.com", Date: "Oct 2026", Status: Read},
					{Title: "orb-billing/examples: sending usage events", Domain: "github.com", Date: "Jun 2026", Status: Read},
					{Title: "Anyone switched from Stripe Billing to Orb?", Domain: "reddit.com", Date: "May 2026", Status: Blocked},
				}},
		},
		Answer: "Stripe caps metered usage at 100 million events a month for each meter [1]. Metronome and Orb both take events in bulk with no monthly cap [2]. At your volume Stripe still fits, with room to grow.",
	}
}

func TestWebSearchFoldQueryAndSignals(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	stage := fullStageProps()
	queries := ui.NewSignalFunc(stage.Queries, nil)
	done := ui.NewSignal(true)
	answer := ui.NewSignal(stage.Answer)
	open := ui.NewSignal(true)

	tt := ui.NewTester(func() {
		New(th, Props{
			Done: true, Open: true, Expanded: stage.Expanded,
			Live: &Live{Queries: queries, Done: done, Answer: answer, Open: open},
		})
	}, 760, 900)

	for _, want := range []string{"3 searches, 6 pages read", "stripe usage-based billing limits", "Meters and billing thresholds", "Skipped: paywall", "Asked again in other words"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}

	if err := tt.Click("3 searches, 6 pages read"); err != nil {
		t.Fatal(err)
	}
	if open.Peek() || tt.HasText("stripe usage-based billing limits") {
		t.Fatalf("trail did not fold: %q", tt.Texts())
	}
	if !tt.HasText("Metronome vs Orb: a fair comparison") && !tt.HasText("Stripe caps metered usage at 100 million events a month for each meter ") {
		t.Fatalf("answer disappeared with the trail: %q", tt.Texts())
	}
	if err := tt.Click("3 searches, 6 pages read"); err != nil {
		t.Fatal(err)
	}
	if !open.Peek() {
		t.Fatal("trail did not reopen")
	}

	if err := tt.Click("stripe usage-based billing limits"); err != nil {
		t.Fatal(err)
	}
	if tt.HasText("Usage-based billing") {
		t.Fatalf("query pages did not fold: %q", tt.Texts())
	}
	if err := tt.Click("stripe usage-based billing limits"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Usage-based billing") {
		t.Fatalf("query pages did not reopen: %q", tt.Texts())
	}

	queries.Set([]WebQuery{{Key: "z", Query: "northwind pricing", Status: Searching}})
	done.Set(false)
	if !tt.HasText("Searching the web") || !tt.HasText("northwind pricing") {
		t.Fatalf("live queries did not update: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestWebSearchDoneFoldsByItself(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	done := ui.NewSignal(false)
	tt := ui.NewTester(func() {
		New(th, Props{
			Queries: []WebQuery{{Key: "a", Query: "northwind pricing", Status: Searching}},
			Open:    true,
			Live:    &Live{Done: done},
		})
	}, 620, 520)
	if !tt.HasText("northwind pricing") {
		t.Fatalf("trail not open: %q", tt.Texts())
	}
	done.Set(true)
	if tt.HasText("northwind pricing") {
		t.Fatalf("done did not fold the trail: %q", tt.Texts())
	}
	if !tt.HasText("1 searches, 0 pages read") {
		t.Fatalf("summary: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestWebSearchSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 760, 900)
			for _, want := range []string{"Searching the web", "stripe usage based billing limits 2026 enterprise tier", "Searching"} {
				if !tt.HasText(want) {
					t.Errorf("%v/%v missing %q: %q", style, mode, want, tt.Texts())
				}
			}
			if tt.HasText("3 searches, 6 pages read") || tt.HasText("Metronome vs Orb: a fair comparison") {
				t.Errorf("%v/%v demo is not the first query only: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%v/%v untracked: %v", style, mode, u)
			}
			tt.Close()
		}
	}
}
