package toolconnections

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestToolConnectionsPermissionsMenuTestAndReconnect(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	tools := ui.NewSignalFunc([]Tool{
		{Key: "figma", Name: "Figma", Detail: "Read and edit frames", Brand: "figma", Permission: Ask},
		{Key: "github", Name: "GitHub", Detail: "designme/web, PRs only", Brand: "github", Permission: Off},
		{Key: "web", Name: "Web search", Detail: "Any public site", Icon: "globe", Color: "b", Permission: Allow},
	}, SameTools)
	testing := ui.NewSignal(false)
	status := ui.NewSignal("")
	healthy := ui.NewSignal(false)
	changes, tests, connects, reconnects := 0, 0, 0, 0
	var reconnected string

	tt := ui.NewTester(func() {
		New(th, Props{
			Available: []Tool{
				{Key: "linear", Name: "Linear", Brand: "linear"},
				{Key: "gmail", Name: "Gmail", Brand: "gmail"},
			},
			Live:          &Live{Tools: tools, Testing: testing, Status: status, Healthy: healthy},
			OnToolsChange: func([]Tool) { changes++ },
			OnTest:        func() { tests++ },
			OnConnect:     func(Tool) { connects++ },
			OnReconnect:   func(key string) { reconnects++; reconnected = key },
		})
	}, 480, 460)

	if !tt.HasText("Tools and connections") || !tt.HasText("Figma") || !tt.HasText("Test all") {
		t.Fatalf("initial texts: %q", tt.Texts())
	}

	if err := tt.Click("Test all"); err != nil {
		t.Fatal(err)
	}
	if tests != 1 {
		t.Fatalf("OnTest called %d times", tests)
	}
	testing.Set(true)
	status.Set("Testing 4 connections")
	if !tt.HasText("Testing") || !tt.HasText("Testing 4 connections") {
		t.Fatalf("testing state: %q", tt.Texts())
	}
	testing.Set(false)
	status.Set("4 of 4 healthy")
	healthy.Set(true)
	if !tt.HasText("4 of 4 healthy") {
		t.Fatalf("status did not update: %q", tt.Texts())
	}

	if err := tt.Click("Allow"); err != nil {
		t.Fatal(err)
	}
	if got := tools.Peek()[0].Permission; got != Allow || changes != 1 {
		t.Fatalf("permission = %q, changes = %d", got, changes)
	}
	if err := tt.Click("Off"); err != nil {
		t.Fatal(err)
	}
	if got := tools.Peek()[0].Permission; got != Off || changes != 2 {
		t.Fatalf("permission = %q, changes = %d", got, changes)
	}

	if err := tt.Click("Connect a tool"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Linear"); err != nil {
		t.Fatal(err)
	}
	list := tools.Peek()
	if connects != 1 || len(list) != 4 || list[3].Name != "Linear" || list[3].Detail != "Just connected" || list[3].Permission != Ask {
		t.Fatalf("connect = %d, list = %+v", connects, list)
	}

	tools.Set([]Tool{
		{Key: "slack", Name: "Slack", Detail: "#design, #launch", Brand: "slack", Permission: Ask, Status: StatusError, Note: "Token expired. Reconnect to use it"},
	})
	tt.Frame()
	if !tt.HasText("Token expired. Reconnect to use it") || !tt.HasText("Reconnect") {
		t.Fatalf("error row: %q", tt.Texts())
	}
	if err := tt.Click("Reconnect"); err != nil {
		t.Fatal(err)
	}
	if reconnects != 1 || reconnected != "slack" {
		t.Fatalf("reconnect = %d %q", reconnects, reconnected)
	}

	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestToolConnectionsSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, StageProps(th)) }, 480, 520)
			for _, want := range []string{"Tools and connections", "Figma", "Web search", "Connect a tool"} {
				if !tt.HasText(want) {
					t.Errorf("%s/%s missing %q: %q", style, mode, want, tt.Texts())
				}
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
