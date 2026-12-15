package notifications

import "github.com/czn574775237/mygo-designme/tokens"

// StageProps is the settled demo: four inbox items, three of them unread.
func StageProps(t tokens.Theme) Props {
	return Props{
		Items: []Item{
			{ID: "audit", Kind: "agent", Icon: "check", Tone: "ok", Subject: "Pricing audit", Text: "finished. 2 fixes ready to review", Time: "4 min ago"},
			{ID: "maya", Kind: "mention", AvatarInitials: "MK", AvatarColor: "l", Subject: "Maya", Text: "mentioned you in Checkout flow", Time: "20 min ago"},
			{ID: "export", Kind: "agent", Icon: "alert", Tone: "warn", Subject: "Token export", Text: "paused at the $5 cap", Time: "1 hour ago"},
			{ID: "jon", Kind: "mention", AvatarInitials: "JO", AvatarColor: "m", Subject: "Jon", Text: "asked for your review on PR #284", Time: "2 hours ago", Read: true},
		},
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
