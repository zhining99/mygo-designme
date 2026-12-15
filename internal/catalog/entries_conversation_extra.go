package catalog

import (
	"github.com/czn574775237/mygo-designme/components/feedback-sheet"
	"github.com/czn574775237/mygo-designme/components/model-picker"
	"github.com/czn574775237/mygo-designme/tokens"
)

func init() {
	add := func(name, title string, category Category, demo func(t tokens.Theme)) {
		Register(Entry{Name: name, Title: title, Category: category, Demo: demo})
	}
	add("model-picker", "Model picker", Conversation, modelpicker.Demo)
	add("feedback-sheet", "Feedback sheet", Conversation, feedbacksheet.Demo)
}
