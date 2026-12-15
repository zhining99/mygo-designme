package toolrail

import (
	"testing"
	"time"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestToolRailPicksTools(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	value := ui.NewSignal(Select)
	changed := []Tool{}
	tt := ui.NewTester(func() {
		New(th, Props{Live: &Live{Value: value}, OnChange: func(tool Tool) { changed = append(changed, tool) }})
	}, 240, 420)
	if !tt.Checked("Select") || tt.Checked("Pen") {
		t.Fatalf("initial pick: %q", tt.Texts())
	}
	if err := tt.Click("Pen"); err != nil {
		t.Fatal(err)
	}
	if value.Peek() != Pen || !tt.Checked("Pen") || tt.Checked("Select") {
		t.Fatalf("click picked %q", value.Peek())
	}
	if len(changed) != 1 || changed[0] != Pen {
		t.Fatalf("onChange %v", changed)
	}
	if err := tt.Click("Comment"); err != nil {
		t.Fatal(err)
	}
	if !tt.Checked("Comment") || tt.Checked("Pen") {
		t.Fatalf("second click: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestToolRailKeysAndTooltip(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	value := ui.NewSignal(Select)
	tt := ui.NewTester(func() {
		New(th, Props{Live: &Live{Value: value}})
	}, 240, 420)
	if err := tt.Focus("Select"); err != nil {
		t.Fatal(err)
	}
	tt.Key(0, ui.KeyDown)
	if value.Peek() != Hand {
		t.Fatalf("ArrowDown picked %q", value.Peek())
	}
	tt.Key(0, ui.KeyP)
	if value.Peek() != Pen {
		t.Fatalf("P picked %q", value.Peek())
	}
	tt.Key(0, ui.KeyUp)
	if value.Peek() != Sticky {
		t.Fatalf("ArrowUp picked %q", value.Peek())
	}

	if err := tt.Hover("Select"); err != nil {
		t.Fatal(err)
	}
	tt.Advance(700 * time.Millisecond)
	if !tt.HasText("V") {
		t.Fatalf("hover did not show the tool's key: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestToolRailThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, StageProps(th)) }, 240, 420)
			for _, name := range []string{"Select", "Pan", "Sticky note", "Pen", "Eraser", "Shape", "Connector", "Text", "Comment"} {
				if _, ok := tt.AccessNamed(name); !ok {
					t.Errorf("%s/%s: no %q", style, mode, name)
				}
			}
			if !tt.Checked("Select") {
				t.Errorf("%s/%s: Select is not picked", style, mode)
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
			tt.Close()
		}
	}
}
