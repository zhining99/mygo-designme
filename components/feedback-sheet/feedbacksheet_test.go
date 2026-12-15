package feedbacksheet

import (
	"testing"
	"time"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestFeedbackRatingSheetAndSend(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	rating := ui.NewSignal(RatingNone)
	open := ui.NewSignal(false)
	selected := ui.NewSignalFunc([]string(nil), func(a, b []string) bool {
		if len(a) != len(b) {
			return false
		}
		for i := range a {
			if a[i] != b[i] {
				return false
			}
		}
		return true
	})
	comment := ui.NewSignal("")
	sending := ui.NewSignal(false)
	sent := ui.NewSignal((*Feedback)(nil))
	var submitted []Feedback
	var comments []string

	tt := ui.NewTester(func() {
		New(th, Props{
			Message: demoMessage,
			Live: &Live{
				Rating:   rating,
				Open:     open,
				Selected: selected,
				Comment:  comment,
				Sending:  sending,
				Sent:     sent,
			},
			OnCommentChange: func(s string) { comments = append(comments, s) },
			OnSubmit:        func(f Feedback) error { submitted = append(submitted, f); return nil },
		})
	}, 540, 620)

	if !tt.HasText(demoMessage) {
		t.Fatalf("answer missing: %q", tt.Texts())
	}

	if err := tt.Click("Good answer"); err != nil {
		t.Fatal(err)
	}
	tt.Advance(170 * time.Millisecond)
	if rating.Peek() != RatingUp || !tt.HasText("Thanks, noted") {
		t.Fatalf("thumbs up: rating=%q texts=%q", rating.Peek(), tt.Texts())
	}

	if err := tt.Click("Bad answer"); err != nil {
		t.Fatal(err)
	}
	if rating.Peek() != RatingDown || !open.Peek() || !tt.HasText("What went wrong?") {
		t.Fatalf("thumbs down: rating=%q open=%v texts=%q", rating.Peek(), open.Peek(), tt.Texts())
	}
	tt.Advance(500 * time.Millisecond)

	// Send stays disabled until a reason is picked or something is written.
	if err := tt.Click("Send"); err != nil {
		t.Fatal(err)
	}
	if len(submitted) != 0 {
		t.Fatalf("disabled Send submitted: %+v", submitted)
	}
	if err := tt.Click("Ignored my tokens"); err != nil {
		t.Fatal(err)
	}
	if len(selected.Peek()) != 1 || selected.Peek()[0] != "Ignored my tokens" {
		t.Fatalf("selected = %v", selected.Peek())
	}

	if err := tt.Focus("Feedback comment"); err != nil {
		t.Fatal(err)
	}
	tt.Type("Keep our 8px spacing scale")
	if comment.Peek() != "Keep our 8px spacing scale" || len(comments) == 0 {
		t.Fatalf("comment = %q, callbacks %v", comment.Peek(), comments)
	}

	if err := tt.Click("Send"); err != nil {
		t.Fatal(err)
	}
	tt.Advance(300 * time.Millisecond)
	if len(submitted) != 1 || submitted[0].Comment != "Keep our 8px spacing scale" ||
		len(submitted[0].Reasons) != 1 || submitted[0].Reasons[0] != "Ignored my tokens" {
		t.Fatalf("submitted = %+v", submitted)
	}
	if open.Peek() || sent.Peek() == nil {
		t.Fatalf("after send: open=%v sent=%v", open.Peek(), sent.Peek())
	}
	if !tt.HasText("Thanks. The agent will avoid this next time in this project.") {
		t.Fatalf("thanks line: %q", tt.Texts())
	}

	// The rated-down thumb toggles off, then opens the sheet again; Cancel
	// closes it and clears the rating.
	if err := tt.Click("Bad answer"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Bad answer"); err != nil {
		t.Fatal(err)
	}
	if !open.Peek() {
		t.Fatal("sheet did not reopen")
	}
	tt.Advance(500 * time.Millisecond)
	if err := tt.Click("Cancel"); err != nil {
		t.Fatal(err)
	}
	if open.Peek() || rating.Peek() != RatingNone {
		t.Fatalf("cancel: open=%v rating=%q", open.Peek(), rating.Peek())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestDemoThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 520, 400)
			if !tt.HasText(demoMessage) {
				t.Fatalf("%v/%v demo texts: %q", style, mode, tt.Texts())
			}
			if tt.HasText("Thanks. The agent will avoid this next time in this project.") || tt.HasText("Thanks, noted") {
				t.Errorf("%v/%v settled demo is not neutral: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%v/%v untracked reads: %v", style, mode, u)
			}
		}
	}
}
