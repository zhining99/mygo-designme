// Package fontaudit hard-asserts per-node font weight on the real lane-2
// gallery demos. It follows the E0 gate: ink and mean painted pixels per
// scanline, not advance width, with core-ink at 190/255 and the strict
// face check at 220/255.
package fontaudit

import (
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"image"
	"os"
	"path/filepath"
	"testing"

	answeractionbar "github.com/czn574775237/mygo-designme/components/answer-action-bar"
	attachmenttray "github.com/czn574775237/mygo-designme/components/attachment-tray"
	"github.com/czn574775237/mygo-designme/fonts"
	responseversions "github.com/czn574775237/mygo-designme/components/response-versions"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

const (
	interRegularSHA = "86bd5fe17e4939969fa3825a668dc549ce108a07181bd47bac6450449b7fab42"
	interMediumSHA  = "d36fa1a845ad14fb3de42c9f080b894a6fcd06f95b598e6185f5e4e39dc414db"
)

func sha256File(t *testing.T, path string) string {
	t.Helper()
	b, err := os.ReadFile(filepath.Join("..", "..", path))
	if err != nil {
		t.Fatal(err)
	}
	sum := sha256.Sum256(b)
	return hex.EncodeToString(sum[:])
}

// TestLane2FontFaces pins the bundled outlines and the weight-to-face
// selection. A different Inter build or a fallback family is a hard fail.
func TestLane2FontFaces(t *testing.T) {
	if err := fonts.Register(); err != nil {
		t.Fatal(err)
	}
	if got := sha256File(t, "fonts/Inter-Regular.ttf"); got != interRegularSHA {
		t.Fatalf("Inter-Regular.ttf outline hash = %s, want %s", got, interRegularSHA)
	}
	if got := sha256File(t, "fonts/Inter-Medium.ttf"); got != interMediumSHA {
		t.Fatalf("Inter-Medium.ttf outline hash = %s, want %s", got, interMediumSHA)
	}
	color := s.Hex("#6a6a6a")
	regular := isolated("2 / 2", 12, 1.5, 400, color, 220, ui.Rect{})
	medium := isolated("2 / 2", 12, 1.5, 500, color, 220, ui.Rect{})
	if !(regular.ink < medium.ink && regular.avgStroke < medium.avgStroke) {
		t.Fatalf("weight selection: 400 ink/avg %d/%.2f, 500 %d/%.2f; faces not distinct",
			regular.ink, regular.avgStroke, medium.ink, medium.avgStroke)
	}
}

type metric struct {
	ink       int
	avgStroke float32
}

// coreInk counts pixels darker than threshold in a rect and derives the
// mean painted pixels per scanline over the ink's own height.
func coreInk(img *image.RGBA, rect image.Rectangle, threshold uint8) metric {
	ink, minY, maxY := 0, 1<<30, -1
	for y := rect.Min.Y; y < rect.Max.Y && y < img.Bounds().Dy(); y++ {
		for x := rect.Min.X; x < rect.Max.X && x < img.Bounds().Dx(); x++ {
			r, _, _, _ := img.RGBAAt(x, y).RGBA()
			if uint8(r>>8) < threshold {
				ink++
				if y < minY {
					minY = y
				}
				if y > maxY {
					maxY = y
				}
			}
		}
	}
	m := metric{ink: ink}
	if maxY >= minY {
		m.avgStroke = float32(ink) / float32(maxY-minY+1)
	}
	return m
}

// bgOf is the color a node's text sits on: the modal pixel inside its rect,
// since an ink threshold counts fringes against the background's own
// lightness (text on #f2f2f2 keeps ~25% more pixels under 190 than the same
// text on #ffffff).
func bgOf(img *image.RGBA, rect image.Rectangle) s.Color {
	counts := map[uint32]int{}
	best, bestN := uint32(0), 0
	for y := rect.Min.Y; y < rect.Max.Y && y < img.Bounds().Dy(); y++ {
		for x := rect.Min.X; x < rect.Max.X && x < img.Bounds().Dx(); x++ {
			r, g, b, _ := img.RGBAAt(x, y).RGBA()
			key := r>>8<<16 | g>>8<<8 | b>>8
			counts[key]++
			if counts[key] > bestN {
				best, bestN = key, counts[key]
			}
		}
	}
	return s.RGB(uint8(best>>16), uint8(best>>8&0xff), uint8(best&0xff))
}

func rectOf(r ui.Rect) image.Rectangle {
	return image.Rect(int(r.X), int(r.Y), int(r.X+r.W), int(r.Y+r.H))
}

func diff(a, b float32) float32 {
	if b == 0 {
		return 0
	}
	d := (a - b) / b
	if d < 0 {
		return -d
	}
	return d
}

type node struct {
	component, text, source string
	size, lineHeight        float32
	weight                  int
	color                   func(tokens.Theme) s.Color
	demo                    func(tokens.Theme)
}

func softTheme() tokens.Theme { return tokens.Resolve(tokens.Soft, tokens.Light) }

func stage(t tokens.Theme, inner func()) {
	ui.Box().Style(s.Of(
		s.Width(s.Fill), s.Height(s.Fill), s.Background(t.Page),
		s.Font(t.Sans), s.FontSize(14), s.TextColor(t.FG),
		s.Align(s.Center), s.Justify(s.Center),
	)).Children(func() {
		ui.Box().Style(s.Of(s.Width(440), s.Align(s.Center))).Children(func() { inner() })
	})
}

// isolatedBox renders one text at one size/weight/color/line-height at the
// same subpixel origin as the real node: at an integer origin alone, the
// rasterizer hints glyphs the real fractional one draws unfitted, which
// moved ink by up to a quarter at 190 while the face was the same.
func isolatedBox(text string, size, lineHeight float32, weight int, color, bg s.Color, threshold uint8, at ui.Rect) (ui.Rect, metric) {
	tt := ui.NewTester(func() {
		ui.Box().Style(s.Of(s.Width(1440), s.Height(900), s.Background(bg), s.PaddingLeft(at.X), s.PaddingTop(at.Y))).Children(func() {
			ui.Text(text).Style(s.Font("Inter"), s.FontSize(size), s.LineHeight(lineHeight),
				s.FontWeight(weight), s.TextColor(color))
		})
	}, 1440, 900)
	defer tt.Close()
	tt.Frame()
	r, ok := tt.Find(text)
	if !ok {
		panic("fontaudit: isolated text not found: " + text)
	}
	return r, coreInk(tt.Image(), rectOf(r), threshold)
}

func isolatedBg(text string, size, lineHeight float32, weight int, color, bg s.Color, threshold uint8, at ui.Rect) metric {
	_, m := isolatedBox(text, size, lineHeight, weight, color, bg, threshold, at)
	return m
}

func isolated(text string, size, lineHeight float32, weight int, color s.Color, threshold uint8, at ui.Rect) metric {
	_, m := isolatedBox(text, size, lineHeight, weight, color, s.RGB(255, 255, 255), threshold, at)
	return m
}

func TestLane2NodeFontWeights(t *testing.T) {
	if err := fonts.Register(); err != nil {
		t.Fatal(err)
	}
	th := softTheme()
	fg := func(t tokens.Theme) s.Color { return t.FG }
	muted := func(t tokens.Theme) s.Color { return t.Muted }
	accent := func(t tokens.Theme) s.Color { return t.AccentFG }
	nodes := []node{
		{"attachment-tray", "Drop files here", "attachment-tray.css:8", 13.5, 1.5, 500, fg, attachmenttray.GalleryDemo},
		{"attachment-tray", "add sample files", "attachment-tray.css:34", 13.5, 1.5, 500, accent, attachmenttray.GalleryDemo},
		{"attachment-tray", "brief.pdf", "attachment-tray.css:40", 13, 1.5, 400, fg, attachmenttray.GalleryDemo},
		{"attachment-tray", "2.4 MB · 12 pages", "attachment-tray.css:42", 12, 1.5, 400, muted, attachmenttray.GalleryDemo},
		{"attachment-tray", "The agent can read 3 files now", "attachment-tray.css:55", 12.5, 1.5, 400, muted, attachmenttray.GalleryDemo},
		{"answer-action-bar", "How much do people save on the yearly Pro plan?", "designme.css:280", 14, 1.45, 400, fg, answeractionbar.GalleryDemo},
		{"answer-action-bar", "Pro", "designme.css:281", 14, 1.65, 400, fg, answeractionbar.GalleryDemo},
		{"answer-action-bar", "2 / 2", "answer-action-bar.css:40", 12, 1.5, 400, muted, answeractionbar.GalleryDemo},
		{"answer-action-bar", "Sonnet 5.5 · 4.8s", "answer-action-bar.css:51", 12, 1.5, 400, muted, answeractionbar.GalleryDemo},
		{"answer-action-bar", "Fixes the saving: 21%, not 15%", "answer-action-bar.css:62", 12.5, 1.5, 400, muted, answeractionbar.GalleryDemo},
		{"response-versions", "Write a headline for the pricing page", "designme.css:280", 14, 1.45, 400, fg, responseversions.GalleryDemo},
		{"response-versions", "One", "designme.css:281", 14, 1.65, 400, fg, responseversions.GalleryDemo},
		{"response-versions", "2 / 2", "response-versions.css:26", 12, 1.5, 400, muted, responseversions.GalleryDemo},
	}
	// One real demo render per component: every node is measured from that
	// same frame, not from a synthetic text-only tester.
	actual := map[string]*ui.Tester{}
	for _, n := range nodes {
		if _, ok := actual[n.component]; ok {
			continue
		}
		tt := ui.NewTester(func() { stage(th, func() { n.demo(th) }) }, 1440, 900)
		tt.Frame()
		actual[n.component] = tt
	}
	defer func() {
		for _, tt := range actual {
			tt.Close()
		}
	}()

	// State consistency: the same settled demo text that produced the
	// upstream baselines must be present in the real native demo frame.
	stateTexts := map[string][]string{
		"attachment-tray":   {"Drop files here", "brief.pdf", "Pricing.fig", "signups.csv", "The agent can read 3 files now"},
		"answer-action-bar": {"How much do people save on the yearly Pro plan?", "2 / 2", "Sonnet 5.5 · 4.8s", "Fixes the saving: 21%, not 15%"},
		"response-versions": {"Write a headline for the pricing page", "2 / 2"},
	}
	for component, texts := range stateTexts {
		for _, text := range texts {
			if !actual[component].HasText(text) {
				t.Fatalf("%s: settled state lost %q among %q", component, text, actual[component].Texts())
			}
		}
	}

	fmt.Println("| Component | Node | CSS source | Size / weight | 190 core ink: actual / isolated 400/500 | Δink / Δavg | 220 strict: actual / isolated same weight | Δink / Δavg | 220 vs other weight |")
	fmt.Println("| --- | --- | --- | --- | --- | --- | --- | --- | --- |")
	for _, n := range nodes {
		tt := actual[n.component]
		r, ok := tt.Find(n.text)
		if !ok {
			t.Fatalf("%s / %q: node not found in GalleryDemo", n.component, n.text)
		}
		core := coreInk(tt.Image(), rectOf(r), 190)
		strict := coreInk(tt.Image(), rectOf(r), 220)
		bg := bgOf(tt.Image(), rectOf(r))
		isoBox, isoCore := isolatedBox(n.text, n.size, n.lineHeight, n.weight, n.color(th), bg, 190, r)
		if dh := r.H - isoBox.H; dh > 2.5 || dh < -2.5 {
			t.Errorf("%s / %q: layout height %.2f differs from isolated %.2f at the same size/weight",
				n.component, n.text, r.H, isoBox.H)
		}
		isoStrict := isolatedBg(n.text, n.size, n.lineHeight, n.weight, n.color(th), bg, 220, r)
		other := 400
		if n.weight == 400 {
			other = 500
		}
		isoOther := isolatedBg(n.text, n.size, n.lineHeight, other, n.color(th), bg, 220, r)
		dInk := diff(float32(core.ink), float32(isoCore.ink))
		dAvg := diff(core.avgStroke, isoCore.avgStroke)
		sInk := diff(float32(strict.ink), float32(isoStrict.ink))
		sAvg := diff(strict.avgStroke, isoStrict.avgStroke)
		oInk := diff(float32(strict.ink), float32(isoOther.ink))
		oAvg := diff(strict.avgStroke, isoOther.avgStroke)
		fmt.Printf("| %s | %s | %s | %.1f / %d | %d / %d | %+.1f%% / %+.1f%% | %d / %d | %+.1f%% / %+.1f%% | vs %d: %+.1f%% / %+.1f%% |\n",
			n.component, n.text, n.source, n.size, n.weight,
			core.ink, isoCore.ink, 100*dInk, 100*dAvg,
			strict.ink, isoStrict.ink, 100*sInk, 100*sAvg,
			other, 100*oInk, 100*oAvg)
		if dInk > 0.15 || dAvg > 0.15 {
			t.Errorf("%s / %q: core-ink ink %d vs isolated %d (%.1f%%), avg %.2f vs %.2f (%.1f%%); both must be within 15%%",
				n.component, n.text, core.ink, isoCore.ink, 100*dInk, core.avgStroke, isoCore.avgStroke, 100*dAvg)
		}
		if sInk > 0.15 || sAvg > 0.15 {
			t.Errorf("%s / %q: strict ink %d vs isolated %d (%.1f%%), avg %.2f vs %.2f (%.1f%%); face not proven",
				n.component, n.text, strict.ink, isoStrict.ink, 100*sInk, strict.avgStroke, isoStrict.avgStroke, 100*sAvg)
		}
	}
}
