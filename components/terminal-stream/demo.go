package terminalstream

import (
	"fmt"

	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

func buildLine(name, kb string) Line {
	return Line{Text: fmt.Sprintf("dist/%-22s%6s kB", name, kb)}
}

func buildOutput() []Line {
	base := []Line{
		{Text: "> acme-web@2.4.0 build", Tone: Muted},
		{Text: "> vite build", Tone: Muted},
		{Text: "vite v6.2.1 building for production..."},
		{Text: "transforming..."},
		{Text: "✓ 1284 modules transformed.", Tone: OK},
		{Text: "rendering chunks..."},
		{Text: "computing gzip size..."},
	}
	files := [][2]string{
		{"index.html", "0.46"}, {"assets/Home-1c9e.js", "3.12"}, {"assets/Pricing-3f9a.js", "12.40"},
		{"assets/Cart-7b21.js", "9.86"}, {"assets/Account-a04d.js", "7.31"}, {"assets/Billing-52ce.js", "6.94"},
		{"assets/Bills-e8f3.js", "5.27"}, {"assets/Team-0d6a.js", "4.88"}, {"assets/Prefs-9a1b.js", "6.02"},
		{"assets/Docs-44f0.js", "8.15"}, {"assets/Search-b7c2.js", "2.96"}, {"assets/Modal-61de.js", "1.84"},
		{"assets/Chart-ef09.js", "21.73"}, {"assets/Table-3a7e.js", "11.09"}, {"assets/Form-c1d4.js", "4.41"},
		{"assets/Toast-8e2f.js", "1.12"}, {"assets/dates-29bb.js", "18.30"}, {"assets/vendor-8c1e.js", "98.12"},
		{"assets/index-4f2a.js", "42.31"}, {"assets/index-9b7d.css", "18.92"},
	}
	out := append([]Line{}, base...)
	for _, f := range files {
		out = append(out, buildLine(f[0], f[1]))
	}
	return append(out, Line{Text: "✓ built in 6.1s", Tone: OK})
}

// demoProps is the settled upstream run: install, build, a failing test,
// the agent's fix, and the passing test, with Passed in the header.
func demoProps() Props {
	return Props{
		CWD:    "~/acme/web",
		Status: RunPassed,
		Entries: []Entry{
			{Kind: CommandEntry, Command: "npm install", Status: OKDone, Duration: "1.9 s", Output: []Line{
				{Text: "added 412 packages in 1.9s"}, {Text: "found 0 vulnerabilities"},
			}},
			{Kind: CommandEntry, Command: "npm run build", Status: OKDone, Duration: "6.1 s", Output: buildOutput()},
			{Kind: CommandEntry, Command: "npm test", Status: Failed, ExitCode: 1, Duration: "3.4 s", Output: []Line{
				{Text: "RUN  v3.0.5 ~/acme/web", Tone: Muted},
				{Text: "✓ src/lib/cart.test.ts (14 tests)", Tone: OK},
				{Text: "× src/lib/price.test.ts (1 failed)", Tone: Bad},
				{Text: "  × formats a yearly price", Tone: Bad},
				{Text: "    Expected: \"$240/yr\"", Tone: OK},
				{Text: "    Received: \"$240.00/yr\"", Tone: Bad},
				{Text: "Tests  1 failed | 23 passed (24)", Tone: Bad},
			}},
			{Kind: NoteEntry, Text: "The test expects whole dollars, but formatPrice always adds cents. Dropping them for round amounts."},
			{Kind: EditEntry, File: "src/lib/price.ts", Status: EditDone, Added: 2, Removed: 1, Diff: []string{
				"- return `$${n.toFixed(2)}/${per}`",
				"+ const v = Number.isInteger(n) ? String(n) : n.toFixed(2)",
				"+ return `$${v}/${per}`",
			}},
			{Kind: CommandEntry, Command: "npm test", Status: OKDone, Duration: "2.9 s", Output: []Line{
				{Text: "✓ src/lib/cart.test.ts (14 tests)", Tone: OK},
				{Text: "✓ src/lib/price.test.ts (10 tests)", Tone: OK},
				{Text: "Tests  24 passed (24)", Tone: OK},
			}},
		},
		Summary: "Ran 3 commands",
	}
}

// StageProps is the accepted static stage: the foot stays folded and the log
// is pinned to the build rows, matching the upstream baseline and shots.
func StageProps(t tokens.Theme) Props {
	p := demoProps()
	p.Summary = "-"
	p.PinScroll = 121
	return p
}

func GalleryDemo(t tokens.Theme) { New(t, demoProps()) }

// StageDemo is the 440px centred stage used by the native shot exporter. The
// upstream baseline is captured before its foot folds open, so the static
// stage omits that strip and lets the build rows show at the top of the log.
func StageDemo(t tokens.Theme) func() {
	p := demoProps()
	p.Summary = "-"
	p.PinScroll = 121
	return func() {
		ui.Box().Style(s.Of(
			s.Width(s.Fill), s.Height(s.Fill), s.Background(t.Page),
			s.Font(t.Sans), s.FontSize(14), s.TextColor(t.FG),
			s.Align(s.Center), s.Justify(s.Center),
		)).Children(func() {
			ui.Box().Style(s.Of(s.Width(440), s.Align(s.Center))).Children(func() {
				New(t, p)
			})
		})
	}
}
