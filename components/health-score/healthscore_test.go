package healthscore

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestHealthScoreExpandAndAction(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	accounts := demoAccounts()
	account := ui.NewSignalFunc(accounts[1], sameAccount)
	open := ui.NewSignal("")
	act := func(a Account) { account.Set(afterAction(a)) }
	p := Props{Account: accounts[1], Period: "30 days", Live: &Live{Account: account, Open: open}, OnAction: act}

	tt := ui.NewTester(func() { New(th, p) }, 500, 760)
	for _, want := range []string{"Fernway Travel", "Watch", "Account health, 2 of 4 on track", "−13 in 30 days", "Weakest", "Book check-in"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}

	if err := tt.Click("Contact"); err != nil {
		t.Fatal(err)
	}
	if open.Peek() != "contact" {
		t.Fatalf("open = %q", open.Peek())
	}
	if !tt.HasText("Last touch Oct 29, an email to Sam Patel. No reply yet.") {
		t.Fatalf("detail did not open: %q", tt.Texts())
	}

	if err := tt.Click("Contact"); err != nil {
		t.Fatal(err)
	}
	if open.Peek() != "" {
		t.Fatalf("open = %q", open.Peek())
	}
	if tt.HasText("Last touch Oct 29, an email to Sam Patel. No reply yet.") {
		t.Fatalf("detail still open: %q", tt.Texts())
	}

	if err := tt.Click("Book check-in"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Booked") || !tt.HasText("Check-in with Sam booked for Wed Nov 11, 10am. Health 58 to 78.") {
		t.Fatalf("action did not settle: %q", tt.Texts())
	}
	if !tt.HasText("Wed") {
		t.Fatalf("next step did not update: %q", tt.Texts())
	}

	account.Set(accounts[2])
	for _, want := range []string{"Tidewell Energy", "At risk", "−24 in 30 days", "38d"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q after switch in %q", want, tt.Texts())
		}
	}

	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestHealthScoreThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, StageProps(th)) }, 500, 760)
			if !tt.HasText("Account health, 2 of 4 on track") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
