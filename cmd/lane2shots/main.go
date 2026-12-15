// Command lane2shots renders lane-2 components offscreen at 1440x900 and
// records their native motion frames. No display capture is involved.
package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"image"
	"image/png"
	"os"
	"os/exec"
	"path/filepath"
	"time"

	answeractionbar "github.com/czn574775237/mygo-designme/components/answer-action-bar"
	attachmenttray "github.com/czn574775237/mygo-designme/components/attachment-tray"
	"github.com/czn574775237/mygo-designme/fonts"
	responseversions "github.com/czn574775237/mygo-designme/components/response-versions"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

var demos = map[string]func(tokens.Theme){
	"attachment-tray":   func(t tokens.Theme) { attachmenttray.New(t, attachmenttray.StageProps(t)) },
	"answer-action-bar": func(t tokens.Theme) { answeractionbar.New(t, answeractionbar.StageProps(t)) },
	"response-versions": func(t tokens.Theme) { responseversions.New(t, responseversions.StageProps(t)) },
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

func render(name string, style tokens.Style, mode tokens.Mode) *image.RGBA {
	t := tokens.Resolve(style, mode)
	return ui.Render(func() { stage(t, func() { demos[name](t) }) }, 1440, 900, 1)
}

func writeUploadProof(out string) {
	dir := filepath.Join(out, "attachment-tray")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		panic(err)
	}
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			t := tokens.Resolve(style, mode)
			img := ui.Render(func() { stage(t, func() { attachmenttray.GalleryDemoUploading(t) }) }, 1440, 900, 1)
			path := filepath.Join(dir, fmt.Sprintf("uploading-%s-%s.png", style, mode))
			f, err := os.Create(path)
			if err != nil {
				panic(err)
			}
			if err := png.Encode(f, img); err != nil {
				panic(err)
			}
			f.Close()
			fmt.Println("wrote", path)
		}
	}
}
func writeShots(out string) {
	for _, name := range []string{"attachment-tray", "answer-action-bar", "response-versions"} {
		if err := os.MkdirAll(filepath.Join(out, name), 0o755); err != nil {
			panic(err)
		}
	}
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			for _, name := range []string{"attachment-tray", "answer-action-bar", "response-versions"} {
				path := filepath.Join(out, name, fmt.Sprintf("%s-%s.png", style, mode))
				f, err := os.Create(path)
				if err != nil {
					panic(err)
				}
				if err := png.Encode(f, render(name, style, mode)); err != nil {
					panic(err)
				}
				f.Close()
				fmt.Println("wrote", path)
			}
		}
	}
}

