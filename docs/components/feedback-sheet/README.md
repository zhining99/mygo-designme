# Feedback sheet

The native port of DesignMe's Feedback sheet: thumbs under an answer, and a
short sheet for the reasons and comment behind a bad rating.

```go
import (
	"github.com/czn574775237/mygo-designme/components/feedback-sheet"
	"github.com/czn574775237/mygo-designme/tokens"
)

th := tokens.Resolve(tokens.Soft, tokens.Light)
feedbacksheet.New(th, feedbacksheet.StageProps(th))
```

## Behaviour

- Thumbs up marks the answer good and shows "Thanks, noted". Thumbs down opens
  the sheet; pressing the rated-down thumb again clears the rating and closes it.
- The sheet shows `Question`, toggleable `Reasons` chips, a comment box and the
  `Note` about who sees the feedback. The comment box takes the focus when the
  sheet opens.
- Send is disabled until a reason is picked or the comment has text.
- On Send, `OnSubmit` receives `{Reasons, Comment}` with the comment trimmed. On
  success the sheet closes and a thank-you line appears; on error the sheet
  stays open. No other line repeats the confirmation.
- Cancel closes the sheet and clears the rating.
- `Rating`, `Open`, `Selected`, `Comment`, `Sending` and `Sent` can each be
  driven by signals through `Live`; a nil signal falls back to the prop.
- `Card` gives the sheet a card of its own; the zero value sits flat under the
  answer, as upstream's default `bare`.

## Props

| Prop | What it does |
| --- | --- |
| `Message string` | The answer being rated, above the thumbs. |
| `Rating Rating` | `RatingUp`, `RatingDown` or `RatingNone`; the initial state. |
| `Open bool` | The initial sheet state. |
| `Selected []string` | The picked reasons. |
| `Comment string` | The comment box's text. |
| `Sending bool` | Shows the spinner on Send, for a scripted demo. |
| `Sent *Feedback` | What was sent; shows the thank-you line. |
| `Question string` | The sheet heading; defaults to "What went wrong?". |
| `Reasons []string` | Quick reasons; nil uses `DefaultReasons`, empty hides the chips. |
| `Placeholder string` | The comment box's placeholder. |
| `Note string` | The quiet note beside the buttons. |
| `Card bool` | A card around the sheet. |
| `Thanks func(Feedback) string` | Replaces `DefaultThanks`. |
| `OnRatingChange func(Rating)` | Called when a thumb changes the rating. |
| `OnOpenChange func(bool)` | Called when the sheet opens or closes. |
| `OnSelectedChange func([]string)` | Called when a reason is toggled. |
| `OnCommentChange func(string)` | Called after the person changes the comment. |
| `OnSentChange func(*Feedback)` | Called when Send succeeds. |
| `OnSubmit func(Feedback) error` | Receives the feedback; an error keeps the sheet open. |
| `Live *Live` | Signals for rating, open, selected, comment, sending and sent. |

## Demo

`Demo` and `StageProps` settle the Solid 2 template's demo state: the answer
rated down, the reasons sheet open, and one reason picked. The gallery shows it
in all six themes.
