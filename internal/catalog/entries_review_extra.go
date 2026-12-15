package catalog

import (
	"github.com/czn574775237/mygo-designme/components/action-cards"
	"github.com/czn574775237/mygo-designme/components/decision-prompt"
	"github.com/czn574775237/mygo-designme/components/inline-text-diff"
)

// The rest of Review and approve: the pre-run questions, the next steps
// waiting on a person, and copy edits decided one at a time.
func init() {
	Register(Entry{Name: "decision-prompt", Title: "Decision prompt", Category: ReviewApprove, Demo: decisionprompt.Demo})
	Register(Entry{Name: "action-cards", Title: "Action cards", Category: ReviewApprove, Demo: actioncards.Demo})
	Register(Entry{Name: "inline-text-diff", Title: "Inline text diff", Category: ReviewApprove, Demo: inlinetextdiff.Demo})
}
