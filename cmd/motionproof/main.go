// Command motionproof records MyGo's native animation frames for the E0
// motion gate. ui.NewTester advances a virtual 60fps clock; every frame is
// painted by MyGo itself and written as a PNG.
package main

import (
	"encoding/json"
	"fmt"
	"image/png"
	"os"
	"path/filepath"
	"time"

	"github.com/czn574775237/mygo-designme/components/composer"
	"github.com/czn574775237/mygo-designme/fonts"
	"github.com/czn574775237/mygo-designme/components/status-pill"
	"github.com/czn574775237/mygo-designme/components/thinking"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

const outRoot = "proof/motion/native"

type event struct {
	At   int    `json:"atFrame"`
	Name string `json:"action"`
	Fn   func()
}

type timing struct {
	Component    string   `json:"component"`
	Scenario     string   `json:"scenario"`
	Source       string   `json:"source"`
	FrameRate    float64  `json:"frameRate"`
	FrameCount   int      `json:"frameCount"`
	DurationMs   int      `json:"durationMs"`
	Actions      []string `json:"actions"`
	ReduceMotion bool     `json:"reduceMotion"`
	CapturedAt   string   `json:"capturedAt"`
}

func stage(t tokens.Theme, inner func()) {
	ui.Box().Style(s.Of(s.Width(s.Fill), s.Height(s.Fill), s.Background(t.Page), s.Font(t.Sans), s.FontSize(14), s.TextColor(t.FG), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
		ui.Box().Style(s.Of(s.Width(440), s.Align(s.Center))).Children(func() { inner() })
	})
}

func sameSteps(a, b []thinking.Step) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

func sameAttachments(a, b []composer.Attachment) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

func capture(component, scenario string, frames int, view func(), events []event) {
	captureWith(component, scenario, frames, view, events, false)
}

func captureWith(component, scenario string, frames int, view func(), events []event, reduce bool) {
	dir := filepath.Join(outRoot, component, scenario, "frames")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		panic(err)
	}
	var tt *ui.Tester
	if reduce {
		tt = ui.NewTesterWith(view, 1440, 900, ui.TesterOptions{ReduceMotion: true})
	} else {
		tt = ui.NewTester(view, 1440, 900)
	}
	lastTester = tt
	tt.Frame()
	names := make([]string, 0, len(events))
	for i := 0; i < frames; i++ {
		for _, ev := range events {
			if ev.At == i {
				ev.Fn()
				names = append(names, ev.Name)
			}
		}
		tt.Frame()
		img := tt.Image()
		f, err := os.Create(filepath.Join(dir, fmt.Sprintf("frame-%03d.png", i)))
		if err != nil {
			panic(err)
		}
		if err := png.Encode(f, img); err != nil {
			panic(err)
		}
		f.Close()
	}
	t := timing{
		Component: component, Scenario: scenario,
		Source:    "github.com/czn574775237/mygo-designme native MyGo UI, beta.12",
		FrameRate: 60, FrameCount: frames, DurationMs: frames * 1000 / 60,
		Actions: names, ReduceMotion: reduce, CapturedAt: time.Now().UTC().Format(time.RFC3339),
	}
	b, _ := json.MarshalIndent(t, "", "  ")
	os.WriteFile(filepath.Join(outRoot, component, scenario, "timing.json"), append(b, '\n'), 0o644)
	fmt.Println("captured", component, scenario, frames, "frames")
}

