package composer

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestComposerSendShortcutAndBusy(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	value := ui.NewSignal("")
	busy := ui.NewSignal(false)
	var sent []Message
	stops := 0

	tt := ui.NewTester(func() {
		New(th, Props{
			ShowDictate: true,
			Live:        &Live{Value: value, Busy: busy},
			OnSubmit:    func(m Message) { sent = append(sent, m) },
			OnStop:      func() { stops++ },
		})
	}, 520, 360)

	if err := tt.Focus("Message"); err != nil {
		t.Fatal(err)
	}
	tt.Type("Tighten the spacing on the plan cards")
	tt.Key(ui.Shift, ui.KeyEnter)
	if len(sent) != 0 {
		t.Fatalf("Shift+Enter submitted: %+v", sent)
	}
	tt.Key(0, ui.KeyEnter)
	if len(sent) != 1 || sent[0].Text != "Tighten the spacing on the plan cards" {
		t.Fatalf("submit = %+v", sent)
	}
	if value.Peek() != "" {
		t.Errorf("draft was not cleared: %q", value.Peek())
	}

	busy.Set(true)
	tt.Frame()
	if !tt.HasText("Stop") {
		t.Fatalf("busy toolbar: %q", tt.Texts())
	}
	if err := tt.Click("Stop"); err != nil {
		t.Fatal(err)
	}
	if stops != 1 {
		t.Errorf("Stop called %d times", stops)
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestComposerMenusAttachmentsAndDictation(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	mode := ui.NewSignal("ask")
	attachments := ui.NewSignalFunc([]Attachment{{Key: "1", Label: "Pricing / Desktop", Status: StatusLoading}}, sameAttachments)
	dictating := ui.NewSignal(false)
	adds := []string{}
	modes := []string{}

	tt := ui.NewTester(func() {
		New(th, Props{
			Contexts:     []Option{{Value: "v4", Label: "Pricing v4", Icon: "folder"}},
			Mode:         "ask",
			Live:         &Live{Mode: mode, Attachments: attachments, Dictating: dictating},
			OnAdd:        func(v string) { adds = append(adds, v) },
			OnModeChange: func(v string) { modes = append(modes, v) },
			OnDictate:    func() { dictating.Set(true) },
		})
	}, 520, 420)

	if err := tt.Click("Attach a file or a frame"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Upload a file"); err != nil {
		t.Fatal(err)
	}
	if len(adds) != 1 || adds[0] != "file" {
		t.Errorf("add = %v", adds)
	}

	if err := tt.Click("What the agent may do"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Edit"); err != nil {
		t.Fatal(err)
	}
	if mode.Peek() != "edit" || len(modes) != 1 {
		t.Errorf("mode = %q, changes %v", mode.Peek(), modes)
	}

	dictating.Set(true)
	if !tt.HasText("Listening") || !tt.HasText("Cancel") {
		t.Fatalf("voice toolbar: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestComposerBubblesAndAttachmentChip(t *testing.T) {
	th := tokens.Resolve(tokens.Blueprint, tokens.Light)
	tt := ui.NewTester(func() {
		New(th, Props{Bubbles: []Bubble{
			{Role: "user", Text: "Tighten the spacing on the plan cards", Attachments: []Attachment{{Key: "1", Label: "Pricing / Desktop", Status: StatusReady}}},
			{Role: "agent", Text: "On it. I'll make the changes on a new page in Pricing v4."},
		}})
	}, 520, 420)
	for _, want := range []string{"Pricing / Desktop", "Tighten the spacing on the plan cards", "On it. I'll make the changes on a new page in Pricing v4."} {
		if !tt.HasText(want) {
			t.Errorf("missing %q in %q", want, tt.Texts())
		}
	}
}

func TestBlueprintDisabledSendHatch(t *testing.T) {
	th := tokens.Resolve(tokens.Blueprint, tokens.Light)
	tt := ui.NewTester(func() { New(th, Props{}) }, 700, 300)
	tt.Frame()
	r, ok := tt.Find("Send")
	if !ok {
		t.Fatalf("Send not found: %q", tt.Texts())
	}
	img := tt.Image()
	// Scan a row above the arrow; the 135° hatch gives several alternating
	// dark/light runs across the 32px disabled button.
	y := int(r.Y) + 4
	runs := 0
	inDark := false
	for x := int(r.X) + 1; x < int(r.X+r.W)-1; x++ {
		c, _, _, _ := img.RGBAAt(x, y).RGBA()
		dark := uint8(c>>8) < 235
		if dark && !inDark {
			runs++
		}
		inDark = dark
	}
	if runs < 4 {
		t.Fatalf("hatch not visible: only %d dark runs at y=%d rect=%+v", runs, y, r)
	}
}
