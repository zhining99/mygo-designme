package reasoningtrail

import "github.com/czn574775237/mygo-designme/tokens"

// Upstream settled demo data: components/reasoning-trail.md:70-86 (END).
var demoPlan = []PlanStep{
	{Label: "Open the onboarding file", Detail: "4 frames", State: StepDone},
	{Label: "Compare it with the design system", Detail: "12 components", State: StepDone},
	{Label: "Find spacing that breaks the 8px grid", Detail: "3 frames", State: StepDone},
	{Label: "Draft fixes for review", Detail: "Ready", State: StepDone},
}

var demoNotes = []string{
	"The hero card uses 20px padding, every other card uses 24px.",
	"Mobile frames already follow the grid, desktop drifted.",
	"Two buttons use a hard-coded grey instead of a token.",
}

var demoSources = []TrailSource{
	{Label: "Onboarding.fig", Kind: "figma", Tip: "Figma, 4 frames read"},
	{Label: "tokens.ts", Kind: "ts", Tip: "src/styles/tokens.ts, 212 lines"},
	{Label: "Card.tsx", Kind: "tsx", Tip: "src/components/Card.tsx, 2 edits"},
	{Label: "Spacing guide", Kind: "web", Tip: "designme.dev/guide/spacing"},
}

var demoEdits = []Edit{
	{File: "Card.tsx", Detail: "2 lines", Removed: []string{"padding: 20px;"}, Added: []string{"padding: var(--space-6);"}},
	{File: "Button.tsx", Detail: "1 line", Removed: []string{"color: #8a8a8a;"}, Added: []string{"color: var(--text-dim);"}},
}

// StageProps is the accepted settled plan view with the grey rail, shared by
// the gallery and every shot exporter.
func StageProps(t tokens.Theme) Props {
	return Props{
		Running:     false,
		Seconds:     6,
		Plan:        demoPlan,
		Notes:       demoNotes,
		Sources:     demoSources,
		Edits:       demoEdits,
		DefaultView: ViewPlan,
		Settled:     true,
	}
}

// GalleryDemo is the settled upstream preview, starting on the plan view.
func GalleryDemo(t tokens.Theme) {
	New(t, StageProps(t))
}
