package sourcestack

import (
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

var (
	avB = s.Hex("#126fe6")
	avR = s.Hex("#d73341")
	avM = s.Hex("#27cf86")
	avL = s.Hex("#834ff5")
	avK = s.Hex("#cf3288")
	avT = s.Hex("#28c9d8")
	avY = s.Hex("#e9ac1a")
)

// StageProps is the settled upstream demo: the answer and its eight sources,
// open, with the list on All.
func StageProps(t tokens.Theme) Props {
	open := func() {}
	return Props{
		Answer: "Annual plans convert about 18% better when the monthly price is shown crossed out next to them.",
		Open:   true,
		Sources: []Source{
			{Kind: "web", Title: "Baymard: pricing page UX", Host: "baymard.com", Relevance: .92, Mark: "B", Color: avB, OnOpen: open},
			{Kind: "web", Title: "Annual vs monthly anchoring study", Host: "cxl.com", Relevance: .88, Mark: "C", Color: avR, OnOpen: open},
			{Kind: "file", Title: "Q3 conversion export.csv", Host: "Drive", Relevance: .84, Mark: "CSV", Color: avM, OnOpen: open},
			{Kind: "figma", Title: "Pricing v4, frame 2", Host: "Figma", Relevance: .8, Mark: "F", Color: avL, OnOpen: open},
			{Kind: "web", Title: "Stripe billing docs", Host: "stripe.com", Relevance: .66, Mark: "S", Color: avK, OnOpen: open},
			{Kind: "file", Title: "Pricing research notes", Host: "Notion", Relevance: .61, Mark: "N", Color: avT, OnOpen: open},
			{Kind: "figma", Title: "Checkout flow", Host: "Figma", Relevance: .52, Mark: "F", Color: avL, OnOpen: open},
			{Kind: "web", Title: "NN/g on price framing", Host: "nngroup.com", Relevance: .48, Mark: "N", Color: avY, OnOpen: open},
		},
	}
}

// Demo is the settled upstream preview, centered on the stage.
func Demo(t tokens.Theme) {
	ui.Box().Style(s.Of(s.Width(s.Fill), s.Height(s.Fill), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
		New(t, StageProps(t))
	})
}
