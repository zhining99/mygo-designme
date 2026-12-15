package everythingcard

import (
	"testing"
	"time"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestEverythingCardThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, Props{Step: 2}) }, 440, 680)
			if len(tt.Texts()) == 0 {
				t.Errorf("%s/%s: card is empty", style, mode)
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked reads: %v", style, mode, u)
			}
			if r, ok := tt.Find("Everything card"); !ok {
				t.Errorf("%s/%s: card is not laid out", style, mode)
			} else if r.H < 560 || r.H > 680 {
				t.Errorf("%s/%s: height %v outside 560–680", style, mode, r.H)
			}
		}
	}
}

func TestEverythingCardProgressMoves(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	fill := ui.NewSignal(float32(0))
	step := ui.NewSignal(1)
	tt := ui.NewTester(func() {
		New(th, Props{Live: &Live{Step: step, Fill: fill}})
	}, 440, 680)

	tt.Advance(400 * time.Millisecond)
	if fill.Peek() <= 0 {
		t.Fatalf("progress fill stayed at %v", fill.Peek())
	}
	moved := fill.Peek()
	step.Set(3)
	tt.Advance(200 * time.Millisecond)
	if fill.Peek() == moved {
		t.Fatalf("progress fill stayed at %v", fill.Peek())
	}
}

func TestEverythingCardActionsHover(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	tt := ui.NewTester(func() { Demo(th) }, 440, 680)
	for _, label := range []string{"Review diff", "Accept", "Copy", "Regenerate", "Preview", "More actions"} {
		if err := tt.Hover(label); err != nil {
			t.Fatal(err)
		}
	}
	tt.Advance(50 * time.Millisecond)
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}