type event struct {
	At     int
	Action string
	Fn     func(*ui.Tester)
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

func scenarios(name string) []struct {
	name   string
	events []event
} {
	common := []struct {
		name   string
		events []event
	}{
		{"hover-press", []event{{10, "hover Copy", func(tt *ui.Tester) { tt.Hover("Copy") }}, {22, "press Copy", func(tt *ui.Tester) { tt.Click("Copy") }}}},
		{"focus", []event{{10, "focus Copy", func(tt *ui.Tester) { tt.Focus("Copy") }}}},
	}
	switch name {
	case "attachment-tray":
		return append(common,
			struct {
				name   string
				events []event
			}{"enter-exit", []event{{6, "add sample files", func(tt *ui.Tester) { tt.Click("add sample files") }}, {30, "remove first file", func(tt *ui.Tester) { tt.Click("Remove brief.pdf") }}}},
			struct {
				name   string
				events []event
			}{"state-loop", []event{{6, "add sample files", func(tt *ui.Tester) { tt.Click("add sample files") }}, {24, "remove second file", func(tt *ui.Tester) { tt.Click("Remove Pricing.fig") }}}},
			struct {
				name   string
				events []event
			}{"interrupt", []event{{6, "add sample files", func(tt *ui.Tester) { tt.Click("add sample files") }}, {12, "remove all", func(tt *ui.Tester) {
				tt.Click("Remove brief.pdf")
				tt.Click("Remove Pricing.fig")
				tt.Click("Remove signups.csv")
			}}}},
		)
	default:
		next := event{8, "next version", func(tt *ui.Tester) { tt.Click("Next version") }}
		reg := func(at int) event {
			return event{at, "regenerate", func(tt *ui.Tester) { tt.Click("Regenerate") }}
		}
		return append(common,
			struct {
				name   string
				events []event
			}{"collapse", []event{{8, "regenerate", func(tt *ui.Tester) { tt.Click("Regenerate") }}, {26, "previous version", func(tt *ui.Tester) { tt.Click("Previous version") }}}},
			struct {
				name   string
				events []event
			}{"enter-exit", []event{reg(8), next}},
			struct {
				name   string
				events []event
			}{"state-loop", []event{next, reg(22), {34, "previous version", func(tt *ui.Tester) { tt.Click("Previous version") }}}},
			struct {
				name   string
				events []event
			}{"interrupt", []event{reg(6), {10, "previous version", func(tt *ui.Tester) { tt.Click("Previous version") }}, reg(18)}},
		)
	}
}

func writeMotion() {
	const frames = 48
	for _, name := range []string{"attachment-tray", "answer-action-bar", "response-versions"} {
		for _, sc := range scenarios(name) {
			capture(name, sc.name, frames, sc.events, false)
			if sc.name == "hover-press" {
				capture(name, "reduced-no-preference", frames, sc.events, false)
				capture(name, "reduced-reduce", frames, sc.events, true)
			}
		}
	}
}

func capture(name, scenario string, frames int, events []event, reduce bool) {
	dir := filepath.Join("proof/motion/native", name, scenario, "frames")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		panic(err)
	}
	t := tokens.Resolve(tokens.Soft, tokens.Light)
	view := func() { stage(t, func() { demos[name](t) }) }
	var tt *ui.Tester
	if reduce {
		tt = ui.NewTesterWith(view, 1440, 900, ui.TesterOptions{ReduceMotion: true})
	} else {
		tt = ui.NewTester(view, 1440, 900)
	}
	defer tt.Close()
	tt.Frame()
	var actions []string
	for i := 0; i < frames; i++ {
		for _, ev := range events {
			if ev.At == i {
				ev.Fn(tt)
				actions = append(actions, ev.Action)
			}
		}
		tt.Frame()
		f, err := os.Create(filepath.Join(dir, fmt.Sprintf("frame-%03d.png", i)))
		if err != nil {
			panic(err)
		}
		if err := png.Encode(f, tt.Image()); err != nil {
			panic(err)
		}
		f.Close()
	}
	base := filepath.Join("proof/motion/native", name, scenario)
	run("ffmpeg", "-y", "-loglevel", "error", "-framerate", "60", "-i", filepath.Join(dir, "frame-%03d.png"),
		"-c:v", "libx264", "-pix_fmt", "yuv420p", filepath.Join(base, "video.mp4"))
	run("ffmpeg", "-y", "-loglevel", "error", "-framerate", "60", "-i", filepath.Join(dir, "frame-%03d.png"),
		"-vf", "select='not(mod(n,8))',scale=240:150,tile=6x1", "-frames:v", "1", filepath.Join(base, "strip.png"))
	tm := timing{Component: name, Scenario: scenario, Source: "github.com/czn574775237/mygo-designme native MyGo UI, beta.12",
		FrameRate: 60, FrameCount: frames, DurationMs: frames * 1000 / 60, Actions: actions,
		ReduceMotion: reduce, CapturedAt: time.Now().UTC().Format(time.RFC3339)}
	b, _ := json.MarshalIndent(tm, "", "  ")
	os.WriteFile(filepath.Join(base, "timing.json"), append(b, '\n'), 0o644)
	fmt.Println("captured", name, scenario)
}

func run(bin string, args ...string) {
	c := exec.Command(bin, args...)
	if out, err := c.CombinedOutput(); err != nil {
		panic(fmt.Sprintf("%s: %v: %s", bin, err, out))
	}
}

func main() {
	shots := flag.Bool("shots", false, "export the 18 static frames")
	uploadproof := flag.Bool("uploadproof", false, "export the six attachment-tray upload-state frames")
	motion := flag.Bool("motion", false, "record native motion frames")
	out := flag.String("out", "shots", "static shot directory")
	flag.Parse()
	if err := fonts.Register(); err != nil {
		panic(err)
	}
	if *shots {
		writeShots(*out)
	}
	if *uploadproof {
		writeUploadProof(*out)
	}
	if *motion {
		writeMotion()
	}
}
