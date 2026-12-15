package approvalqueue

import "github.com/czn574775237/mygo-designme/tokens"

// StageProps is the accepted settled state shared by the gallery, the native
// shot exporters and the motion tools. The spinner is frozen at phase zero so
// static captures are reproducible; live demos use Props.FrozenSpinner=false.
func StageProps(t tokens.Theme) Props {
	return Props{
		OnApprove:     func(string) {},
		OnRetry:       func(string) {},
		FrozenSpinner: true,
		Runs: []Run{
			{ID: "pub", Title: "Publish the pricing page", Agent: "Design agent", Color: "l", Group: Needs, Detail: "Waiting for your approval"},
			{ID: "tok", Title: "Export tokens to CSS", Agent: "Build agent", Color: "m", Group: Needs, Failed: true, Detail: "Failed: rate limited by Figma", Why: "Figma answered 429 at 10:42. Safe to retry"},
			{ID: "cards", Title: "Rework the plan cards", Agent: "Design agent", Color: "l", Group: Running, Detail: "Editing frame 3 of 6", Seconds: 102},
			{ID: "cmp", Title: "Compare 3 competitor pages", Agent: "Research agent", Color: "t", Group: Running, Detail: "Reading page 3 of 3", Seconds: 38},
			{ID: "copy", Title: "Rewrite plan descriptions", Agent: "Copy agent", Color: "p", Group: Done, Ended: "12m ago"},
			{ID: "aud", Title: "Audit pricing contrast", Agent: "QA agent", Color: "b", Group: Done, Ended: "25m ago"},
		},
	}
}

// GalleryDemo builds the settled state of upstream approval-queue.html's
func GalleryDemo(t tokens.Theme) {
	New(t, StageProps(t))
}
