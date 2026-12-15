package teammemory

import (
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
)

// StageProps is the settled upstream demo state: seven memories from Figma,
// chat, Slack, GitHub, Notion, Linear and Drive.
func StageProps(t tokens.Theme) Props {
	return Props{
		Kinds: []Kind{
			{Value: "brand", Label: "Brand", Color: kindColor(t, "brand")},
			{Value: "process", Label: "Process", Color: kindColor(t, "process")},
		},
		Memories: []Memory{
			{ID: "0", Kind: "brand", Text: "Primary buttons use the accent blue, never black", Brand: "figma", Source: "Pricing review in Figma, Sep 12"},
			{ID: "1", Kind: "brand", Text: "Headlines stay under eight words", Icon: "comment", Source: "You told the agent, Aug 30"},
			{ID: "2", Kind: "process", Text: "Ask Maya before publishing to the shared library", Brand: "slack", Source: "A thread in #design-system, Sep 4"},
			{ID: "3", Kind: "brand", Text: "Card radius is 16px on web, 12px in the app", Brand: "github", Source: "tokens.css on GitHub, Sep 18"},
			{ID: "4", Kind: "process", Text: "Run the launch checklist before every PR", Brand: "notion", Source: "Launch checklist in Notion, Sep 20"},
			{ID: "5", Kind: "process", Text: "File design bugs in the Design QA project", Brand: "linear", Source: "DES-214 in Linear, Sep 26"},
			{ID: "6", Kind: "brand", Text: "No em dashes in product copy", Brand: "drive", Source: "Voice and tone guide in Drive, Oct 2"},
		},
		Activity:  &Activity{Text: "Used in 14 answers this week"},
		NoShimmer: true,
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}

func kindColor(t tokens.Theme, value string) s.Color {
	dark := t.Mode == tokens.Dark
	switch value {
	case "brand":
		if dark {
			return s.Hex("#c0b6fd")
		}
		return s.Hex("#7314fa")
	case "process":
		if dark {
			return s.Hex("#21dce2")
		}
		return s.Hex("#0c7679")
	}
	return t.Muted
}
