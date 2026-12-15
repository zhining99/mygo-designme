package traceview

import "github.com/czn574775237/mygo-designme/tokens"

// StageProps is the settled upstream demo: 0.37s into the run, the plan is
// still running with 656 of its tokens counted and 0.33s of latency. The
// spans that start later are in the data but stay hidden at this Time.
func StageProps(t tokens.Theme) Props {
	now, tokens := demoMoment(t)
	return Props{
		Title: "Pricing research",
		Axis:  5,
		Time:  &now,
		Spans: []Span{
			{ID: "plan", Kind: LLM, Name: "Plan the steps", Start: .04, Running: true, Tokens: tokens,
				Input: "The task and 2 earlier messages", Output: "Search notes, fetch the page, summarise"},
			{ID: "notes", Kind: Retrieval, Name: "Search saved notes", Start: .70, Duration: .38, Tokens: 910,
				Input: `"northwind pricing", top 4`, Output: "4 notes, best match 0.82"},
			{ID: "fetch", Kind: Tool, Name: "fetch_page", Start: 1.12, Duration: 2.46, Tokens: 3120,
				Input: "GET northwind.app/pricing", Output: "200 OK, 48 KB, 3 plans"},
			{ID: "sum", Kind: Agent, Name: "Summariser", Start: 3.62, Duration: 1.02,
				Input: "The page and 4 notes", Output: "A 120-word summary", Children: []Span{
					{ID: "write", Kind: LLM, Name: "Write the summary", Start: 3.66, Duration: .94, Tokens: 2380,
						Input: "Page text and notes, 2,050 tokens", Output: "120 words, 3 prices"},
				}},
			{ID: "ans", Kind: LLM, Name: "Final answer", Start: 4.66, Duration: .16, Tokens: 560,
				Input: "The summary", Output: "3 prices saved to Pricing research"},
		},
	}
}

// demoMoment is the captured playhead and partial token count for each of the
// six reference themes.
func demoMoment(t tokens.Theme) (float64, int) {
	switch t.Style {
	case tokens.Blueprint:
		if t.Mode == tokens.Dark {
			return .41, 745
		}
		return .38, 681
	case tokens.Studio:
		if t.Mode == tokens.Dark {
			return .39, 692
		}
		return .36, 638
	}
	if t.Mode == tokens.Dark {
		return .38, 683
	}
	return .37, 656
}

// Demo draws the settled upstream demo state.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
