// Command lane3shots exports the lane-3 native 1440×900 stage-only baselines.
// It mirrors internal/galleryshots.ShotView without touching the frozen
// gallery registry: the staged component comes from each package's demo.go.
package main

import (
	"fmt"
	"image/png"
	"log"
	"os"
	"path/filepath"

	"github.com/czn574775237/mygo-designme/fonts"
	"github.com/czn574775237/mygo-designme/components/live-answer"
	"github.com/czn574775237/mygo-designme/components/parallel-agents"
	"github.com/czn574775237/mygo-designme/components/reasoning-trail"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

var components = []string{"live-answer", "reasoning-trail", "parallel-agents"}

func demo(t tokens.Theme, name string) {
	switch name {
	case "live-answer":
		liveanswer.New(t, liveanswer.StageProps(t))
	case "reasoning-trail":
		reasoningtrail.New(t, reasoningtrail.StageProps(t))
	case "parallel-agents":
		parallelagents.New(t, parallelagents.StageProps(t))
	default:
		log.Fatalf("unknown component %s", name)
	}
}

func view(t tokens.Theme, name string) func() {
	return func() {
		ui.Box().Style(s.Of(
			s.Width(s.Fill), s.Height(s.Fill), s.Background(t.Page),
			s.Font(t.Sans), s.FontSize(14), s.TextColor(t.FG),
			s.Align(s.Center), s.Justify(s.Center),
		)).Children(func() {
			ui.Box().Style(s.Of(s.Width(440), s.Align(s.Center))).Children(func() {
				demo(t, name)
			})
		})
	}
}

func main() {
	out := "shots"
	if len(os.Args) > 1 {
		out = os.Args[1]
	}
	if err := fonts.Register(); err != nil {
		log.Fatal(err)
	}
	for _, name := range components {
		if err := os.MkdirAll(filepath.Join(out, name), 0o755); err != nil {
			log.Fatal(err)
		}
	}
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			t := tokens.Resolve(style, mode)
			for _, name := range components {
				img := ui.Render(view(t, name), 1440, 900, 1)
				path := filepath.Join(out, name, fmt.Sprintf("%s-%s.png", style, mode))
				f, err := os.Create(path)
				if err != nil {
					log.Fatal(err)
				}
				err = png.Encode(f, img)
				if cerr := f.Close(); err == nil {
					err = cerr
				}
				if err != nil {
					log.Fatal(err)
				}
				fmt.Println("wrote", path)
			}
		}
	}
}
