// Package lane1shots renders the lane 1 gallery demos offscreen at 1440×900.
// It mirrors the frozen galleryshots exporter but uses this lane's own
// GalleryDemo functions, so the shared registry stays untouched.
package lane1shots

import (
	"fmt"
	"image"
	"image/png"
	"os"
	"path/filepath"

	"github.com/czn574775237/mygo-designme/components/approval-queue"
	"github.com/czn574775237/mygo-designme/components/permission-gate"
	"github.com/czn574775237/mygo-designme/components/plan-review"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Components are the lane 1 gallery demos, in report order.
var Components = []string{"approval-queue", "permission-gate", "plan-review"}

// Demo builds one component's settled upstream state.
func Demo(t tokens.Theme, name string) {
	switch name {
	case "approval-queue":
		approvalqueue.New(t, approvalqueue.StageProps(t))
	case "permission-gate":
		permissiongate.New(t, permissiongate.StageProps(t))
	case "plan-review":
		planreview.New(t, planreview.StageProps(t))
	default:
		panic("lane1shots: unknown component " + name)
	}
}

// ShotView is the 1440×900 page with a centred 440px stage, matching the
// upstream capture tool's stage-only baseline.
func ShotView(style tokens.Style, mode tokens.Mode, name string) func() {
	t := tokens.Resolve(style, mode)
	return func() {
		ui.Box().Style(s.Of(
			s.Width(s.Fill), s.Height(s.Fill), s.Background(t.Page),
			s.Font(t.Sans), s.FontSize(14), s.TextColor(t.FG),
			s.Align(s.Center), s.Justify(s.Center),
		)).Children(func() {
			ui.Box().Style(s.Of(s.Width(440), s.Align(s.Center))).Children(func() {
				Demo(t, name)
			})
		})
	}
}

// Render paints one 1440×900 frame offscreen.
func Render(style tokens.Style, mode tokens.Mode, name string) *image.RGBA {
	return ui.Render(ShotView(style, mode, name), 1440, 900, 1)
}

// WriteShots writes all 18 combinations under outDir.
func WriteShots(outDir string) error {
	for _, name := range Components {
		if err := os.MkdirAll(filepath.Join(outDir, name), 0o755); err != nil {
			return err
		}
	}
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			for _, name := range Components {
				img := Render(style, mode, name)
				path := filepath.Join(outDir, name, fmt.Sprintf("%s-%s.png", style, mode))
				f, err := os.Create(path)
				if err != nil {
					return err
				}
				err = png.Encode(f, img)
				if cerr := f.Close(); err == nil {
					err = cerr
				}
				if err != nil {
					return fmt.Errorf("%s: %w", path, err)
				}
				fmt.Println("wrote", path)
			}
		}
	}
	return nil
}
