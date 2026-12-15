package zoombar

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestZoomBarStepsAndReset(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	zoom := ui.NewSignal(float32(1))
	undo, redo, fit := 0, 0, 0
	tt := ui.NewTester(func() {
		New(th, Props{
			Live:   &Live{Zoom: zoom},
			OnUndo: func() { undo++ }, OnRedo: func() { redo++ }, OnFit: func() { fit++ },
		})
	}, 460, 120)
	if !tt.HasText("100%") {
		t.Fatalf("initial level: %q", tt.Texts())
	}
	if err := tt.Click("Zoom in"); err != nil {
		t.Fatal(err)
	}
	if zoom.Peek() != 1.25 || !tt.HasText("125%") {
		t.Fatalf("first step: %v %q", zoom.Peek(), tt.Texts())
	}
	if err := tt.Click("Zoom in"); err != nil {
		t.Fatal(err)
	}
	if zoom.Peek() != 1.5 || !tt.HasText("150%") {
		t.Fatalf("second step: %v %q", zoom.Peek(), tt.Texts())
	}
	if err := tt.Click("Zoom 150%, zoom to 100%"); err != nil {
		t.Fatal(err)
	}
	if zoom.Peek() != 1 || !tt.HasText("100%") {
		t.Fatalf("level press did not reset: %v", zoom.Peek())
	}
	if err := tt.Click("Zoom out"); err != nil {
		t.Fatal(err)
	}
	if zoom.Peek() != 0.9 {
		t.Fatalf("zoom out: %v", zoom.Peek())
	}
	if err := tt.Click("Undo"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Redo"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Fit to screen"); err != nil {
		t.Fatal(err)
	}
	if undo != 1 || redo != 1 || fit != 1 {
		t.Fatalf("callbacks: undo %d redo %d fit %d", undo, redo, fit)
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestZoomBarBoundsAndKeys(t *testing.T) {
	th := tokens.Resolve(tokens.Blueprint, tokens.Dark)
	zoom := ui.NewSignal(float32(0.25))
	tt := ui.NewTester(func() {
		New(th, Props{Live: &Live{Zoom: zoom}, NoUndo: true})
	}, 460, 120)
	if !tt.HasText("25%") {
		t.Fatalf("25%% level: %q", tt.Texts())
	}
	if err := tt.Click("Zoom out"); err != nil {
		t.Fatal(err)
	}
	if zoom.Peek() != 0.25 {
		t.Fatalf("zoom out at the floor moved to %v", zoom.Peek())
	}
	if err := tt.Focus("Zoom in"); err != nil {
		t.Fatal(err)
	}
	tt.Key(0, ui.KeyMinus)
	if zoom.Peek() != 0.25 {
		t.Fatalf("minus at the floor moved to %v", zoom.Peek())
	}
	tt.Key(0, ui.KeyEqual)
	if zoom.Peek() != 0.33 {
		t.Fatalf("plus moved to %v", zoom.Peek())
	}
	tt.Key(ui.Shift, ui.Key0)
	if zoom.Peek() != 1 {
		t.Fatalf("Shift 0 reset to %v", zoom.Peek())
	}
	if err := tt.Click("Undo"); err != nil {
		t.Fatal(err)
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestZoomBarThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, StageProps(th)) }, 460, 120)
			if !tt.HasText("100%") {
				t.Errorf("%s/%s: no 100%%: %q", style, mode, tt.Texts())
			}
			for _, name := range []string{"Undo", "Redo", "Zoom out", "Zoom in", "Fit to screen"} {
				if _, ok := tt.AccessNamed(name); !ok {
					t.Errorf("%s/%s: no %q", style, mode, name)
				}
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
			tt.Close()
		}
	}
}
