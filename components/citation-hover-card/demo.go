package citationhovercard

import (
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// StageProps is the settled upstream demo: the answer with its three
// citations and no card open.
func StageProps(t tokens.Theme) Props {
	return Props{
		Text: "Teams that show the annual price first see higher paid conversion[1], and the effect is stronger when the monthly price stays visible beside it[2]. Your own data shows the same pattern since the September update[3].",
		Sources: []Source{
			{
				Mark: "B", Color: s.Hex("#126fe6"),
				Site: "baymard.com", Title: "Pricing page UX benchmark", Meta: "Read 4 days ago",
				Quote:     "Of 64 SaaS sites tested, those leading with the annual plan saw a 12 to 20% higher trial to paid rate than monthly first layouts.",
				Highlight: "a 12 to 20% higher trial to paid rate",
			},
			{
				Mark: "C", Color: s.Hex("#d73341"),
				Site: "cxl.com", Title: "Price anchoring in plan selection", Meta: "Read 4 days ago",
				Quote:     "When the monthly price stayed visible with a strike through, annual selection rose by a further 9 points in the anchored group.",
				Highlight: "annual selection rose by a further 9 points",
			},
			{
				Mark: "C", Color: s.Hex("#834ff5"),
				Site: "Drive", Title: "Q3 conversion export.csv", Meta: "Your file",
				Quote:     "Rows 412 to 480: trial to paid moves from 18.6% to 26.3% between Sep 18 and Oct 17.",
				Highlight: "trial to paid moves from 18.6% to 26.3%",
			},
		},
	}
}

// Demo is the settled upstream preview, centered on the stage.
func Demo(t tokens.Theme) {
	ui.Box().Style(s.Of(s.Width(s.Fill), s.Height(s.Fill), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
		New(t, StageProps(t))
	})
}
