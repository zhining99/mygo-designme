package toaststack

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/czn574775237/mygo-designme/components/toast"
	"github.com/egoist/mygo/ui"
)

func three() []*toast.Data {
	return []*toast.Data{
		{ID: "slides", Status: toast.Success, Title: "12 slides ready", Description: "Q3 planning deck"},
		{ID: "frames", Status: toast.Success, Title: "Frames synced", Description: "6 frames from Pricing.fig"},
		{ID: "tests", Status: toast.Success, Title: "42 tests passed", Description: "Fixed in cart.ts · 1 line"},
	}
}

func TestStackDeckTextsAndDismiss(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	reasons := 0
	returned := 0
	tt := ui.NewTester(func() {
		New(th, Props{
			Toasts:      three(),
			OnDismiss:   func(_ string, _ toast.DismissReason) { reasons++ },
			ReturnFocus: func() { returned++ },
		})
	}, 600, 420)
	for _, text := range []string{"12 slides ready", "Frames synced", "42 tests passed"} {
		if !tt.HasText(text) {
			t.Errorf("missing %q in %q", text, tt.Texts())
		}
	}
	if err := tt.Click("Close"); err != nil {
		t.Fatal(err)
	}
	if reasons != 1 {
		t.Fatalf("dismiss called %d times", reasons)
	}
	if err := tt.Focus("Close"); err != nil {
		t.Fatal(err)
	}
	tt.Key(0, ui.KeyEscape)
	if reasons != 2 || returned != 1 {
		t.Fatalf("after Escape: dismiss=%d return=%d", reasons, returned)
	}
}

func TestStackExpandedAndDisabled(t *testing.T) {
	th := tokens.Resolve(tokens.Blueprint, tokens.Dark)
	expanded := ui.NewSignal(true)
	dismissed := 0
	tt := ui.NewTester(func() {
		New(th, Props{Toasts: three(), Expanded: expanded, Disabled: true,
			OnDismiss: func(_ string, _ toast.DismissReason) { dismissed++ }})
	}, 600, 520)
	if !tt.HasText("42 tests passed") {
		t.Fatalf("fanned card texts: %q", tt.Texts())
	}
	_ = tt.Click("Close") // a disabled Close does not take clicks
	if dismissed != 0 {
		t.Fatalf("disabled stack dismissed %d times", dismissed)
	}
	expanded.Set(false)
	if !tt.HasText("12 slides ready") {
		t.Fatalf("deck lost its cards: %q", tt.Texts())
	}
}
