package profilemenu

import "github.com/czn574775237/mygo-designme/tokens"

// StageProps is the settled demo: Maya's account bar with Northwind selected,
// the workspaces, the theme row and the shortcuts.
func StageProps(t tokens.Theme) Props {
	return Props{
		User:      User{Name: "Maya Kim", Email: "maya@northwind.studio", Initials: "MK", Color: "l"},
		Context:   "Pricing refresh",
		Workspace: "northwind",
		Theme:     System,
		Workspaces: []Workspace{
			{ID: "northwind", Name: "Northwind", Detail: "Pro, 12 members", Initial: "N", Tint: "pb"},
			{ID: "acme", Name: "Acme Labs", Detail: "Free, 3 members", Initial: "A", Tint: "pk"},
			{ID: "personal", Name: "Personal", Detail: "Just you", Initial: "P", Tint: "pl"},
		},
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
