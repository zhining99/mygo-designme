package terminalstream

import (
	"strings"
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestTerminalFoldAndCopy(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	copied := ""
	stopped := 0
	out := make([]Line, 0, 6)
	for i := 0; i < 6; i++ {
		out = append(out, Line{Text: "line " + string(rune('a'+i))})
	}
	tt := ui.NewTester(func() {
		New(th, Props{
			CWD:    "~/acme/web",
			Status: RunRunning,
			Entries: []Entry{
				{Kind: CommandEntry, Command: "npm run build", Status: Running, Duration: "1.0 s", Output: out},
			},
			OnCopy: func(s string) { copied = s },
			OnStop: func() { stopped++ },
		})
	}, 620, 360)
	if !tt.HasText("~/acme/web") || !tt.HasText("npm run build") || !tt.HasText("Show 2 more lines") {
		t.Fatalf("initial texts: %q", tt.Texts())
	}
	if err := tt.Click("Show 2 more lines"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("line a") || !tt.HasText("Show fewer lines") {
		t.Fatalf("folded lines did not open: %q", tt.Texts())
	}
	if err := tt.Click("Copy the output"); err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(copied, "$ npm run build") || !strings.Contains(copied, "line a") {
		t.Fatalf("copied text: %q", copied)
	}
	if err := tt.Click("Stop"); err != nil {
		t.Fatal(err)
	}
	if stopped != 1 {
		t.Fatalf("stop called %d times", stopped)
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestTerminalSummaryAndDisabled(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	copied := 0
	tt := ui.NewTester(func() {
		New(th, Props{
			CWD:    "~/acme/web",
			Status: RunPassed,
			Entries: []Entry{
				{Kind: CommandEntry, Command: "npm test", Status: OKDone, Duration: "2.9 s",
					Output: []Line{{Text: "Tests  24 passed (24)", Tone: OK}}},
			},
			Disabled: true,
			OnCopy:   func(string) { copied++ },
		})
	}, 620, 260)
	if !tt.HasText("Passed") || !tt.HasText("Ran 1 command") || !tt.HasText("Tests  24 passed (24)") {
		t.Fatalf("settled texts: %q", tt.Texts())
	}
	if err := tt.Click("Copy the output"); err != nil {
		t.Fatal(err)
	}
	if copied != 0 {
		t.Fatalf("disabled copy called %d times", copied)
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}
