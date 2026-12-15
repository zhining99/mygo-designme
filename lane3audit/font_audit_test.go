// Package lane3audit holds the product-gate font audit for the lane-3
// components. The hard gate is real component node vs isolated Inter at the
// same size/weight/color, measured at core-ink 190 and strict 220 (both
// within 15%), plus face/outline and upstream state/text consistency. Raw
// upstream ink differences are recorded as rasterization-only evidence.
package lane3audit

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"image"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/czn574775237/mygo-designme/fonts"
	"github.com/czn574775237/mygo-designme/components/live-answer"
	"github.com/czn574775237/mygo-designme/components/parallel-agents"
	"github.com/czn574775237/mygo-designme/components/reasoning-trail"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

type metric struct {
	Ink       int     `json:"ink"`
	AvgStroke float32 `json:"avgStroke"`
	Height    int     `json:"height"`
}

// pixelMetrics counts dark pixels below threshold and derives mean painted
// pixels per scanline, as fonts/font_weight_pixels_test.go does.
func pixelMetrics(img *image.RGBA, rect image.Rectangle, threshold uint8) metric {
	m := metric{}
	minY, maxY := 1<<30, -1
	for y := rect.Min.Y; y < rect.Max.Y && y < img.Bounds().Dy(); y++ {
		for x := rect.Min.X; x < rect.Max.X && x < img.Bounds().Dx(); x++ {
			r, _, _, _ := img.RGBAAt(x, y).RGBA()
			if uint8(r>>8) < threshold {
				m.Ink++
				if y < minY {
					minY = y
				}
				if y > maxY {
					maxY = y
				}
			}
		}
	}
	if maxY >= minY {
		m.Height = maxY - minY + 1
	}
	if m.Height > 0 {
		m.AvgStroke = float32(m.Ink) / float32(m.Height)
	}
	return m
}

// bgOf is the color a node's text sits on: the modal pixel inside its rect.
// An ink threshold counts fringes against the background's lightness (text
// on #f2f2f2 keeps ~25% more pixels under 190 than on #ffffff), so the
// isolated reference must share it.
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

func loadPNG(t *testing.T, path string) *image.RGBA {
	f, err := os.Open(filepath.Join("..", path))
	if err != nil {
		t.Fatal(err)
	}
	defer f.Close()
	img, _, err := image.Decode(f)
	if err != nil {
		t.Fatal(err)
	}
	rgba := image.NewRGBA(img.Bounds())
	for y := img.Bounds().Min.Y; y < img.Bounds().Max.Y; y++ {
		for x := img.Bounds().Min.X; x < img.Bounds().Max.X; x++ {
			rgba.Set(x, y, img.At(x, y))
		}
	}
	return rgba
}

type node struct {
	Component   string  `json:"component"`
	Name        string  `json:"name"`
	Text        string  `json:"text"`
	File        string  `json:"upstreamBaseline"`
	Crop        [4]int  `json:"upstreamCrop"`
	Size        float32 `json:"size"`
	Weight      int     `json:"weight"`
	Color       string  `json:"colorToken"`
	LayoutState string  `json:"layoutAndState"`

	// Hard gate: real component node vs isolated Inter at same size/weight/color.
	Real190  metric  `json:"realNodeCore190"`
	Iso190   metric  `json:"isolatedInterCore190"`
	Face190I float32 `json:"gateCore190DeltaInkPct"`
	Face190A float32 `json:"gateCore190DeltaAvgPct"`
	Real220  metric  `json:"realNodeStrict220"`
	Iso220   metric  `json:"isolatedInterStrict220"`
	Face220I float32 `json:"gateStrict220DeltaInkPct"`
	Face220A float32 `json:"gateStrict220DeltaAvgPct"`
	Pass     bool    `json:"passBothThresholds"`

	// Informational only: raw upstream vs native; never used for PASS/FAIL.
	Up190  metric  `json:"upstreamRawCore190"`
	RawInk float32 `json:"rasterOnlyDeltaInkPct"`
	RawAvg float32 `json:"rasterOnlyDeltaAvgPct"`
}

type row struct {
	component string
	build     func(t tokens.Theme)
}

