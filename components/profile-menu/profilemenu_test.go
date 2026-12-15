package profilemenu

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestProfileMenuOpenSwitchThemeAndSignOut(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	open := ui.NewSignal(false)
	ws := ui.NewSignal("northwind")
	theme := ui.NewSignal(System)
	signed := ui.NewSignal(true)
	keys := ui.NewSignal(false)
	view := func() {
		p := StageProps(th)
		p.Live = &Live{Open: open, Workspace: ws, Theme: theme, SignedIn: signed, ShortcutsOpen: keys}
		New(th, p)
	}
	tt := ui.NewTester(view, 480, 460)
	if !tt.HasText("Northwind") || !tt.HasText("Pricing refresh") {
		t.Fatalf("bar: %q", tt.Texts())
	}
	if err := tt.Click("Account menu, Maya Kim"); err != nil {
		t.Fatal(err)
	}
	if !open.Get() || !tt.HasText("Acme Labs") || !tt.HasText("maya@northwind.studio") {
		t.Fatalf("menu did not open: %q", tt.Texts())
	}
	if err := tt.Click("Acme Labs"); err != nil {
		t.Fatal(err)
	}
	if ws.Get() != "acme" || open.Get() || !tt.HasText("Acme Labs") {
		t.Fatalf("workspace switch: ws=%q open=%v %q", ws.Get(), open.Get(), tt.Texts())
	}
	if err := tt.Click("Account menu, Maya Kim"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Dark"); err != nil {
		t.Fatal(err)
	}
	if theme.Get() != Dark || !open.Get() {
		t.Fatalf("theme pick: theme=%q open=%v", theme.Get(), open.Get())
	}
	if err := tt.Click("Keyboard shortcuts"); err != nil {
		t.Fatal(err)
	}
	if !keys.Get() || !tt.HasText("Move through the menu") {
		t.Fatalf("shortcuts: %q", tt.Texts())
	}
	if err := tt.Click("Close shortcuts"); err != nil {
		t.Fatal(err)
	}
	if keys.Get() {
		t.Fatal("shortcuts did not close")
	}
	if err := tt.Click("Account menu, Maya Kim"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Sign out"); err != nil {
		t.Fatal(err)
	}
	if signed.Get() || !tt.HasText("Sign in") {
		t.Fatalf("sign out: %q", tt.Texts())
	}
	if err := tt.Click("Sign in"); err != nil {
		t.Fatal(err)
	}
	if !signed.Get() || !tt.HasText("Acme Labs") {
		t.Fatalf("sign in: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestProfileMenuThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 480, 460)
			if !tt.HasText("Northwind") || !tt.HasText("Pricing refresh") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
