package contextmenu

import "github.com/czn574775237/mygo-designme/tokens"

const demoText = "Most of the checkout drop-off is on mobile. 61% of the people who leave do it at the address step, where the keyboard covers the Continue button. Moving Continue above the keyboard should win back about 300 orders a week."

// StageProps is the settled demo: the agent's reply and its full menu.
func StageProps(t tokens.Theme) Props {
	follow := false
	return Props{
		Agent:       "Agent",
		Time:        "2:14 pm",
		Text:        demoText,
		TargetLabel: "Agent reply. Press Shift+F10 for actions",
		Label:       "Reply actions",
		Items: []Item{
			{Key: "copy", Label: "Copy text", Icon: "copy", Shortcut: "⌘C"},
			{Key: "quote", Label: "Quote in reply", Icon: "quote", Shortcut: "R"},
			{Key: "pin", Label: "Pin to thread", Icon: "pin", Shortcut: "P"},
			{Key: "ask", Label: "Ask the agent", Icon: "spark", Separator: true, Items: []Item{
				{Key: "explain", Label: "Explain", Icon: "info"},
				{Key: "sum", Label: "Summarise", Icon: "list"},
				{Key: "rewrite", Label: "Rewrite shorter", Icon: "edit"},
			}},
			{Key: "follow", Label: "Follow replies", Icon: "bell", Checked: &follow},
			{Key: "del", Label: "Delete reply", Icon: "trash", Shortcut: "⌫", Danger: true, ConfirmLabel: "Press again to delete", Separator: true},
		},
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
