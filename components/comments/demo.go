package comments

import "github.com/czn574775237/mygo-designme/tokens"

var (
	Agent = Person{Name: "Design agent", Initials: "DA", Color: "b", Handle: "agent"}
	Maya  = Person{Name: "Maya Kim", Initials: "MK", Color: "l", Handle: "maya"}
	Jon   = Person{Name: "Jon Ortiz", Initials: "JO", Color: "p", Handle: "jon"}
)

// StageProps is the settled demo: Maya's thread on frame 2, Jon's reply and
// the agent's answer with its Apply actions.
func StageProps(t tokens.Theme) Props {
	return Props{
		Title: "Pricing, frame 2",
		Pin:   "1",
		Chip:  "@agent",
		Comments: []Comment{
			{ID: "c1", Author: Maya, Text: "The secondary button feels too faint next to the CTA.", Time: "2h", Agrees: 1},
			{ID: "c2", Author: Jon, Text: "Can we keep it outlined though?", Time: "1h"},
			{ID: "c3", Author: Agent, Agent: true, Thinking: true, Time: "now"},
		},
		People: []Person{Agent, Maya, Jon},
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
