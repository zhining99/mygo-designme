package contextmenu

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

const targetLabel = "Agent reply. Press Shift+F10 for actions"

func TestContextMenuActions(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	open := ui.NewSignal(false)
	var selected []string
	view := func() {
		p := StageProps(th)
		p.Live = &Live{Open: open}
		p.OnSelect = func(key string, _ Item) { selected = append(selected, key) }
		New(th, p)
	}
	tt := ui.NewTester(view, 480, 420)
	if !tt.HasText(demoText) {
		t.Fatalf("reply: %q", tt.Texts())
	}
	if err := tt.RightClick(targetLabel); err != nil {
		t.Fatal(err)
	}
	if !open.Get() || !tt.HasText("Copy text") || !tt.HasText("Ask the agent") {
		t.Fatalf("menu did not open: %q", tt.Texts())
	}
	if err := tt.Click("Copy text"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Copied") || open.Get() {
		t.Fatalf("copy: %q", tt.Texts())
	}
	if err := tt.RightClick(targetLabel); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Ask the agent"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Summarise") {
		t.Fatalf("submenu: %q", tt.Texts())
	}
	if err := tt.Click("Summarise"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Mobile shoppers drop at the address step because the keyboard hides Continue. Moving it up could win back about 300 orders a week.") {
		t.Fatalf("summary: %q", tt.Texts())
	}
	if err := tt.RightClick(targetLabel); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Pin to thread"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Pinned") {
		t.Fatalf("pin: %q", tt.Texts())
	}
	if err := tt.RightClick(targetLabel); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Follow replies"); err != nil {
		t.Fatal(err)
	}
	if open.Get() || tt.HasText("Follow replies") {
		t.Fatal("menu stayed open after follow")
	}
	if err := tt.RightClick(targetLabel); err != nil {
		t.Fatal(err)
	}
	if !tt.Checked("Follow replies") {
		t.Fatal("follow did not check")
	}
	if err := tt.Click("Delete reply"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Press again to delete") {
		t.Fatalf("confirm: %q", tt.Texts())
	}
	if err := tt.Click("Press again to delete"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Reply deleted") || tt.HasText(demoText) {
		t.Fatalf("delete: %q", tt.Texts())
	}
	if err := tt.Click("Undo"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText(demoText) {
		t.Fatalf("undo: %q", tt.Texts())
	}
	if len(selected) == 0 {
		t.Fatal("OnSelect never called")
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestContextMenuThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 480, 420)
			if !tt.HasText("Agent") || !tt.HasText(demoText) {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
