package fileexplorer

import (
	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

// Tree is upstream's demo project: the agent updated, added and deleted the
// files it touched in the plan cards.
func Tree() []Node {
	return []Node{
		{Name: "src", Children: []Node{
			{Name: "components", Children: []Node{
				{Name: "PlanCard.tsx", Status: Modified},
				{Name: "PriceTag.tsx", Status: Added},
				{Name: "Button.tsx"},
				{Name: "LegacyCTA.tsx", Status: Deleted},
			}},
			{Name: "styles", Children: []Node{
				{Name: "tokens.css", Status: Modified},
				{Name: "globals.css"},
			}},
			{Name: "pages", Children: []Node{
				{Name: "pricing.mdx", Status: Modified},
				{Name: "index.mdx"},
			}},
		}},
		{Name: "public", Children: []Node{
			{Name: "og-pricing.png", Status: Added},
			{Name: "favicon.svg"},
		}},
		{Name: "package.json"},
		{Name: "README.md"},
	}
}

// StageProps is the settled state shared by the gallery and the shot
// exporters: the folders the agent's work is in are open and PlanCard.tsx is
// the picked file.
func StageProps(t tokens.Theme) Props {
	return Props{
		Tree:                Tree(),
		Open:                []string{"src", "src/components"},
		Selected:            "src/components/PlanCard.tsx",
		OnOpenChange:        func([]string) {},
		OnSelectedChange:    func(string) {},
		OnQueryChange:       func(string) {},
		OnOnlyChangedChange: func(bool) {},
	}
}

// Demo is the settled upstream demo state used by the gallery and shots. It
// is live: filtering, folding folders and Only changed work at once.
func Demo(t tokens.Theme) {
	openSig := ui.NewSignalFunc([]string{"src", "src/components"}, sameStrings)
	selSig := ui.NewSignal("src/components/PlanCard.tsx")
	querySig := ui.NewSignal("")
	onlySig := ui.NewSignal(false)
	New(t, Props{
		Tree:                Tree(),
		Live:                &Live{Open: openSig, Selected: selSig, Query: querySig, OnlyChanged: onlySig},
		OnOpenChange:        func([]string) {},
		OnSelectedChange:    func(string) {},
		OnQueryChange:       func(string) {},
		OnOnlyChangedChange: func(bool) {},
	})
}
