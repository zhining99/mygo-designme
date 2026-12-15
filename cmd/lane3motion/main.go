// Command lane3motion records native MyGo animation frames for the three
// lane-3 components. Each scenario gets a 60fps frame sequence, a 4x4 contact
// sheet, a 12fps mp4 and before/after frames, matching the lane-1 proof format.
package main

import (
	"fmt"
	"image/png"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"

	"github.com/czn574775237/mygo-designme/fonts"
	"github.com/czn574775237/mygo-designme/components/live-answer"
	"github.com/czn574775237/mygo-designme/components/parallel-agents"
	"github.com/czn574775237/mygo-designme/components/reasoning-trail"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

const outRoot = "proof/motion/native"

var tt *ui.Tester

type event struct {
	At   int
	Name string
	Fn   func()
}

func stage(t tokens.Theme, inner func()) {
	ui.Box().Style(s.Of(
		s.Width(s.Fill), s.Height(s.Fill), s.Background(t.Page),
		s.Font(t.Sans), s.FontSize(14), s.TextColor(t.FG),
		s.Align(s.Center), s.Justify(s.Center),
	)).Children(func() {
		ui.Box().Style(s.Of(s.Width(440), s.Align(s.Center))).Children(func() { inner() })
	})
}

func capture(component, scenario string, frames int, view func(), events []event, reduce bool) {
	dir := filepath.Join(outRoot, component, scenario)
	fd := filepath.Join(dir, "frames")
	if err := os.MkdirAll(fd, 0o755); err != nil {
		panic(err)
	}
	if reduce {
		tt = ui.NewTesterWith(view, 1440, 900, ui.TesterOptions{ReduceMotion: true})
	} else {
		tt = ui.NewTester(view, 1440, 900)
	}
	tt.Frame()
	for i := range frames {
		for _, ev := range events {
			if ev.At == i {
				ev.Fn()
			}
		}
		tt.Frame()
		f, err := os.Create(filepath.Join(fd, fmt.Sprintf("frame-%03d.png", i)))
		if err != nil {
			panic(err)
		}
		if err := png.Encode(f, tt.Image()); err != nil {
			panic(err)
		}
		f.Close()
	}
	before, _ := os.ReadFile(filepath.Join(fd, fmt.Sprintf("frame-%03d.png", frames*32/100)))
	after, _ := os.ReadFile(filepath.Join(fd, fmt.Sprintf("frame-%03d.png", frames*62/100)))
	if err := os.WriteFile(filepath.Join(fd, "failure-before.png"), before, 0o644); err != nil {
		panic(err)
	}
	if err := os.WriteFile(filepath.Join(fd, "failure-after.png"), after, 0o644); err != nil {
		panic(err)
	}
	run("ffmpeg", "-y", "-loglevel", "error", "-i", filepath.Join(fd, "frame-%03d.png"),
		"-vf", "select='not(mod(n,3))',scale=360:-1,tile=4x4", "-frames:v", "1", filepath.Join(dir, "strip.png"))
	run("ffmpeg", "-y", "-loglevel", "error", "-framerate", "60", "-i", filepath.Join(fd, "frame-%03d.png"),
		"-r", "12", "-pix_fmt", "yuv420p", filepath.Join(dir, "video.mp4"))
	fmt.Println("captured", component, scenario)
}

func run(bin string, args ...string) {
	if out, err := exec.Command(bin, args...).CombinedOutput(); err != nil {
		panic(fmt.Sprintf("%s: %v: %s", bin, err, out))
	}
}

func hover(label string) func() { return func() { _ = tt.Hover(label) } }
func press(label string) func() {
	return func() {
		r, ok := tt.Find(label)
		if ok {
			p := ui.Point{X: r.X + r.W/2, Y: r.Y + r.H/2}
			tt.Press(p, 0)
		}
	}
}
func release(label string) func() {
	return func() {
		r, ok := tt.Find(label)
		if ok {
			p := ui.Point{X: r.X + r.W/2, Y: r.Y + r.H/2}
			tt.Release(p)
		}
	}
}

func same[T any](a, b T) bool { return reflect.DeepEqual(a, b) }

func live(t tokens.Theme, name string) (func(), []event, bool) {
	p := liveanswer.StageProps(t)
	turn := liveanswer.AnswerTurn{
		Key: "0", Question: "Where are people dropping off in onboarding?", State: liveanswer.Answering,
		Text:     "Most people leave at the workspace step [1]. It asks for a team name before anyone has made anything [2].",
		Thoughts: []string{"Read the funnel for the last 30 days", "Matched the drop to the interview notes"}, ThoughtFor: 1,
	}
	var ev []event
	reduce := name == "reduced-motion"
	switch name {
	case "word-entrance":
		p.Live.Turns.Set([]liveanswer.AnswerTurn{{Key: "0", Question: turn.Question, State: liveanswer.Answering}})
		ev = append(ev, event{12, "words", func() { p.Live.Turns.Set([]liveanswer.AnswerTurn{turn}) }})
	case "follow-up-stagger", "reduced-motion":
		ev = append(ev, event{12, "follow-up", func() { p.OnFollowUp("Show the drop-off by device") }})
	case "shimmer":
		turn.State = liveanswer.Thinking
		p.Live.Turns.Set([]liveanswer.AnswerTurn{turn})
	case "hover-press":
		ev = append(ev, event{10, "hover", hover("Show the drop-off by device")},
			event{24, "press", press("Show the drop-off by device")},
			event{36, "release", release("Show the drop-off by device")})
	case "sources-fold":
		ev = append(ev, event{12, "hide sources", func() {
			all := append([]liveanswer.AnswerTurn(nil), p.Live.Turns.Get()...)
			all[0].Key = "1"
			all[0].Sources = nil
			p.Live.Turns.Set(all)
		}}, event{30, "show sources", func() {
			all := append([]liveanswer.AnswerTurn(nil), p.Live.Turns.Get()...)
			all[0].Key = "2"
			all[0].Sources = turn.Sources
			p.Live.Turns.Set(all)
		}})
	case "pin-redirect":
		ev = append(ev, event{12, "pin 1", func() { _ = tt.Click("Funnel data, last 30 days") }},
			event{30, "pin 2", func() { _ = tt.Click("Session notes from 8 interviews") }})
	}
	turn.Sources = []liveanswer.AnswerSource{{N: 1, Mark: "F", Color: "purple", Title: "Funnel data", Detail: "Amplitude, last 30 days"}, {N: 2, Mark: "N", Color: "blue", Title: "Session notes", Detail: "Notion, 8 interviews"}}
	return func() { stage(t, func() { liveanswer.New(t, p) }) }, ev, reduce
}

func trail(t tokens.Theme, name string) (func(), []event, bool) {
	p := reasoningtrail.StageProps(t)
	p.Live = &reasoningtrail.Live{
		Plan:  ui.NewSignalFunc(p.Plan, same[[]reasoningtrail.PlanStep]),
		Notes: ui.NewSignalFunc(p.Notes, same[[]string]), Sources: ui.NewSignalFunc(p.Sources, same[[]reasoningtrail.TrailSource]),
		Edits: ui.NewSignalFunc(p.Edits, same[[]reasoningtrail.Edit]), View: ui.NewSignal(p.DefaultView), Open: ui.NewSignal(true),
	}
	var ev []event
	reduce := name == "reduced-motion"
	switch name {
	case "header-fold":
		ev = append(ev, event{12, "fold", func() { p.Live.Open.Set(false) }}, event{30, "unfold", func() { p.Live.Open.Set(true) }})
	case "row-entrance":
		p.Live.Plan.Set(nil)
		ev = append(ev, event{12, "rows", func() { p.Live.Plan.Set(p.Plan) }})
	case "step-done":
		steps := append([]reasoningtrail.PlanStep(nil), p.Plan...)
		steps[3].State = reasoningtrail.StepNow
		p.Live.Plan.Set(steps)
		ev = append(ev, event{20, "done", func() { steps[3].State = reasoningtrail.StepDone; p.Live.Plan.Set(steps) }})
	case "view-switch", "reduced-motion":
		ev = append(ev, event{12, "notes", func() { p.Live.View.Set(reasoningtrail.ViewNotes) }},
			event{30, "sources", func() { p.Live.View.Set(reasoningtrail.ViewSources) }})
	case "reflow":
		ev = append(ev, event{12, "reflow", func() {
			steps := append([]reasoningtrail.PlanStep(nil), p.Plan...)
			steps[2], steps[3] = steps[3], steps[2]
			p.Live.Plan.Set(steps)
		}})
	case "interrupt":
		ev = append(ev, event{12, "notes", func() { p.Live.View.Set(reasoningtrail.ViewNotes) }},
			event{18, "edits", func() { p.Live.View.Set(reasoningtrail.ViewEdits) }})
	}
	return func() { stage(t, func() { reasoningtrail.New(t, p) }) }, ev, reduce
}

func agents(t tokens.Theme, name string) (func(), []event, bool) {
	p := parallelagents.StageProps(t)
	lanes := append([]parallelagents.AgentLane(nil), p.Lanes...)
	p.Live = &parallelagents.Live{
		Lanes: ui.NewSignalFunc(lanes, same[[]parallelagents.AgentLane]), Paused: ui.NewSignal(false),
		Seconds: ui.NewSignal(p.Seconds), Relayed: ui.NewSignalFunc([]string(nil), same[[]string]),
		Expanded: ui.NewSignalFunc([]string(nil), same[[]string]), Handoff: ui.NewSignal[*parallelagents.AgentHandoff](nil),
	}
	var ev []event
	reduce := name == "reduced-motion"
	switch name {
	case "badge-breathe", "step-sheen":
		lanes[0].Status = parallelagents.LaneWorking
		p.Live.Lanes.Set(lanes)
	case "badge-ping", "relay-draw", "handoff-fold":
		p.Live.Handoff.Set(&parallelagents.AgentHandoff{From: "researcher", To: "designer", What: "the brief"})
		ev = append(ev, event{12, "clear handoff", func() { p.Live.Handoff.Set(nil) }})
	case "pause-switch", "reduced-motion":
		lanes[0].Status = parallelagents.LaneWorking
		p.Live.Lanes.Set(lanes)
		ev = append(ev, event{12, "pause", func() { p.Live.Paused.Set(true) }},
			event{30, "resume", func() { p.Live.Paused.Set(false) }})
	case "log-fold":
		ev = append(ev, event{12, "expand", func() { p.Live.Expanded.Set([]string{"researcher"}) }},
			event{30, "fold", func() { p.Live.Expanded.Set(nil) }})
	}
	return func() { stage(t, func() { parallelagents.New(t, p) }) }, ev, reduce
}

func main() {
	if err := fonts.Register(); err != nil {
		panic(err)
	}
	t := tokens.Resolve(tokens.Soft, tokens.Light)
	scenarios := map[string]func(tokens.Theme, string) (func(), []event, bool){
		"live-answer":     live,
		"reasoning-trail": trail,
		"parallel-agents": agents,
	}
	for _, component := range []string{"live-answer", "reasoning-trail", "parallel-agents"} {
		dir := filepath.Join(outRoot, component)
		if err := os.MkdirAll(dir, 0o755); err != nil {
			panic(err)
		}
		entries, err := os.ReadDir(dir)
		if err != nil {
			panic(err)
		}
		for _, e := range entries {
			path := filepath.Join(dir, e.Name())
			if _, err := os.Stat(filepath.Join(path, "timing.json")); err != nil {
				continue
			}
			view, ev, reduce := scenarios[component](t, e.Name())
			capture(component, e.Name(), 48, view, ev, reduce)
		}
	}
}
