package answeractionbar

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestAnswerBarRateReasonAndCopy(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	version := ui.NewSignal(0)
	rating := ui.NewSignal(RatingNone)
	asked := ui.NewSignalFunc(map[int]string{}, sameAsked)
	var rated Rating
	var reason string
	var copied string
	tt := ui.NewTester(func() {
		New(th, Props{
			Versions: []Version{
				{Text: "Pro is $24 a month. That saves 15%.", Meta: "Sonnet 5.5 · 6.2s"},
				{Text: "Pro is $19 a month, which saves 21%.", Meta: "Sonnet 5.5 · 4.8s"},
			},
			OnRate:   func(_ int, r Rating) { rated = r },
			OnReason: func(_ int, r string) { reason = r },
			OnCopy:   func(v string) { copied = v },
			Live:     &Live{Version: version, Rating: rating, Asked: asked},
		})
	}, 620, 520)
	if err := tt.Click("Bad answer"); err != nil {
		t.Fatal(err)
	}
	tt.Frame()
	if rated != RatingDown || !tt.HasText("What was off?") || !tt.HasText("Wrong numbers") {
		t.Fatalf("thumbs down: rated=%q texts=%q", rated, tt.Texts())
	}
	if err := tt.Click("Wrong numbers"); err != nil {
		t.Fatal(err)
	}
	if reason != "Wrong numbers" || tt.HasText("What was off?") {
		t.Fatalf("reason: %q, texts=%q", reason, tt.Texts())
	}
	if err := tt.Click("Copy"); err != nil {
		t.Fatal(err)
	}
	if copied != "Pro is $24 a month. That saves 15%." {
		t.Fatalf("copied = %q", copied)
	}
}

func TestAnswerBarPagingStatusAndReading(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Light)
	version := ui.NewSignal(0)
	reading := ui.NewSignal(ReadingIdle)
	tt := ui.NewTester(func() {
		New(th, Props{
			Versions: []Version{
				{Text: "First answer with six short words here.", Meta: "Sonnet 5.5 · 6.2s"},
				{Text: "Second answer, changed to save 21%.", Changed: "21%.", Meta: "Sonnet 5.5 · 4.8s"},
			},
			Status:     "Fixes the saving: 21%, not 15%",
			StatusTone: "ok",
			Live:       &Live{Version: version, Reading: reading},
		})
	}, 620, 520)
	if !tt.HasText("1 / 2") || !tt.HasText("Fixes the saving: 21%, not 15%") {
		t.Fatalf("initial: %q", tt.Texts())
	}
	if err := tt.Click("Next version"); err != nil {
		t.Fatal(err)
	}
	tt.Frame()
	if !tt.HasText("2 / 2") || !tt.HasText("Sonnet 5.5 · 4.8s") {
		t.Fatalf("second version: %q", tt.Texts())
	}
	if err := tt.Click("Read aloud"); err != nil {
		t.Fatal(err)
	}
	tt.Advance(400_000_000)
	if reading.Peek() != ReadingPlaying || !tt.HasText("Pause reading") {
		t.Fatalf("reading = %q texts = %q", reading.Peek(), tt.Texts())
	}
	if err := tt.Click("Pause reading"); err != nil {
		t.Fatal(err)
	}
	if reading.Peek() != ReadingPaused {
		t.Fatalf("pause = %q", reading.Peek())
	}
}

func TestAnswerBarStreamingDisablesActions(t *testing.T) {
	th := tokens.Resolve(tokens.Blueprint, tokens.Dark)
	version := ui.NewSignal(0)
	regen := 0
	tt := ui.NewTester(func() {
		New(th, Props{
			Versions:     []Version{{Text: "Only answer"}, {Text: "Second answer"}},
			Streaming:    true,
			OnRegenerate: func() { regen++ },
			Live:         &Live{Version: version},
		})
	}, 620, 520)
	if err := tt.Click("Regenerate"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Next version"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Read aloud"); err != nil {
		t.Fatal(err)
	}
	if regen != 0 || version.Peek() != 0 {
		t.Fatalf("streaming changed state: regen=%d version=%d", regen, version.Peek())
	}
}
