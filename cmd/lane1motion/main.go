// Command lane1motion records native MyGo animation frames for the lane 1
// components. ui.NewTester advances a virtual 60fps clock; each frame is
// painted by MyGo and written as a PNG, then ffmpeg makes a filmstrip and a
// short mp4 alongside the timing JSON.
package main

import (
	"encoding/json"
	"fmt"
	"image/png"
	"os"
	"os/exec"
	"path/filepath"
	"time"

	"github.com/czn574775237/mygo-designme/components/approval-queue"
	"github.com/czn574775237/mygo-designme/fonts"
	"github.com/czn574775237/mygo-designme/components/permission-gate"
	"github.com/czn574775237/mygo-designme/components/plan-review"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

const outRoot = "proof/motion/native"

type event struct {
	At   int
	Name string
	Fn   func()
}

type timing struct {
	Component    string   `json:"component"`
	Scenario     string   `json:"scenario"`
	Source       string   `json:"source"`
	FrameRate    int      `json:"frameRate"`
	FrameCount   int      `json:"frameCount"`
	DurationMs   int      `json:"durationMs"`
	Actions      []string `json:"actions"`
	ReduceMotion bool     `json:"reduceMotion"`
	CapturedAt   string   `json:"capturedAt"`
}

var tt *ui.Tester

func stage(t tokens.Theme, inner func()) {
	ui.Box().Style(s.Of(s.Width(s.Fill), s.Height(s.Fill), s.Background(t.Page), s.Font(t.Sans), s.FontSize(14), s.TextColor(t.FG), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
		ui.Box().Style(s.Of(s.Width(440), s.Align(s.Center))).Children(func() { inner() })
	})
}

func capture(component, scenario string, frames int, view func(), events []event, reduce bool) {
	dir := filepath.Join(outRoot, component, scenario)
	fd := filepath.Join(dir, "frames")
	if err := os.MkdirAll(fd, 0o755); err != nil { panic(err) }
	if reduce {
		tt = ui.NewTesterWith(view, 1440, 900, ui.TesterOptions{ReduceMotion: true})
	} else {
		tt = ui.NewTester(view, 1440, 900)
	}
	tt.Frame()
	actions := []string{}
	for i := range frames {
		for _, ev := range events {
			if ev.At == i {
				ev.Fn()
				actions = append(actions, ev.Name)
			}
		}
		tt.Frame()
		f, err := os.Create(filepath.Join(fd, fmt.Sprintf("frame-%03d.png", i)))
		if err != nil { panic(err) }
		if err := png.Encode(f, tt.Image()); err != nil { panic(err) }
		f.Close()
	}
	t := timing{Component: component, Scenario: scenario, Source: "github.com/czn574775237/mygo-designme native MyGo UI, beta.12", FrameRate: 60, FrameCount: frames, DurationMs: frames * 1000 / 60, Actions: actions, ReduceMotion: reduce, CapturedAt: time.Now().UTC().Format(time.RFC3339)}
	b, _ := json.MarshalIndent(t, "", "  ")
	os.WriteFile(filepath.Join(dir, "timing.json"), append(b, '\n'), 0o644)
	// A 4x4 contact sheet and a 12fps mp4 from the 60fps frames.
	exec.Command("ffmpeg", "-y", "-loglevel", "error", "-i", filepath.Join(fd, "frame-%03d.png"), "-vf", "select='not(mod(n,4))',scale=360:-1,tile=4x4", "-frames:v", "1", filepath.Join(dir, "strip.png")).Run()
	exec.Command("ffmpeg", "-y", "-loglevel", "error", "-framerate", "60", "-i", filepath.Join(fd, "frame-%03d.png"), "-r", "12", "-pix_fmt", "yuv420p", filepath.Join(dir, "video.mp4")).Run()
	fmt.Println("captured", component, scenario, frames, "frames")
}

func click(label string) func() { return func() { _ = tt.Click(label) } }
func focus(label string) func() { return func() { _ = tt.Focus(label) } }

func main() {
	if err := fonts.Register(); err != nil { panic(err) }
	th := tokens.Resolve(tokens.Soft, tokens.Light)

	// ---- approval queue: group moves, clocks, approve/retry ----
	{
		runs := ui.NewSignalFunc([]approvalqueue.Run{
			{ID: "pub", Title: "Publish the pricing page", Agent: "Design agent", Group: approvalqueue.Needs, Detail: "Waiting for your approval"},
			{ID: "tok", Title: "Export tokens to CSS", Agent: "Build agent", Group: approvalqueue.Needs, Failed: true, Detail: "Failed: rate limited by Figma"},
			{ID: "cards", Title: "Rework the plan cards", Agent: "Design agent", Group: approvalqueue.Running, Detail: "Editing frame 3 of 6", Seconds: 102},
		}, approvalqueue.SameRuns)
		view := func() {
			stage(th, func() {
				approvalqueue.New(th, approvalqueue.Props{Runs: []approvalqueue.Run{}, Live: &approvalqueue.Live{Runs: runs}, OnApprove: func(string) {}, OnRetry: func(string) {}})
			})
		}
		toRunning := func() { runs.Set([]approvalqueue.Run{{ID: "pub", Title: "Publish the pricing page", Agent: "Design agent", Group: approvalqueue.Running, Detail: "Publishing to designme.studio/pricing", Seconds: 0}, {ID: "tok", Title: "Export tokens to CSS", Agent: "Build agent", Group: approvalqueue.Needs, Failed: true, Detail: "Failed: rate limited by Figma"}}) }
		toDone := func() { runs.Set([]approvalqueue.Run{{ID: "pub", Title: "Publish the pricing page", Agent: "Design agent", Group: approvalqueue.Done, Ended: "Just now"}, {ID: "tok", Title: "Export tokens to CSS", Agent: "Build agent", Group: approvalqueue.Done, Ended: "Just now"}}) }
		back := func() { runs.Set([]approvalqueue.Run{{ID: "pub", Title: "Publish the pricing page", Agent: "Design agent", Group: approvalqueue.Needs, Detail: "Waiting for your approval"}, {ID: "tok", Title: "Export tokens to CSS", Agent: "Build agent", Group: approvalqueue.Needs, Failed: true, Detail: "Failed: rate limited by Figma"}}) }
		capture("approval-queue", "hover-press", 48, view, []event{{At: 12, Name: "hover", Fn: click("Approve Publish the pricing page")}, {At: 30, Name: "approve", Fn: toRunning}}, false)
		capture("approval-queue", "focus", 48, view, []event{{At: 12, Name: "focus", Fn: focus("Approve Publish the pricing page")}}, false)
		capture("approval-queue", "enter-exit", 48, view, []event{{At: 12, Name: "enter", Fn: toRunning}, {At: 32, Name: "exit", Fn: toDone}}, false)
		capture("approval-queue", "group-move", 60, view, []event{{At: 12, Name: "approve", Fn: toRunning}, {At: 36, Name: "done", Fn: toDone}}, false)
		capture("approval-queue", "state-loop", 72, view, []event{{At: 10, Name: "approve", Fn: toRunning}, {At: 28, Name: "done", Fn: toDone}, {At: 48, Name: "back-to-needs", Fn: back}}, false)
		capture("approval-queue", "interrupt", 60, view, []event{{At: 10, Name: "approve", Fn: toRunning}, {At: 24, Name: "interrupt: back", Fn: back}}, false)
		capture("approval-queue", "reduced-no-preference", 48, view, []event{{At: 12, Name: "approve", Fn: toRunning}, {At: 30, Name: "done", Fn: toDone}}, false)
		capture("approval-queue", "reduced-reduce", 48, view, []event{{At: 12, Name: "approve", Fn: toRunning}, {At: 30, Name: "done", Fn: toDone}}, true)
	}

	// ---- permission gate: tick, allow, decline, revoke ----
	{
		value := ui.NewSignalFunc([]string{"read", "edit"}, permissiongate.SameKeys)
		status := ui.NewSignal(permissiongate.Asking)
		scopes := []permissiongate.Scope{{Key: "read", Label: "Read frames", Detail: "Pricing, Checkout"}, {Key: "edit", Label: "Edit frames", Detail: "Only on a new page"}, {Key: "publish", Label: "Publish library", Detail: "Affects 4 other files", Risk: "Risky"}}
		view := func() {
			stage(th, func() {
				permissiongate.New(th, permissiongate.Props{Title: "Allow the agent to edit Figma?", Subtitle: "It needs this to apply the pricing fixes", Scopes: scopes, Live: &permissiongate.Live{Value: value, Status: status}, DeclinedTitle: "The agent will skip the Figma edits"})
			})
		}
		tick := func() { value.Set([]string{"read", "edit", "publish"}) }
		untick := func() { value.Set([]string{"read", "edit"}) }
		allowed := func() { status.Set(permissiongate.Allowed) }
		declined := func() { status.Set(permissiongate.Declined) }
		capture("permission-gate", "hover-press", 48, view, []event{{At: 12, Name: "hover", Fn: click("Allow 2 scopes")}}, false)
		capture("permission-gate", "focus", 48, view, []event{{At: 12, Name: "focus", Fn: focus("How long")}}, false)
		capture("permission-gate", "toggle-scopes", 60, view, []event{{At: 12, Name: "tick risky", Fn: tick}, {At: 36, Name: "untick risky", Fn: untick}}, false)
		capture("permission-gate", "allow", 60, view, []event{{At: 12, Name: "tick risky", Fn: tick}, {At: 30, Name: "allow", Fn: allowed}}, false)
		capture("permission-gate", "decline-undo", 60, view, []event{{At: 12, Name: "decline", Fn: declined}, {At: 36, Name: "undo", Fn: func() { status.Set(permissiongate.Asking) }}}, false)
		capture("permission-gate", "interrupt", 60, view, []event{{At: 12, Name: "allow", Fn: allowed}, {At: 30, Name: "revoke", Fn: func() { status.Set(permissiongate.Asking) }}}, false)
		capture("permission-gate", "reduced-no-preference", 48, view, []event{{At: 12, Name: "tick risky", Fn: tick}, {At: 30, Name: "allow", Fn: allowed}}, false)
		capture("permission-gate", "reduced-reduce", 48, view, []event{{At: 12, Name: "tick risky", Fn: tick}, {At: 30, Name: "allow", Fn: allowed}}, true)
	}

	// ---- plan review: phase, step states, edit and skip ----
	{
		steps := ui.NewSignalFunc([]planreview.Step{
			{ID: "s0", Text: "Read the pricing frames and the brand tokens"},
			{ID: "s1", Text: "Compare against the three competitor pages"},
			{ID: "s2", Text: "Simplify the plan cards to one CTA each"},
		}, planreview.SameSteps)
		phase := ui.NewSignal(planreview.Review)
		view := func() {
			stage(th, func() {
				planreview.New(th, planreview.Props{Title: "Plan: redesign the pricing page", Live: &planreview.Live{Steps: steps, Phase: phase}})
			})
		}
		run := func() { steps.Set([]planreview.Step{{ID: "s0", Text: "Read the pricing frames and the brand tokens", State: planreview.Run, Detail: "Reading"}, {ID: "s1", Text: "Compare against the three competitor pages"}, {ID: "s2", Text: "Simplify the plan cards to one CTA each"}}) }
		retry := func() { steps.Set([]planreview.Step{{ID: "s0", Text: "Read the pricing frames and the brand tokens", State: planreview.Done, Detail: "6 frames read"}, {ID: "s1", Text: "Compare against the three competitor pages", State: planreview.Retry, Detail: "Rate limited"}, {ID: "s2", Text: "Simplify the plan cards to one CTA each"}}) }
		finish := func() { steps.Set([]planreview.Step{{ID: "s0", Text: "Read the pricing frames and the brand tokens", State: planreview.Done, Detail: "6 frames read"}, {ID: "s1", Text: "Compare against the three competitor pages", State: planreview.Done, Detail: "3 pages compared"}, {ID: "s2", Text: "Simplify the plan cards to one CTA each", State: planreview.Done, Detail: "Done as you wrote it"}}) }
		skip := func() { steps.Set([]planreview.Step{{ID: "s0", Text: "Read the pricing frames and the brand tokens", Skipped: true}, {ID: "s1", Text: "Compare against the three competitor pages"}, {ID: "s2", Text: "Simplify the plan cards to one CTA each"}}) }
		capture("plan-review", "hover-press", 48, view, []event{{At: 12, Name: "hover", Fn: click("Approve plan")}}, false)
		capture("plan-review", "focus", 48, view, []event{{At: 12, Name: "focus", Fn: focus("Step 1")}}, false)
		capture("plan-review", "step-states", 72, view, []event{{At: 10, Name: "run", Fn: run}, {At: 30, Name: "retry", Fn: retry}, {At: 52, Name: "done", Fn: finish}}, false)
		capture("plan-review", "edit-skip", 60, view, []event{{At: 12, Name: "skip", Fn: skip}, {At: 36, Name: "include", Fn: func() { steps.Set([]planreview.Step{{ID: "s0", Text: "Read the pricing frames and the brand tokens"}, {ID: "s1", Text: "Compare against the three competitor pages"}, {ID: "s2", Text: "Simplify the plan cards to one CTA each"}}) }}}, false)
		capture("plan-review", "phase-loop", 72, view, []event{{At: 10, Name: "running", Fn: func() { phase.Set(planreview.Running) }}, {At: 36, Name: "done", Fn: func() { phase.Set(planreview.DoneP) }}, {At: 56, Name: "review", Fn: func() { phase.Set(planreview.Review) }}}, false)
		capture("plan-review", "interrupt", 60, view, []event{{At: 10, Name: "running", Fn: func() { phase.Set(planreview.Running) }}, {At: 30, Name: "stop", Fn: func() { phase.Set(planreview.DoneP) }}}, false)
		capture("plan-review", "reduced-no-preference", 48, view, []event{{At: 12, Name: "run", Fn: run}, {At: 30, Name: "retry", Fn: retry}}, false)
		capture("plan-review", "reduced-reduce", 48, view, []event{{At: 12, Name: "run", Fn: run}, {At: 30, Name: "retry", Fn: retry}}, true)
	}
}
