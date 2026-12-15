package fileexplorer

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestFileExplorerFoldFilterAndSelect(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	open := ui.NewSignalFunc([]string{"src", "src/components"}, sameStrings)
	selected := ui.NewSignal("src/components/PlanCard.tsx")
	query := ui.NewSignal("")
	only := ui.NewSignal(false)
	picked := ""
	var opened []string
	tt := ui.NewTester(func() {
		New(th, Props{
			Tree:             Tree(),
			Live:             &Live{Open: open, Selected: selected, Query: query, OnlyChanged: only},
			OnOpenChange:     func(v []string) { opened = v },
			OnSelectedChange: func(v string) { picked = v },
		})
	}, 420, 640)

	for _, want := range []string{
		"Filter files", "PlanCard.tsx", "PriceTag.tsx", "LegacyCTA.tsx",
		"src/components/PlanCard.tsx", "Modified", "Added", "Deleted",
	} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}

	// Folding the folder hides its files.
	if err := tt.Click("components"); err != nil {
		t.Fatal(err)
	}
	if tt.HasExactText("PlanCard.tsx") {
		t.Fatalf("fold did not hide its files: %q", tt.Texts())
	}
	if len(opened) != 1 || opened[0] != "src" {
		t.Fatalf("onOpenChange got %v", opened)
	}
	if err := tt.Click("components"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasExactText("PlanCard.tsx") {
		t.Fatalf("unfold did not restore: %q", tt.Texts())
	}

	// Picking a file shows its path in the footer.
	if err := tt.Click("PriceTag.tsx"); err != nil {
		t.Fatal(err)
	}
	if picked != "src/components/PriceTag.tsx" || !tt.HasText("src/components/PriceTag.tsx") {
		t.Fatalf("selected %q, footer %q", picked, tt.Texts())
	}

	// Only changed narrows the tree and words the footer.
	if err := tt.Click("Only changed"); err != nil {
		t.Fatal(err)
	}
	if tt.HasExactText("Button.tsx") || !tt.HasText("6 files changed by the agent") {
		t.Fatalf("only changed: %q", tt.Texts())
	}

	// A filter that matches nothing shows the empty state; Clear filter
	// brings the tree back and the only-changed footer gives way to the path.
	if err := tt.Focus("Filter files"); err != nil {
		t.Fatal(err)
	}
	tt.Type("zzz")
	if !tt.HasText("No matching files") || !tt.HasText("Nothing in the project is called “zzz”.") {
		t.Fatalf("empty state: %q", tt.Texts())
	}
	if err := tt.Click("Clear filter"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasExactText("PlanCard.tsx") {
		t.Fatalf("clear filter did not restore: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestFileExplorerThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 420, 640)
			if !tt.HasText("PlanCard.tsx") || !tt.HasText("src/components/PlanCard.tsx") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
