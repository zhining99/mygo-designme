package contextmeter

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestContextMeterCompactAndUndo(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	parts := ui.NewSignalFunc(DemoParts(), func(a, b []Part) bool {
		return len(a) == len(b) && a[0] == b[0] && a[len(a)-1] == b[len(b)-1]
	})
	message := ui.NewSignal("")
	compacted := ui.NewSignal(false)
	busy := ui.NewSignal(false)
	compacts, undos, opens := 0, 0, 0

	tt := ui.NewTester(func() {
		New(th, Props{
			Limit:        200000,
			DefaultOpen:  true,
			OnCompact:    func() { compacts++ },
			OnUndo:       func() { undos++ },
			OnOpenChange: func(bool) { opens++ },
			Live:         &Live{Parts: parts, Message: message, Compacted: compacted, Busy: busy},
		})
	}, 400, 720)

	for _, want := range []string{"Context, 44% used", "88.0k", "of 200k tokens", "Files", "Tool output", "Compact"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}

	if err := tt.Click("Compact"); err != nil {
		t.Fatal(err)
	}
	if compacts != 1 {
		t.Fatalf("compact called %d times", compacts)
	}

	message.Set("87% full. Older turns start to drop at 200k")
	if !tt.HasText("87% full. Older turns start to drop at 200k") {
		t.Fatalf("message: %q", tt.Texts())
	}

	// Busy replaces the button while compaction runs.
	busy.Set(true)
	if !tt.HasText("Compacting…") || !tt.HasText("Summarising older turns") {
		t.Fatalf("busy row: %q", tt.Texts())
	}
	busy.Set(false)
	tt.Frame()
	compacted.Set(true)
	message.Set("Freed 120.0k tokens. 9 decisions kept")
	if !tt.HasText("Freed 120.0k tokens. 9 decisions kept") {
		t.Fatalf("freed-room result: %q", tt.Texts())
	}
	if err := tt.Click("Undo"); err != nil {
		t.Fatal(err)
	}
	if undos != 1 {
		t.Fatalf("undo called %d times", undos)
	}

	// The pill folds the panel away and opens it again.
	if err := tt.Click("Context, 44% used"); err != nil {
		t.Fatal(err)
	}
	if opens != 1 {
		t.Fatalf("open changes = %d", opens)
	}
	if tt.HasText("What fills the context") || tt.HasText("Files") {
		t.Fatalf("panel still open: %q", tt.Texts())
	}
	if err := tt.Click("Context, 44% used"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Files") {
		t.Fatalf("panel did not reopen: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestContextMeterSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 400, 720)
			if !tt.HasText("In context") || !tt.HasText("Context, 44% used") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