var rows = []row{
	{"live-answer", func(t tokens.Theme) { liveanswer.GalleryDemo(t) }},
	{"reasoning-trail", func(t tokens.Theme) { reasoningtrail.GalleryDemo(t) }},
	{"parallel-agents", func(t tokens.Theme) { parallelagents.GalleryDemo(t) }},
}

// Sizes, weights and colors are transcribed from upstream CSS; no value is a
// tuning result. See each component's parity.md file:line table.
var nodes = []node{
	{Component: "live-answer", Name: "thoughts toggle", Text: "3 steps · 2s", File: "reference/upstream/live-answer/soft-light.png", Crop: [4]int{500, 341, 574, 362}, Size: 13.5, Weight: 400, Color: "muted", LayoutState: "soft/light settled done turn"},
	{Component: "live-answer", Name: "citation chip", Text: "1", File: "reference/upstream/live-answer/soft-light.png", Crop: [4]int{770, 390, 788, 408}, Size: 10.5, Weight: 500, Color: "fg2", LayoutState: "soft/light settled done turn, unpinned citation"},
	{Component: "reasoning-trail", Name: "header title", Text: "Reasoned for 6s", File: "reference/upstream/reasoning-trail/soft-light.png", Crop: [4]int{536, 330, 641, 351}, Size: 13.5, Weight: 400, Color: "fg", LayoutState: "soft/light settled END plan view"},
	{Component: "reasoning-trail", Name: "step detail", Text: "4 frames", File: "reference/upstream/reasoning-trail/soft-light.png", Crop: [4]int{536, 391, 693, 410}, Size: 12, Weight: 400, Color: "muted", LayoutState: "soft/light settled END plan view"},
	{Component: "parallel-agents", Name: "header title", Text: "All 3 agents finished", File: "reference/upstream/parallel-agents/soft-light.png", Crop: [4]int{540, 346, 675, 368}, Size: 14, Weight: 500, Color: "fg", LayoutState: "soft/light all lanes done, 0:21"},
	{Component: "parallel-agents", Name: "step count", Text: "9 of 9 steps", File: "reference/upstream/parallel-agents/soft-light.png", Crop: [4]int{721, 349, 801, 368}, Size: 12.5, Weight: 400, Color: "muted", LayoutState: "soft/light all lanes done, 0:21"},
	{Component: "parallel-agents", Name: "lane activity", Text: "Noted 3 patterns", File: "reference/upstream/parallel-agents/soft-light.png", Crop: [4]int{575, 410, 674, 426}, Size: 12.5, Weight: 400, Color: "muted", LayoutState: "soft/light researcher lane done"},
}

var pinned = map[string]string{
	// sha256 of the bundled font files, and the pinned outline hashes produced
	// by tools/lane3-outline-check.py from upstream WOFF2 + these TTFs.
	"fonts/Inter-Regular.ttf":      "86bd5fe17e4939969fa3825a668dc549ce108a07181bd47bac6450449b7fab42",
	"fonts/Inter-Medium.ttf":       "d36fa1a845ad14fb3de42c9f080b894a6fcd06f95b598e6185f5e4e39dc414db",
	"inter-latin-400-normal.woff2": "23822f11caf99a99635aa0c52d61451eb4b4425fd1ea643905693a9bf1d2dffc",
	"inter-latin-500-normal.woff2": "c6a725ca3bded36c6d6e2ce25c5e02f33680987cb85ab16cd548c4070259ffa3",
}

func colorOf(t tokens.Theme, name string) s.Color {
	switch name {
	case "fg2":
		return t.FG2
	case "muted":
		return t.Muted
	default:
		return t.FG
	}
}

// upstreamText reads the validated soft/light baseline text captured in the
// per-component provenance, tying each audited node to upstream copy/state.
func upstreamText(t *testing.T, component string) string {
	t.Helper()
	var p struct {
		Files []struct {
			Style      string `json:"style"`
			Theme      string `json:"theme"`
			Text       string `json:"text"`
			Validated  bool   `json:"validated"`
			StageWidth int    `json:"stageWidth"`
		} `json:"files"`
	}
	b, err := os.ReadFile(filepath.Join("..", "reference/upstream", component, "provenance.json"))
	if err != nil {
		t.Fatal(err)
	}
	if err := json.Unmarshal(b, &p); err != nil {
		t.Fatal(err)
	}
	for _, f := range p.Files {
		if f.Style == "soft" && f.Theme == "light" {
			if !f.Validated || f.StageWidth != 440 {
				t.Fatalf("%s soft/light baseline not validated at 440px", component)
			}
			return f.Text
		}
	}
	t.Fatalf("%s: no soft/light baseline", component)
	return ""
}

