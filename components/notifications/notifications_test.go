package notifications

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestNotificationsReadAndFilters(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	p := StageProps(th)
	items := ui.NewSignalFunc(p.Items, SameItems)
	filter := ui.NewSignal("all")
	opened := 0
	view := func() {
		New(th, Props{
			OnOpen: func(Item) { opened++ },
			Live:   &Live{Items: items, Filter: filter},
		})
	}
	tt := ui.NewTester(view, 480, 420)
	if !tt.HasText("Pricing audit") || !tt.HasText("Maya") || !tt.HasText("3") {
		t.Fatalf("initial inbox: %q", tt.Texts())
	}
	if err := tt.Click("Pricing audit finished. 2 fixes ready to review"); err != nil {
		t.Fatal(err)
	}
	if opened != 1 || items.Peek()[0].Read != true {
		t.Fatalf("item not opened: opened=%d items=%v", opened, items.Peek())
	}
	if !tt.HasText("2") {
		t.Fatalf("unread count did not fall: %q", tt.Texts())
	}
	if err := tt.Click("Mark as unread"); err != nil {
		t.Fatal(err)
	}
	if items.Peek()[0].Read || !tt.HasText("3") {
		t.Fatalf("mark as unread failed: %q", tt.Texts())
	}
	if err := tt.Click("Agent"); err != nil {
		t.Fatal(err)
	}
	if filter.Peek() != "agent" || tt.HasText("Maya") {
		t.Fatalf("agent filter: %q", tt.Texts())
	}
	if err := tt.Click("Mentions"); err != nil {
		t.Fatal(err)
	}
	if filter.Peek() != "mention" || tt.HasText("Pricing audit") {
		t.Fatalf("mentions filter: %q", tt.Texts())
	}
	if err := tt.Click("Mark all read"); err != nil {
		t.Fatal(err)
	}
	if !items.Peek()[0].Read || tt.HasText("3") {
		t.Fatalf("mark all read: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestNotificationsThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 480, 420)
			if !tt.HasText("Inbox") || !tt.HasText("Mark all read") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
