package contextmeter

import "github.com/czn574775237/mygo-designme/tokens"

// DemoParts is the upstream demo's starting context: 88k of 200k tokens.
func DemoParts() []Part {
	return []Part{
		{Key: "files", Label: "Files", Tokens: 32000, Items: "Pricing.fig export 19.8k, PricingCard.tsx 8.1k, tokens.css 4.1k"},
		{Key: "tools", Label: "Tool output", Tokens: 24000, Items: "Contrast check 11.2k, Figma frames 8.6k, grid audit 4.2k"},
		{Key: "chat", Label: "Chat", Tokens: 26000, Items: "Turns with Maya Kim since 09:12"},
		{Key: "sys", Label: "Instructions", Tokens: 6000, Items: "Studio guidelines 3.9k, pricing brief 2.1k"},
	}
}

// StageProps is the settled demo state: the panel is open on the starting
// numbers before the story's first step.
func StageProps(t tokens.Theme) Props {
	return Props{
		Parts:       DemoParts(),
		Limit:       200000,
		WarnAt:      0.85,
		Hint:        "Summarises older turns",
		BusyHint:    "Summarising older turns",
		DefaultOpen: true,
		OnCompact:   func() {},
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
