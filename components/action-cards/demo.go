package actioncards

import "github.com/czn574775237/mygo-designme/tokens"

// Cards is the Sales CRM forecast's three next steps, as upstream's demo.
var Cards = []Card{
	{
		ID: "commit", Title: "Submit the Q4 commit", Detail: "5 reps to go, due Friday.", Action: "Review commit",
		Picture: Picture{Kind: Commit, Teams: []string{"Key accounts", "Growth", "New business"}},
	},
	{
		ID: "dates", Title: "Move 4 close dates", Detail: "New dates are ready to be approved.", Action: "Review dates",
		Picture: Picture{Kind: Dates, Moves: []Move{
			{Name: "Renewal", Was: "Nov 25", To: "Dec 9"},
			{Name: "Renewal", Was: "Nov 23", To: "Dec 11"},
			{Name: "Studio seats", Was: "Nov 20", To: "Dec 15"},
			{Name: "Pilot", Was: "Nov 17", To: "Dec 17"},
		}},
	},
	{
		ID: "follow", Title: "Send 4 follow-ups", Detail: "Drafts are ready to send. Review them.", Action: "Review drafts",
		Picture: Picture{Kind: Follow, Accounts: []string{"Saltmarsh Foods", "Moss & Ember", "Marrow & Finch", "Arbor & Vine"}},
	},
}

// StageProps is the waiting state shared by the gallery and shots.
func StageProps(t tokens.Theme) Props {
	return Props{Cards: Cards}
}

// Demo builds upstream action-cards.html's three cards before their pictures
// play.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
