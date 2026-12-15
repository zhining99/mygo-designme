package rundrawer

import "github.com/czn574775237/mygo-designme/tokens"

// Steps is the workflow's settled demo data, copied from upstream's
// run-drawer.md example.
var Steps = []Step{
	{ID: "form", Title: "Demo request form", Kind: Trigger, Icon: "file", Input: []Field{
		{Key: "source", Value: "Website form"}, {Key: "form", Value: "Book a demo"},
	}, Output: []Field{
		{Key: "name", Value: "Priya Shah"}, {Key: "email", Value: "priya@corvid.io"},
		{Key: "company", Value: "Corvid Analytics"}, {Key: "seats", Value: "240"},
	}},
	{ID: "research", Title: "Research and score", Kind: AI, Icon: "spark", Input: []Field{
		{Key: "company", Value: "Corvid Analytics"}, {Key: "email", Value: "priya@corvid.io"},
		{Key: "seats", Value: "240"},
	}, Output: []Field{
		{Key: "score", Value: "84"}, {Key: "tier", Value: "Enterprise"},
		{Key: "reasons", Value: "Asked for 240 seats, Support team use case, Series B and hiring"},
	}},
	{ID: "fit", Title: "Good fit?", Kind: Branch, Icon: "branch", Input: []Field{
		{Key: "score", Value: "84"}, {Key: "rule", Value: "score is at least 70"},
	}, Output: []Field{{Key: "path", Value: "Yes"}}},
	{ID: "reply", Title: "Draft a reply", Kind: AI, Icon: "edit", Input: []Field{
		{Key: "name", Value: "Priya Shah"}, {Key: "reasons", Value: "3 reasons"},
	}, Output: []Field{
		{Key: "subject", Value: "Your demo with Fernhill"},
		{Key: "body", Value: "Hi Priya, thanks for reaching out about 240 seats."},
	}},
	{ID: "approve", Title: "Rep approves", Kind: Approval, Icon: "user", Input: []Field{
		{Key: "ask", Value: "Maya Kim, Theo Reed"}, {Key: "via", Value: "Slack message"},
	}, Output: []Field{{Key: "decision", Value: "Approved"}, {Key: "by", Value: "You"}}},
	{ID: "send", Title: "Send the reply", Kind: App, Icon: "mail", Input: []Field{
		{Key: "to", Value: "priya@corvid.io"}, {Key: "subject", Value: "Your demo with Fernhill"},
	}, Output: []Field{{Key: "message_id", Value: "msg_8f2c41"}, {Key: "sent", Value: "true"}}},
	{ID: "post", Title: "Post to Slack", Kind: Output, Icon: "hash", Input: []Field{
		{Key: "channel", Value: "#inbound-leads"},
	}, Output: []Field{{Key: "ts", Value: "1731062520.4"}}},
}

// Spans is the run's timeline up to the approval it waits on.
var Spans = []Span{
	{ID: "a", Step: "form", Name: "Demo request form", Kind: Trigger, Icon: "file", Start: 0, End: .25},
	{ID: "b", Step: "research", Name: "Research and score", Kind: AI, Icon: "spark", Start: .25, End: 6.3},
	{ID: "b1", Step: "research", Name: "Sonnet 5.5, reads the input", Kind: Model, Icon: "spark", Level: 1, Start: .25, End: .85},
	{ID: "b2", Step: "research", Name: "Company lookup", Kind: Tool, Icon: "globe", Level: 1, Start: .85, End: 2.35, State: SpanBad},
	{ID: "b3", Step: "research", Name: "Wait 2s, then try again", Kind: Retry, Icon: "refresh", Level: 1, Start: 2.35, End: 4.35},
	{ID: "b4", Step: "research", Name: "Company lookup, try 2", Kind: Tool, Icon: "globe", Level: 1, Start: 4.35, End: 5.05},
	{ID: "b5", Step: "research", Name: "Sonnet 5.5, writes the score", Kind: Model, Icon: "spark", Level: 1, Start: 5.05, End: 6.3},
	{ID: "c", Step: "fit", Name: "Good fit?", Kind: Branch, Icon: "branch", Start: 6.3, End: 6.4},
	{ID: "d", Step: "reply", Name: "Draft a reply", Kind: AI, Icon: "edit", Start: 6.4, End: 7.6},
	{ID: "d1", Step: "reply", Name: "Sonnet 5.5, writes the reply", Kind: Model, Icon: "spark", Level: 1, Start: 6.4, End: 7.6},
	{ID: "e", Step: "approve", Name: "Rep approves", Kind: Approval, Icon: "user", Start: 7.6, State: SpanWait},
}

// Log is the run's log up to the approval.
var Log = []LogLine{
	{At: 0, Level: Info, Title: "Run started", Message: "Test run with Priya Shah, Corvid Analytics"},
	{At: .25, Level: Debug, Title: "Demo request form", Message: "New submission from priya@corvid.io"},
	{At: .85, Level: Debug, Title: "Sonnet 5.5, reads the input", Message: "380 tokens"},
	{At: 2.35, Level: Error, Title: "Company lookup", Message: "429 Too many requests"},
	{At: 2.35, Level: Warn, Title: "Company lookup", Message: "Trying again in 2s, try 2 of 2"},
	{At: 5.05, Level: Info, Title: "Company lookup", Message: "Found Corvid Analytics on try 2"},
	{At: 6.3, Level: Info, Title: "Research and score", Message: "Scored 84, Enterprise"},
	{At: 6.4, Level: Info, Title: "Good fit?", Message: "score is 84, at least 70, so it took Yes"},
	{At: 7.6, Level: Info, Title: "Draft a reply", Message: "Drafted \u201cYour demo with Fernhill\u201d"},
	{At: 7.6, Level: Warn, Title: "Rep approves", Message: "Waiting for Maya Kim or Theo Reed"},
}

// StageProps is the settled demo state used by the gallery and shots: the
// test run a moment into Research and score, as upstream's 440px card shows
// it: the step chain over the canvas and the first four timeline rows.
func StageProps(t tokens.Theme) Props {
	return Props{
		RunID:         "2088",
		Label:         "Test run",
		State:         Running,
		Time:          1.25,
		Tokens:        380,
		Cost:          0.0017,
		Steps:         Steps,
		Spans:         Spans,
		Log:           Log,
		Width:         440,
		Compact:       true,
		Follow:        new(true),
		Expanded:      new(true),
		OnApprove:     func() {},
		OnReject:      func() {},
		OnStop:        func() {},
		OnRunAgain:    func() {},
		FrozenSpinner: true,
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
