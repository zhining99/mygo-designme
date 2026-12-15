package banner

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestBannerDismissAndUndo(t *testing.T) {
	open := ui.NewSignal(true)
	dismissed := 0
	tt := ui.NewTester(func() {
		New(tokens.Resolve(tokens.Soft, tokens.Light), Props{
			Eyebrow:     "New",
			Title:       "Memory that carries across threads",
			Description: "Agents keep what they learn about your project, so you only explain things once.",
			Action:      &Action{Label: "Turn on memory"},
			Secondary:   &Action{Label: "What it keeps"},
			Dismissible: true,
			OnDismiss:   func() { dismissed++ },
			Live:        &Live{Open: open},
		})
	}, 700, 240)
	if !tt.HasText("Memory that carries across threads") || !tt.HasText("Turn on memory") {
		t.Fatalf("initial banner: %q", tt.Texts())
	}
	if err := tt.Click("Dismiss"); err != nil {
		t.Fatal(err)
	}
	if dismissed != 1 {
		t.Fatalf("dismissed %d times", dismissed)
	}
	if tt.HasText("Memory that carries across threads") || !tt.HasText("Banner dismissed") {
		t.Fatalf("after dismiss: %q", tt.Texts())
	}
	if err := tt.Click("Undo"); err != nil {
		t.Fatal(err)
	}
	if !open.Get() || !tt.HasText("Memory that carries across threads") {
		t.Fatalf("undo did not restore the banner: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestBannerThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 700, 260)
			if !tt.HasText("Agents keep what they learn about your project, so you only explain things once.") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}

func TestBannerTonesAndArts(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	for _, tone := range []Tone{Accent, Neutral, Blue, Violet, Green, Amber, Warning} {
		for _, art := range []Art{Layers, Steps, Tools, Path} {
			tt := ui.NewTester(func() {
				New(th, Props{Tone: tone, Art: art, Eyebrow: "New", Title: "Memory that carries across threads"})
			}, 600, 260)
			if !tt.HasText("Memory that carries across threads") {
				t.Errorf("%s/%s: %q", tone, art, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", tone, art, u)
			}
		}
	}
}
