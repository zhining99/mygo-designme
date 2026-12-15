package comments

import (
	"strings"
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestCommentsPostMentionAndResolve(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	list := ui.NewSignalFunc([]Comment{{ID: "c1", Author: Maya, Text: "The secondary button feels too faint next to the CTA.", Time: "2h", Agrees: 1}}, SameComments)
	value := ui.NewSignal("")
	resolved := ui.NewSignal(false)
	var sent []string
	view := func() {
		New(th, Props{
			Title: "Pricing, frame 2",
			Comments: []Comment{
				{ID: "c1", Author: Maya, Text: "The secondary button feels too faint next to the CTA.", Time: "2h", Agrees: 1},
			},
			People: []Person{Agent, Maya, Jon},
			OnSend: func(text string) {
				sent = append(sent, text)
				next := append(list.Peek(), Comment{ID: "c" + string(rune('9'+len(sent))), Author: Maya, Text: text, Time: "now"})
				list.Set(next)
			},
			Live: &Live{Comments: list, Value: value, Resolved: resolved},
		})
	}
	tt := ui.NewTester(view, 560, 420)
	if !tt.HasText("Pricing, frame 2") || !tt.HasText("CTA.") {
		t.Fatalf("initial thread: %q", tt.Texts())
	}
	if err := tt.Focus("Reply"); err != nil {
		t.Fatal(err)
	}
	tt.Type("@ag")
	if err := tt.Click("Design agent"); err != nil {
		t.Fatal(err)
	}
	if !strings.HasPrefix(value.Get(), "@agent ") {
		t.Fatalf("mention insert = %q", value.Get())
	}
	tt.Type("can you keep it outlined?")
	if err := tt.Click("Send"); err != nil {
		t.Fatal(err)
	}
	if len(sent) != 1 || !strings.HasPrefix(sent[0], "@agent can you keep it outlined?") {
		t.Fatalf("sent = %q", sent)
	}
	if !tt.HasText("@agent") {
		t.Fatalf("posted reply missing: %q", tt.Texts())
	}
	if err := tt.Click("Agree, 1 person"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Agree, 2 people, including you") {
		t.Fatalf("agree chip: %q", tt.Texts())
	}
	if err := tt.Click("Resolve thread"); err != nil {
		t.Fatal(err)
	}
	if !resolved.Get() || !tt.HasText("Resolved") {
		t.Fatalf("did not resolve: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestCommentsAgentActions(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	answer := "Kept it outlined and raised the text to #5B6472, which passes AA at 5.9 : 1. Want me to apply it to the other 2 frames?"
	tt := ui.NewTester(func() {
		New(th, Props{
			Title: "Pricing, frame 2",
			Comments: []Comment{
				{ID: "c1", Author: Maya, Text: "The secondary button feels too faint next to the CTA.", Time: "2h", Agrees: 1},
				{ID: "c3", Author: Agent, Agent: true, Time: "now", Text: answer,
					Actions: []Action{
						{Label: "Apply to all", Primary: true, Resolution: "Applied to 3 frames"},
						{Label: "Just this one", Resolution: "Applied to frame 2"},
					}},
			},
			People: []Person{Agent, Maya, Jon},
		})
	}, 560, 480)
	if !tt.HasText(answer) {
		t.Fatalf("agent answer: %q", tt.Texts())
	}
	if err := tt.Click("Apply to all"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Applied to 3 frames") {
		t.Fatalf("resolution missing: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestCommentsThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 560, 480)
			if !tt.HasText("Pricing, frame 2") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
