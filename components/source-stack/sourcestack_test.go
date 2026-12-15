package sourcestack

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestSourceStackOpensFiltersAndCalls(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	opened := ui.NewSignal(false)
	filter := ui.NewSignal("all")
	opens := 0
	p := StageProps(th)
	p.Live = &Live{Open: opened, Filter: filter}
	for i := range p.Sources {
		p.Sources[i].OnOpen = func() { opens++ }
	}
	p.OnOpenChange = func(v bool) { opened.Set(v) }
	tt := ui.NewTester(func() { New(th, p) }, 440, 520)
	if tt.HasText("Baymard: pricing page UX") {
		t.Fatalf("closed pill shows its rows: %q", tt.Texts())
	}
	if err := tt.Click("8 sources"); err != nil {
		t.Fatal(err)
	}
	if !opened.Peek() || !tt.HasText("Baymard: pricing page UX") || !tt.HasText("nngroup.com") {
		t.Fatalf("open list: %v %q", opened.Peek(), tt.Texts())
	}
	if err := tt.Click("Files"); err != nil {
		t.Fatal(err)
	}
	if filter.Peek() != "file" || !tt.HasText("Q3 conversion export.csv") || tt.HasText("Baymard: pricing page UX") {
		t.Fatalf("Files filter: %v %q", filter.Peek(), tt.Texts())
	}
	if err := tt.Click("Open source"); err != nil {
		t.Fatal(err)
	}
	if opens != 1 {
		t.Fatalf("open called %d times", opens)
	}
	if err := tt.Click("8 sources"); err != nil {
		t.Fatal(err)
	}
	if opened.Peek() || tt.HasText("Q3 conversion export.csv") {
		t.Fatalf("pill did not fold: %v", opened.Peek())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestSourceStackLiveFilterAndSources(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	sources := ui.NewSignalFunc(StageProps(th).Sources, func(a, b []Source) bool {
		if len(a) != len(b) {
			return false
		}
		for i := range a {
			if a[i].Title != b[i].Title {
				return false
			}
		}
		return true
	})
	filter := ui.NewSignal("all")
	open := ui.NewSignal(true)
	tt := ui.NewTester(func() {
		New(th, Props{Live: &Live{Open: open, Filter: filter, Sources: sources}})
	}, 440, 520)
	filter.Set("figma")
	if tt.HasText("Baymard: pricing page UX") || !tt.HasText("Checkout flow") {
		t.Fatalf("chosen filter: %q", tt.Texts())
	}
	next := []Source{{Kind: "web", Title: "Only one", Host: "example.com", Relevance: 1, Mark: "O", Color: avK}}
	sources.Set(next)
	filter.Set("all")
	if !tt.HasText("Only one") || !tt.HasText("1 source") || tt.HasText("Checkout flow") {
		t.Fatalf("sources signal: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestSourceStackThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, StageProps(th)) }, 440, 520)
			if !tt.HasText("Annual plans convert about 18% better") || !tt.HasText("8 sources") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if !tt.HasText("Baymard: pricing page UX") {
				t.Errorf("%s/%s: open list missing rows: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
			tt.Close()
		}
	}
}
