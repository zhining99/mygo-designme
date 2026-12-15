package teammemory

import (
	"strings"
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func testKinds(t tokens.Theme) []Kind {
	return []Kind{
		{Value: "brand", Label: "Brand", Color: kindColor(t, "brand")},
		{Value: "process", Label: "Process", Color: kindColor(t, "process")},
	}
}

func TestTeamMemoryEditForgetUndoAndFilter(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	memories := ui.NewSignalFunc([]Memory{
		{ID: "1", Kind: "brand", Text: "Primary buttons use the accent blue, never black", Brand: "figma", Source: "Pricing review in Figma, Sep 12"},
		{ID: "2", Kind: "process", Text: "Ask Maya before publishing to the shared library", Brand: "slack", Source: "A thread in #design-system, Sep 4"},
		{ID: "3", Kind: "brand", Text: "No em dashes in product copy", Brand: "drive", Source: "Voice and tone guide in Drive, Oct 2"},
	}, SameMemories)
	activity := ui.NewSignal[*Activity](&Activity{Text: "Used in 14 answers this week"})
	filter := ui.NewSignal("all")
	edits, forgets, restores := 0, 0, 0

	tt := ui.NewTester(func() {
		New(th, Props{
			Kinds:     testKinds(th),
			Live:      &Live{Memories: memories, Filter: filter, Activity: activity},
			OnEdit:    func(Memory) { edits++ },
			OnForget:  func(Memory) { forgets++ },
			OnRestore: func(Memory) { restores++ },
		})
	}, 480, 460)

	if !tt.HasText("Team memory") || !tt.HasText("Primary buttons use the accent blue, never black") {
		t.Fatalf("initial texts: %q", tt.Texts())
	}

	activity.Set(&Activity{Text: "Drafting the launch email in Gmail", Live: true, Brand: "gmail"})
	if !tt.HasText("Drafting the launch email in Gmail") {
		t.Fatalf("activity did not update: %q", tt.Texts())
	}

	if err := tt.Click("Process"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Ask Maya before publishing to the shared library") || tt.HasText("No em dashes in product copy") {
		t.Fatalf("filter did not narrow the list: %q", tt.Texts())
	}
	if filter.Peek() != "process" {
		t.Fatalf("filter = %q", filter.Peek())
	}

	if err := tt.Click("All"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("No em dashes in product copy") {
		t.Fatalf("All did not restore the list: %q", tt.Texts())
	}

	if err := tt.Click("Edit"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Focus("Edit memory"); err != nil {
		t.Fatal(err)
	}
	tt.Type(" (fixed)")
	tt.Key(0, ui.KeyEnter)
	if edits != 1 {
		t.Fatalf("OnEdit called %d times", edits)
	}
	got := memories.Peek()[0]
	if got.Text != "Primary buttons use the accent blue, never black (fixed)" || got.Source != "Edited by you, just now" || got.Icon != "edit" || got.Brand != "" {
		t.Fatalf("edited memory = %+v", got)
	}

	if err := tt.Click("Forget"); err != nil {
		t.Fatal(err)
	}
	if forgets != 1 || len(memories.Peek()) != 2 {
		t.Fatalf("forget = %d, list = %d", forgets, len(memories.Peek()))
	}
	if !tt.HasText("Forgot “Primary buttons use the accent b…”") {
		t.Fatalf("no undo line: %q", tt.Texts())
	}
	texts := tt.Texts()
	undone, next := -1, -1
	for i, text := range texts {
		if strings.HasPrefix(text, "Forgot “Primary") {
			undone = i
		}
		if text == "Ask Maya before publishing to the shared library" {
			next = i
		}
	}
	if undone < 0 || next < 0 || undone > next {
		t.Fatalf("undo line lost its place: %q", texts)
	}
	if err := tt.Click("Undo"); err != nil {
		t.Fatal(err)
	}
	if restores != 1 || len(memories.Peek()) != 3 || memories.Peek()[0].ID != "1" {
		t.Fatalf("undo = %d, list = %+v", restores, memories.Peek())
	}

	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestTeamMemorySixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, StageProps(th)) }, 480, 760)
			if !tt.HasText("Team memory") || !tt.HasText("Primary buttons use the accent blue, never black") || !tt.HasText("Used in 14 answers this week") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