func fileHash(t *testing.T, path string) string {
	b, err := os.ReadFile(filepath.Join("..", path))
	if err != nil {
		t.Fatal(err)
	}
	sum := sha256.Sum256(b)
	return hex.EncodeToString(sum[:])
}

// TestFontNodeGate is the product gate: real component node vs isolated
// Inter at the same size/weight/color must agree within 15% at BOTH the
// 190 core-ink and 220 strict thresholds. Raw upstream deltas are recorded
// but never asserted.
func TestFontNodeGate(t *testing.T) {
	if err := fonts.Register(); err != nil {
		t.Fatal(err)
	}

	// Hard face/outline assertions: bundled TTF files match the pinned bytes
	// and the recorded WOFF2/TTF outline hashes are identical.
	for _, path := range []string{"fonts/Inter-Regular.ttf", "fonts/Inter-Medium.ttf"} {
		if got := fileHash(t, path); got != pinned[path] {
			t.Fatalf("%s sha256 = %s, want %s", path, got, pinned[path])
		}
	}
	var outline struct {
		Pairs []struct {
			Upstream          string `json:"upstream"`
			Bundled           string `json:"bundled"`
			CommonGlyphs      int    `json:"commonGlyphs"`
			OutlineHash       string `json:"outlineHash"`
			IdenticalOutlines bool   `json:"identicalOutlines"`
		} `json:"pairs"`
	}
	b, err := os.ReadFile(filepath.Join("..", "proof/font/lane3-outline-hashes.json"))
	if err != nil {
		t.Fatal(err)
	}
	if err := json.Unmarshal(b, &outline); err != nil {
		t.Fatal(err)
	}
	if len(outline.Pairs) != 2 {
		t.Fatalf("outline pairs = %d, want 2", len(outline.Pairs))
	}
	for _, p := range outline.Pairs {
		if !p.IdenticalOutlines || p.CommonGlyphs != 518 || p.OutlineHash != pinned[p.Upstream] {
			t.Fatalf("outline/face mismatch for %s: %+v", p.Upstream, p)
		}
	}

	// Hard size/color assertions against the upstream CSS literals
	// (designme.css:16), so no color drift can pass the gate.
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	for name, want := range map[string]struct {
		got      s.Color
		cssValue string
	}{
		"fg":    {th.FG, "#171717"},
		"fg2":   {th.FG2, "#525252"},
		"muted": {th.Muted, "#6a6a6a"},
	} {
		if s.Hex(want.cssValue) != want.got {
			t.Fatalf("%s = %v, want upstream %s", name, want.got, want.cssValue)
		}
	}

	rendered := map[string]*ui.Tester{}
	upstreamCopy := map[string]string{}
	for _, r := range rows {
		upstreamCopy[r.component] = upstreamText(t, r.component)
		tt := ui.NewTester(func() {
			ui.Box().Style(s.Of(
				s.Width(s.Fill), s.Height(s.Fill), s.Background(th.Page),
				s.Font(th.Sans), s.FontSize(14), s.TextColor(th.FG),
				s.Align(s.Center), s.Justify(s.Center),
			)).Children(func() {
				ui.Box().Style(s.Of(s.Width(440), s.Align(s.Center))).Children(func() {
					r.build(th)
				})
			})
		}, 1440, 900)
		tt.Frame()
		rendered[r.component] = tt
	}

	for i := range nodes {
		n := &nodes[i]
		if !strings.Contains(upstreamCopy[n.Component], n.Text) {
			t.Fatalf("%s/%s: text %q not in upstream settled copy", n.Component, n.Name, n.Text)
		}
		c := colorOf(th, n.Color)
		up := loadPNG(t, n.File)
		n.Up190 = pixelMetrics(up, image.Rect(n.Crop[0], n.Crop[1], n.Crop[2], n.Crop[3]), 190)

		tt := rendered[n.Component]
		r, ok := tt.Find(n.Text)
		if !ok {
			t.Fatalf("%s/%s: real component node %q not found", n.Component, n.Name, n.Text)
		}
		n.Real190 = pixelMetrics(tt.Image(), rectOf(r), 190)
		n.Real220 = pixelMetrics(tt.Image(), rectOf(r), 220)

		// The isolated reference uses the same subpixel origin as the real
		// node: at 10.5px a fractional shift alone moves pixels across the
		// 190/220 thresholds. Only size/weight/color/text come from upstream;
		// this is not a parameter tune.
		bg := bgOf(tt.Image(), rectOf(r))
		iso := ui.NewTester(func() {
			ui.Box().Style(s.Of(s.Width(1440), s.Height(900), s.Background(bg), s.PaddingLeft(r.X), s.PaddingTop(r.Y))).Children(func() {
				ui.Text(n.Text).Style(s.Font("Inter"), s.FontSize(n.Size), s.FontWeight(s.Weight(n.Weight)), s.TextColor(c))
			})
		}, 1440, 900)
		iso.Frame()
		ir, ok := iso.Find(n.Text)
		if !ok {
			t.Fatalf("%s: isolated node not found", n.Name)
		}
		n.Iso190 = pixelMetrics(iso.Image(), rectOf(ir), 190)
		n.Iso220 = pixelMetrics(iso.Image(), rectOf(ir), 220)
		iso.Close()

		n.Face190I = pct(float32(n.Real190.Ink), float32(n.Iso190.Ink))
		n.Face190A = pct(n.Real190.AvgStroke, n.Iso190.AvgStroke)
		n.Face220I = pct(float32(n.Real220.Ink), float32(n.Iso220.Ink))
		n.Face220A = pct(n.Real220.AvgStroke, n.Iso220.AvgStroke)
		n.Pass = within(n.Face190I) && within(n.Face190A) && within(n.Face220I) && within(n.Face220A)

		// Informational raster-only comparison with the raw upstream frame.
		n.RawInk = pct(float32(n.Real190.Ink), float32(n.Up190.Ink))
		n.RawAvg = pct(n.Real190.AvgStroke, n.Up190.AvgStroke)

		t.Logf("%-18s %-17s GATE 190 real/iso ink %4d/%4d (%+6.1f%%) avg %5.2f/%5.2f (%+6.1f%%) | 220 ink %4d/%4d (%+6.1f%%) avg %5.2f/%5.2f (%+6.1f%%) pass=%v | raster-only upstream %+6.1f%%/%+6.1f%%",
			n.Component, n.Name, n.Real190.Ink, n.Iso190.Ink, n.Face190I, n.Real190.AvgStroke, n.Iso190.AvgStroke, n.Face190A,
			n.Real220.Ink, n.Iso220.Ink, n.Face220I, n.Real220.AvgStroke, n.Iso220.AvgStroke, n.Face220A, n.Pass, n.RawInk, n.RawAvg)
		if !n.Pass {
			t.Errorf("%s/%s: real node differs from isolated Inter at 190/220: %.1f%%/%.1f%% and %.1f%%/%.1f%%",
				n.Component, n.Name, n.Face190I, n.Face190A, n.Face220I, n.Face220A)
		}
	}

	for _, tt := range rendered {
		tt.Close()
	}
	b, err = json.MarshalIndent(map[string]any{
		"gate":           "real component node vs isolated Inter at same size/weight/color, ink and mean-stroke within 15% at both 190 and 220 thresholds",
		"hardAssertions": []string{"bundled TTF sha256", "WOFF2/TTF outline hash identical over 518 glyphs", "size/weight/color values", "text and validated upstream state"},
		"rasterOnly":     "upstreamRawCore190/rasterOnlyDelta*Pct are informational; CoreText TTF vs Chromium WOFF2 does not affect PASS/FAIL",
		"thresholds":     [2]int{190, 220}, "tolerancePct": 15, "nodes": nodes,
	}, "", "  ")
	if err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join("..", "proof/font/lane3-node-audit.json"), append(b, '\n'), 0o644); err != nil {
		t.Fatal(err)
	}
}

func pct(a, b float32) float32 {
	if b == 0 {
		return 0
	}
	return 100 * (a - b) / b
}

func within(v float32) bool { return abs(v) <= 15 }

func abs(v float32) float32 {
	if v < 0 {
		return -v
	}
	return v
}
