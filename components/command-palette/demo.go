package commandpalette

import "github.com/czn574775237/mygo-designme/tokens"

// Commands is the palette's settled demo data, copied from upstream's
// command-palette.md example.
var Commands = []Item{
	{Group: "Agent", Icon: "spark", Label: "Audit this page for contrast", Keys: []string{"⌘", "J"}, Hint: "WCAG AA", Tone: Purple},
	{Group: "Agent", Icon: "wand", Label: "Tidy layer names in the selection", Hint: "12 layers", Tone: Purple},
	{Group: "Agent", Icon: "code", Label: "Export tokens as CSS variables", Hint: "tokens.css", Tone: Purple},
	{Group: "Go to", Icon: "layers", Label: "Pricing v4", Keys: []string{"G", "P"}, Hint: "Page", Tone: Blue},
	{Group: "Go to", Icon: "frame", Label: "Checkout flow", Hint: "Figma file", Tone: Blue},
	{Group: "Go to", Icon: "book", Label: "Memory", Hint: "Team notes", Tone: Blue},
	{Group: "Actions", Icon: "users", Label: "Invite a teammate", Hint: "Acme Labs", Tone: Teal},
	{Group: "Actions", Icon: "gear", Label: "Agent settings", Keys: []string{"⌘", ","}, Tone: Teal},
	{Group: "Actions", Icon: "palette", Label: "Switch theme", Hint: "Light", Tone: Teal},
}

// StageProps is the settled demo state used by the gallery and the static
// shots: the whole list, nothing typed and nothing run.
func StageProps(t tokens.Theme) Props {
	return Props{
		Items:    Commands,
		NoMotion: true,
		OnRun:    func(Item) {},
		OnAsk:    func(string) {},
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
