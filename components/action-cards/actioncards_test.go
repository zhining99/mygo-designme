package actioncards

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestActionCardsHandleAndUndo(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	done, undone := "", ""
	tt := ui.NewTester(func() {
		New(th, Props{
			Cards:    Cards,
			OnAction: func(id string) { done = id },
			OnUndo:   func(id string) { undone = id },
		})
	}, 520, 540)

	for _, want := range []string{"Submit the Q4 commit", "5 reps to go, due Friday.", "Review commit", "Key accounts"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q: %q", want, tt.Texts())
		}
	}
	if err := tt.Click("Review commit"); err != nil {
		t.Fatal(err)
	}
	if done != "commit" || !tt.HasText("Handled") {
		t.Fatalf("handled=%q texts=%q", done, tt.Texts())
	}
	if tt.HasText("Review commit") {
		t.Fatalf("action should be replaced by Undo: %q", tt.Texts())
	}
	if err := tt.Click("Undo Submit the Q4 commit"); err != nil {
		t.Fatal(err)
	}
	if undone != "commit" || !tt.HasText("Review commit") || tt.HasText("Handled") {
		t.Fatalf("undo=%q texts=%q", undone, tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestActionCardsControlledHandled(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	cards := ui.NewSignalFunc(Cards, SameCards)
	tt := ui.NewTester(func() {
		New(th, Props{Live: &Live{Cards: cards}})
	}, 520, 540)

	list := append([]Card{}, Cards...)
	list[1].Handled = true
	cards.Set(list)
	tt.Frame()
	if !tt.HasText("Undo Move 4 close dates") || !tt.HasText("Handled") {
		t.Fatalf("controlled handled: %q", tt.Texts())
	}
	if err := tt.Click("Undo Move 4 close dates"); err != nil {
		t.Fatal(err)
	}
	if cards.Peek()[1].Handled {
		t.Fatal("Undo did not write the handled state back")
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestActionCardsSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 520, 540)
			for _, want := range []string{"Submit the Q4 commit", "Move 4 close dates", "Send 4 follow-ups", "Review drafts"} {
				if !tt.HasText(want) {
					t.Errorf("%s/%s missing %q: %q", style, mode, want, tt.Texts())
				}
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
