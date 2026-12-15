package commandpalette

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestCommandPaletteFiltersRunsAndAsks(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	query := ui.NewSignal("")
	ran := []Item{}
	asked := ""
	closed := 0
	tt := ui.NewTester(func() {
		New(th, Props{
			Items:    Commands,
			NoMotion: true,
			Live:     &Live{Query: query},
			OnRun:    func(it Item) { ran = append(ran, it) },
			OnAsk:    func(q string) { asked = q },
			OnClose:  func() { closed++ },
		})
	}, 620, 620)

	if !tt.HasText("Audit this page for contrast") || !tt.HasText("Invite a teammate") {
		t.Fatalf("initial list: %q", tt.Texts())
	}
	if err := tt.Focus("Command"); err != nil {
		t.Fatal(err)
	}
	tt.Type("tok")
	if query.Get() != "tok" {
		t.Fatalf("query = %q", query.Get())
	}
	if !tt.HasText("tokens.css") || !tt.HasText("Export tokens as CSS variables") {
		t.Fatalf("filtered list has no token command: %q", tt.Texts())
	}
	for _, gone := range []string{"Invite a teammate", "Pricing v4", "Switch theme"} {
		if tt.HasText(gone) {
			t.Errorf("%q should be filtered out: %q", gone, tt.Texts())
		}
	}
	if !matches("Export tokens as CSS variables", "tok") || matches("Invite a teammate", "tok") {
		t.Error("subsequence match is wrong")
	}

	tt.Key(ui.Modifiers(0), ui.KeyEnter)
	if len(ran) != 1 || ran[0].Label != "Export tokens as CSS variables" {
		t.Fatalf("ran = %+v", ran)
	}
	if !tt.HasText("Ran: Export tokens as CSS variables") {
		t.Fatalf("footer did not say what ran: %q", tt.Texts())
	}

	tt.Key(ui.Modifiers(0), ui.KeyEscape)
	if query.Get() != "" || closed != 0 {
		t.Fatalf("first Escape clears the box: query=%q closed=%d", query.Get(), closed)
	}
	tt.Key(ui.Modifiers(0), ui.KeyEscape)
	if closed != 1 {
		t.Fatalf("second Escape closes: closed=%d", closed)
	}

	tt.Type("zzzz")
	if !tt.HasText("Ask the agent") || !tt.HasText("“zzzz”") {
		t.Fatalf("ask row: %q", tt.Texts())
	}
	tt.Key(ui.Modifiers(0), ui.KeyEnter)
	if asked != "zzzz" {
		t.Fatalf("asked = %q", asked)
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestCommandPaletteSixThemes(t *testing.T) {
	styles := []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio}
	modes := []tokens.Mode{tokens.Light, tokens.Dark}
	for _, style := range styles {
		for _, mode := range modes {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 620, 620)
			if !tt.HasText("Audit this page for contrast") {
				t.Errorf("%v/%v: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%v/%v untracked: %v", style, mode, u)
			}
			tt.Close()
		}
	}
}
