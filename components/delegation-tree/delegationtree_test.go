package delegationtree

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestDelegationTreeSelectFixApproveAndFold(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	fixed, approved, held := 0, 0, 0
	root := Node{
		ID: "root", Name: "Orchestrator", Task: "3 agents at work", Status: Running, Icon: "spark",
		Cost: .004, Tokens: 120,
		Children: []Node{
			{
				ID: "des", Name: "Design", Task: "Plan cards in Figma", Status: Running, Color: "p", Icon: "palette",
				Cost: .003, Tokens: 240,
				Children: []Node{
					{ID: "des1", Name: "Update cards", Task: "Pro and Team done", Status: Done, App: "figma", Cost: .01, Tokens: 700},
					{ID: "des2", Name: "Brand tokens", Task: "Missing accent.600", Status: Failed, App: "figma", Cost: .002, Tokens: 180,
						Fix: &Fix{Label: "Use accent.500", OnClick: func() { fixed++ }}},
				},
			},
			{ID: "cop1", Name: "Post to Slack", Task: "Needs your OK", Status: Waiting, App: "slack", Cost: .006, Tokens: 140,
				Approval: &Approval{OnApprove: func() { approved++ }, OnHold: func() { held++ }}},
		},
	}
	rootSig := ui.NewSignalFunc(root, nil)
	selected := ui.NewSignal("")
	collapsed := ui.NewSignalFunc([]string(nil), sameStrings)

	tt := ui.NewTester(func() {
		New(th, Props{
			Title: "Redesign the pricing page", Seconds: 34, Settled: true,
			OnSelectedChange:  selected.Set,
			OnCollapsedChange: collapsed.Set,
			Live:              &Live{Root: rootSig, Selected: selected, Collapsed: collapsed},
		})
	}, 520, 820)

	for _, want := range []string{"Redesign the pricing page", "Orchestrator", "Design", "Brand tokens", "Needs your OK", "Needs you"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}

	if err := tt.Click("Design"); err != nil {
		t.Fatal(err)
	}
	if selected.Peek() != "des" {
		t.Fatalf("selected = %q", selected.Peek())
	}

	if err := tt.Click("Use accent.500"); err != nil {
		t.Fatal(err)
	}
	if fixed != 1 {
		t.Fatalf("fix called %d times", fixed)
	}
	if err := tt.Click("Approve"); err != nil {
		t.Fatal(err)
	}
	if approved != 1 {
		t.Fatalf("approve called %d times", approved)
	}

	if err := tt.Click("Toggle Design"); err != nil {
		t.Fatal(err)
	}
	if tt.HasText("Update cards") {
		t.Fatalf("branch did not fold: %q", tt.Texts())
	}

	done := root
	done.Status = Done
	done.Task = "Run finished"
	done.Children = nil
	rootSig.Set(done)
	if !tt.HasText("Run finished") || !tt.HasText("Done") {
		t.Fatalf("root signal did not update: %q", tt.Texts())
	}
	if du := tt.Untracked(); len(du) > 0 {
		t.Errorf("untracked reads: %v", du)
	}
	tt.Close()
}

func TestDelegationTreeSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 520, 900)
			for _, want := range []string{
				"Redesign the pricing page", "2 running", "0:01", "$0.02",
				"Splitting the work", "Research", "5 competitor pages", "$0.01",
				"Orchestrator · its own $0.00 · 2 agents $0.02 · 345 tokens",
			} {
				if !tt.HasText(want) {
					t.Errorf("%v/%v missing %q: %q", style, mode, want, tt.Texts())
				}
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%v/%v untracked: %v", style, mode, u)
			}
			tt.Close()
		}
	}
}
