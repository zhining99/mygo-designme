package citationhovercard

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestCitationHoverCardHoverFocusAndOpen(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	open := ui.NewSignal(-1)
	changed := []int{}
	p := StageProps(th)
	p.Open = nil
	p.Live = &Live{Open: open}
	p.OnOpenChange = func(i int) { changed = append(changed, i) }
	opened := -1
	p.OnOpenSource = func(_ Source, i int) { opened = i }
	tt := ui.NewTester(func() { New(th, p) }, 500, 620)
	if tt.HasText("baymard.com") {
		t.Fatalf("closed card shows its source: %q", tt.Texts())
	}

	if err := tt.Hover("Source 2: Price anchoring in plan selection"); err != nil {
		t.Fatal(err)
	}
	if open.Peek() != 1 || !tt.HasText("cxl.com") || !tt.HasText("Price anchoring in plan selection") {
		t.Fatalf("hover opened %d: %q", open.Peek(), tt.Texts())
	}
	tt.MoveTo(ui.Point{X: 495, Y: 10})
	if open.Peek() != 1 || !tt.HasText("cxl.com") {
		t.Fatalf("leaving should keep the card reachable: %d %q", open.Peek(), tt.Texts())
	}

	if err := tt.Focus("Source 3: Q3 conversion export.csv"); err != nil {
		t.Fatal(err)
	}
	if open.Peek() != 2 || !tt.HasText("Rows 412 to 480") {
		t.Fatalf("focus opened %d: %q", open.Peek(), tt.Texts())
	}
	if err := tt.Click("Open source"); err != nil {
		t.Fatal(err)
	}
	if opened != 2 {
		t.Fatalf("onOpenSource got %d", opened)
	}
	if len(changed) == 0 || changed[len(changed)-1] != 2 {
		t.Fatalf("onOpenChange %v", changed)
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestCitationHoverCardExternalOpenAndEscape(t *testing.T) {
	th := tokens.Resolve(tokens.Blueprint, tokens.Dark)
	open := ui.NewSignal(-1)
	p := StageProps(th)
	p.Open = nil
	p.Live = &Live{Open: open}
	tt := ui.NewTester(func() { New(th, p) }, 500, 620)
	open.Set(0)
	if !tt.HasText("baymard.com") {
		t.Fatalf("external open: %q", tt.Texts())
	}
	if err := tt.Focus("Source 2: Price anchoring in plan selection"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("cxl.com") {
		t.Fatalf("focus did not switch: %q", tt.Texts())
	}
	tt.Key(0, ui.KeyEscape)
	if open.Peek() != -1 || tt.HasText("cxl.com") {
		t.Fatalf("Escape did not close: %d %q", open.Peek(), tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestCitationHoverCardThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, StageProps(th)) }, 500, 620)
			if !tt.HasText("September") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if tt.HasText("baymard.com") {
				t.Errorf("%s/%s: card starts open: %q", style, mode, tt.Texts())
			}
			if err := tt.Hover("Source 1: Pricing page UX benchmark"); err != nil {
				t.Fatal(err)
			}
			if !tt.HasText("baymard.com") {
				t.Errorf("%s/%s: hover did not open: %q", style, mode, tt.Texts())
			}
			if !tt.HasText("Of 64 SaaS sites tested") {
				t.Errorf("%s/%s: no quote: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
			tt.Close()
		}
	}
}
