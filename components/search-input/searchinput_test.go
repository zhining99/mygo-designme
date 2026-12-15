package searchinput

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestSearchInputFiltersAndPicks(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	value := ui.NewSignal("why did pricing change?")
	scope := ui.NewSignal("")
	open := ui.NewSignal(true)
	answer := ui.NewSignal("Pricing changed on Sep 18: annual plans first, one CTA per card. Trial to paid is up 8.1 points since.")
	hi := ui.NewSignal(-1)
	s := StageProps(th)
	selected, submitted := "", ""
	changed, scoped := "", ""

	tt := ui.NewTester(func() {
		New(th, Props{
			Items: s.Items, Sources: s.Sources, Recent: s.Recent,
			ResultsLabel: s.ResultsLabel, EmptyLabel: s.EmptyLabel,
			OnSelect:      func(it Item) { selected = it.Label },
			OnSubmit:      func(q, sc string) { submitted = q + "|" + sc },
			OnValueChange: func(v string) { changed = v },
			OnScopeChange: func(v string) { scoped = v },
			Live:          &Live{Value: value, Scope: scope, Open: open, Answer: answer, Highlight: hi},
		})
	}, 420, 420)

	if !tt.HasText("Pricing v4") || !tt.HasText("Pricing changed on Sep 18: annual plans first, one CTA per card. Trial to paid is up 8.1 points since.") {
		t.Fatalf("initial list: %q", tt.Texts())
	}

	value.Set("brand")
	if !tt.HasText("Brand voice guide") || tt.HasText("Pricing v4") {
		t.Fatalf("filter: %q", tt.Texts())
	}

	value.Set("zzz")
	if !tt.HasText("No matches. Press Enter to ask the agent") {
		t.Fatalf("empty state: %q", tt.Texts())
	}

	value.Set("@fi")
	if !tt.HasText("Filter by source") || !tt.HasText("Figma") {
		t.Fatalf("source list: %q", tt.Texts())
	}
	click := func(name string) {
		tt.Frame()
		r, ok := tt.Find(name)
		if !ok {
			t.Fatalf("no %q", name)
		}
		tt.ClickAt(r.Center())
	}
	click("Figma")
	if scope.Peek() != "Figma" || scoped != "Figma" || value.Peek() != "" {
		t.Fatalf("scope: %q callback %q value %q", scope.Peek(), scoped, value.Peek())
	}
	if !tt.HasText("Pricing v4") {
		t.Fatalf("scoped results: %q", tt.Texts())
	}
	click("Pricing v4")
	if selected != "Pricing v4" {
		t.Fatalf("selected %q", selected)
	}

	scope.Set("")
	value.Set("")
	tt.Frame()
	if err := tt.Focus("Search"); err != nil {
		t.Fatal(err)
	}
	tt.Type("tokens")
	if value.Peek() != "tokens" || changed != "tokens" {
		t.Fatalf("typed value %q callback %q", value.Peek(), changed)
	}
	tt.Key(0, ui.KeyDown)
	if hi.Peek() != 0 {
		t.Fatalf("highlight %d", hi.Peek())
	}
	tt.Key(0, ui.KeyEnter)
	if selected != "tokens.css" {
		t.Fatalf("enter picked %q", selected)
	}

	value.Set("unknown query")
	tt.Key(0, ui.KeyEnter)
	if submitted != "unknown query|" {
		t.Fatalf("submit %q", submitted)
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestSearchInputSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, StageProps(th)) }, 420, 420)
			if !tt.HasText("pricing contrast") || !tt.HasText("checkout copy") || !tt.HasText("Recent") {
				t.Errorf("%v/%v: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%v/%v untracked: %v", style, mode, u)
			}
		}
	}
}
