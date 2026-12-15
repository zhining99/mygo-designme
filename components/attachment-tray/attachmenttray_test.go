package attachmenttray

import (
	"testing"

	"github.com/czn574775237/mygo-designme/internal/lane2"
	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestTrayStatesAndRemove(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	files := ui.NewSignalFunc([]File{
		{ID: "a", Name: "brief.pdf", Size: 2.4e6, Progress: 42},
		{ID: "b", Name: "Pricing.fig", Size: 8.1e6, Progress: 100, Detail: "6 frames"},
	}, sameFiles)
	var removed string
	tt := ui.NewTester(func() {
		New(th, Props{Files: files.Peek(), OnRemove: func(id string) { removed = id }, Live: &Live{Files: files}})
	}, 520, 460)
	for _, want := range []string{"brief.pdf", "42%", "2.4 MB · 42%", "6 frames", "The agent can read 1 file now"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}
	if err := tt.Click("Remove brief.pdf"); err != nil {
		t.Fatal(err)
	}
	if removed != "a" {
		t.Fatalf("remove = %q", removed)
	}
}

func TestTrayStudioEmptyAndDragging(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Light)
	files := ui.NewSignalFunc([]File(nil), sameFiles)
	drag := ui.NewSignal(true)
	tt := ui.NewTester(func() {
		New(th, Props{Title: "Drop files here", Action: &Link{Label: "add sample files"}, Live: &Live{Files: files, Dragging: drag}})
	}, 520, 460)
	for _, want := range []string{"Drop files here", "browse your files", "Add sample files"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestKindAndBytes(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	for name, want := range map[string]string{"BRIEF.PDF": "PDF", "Pricing.fig": "FIG", "signups.csv": "CSV", "notes": "NOT", "": "TXT"} {
		if label, _, _ := kind(th, name); label != want {
			t.Errorf("%s label = %q, want %q", name, label, want)
		}
	}
	if got := lane2.FmtBytes(8.1e6); got != "8.1 MB" {
		t.Errorf("8.1e6 bytes = %q", got)
	}
	if got := lane2.FmtBytes(3.2e5); got != "320 KB" {
		t.Errorf("3.2e5 bytes = %q", got)
	}
}