func main() {
	if err := fonts.Register(); err != nil {
		panic(err)
	}
	th := tokens.Resolve(tokens.Soft, tokens.Light)

	// status-pill: width/height morph, state glyph, shimmer and progress.
	{
		variant := ui.NewSignal(statuspill.Pill)
		state := ui.NewSignal(statuspill.Reading)
		label := ui.NewSignal("Reading Figma frames")
		meta := ui.NewSignal("1 of 4")
		progress := ui.NewSignal(float32(22))
		view := func() {
			stage(th, func() {
				statuspill.New(th, statuspill.Props{Variant: statuspill.Pill, State: statuspill.Reading, Label: "Reading Figma frames", Meta: "1 of 4", Live: &statuspill.Live{Variant: variant, State: state, Label: label, Meta: meta, Progress: progress}})
			})
		}
		capture("status-pill", "pill-bar", 90, view, []event{
			{At: 20, Name: "variant=bar", Fn: func() { variant.Set(statuspill.Bar); progress.Set(72) }},
			{At: 60, Name: "variant=pill", Fn: func() { variant.Set(statuspill.Pill) }},
		})
		capture("status-pill", "state-loop", 120, view, []event{
			{At: 20, Name: "state=thinking", Fn: func() { state.Set(statuspill.Thinking); label.Set("Thinking about the request") }},
			{At: 45, Name: "state=working", Fn: func() { state.Set(statuspill.Working); label.Set("Editing PricingCard.tsx") }},
			{At: 75, Name: "state=waiting", Fn: func() { state.Set(statuspill.Waiting); label.Set("Waiting for your approval"); meta.Set("8s") }},
			{At: 100, Name: "state=done", Fn: func() { state.Set(statuspill.Done); label.Set("4 files changed"); meta.Set("100%") }},
		})
		capture("status-pill", "hover-press", 90, view, []event{
			{At: 15, Name: "hover", Fn: func() { _ = ttHover("Agent status") }},
			{At: 40, Name: "press", Fn: func() { ttPress("Agent status", true) }},
			{At: 60, Name: "release", Fn: func() { ttPress("Agent status", false) }},
		})
	}

	// thinking: fold/unfold with collapse, step enter, halo pulse, mark pop.
	{
		steps := ui.NewSignalFunc([]thinking.Step{{Key: "1", Label: "Open Pricing v4 in Figma", State: thinking.Done, Result: "6 frames", Time: "1.3s"}}, sameSteps)
		open := ui.NewSignal(true)
		running := ui.NewSignal(true)
		view := func() {
			stage(th, func() {
				thinking.New(th, thinking.Props{Title: "Checking the pricing page", Summary: "3 cards to fix, 2 changes planned", Running: true, Live: &thinking.Live{Steps: steps, Open: open, Running: running}})
			})
		}
		capture("thinking", "fold-unfold", 120, view, []event{
			{At: 25, Name: "fold", Fn: func() { open.Set(false) }},
			{At: 75, Name: "unfold", Fn: func() { open.Set(true) }},
		})
		capture("thinking", "step-loop", 120, view, []event{
			{At: 20, Name: "step 2", Fn: func() {
				steps.Set(append(steps.Peek(), thinking.Step{Key: "2", Label: "Read the spacing tokens", State: thinking.Running, Result: "tokens.css, 9 spacing values"}))
			}},
			{At: 50, Name: "step 3", Fn: func() {
				steps.Set(append(steps.Peek(), thinking.Step{Key: "3", Label: "Measure the plan cards", State: thinking.Running, Result: "Off the 8px grid"}))
			}},
			{At: 80, Name: "done", Fn: func() { running.Set(false) }},
		})
		capture("thinking", "hover-press", 90, view, []event{
			{At: 15, Name: "hover", Fn: func() { _ = ttHover("Toggle thinking steps") }},
			{At: 40, Name: "press", Fn: func() { ttPress("Toggle thinking steps", true) }},
			{At: 60, Name: "release", Fn: func() { ttPress("Toggle thinking steps", false) }},
		})
	}

	// composer: mode morph, send hover/press, attachment enter.
	{
		mode := ui.NewSignal("ask")
		value := ui.NewSignal("")
		attachments := ui.NewSignalFunc([]composer.Attachment{}, sameAttachments)
		view := func() {
			stage(th, func() {
				composer.New(th, composer.Props{ShowDictate: true, Live: &composer.Live{Mode: mode, Value: value, Attachments: attachments}, OnSubmit: func(composer.Message) { value.Set("") }})
			})
		}
		capture("composer", "mode-switch", 90, view, []event{
			{At: 15, Name: "open menu", Fn: func() { _ = ttClick("What the agent may do") }},
			{At: 40, Name: "pick Edit", Fn: func() { _ = ttClick("Edit") }},
		})
		capture("composer", "send-hover-press", 90, view, []event{
			{At: 15, Name: "type", Fn: func() { value.Set("Tighten the spacing on the plan cards") }},
			{At: 35, Name: "hover", Fn: func() { _ = ttHover("Send") }},
			{At: 55, Name: "press", Fn: func() { ttPress("Send", true) }},
			{At: 70, Name: "release", Fn: func() { ttPress("Send", false) }},
		})
		capture("composer", "attachment-appear", 90, view, []event{
			{At: 20, Name: "attach", Fn: func() {
				attachments.Set([]composer.Attachment{{Key: "1", Label: "Pricing / Desktop", Status: composer.StatusReady}})
			}},
			{At: 60, Name: "remove", Fn: func() { attachments.Set(nil) }},
		})
	}

	// Additional coverage: focus, enter/exit, interruption, reduced motion.
	{
		variant := ui.NewSignal(statuspill.Pill)
		state := ui.NewSignal(statuspill.Waiting)
		label := ui.NewSignal("Waiting for your approval")
		progress := ui.NewSignal(float32(72))
		view := func() {
			stage(th, func() {
				statuspill.New(th, statuspill.Props{
					Variant: statuspill.Pill, State: statuspill.Waiting, Label: "Waiting for your approval", Meta: "8s",
					Action: &statuspill.Action{Label: "Review"},
					Live:   &statuspill.Live{Variant: variant, State: state, Label: label, Progress: progress},
				})
			})
		}
		capture("status-pill", "focus", 90, view, []event{{At: 15, Name: "focus Review", Fn: func() { _ = ttFocus("Review") }}})
		capture("status-pill", "enter-exit", 90, view, []event{
			{At: 20, Name: "enter bar", Fn: func() { variant.Set(statuspill.Bar) }},
			{At: 55, Name: "exit bar", Fn: func() { variant.Set(statuspill.Pill) }},
		})
		capture("status-pill", "interrupt", 90, view, []event{
			{At: 20, Name: "to bar", Fn: func() { variant.Set(statuspill.Bar) }},
			{At: 26, Name: "redirect pill", Fn: func() { variant.Set(statuspill.Pill) }},
		})
		captureWith("status-pill", "reduced-no-preference", 90, view, []event{
			{At: 20, Name: "to bar", Fn: func() { variant.Set(statuspill.Bar) }},
			{At: 55, Name: "to pill", Fn: func() { variant.Set(statuspill.Pill) }},
		}, false)
		captureWith("status-pill", "reduced-reduce", 90, view, []event{
			{At: 20, Name: "to bar", Fn: func() { variant.Set(statuspill.Bar) }},
			{At: 55, Name: "to pill", Fn: func() { variant.Set(statuspill.Pill) }},
		}, true)
	}
	{
		steps := ui.NewSignalFunc([]thinking.Step{{Key: "1", Label: "Open Pricing v4 in Figma", State: thinking.Done, Result: "6 frames", Time: "1.3s"}}, sameSteps)
		open := ui.NewSignal(true)
		view := func() {
			stage(th, func() {
				thinking.New(th, thinking.Props{Title: "Checking the pricing page", Summary: "3 cards to fix, 2 changes planned", Running: true, Live: &thinking.Live{Steps: steps, Open: open}})
			})
		}
		capture("thinking", "focus", 90, view, []event{{At: 15, Name: "focus header", Fn: func() { _ = ttFocus("Toggle thinking steps") }}})
		capture("thinking", "enter-exit", 90, view, []event{
			{At: 20, Name: "exit steps", Fn: func() { open.Set(false) }},
			{At: 55, Name: "enter steps", Fn: func() { open.Set(true) }},
		})
		capture("thinking", "interrupt", 90, view, []event{
			{At: 20, Name: "fold", Fn: func() { open.Set(false) }},
			{At: 26, Name: "redirect unfold", Fn: func() { open.Set(true) }},
		})
		captureWith("thinking", "reduced-no-preference", 90, view, []event{
			{At: 20, Name: "fold", Fn: func() { open.Set(false) }},
			{At: 55, Name: "unfold", Fn: func() { open.Set(true) }},
		}, false)
		captureWith("thinking", "reduced-reduce", 90, view, []event{
			{At: 20, Name: "fold", Fn: func() { open.Set(false) }},
			{At: 55, Name: "unfold", Fn: func() { open.Set(true) }},
		}, true)
	}
	{
		mode := ui.NewSignal("ask")
		attachments := ui.NewSignalFunc([]composer.Attachment{}, sameAttachments)
		view := func() {
			stage(th, func() {
				composer.New(th, composer.Props{Live: &composer.Live{Mode: mode, Attachments: attachments}})
			})
		}
		capture("composer", "focus", 90, view, []event{{At: 15, Name: "focus Message", Fn: func() { _ = ttFocus("Message") }}})
		capture("composer", "enter-exit", 90, view, []event{
			{At: 20, Name: "enter chip", Fn: func() {
				attachments.Set([]composer.Attachment{{Key: "1", Label: "Pricing / Desktop", Status: composer.StatusReady}})
			}},
			{At: 55, Name: "exit chip", Fn: func() { attachments.Set(nil) }},
		})
		capture("composer", "interrupt", 90, view, []event{
			{At: 15, Name: "open menu", Fn: func() { _ = ttClick("What the agent may do") }},
			{At: 22, Name: "redirect close", Fn: func() { ttEscape() }},
		})
		captureWith("composer", "reduced-no-preference", 90, view, []event{
			{At: 15, Name: "open menu", Fn: func() { _ = ttClick("What the agent may do") }},
			{At: 45, Name: "pick Edit", Fn: func() { _ = ttClick("Edit") }},
		}, false)
		captureWith("composer", "reduced-reduce", 90, view, []event{
			{At: 15, Name: "open menu", Fn: func() { _ = ttClick("What the agent may do") }},
			{At: 45, Name: "pick Edit", Fn: func() { _ = ttClick("Edit") }},
		}, true)
	}

}
