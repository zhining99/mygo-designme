package modelpicker

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestPickerPickEffortAndStatus(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	models := ui.NewSignalFunc(demoModels(), SameModels)
	value := ui.NewSignal("sonnet")
	effort := ui.NewSignal("Medium")
	open := ui.NewSignal(true)
	suggestion := ui.NewSignal((*Suggestion)(nil))
	note := ui.NewSignal("")
	var picked, efforts []string
	var acted string

	tt := ui.NewTester(func() {
		New(th, Props{
			Models: demoModels(),
			Value:  "sonnet",
			Effort: "Medium",
			Open:   true,
			Live: &Live{
				Models:     models,
				Value:      value,
				Effort:     effort,
				Open:       open,
				Suggestion: suggestion,
				Note:       note,
			},
			OnValueChange:  func(id string) { picked = append(picked, id) },
			OnEffortChange: func(label string) { efforts = append(efforts, label) },
		})
	}, 560, 920)

	if !tt.HasText("Sonnet 5.5") || !tt.HasText("Balanced, the default for design work") {
		t.Fatalf("initial list: %q", tt.Texts())
	}
	if err := tt.Click("Haiku 5.5"); err != nil {
		t.Fatal(err)
	}
	if value.Peek() != "haiku" || len(picked) != 1 || picked[0] != "haiku" {
		t.Fatalf("picked %q, callbacks %v", value.Peek(), picked)
	}
	if !tt.HasText("Fastest, for quick edits") {
		t.Fatalf("row text went: %q", tt.Texts())
	}

	// A live model change turns Haiku amber and replaces its note.
	ms := demoModels()
	ms[2].Status = StatusBusy
	ms[2].StatusText = "At capacity, about 20s wait"
	models.Set(ms)
	if !tt.HasText("At capacity, about 20s wait") {
		t.Fatalf("busy status: %q", tt.Texts())
	}

	// The thinking effort menu changes the trigger and the detail line.
	if err := tt.Click("Thinking effort"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("High"); err != nil {
		t.Fatal(err)
	}
	if effort.Peek() != "High" || len(efforts) != 1 || efforts[0] != "High" {
		t.Fatalf("effort %q, callbacks %v", effort.Peek(), efforts)
	}
	if !tt.HasText("Up to 24k thinking tokens") {
		t.Fatalf("effort detail: %q", tt.Texts())
	}

	// The suggestion notice and its actions.
	suggestion.Set(&Suggestion{
		Text: "Opus 5.5 is at capacity for about 20s. Sonnet 5.5 on high thinking comes close on long reviews and starts now.",
		Actions: []Action{
			{Label: "Wait for Opus"},
			{Label: "Use Sonnet on high", OnClick: func() { acted = "sonnet" }},
		},
	})
	if !tt.HasText("Sonnet 5.5 on high thinking comes close") {
		t.Fatalf("suggestion: %q", tt.Texts())
	}
	tt.Frame()
	if err := tt.Click("Use Sonnet on high"); err != nil {
		t.Fatal(err)
	}
	if acted != "sonnet" {
		t.Fatalf("suggestion action = %q", acted)
	}

	// The trigger opens and closes the list.
	if err := tt.Click("Model for this chat"); err != nil {
		t.Fatal(err)
	}
	if open.Peek() || tt.HasText("Speed") {
		t.Fatalf("fold did not close: open=%v texts=%q", open.Peek(), tt.Texts())
	}
	if err := tt.Click("Model for this chat"); err != nil {
		t.Fatal(err)
	}
	if !open.Peek() {
		t.Fatal("trigger did not reopen the list")
	}

	note.Set("Set for this chat: Haiku 5.5, high thinking")
	if !tt.HasText("Set for this chat: Haiku 5.5, high thinking") {
		t.Fatalf("note: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestDemoThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 520, 560)
			if !tt.HasText("Sonnet 5.5") || !tt.HasText("Balanced, the default for design work") ||
				!tt.HasText("Thinking") || !tt.HasText("Up to 8k thinking tokens") {
				t.Fatalf("%v/%v demo texts: %q", style, mode, tt.Texts())
			}
			if tt.HasText("At capacity") || tt.HasText("Set for this chat") {
				t.Errorf("%v/%v settled demo is not neutral: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%v/%v untracked reads: %v", style, mode, u)
			}
		}
	}
}
