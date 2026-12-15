package responseversions

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestVersionsPagingAndCopy(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	version := ui.NewSignal(0)
	var copied string
	tt := ui.NewTester(func() {
		New(th, Props{
			Prompt: "Write a headline for the pricing page",
			Versions: []string{
				"Pricing that grows with your team.",
				"One plan per stage of your team.",
			},
			OnCopy: func(v string) { copied = v },
			Live:   &Live{Version: version},
		})
	}, 520, 460)
	for _, want := range []string{"1 / 2", "Pricing", "grows", "team."} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}
	if err := tt.Click("Next version"); err != nil {
		t.Fatal(err)
	}
	tt.Frame()
	for _, want := range []string{"2 / 2", "One", "stage"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}
	if err := tt.Click("Copy"); err != nil {
		t.Fatal(err)
	}
	if copied != "One plan per stage of your team." {
		t.Fatalf("copied = %q", copied)
	}
	if !tt.HasText("Copied to clipboard") {
		t.Fatalf("copy label: %q", tt.Texts())
	}
}

func TestVersionsStreamingBlocksPaging(t *testing.T) {
	th := tokens.Resolve(tokens.Blueprint, tokens.Dark)
	version := ui.NewSignal(0)
	regen := 0
	tt := ui.NewTester(func() {
		New(th, Props{
			Versions:     []string{"First answer", "Second answer"},
			Streaming:    true,
			Status:       "Writing a new version",
			OnRegenerate: func() { regen++ },
			Live:         &Live{Version: version},
		})
	}, 520, 460)
	if err := tt.Click("Next version"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Regenerate"); err != nil {
		t.Fatal(err)
	}
	if version.Peek() != 0 || regen != 0 {
		t.Fatalf("streaming changed state: version=%d regen=%d", version.Peek(), regen)
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}
