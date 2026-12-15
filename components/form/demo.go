package form

import (
	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

// StageProps is the upstream project brief and its copy.
func StageProps(t tokens.Theme) Props {
	return Props{
		Fields: []Field{
			{Key: "name", Label: "Project name", Placeholder: "Pricing refresh", MaxLength: 40,
				Validate: func(v string, _ map[string]string) string {
					if v == "" {
						return "Give it a name"
					}
					return ""
				}},
			{Key: "goal", Label: "Goal", Type: "textarea", Rows: 2, Placeholder: "What should change, and why?",
				Validate: func(v string, _ map[string]string) string {
					if len(v) < 12 {
						return "Add a sentence about the goal"
					}
					return ""
				}},
			{Key: "type", Label: "Type", Type: "choice", Options: []Option{
				{Value: "web", Label: "Website", Tone: "b"},
				{Value: "app", Label: "App", Tone: "l"},
				{Value: "brand", Label: "Brand", Tone: "p"},
			}, Validate: func(v string, _ map[string]string) string {
				if v == "" {
					return "Pick a type"
				}
				return ""
			}},
			{Key: "due", Label: "Due", Placeholder: "Nov 14"},
		},
		OnDraft: func() {},
	}
}

// Demo is the settled upstream demo state: the empty brief. Clicking Draft
// with agent fills it and leaves the review line, as upstream.
func Demo(t tokens.Theme) {
	p := StageProps(t)
	vals := ui.NewSignalFunc(map[string]string{}, equalMap)
	p.Live = &Live{Values: vals}
	p.OnDraft = func() {
		vals.Set(map[string]string{
			"name": "Pricing refresh",
			"goal": "Lift trial to paid by showing annual plans first and keeping one CTA per card.",
			"type": "web",
			"due":  "Nov 14",
		})
	}
	New(t, p)
}
