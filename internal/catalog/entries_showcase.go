package catalog

import (
	"github.com/czn574775237/mygo-designme/components/answer-thread"
	"github.com/czn574775237/mygo-designme/components/everything-card"
	"github.com/czn574775237/mygo-designme/tokens"
)

func init() {
	add := func(name, title string, category Category, demo func(t tokens.Theme)) {
		Register(Entry{Name: name, Title: title, Category: category, Demo: demo})
	}
	// Gallery-only compositions: a complete turn, and one card that gathers
	// every kind of content the library renders.
	add("answer-thread", "Answer thread", Conversation, answerthread.Demo)
	add("everything-card", "Everything card", Showcase, everythingcard.Demo)
}
