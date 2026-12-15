package tooltip

import "github.com/czn574775237/mygo-designme/tokens"

// StageProps is the settled upstream demo state: the default toolbar and the
// team beside its agent.
func StageProps(t tokens.Theme) Props {
	return Props{Groups: DefaultGroups(), People: DefaultPeople(), CardDelay: 300}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
