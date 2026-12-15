package toast_test

import (
	"encoding/json"
	"fmt"
	"image"
	_ "image/png"
	"os"
	"path/filepath"
	"testing"

	"github.com/czn574775237/mygo-designme/components/terminal-stream"
	"github.com/czn574775237/mygo-designme/components/toast"
	"github.com/czn574775237/mygo-designme/components/toast-stack"
	"github.com/czn574775237/mygo-designme/fonts"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

type fontMetric struct {
	ink, height int
	avg         float32
}

// fontMetrics counts ink pixels in rect. A pixel is ink when it is darker
// than threshold on the red channel and within tol of the node's declared
// text color. The color mask keeps a tinted chip background out of the count
// while preserving E0's 190 core-ink and 220 strict cuts.
func fontMetrics(img *image.RGBA, rect image.Rectangle, threshold uint8, text s.Color, tol int32) fontMetric {
	m := fontMetric{}
	minY, maxY := 1<<30, -1
	tr, tg, tb := text.R, text.G, text.B
	for y := rect.Min.Y; y < rect.Max.Y && y < img.Bounds().Dy(); y++ {
		for x := rect.Min.X; x < rect.Max.X && x < img.Bounds().Dx(); x++ {
			r, g, b, _ := img.RGBAAt(x, y).RGBA()
			rr, gg, bb := int32(r>>8), int32(g>>8), int32(b>>8)
			if uint8(rr) >= threshold {
				continue
			}
			if abs32(rr-int32(tr)) > tol || abs32(gg-int32(tg)) > tol || abs32(bb-int32(tb)) > tol {
				continue
			}
			m.ink++
			if y < minY {
				minY = y
			}
			if y > maxY {
				maxY = y
			}
		}
	}
	if maxY >= minY {
		m.height = maxY - minY + 1
	}
	if m.height > 0 {
		m.avg = float32(m.ink) / float32(m.height)
	}
	return m
}

func abs32(v int32) int32 {
	if v < 0 {
		return -v
	}
	return v
}

func nodeRect(tt *ui.Tester, r ui.Rect) image.Rectangle {
	return image.Rect(int(r.X), int(r.Y), int(r.X+r.W), int(r.Y+r.H))
}

func lane4PNG(t *testing.T, path string) *image.RGBA {
	f, err := os.Open(filepath.Join("..", "..", path))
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

type auditNode struct {
	component, name, text, file string
	rect                        image.Rectangle
	size                        float32
	weight                      int
	color                       s.Color
	view                        func(tokens.Theme) func()
}

func diff(a, b fontMetric) (float32, float32) {
	if b.ink == 0 || b.avg == 0 {
		return 0, 0
	}
	di := float32(a.ink-b.ink) / float32(b.ink)
	da := (a.avg - b.avg) / b.avg
	if di < 0 {
		di = -di
	}
	if da < 0 {
		da = -da
	}
	return di, da
}

func pct(a, b float32, ai, bi int) float32 {
	if bi == 0 {
		return 0
	}
	return 100 * (a - b) / max(float32(bi), 1)
}

func max(a, b float32) float32 {
	if a > b {
		return a
	}
	return b
}

// TestLane4FontAudit applies the product's gate: a real component node must
// match an isolated Inter render at the same size/weight/color at both the
// 190 core-ink and 220 strict cuts (±15%). Upstream raw ink is reported as
// raster-only evidence, never as a pass/fail criterion. Face/outline hash
// consistency and the upstream size/weight/color/text table are hard facts.
func TestLane4FontAudit(t *testing.T) {
	if err := fonts.Register(); err != nil {
		t.Fatal(err)
	}
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	nodes := []auditNode{
		{"toast", "title", "Slide 7 doesn’t match", "reference/upstream/toast/soft-light.png", image.Rect(545, 405, 755, 416), 13, th.WeightMedium, th.FG, toast.StageDemo},
		{"toast", "description", "The sheet says 41k, not 14k", "reference/upstream/toast/soft-light.png", image.Rect(548, 423, 782, 434), 12, th.WeightRegular, th.Muted, toast.StageDemo},
		{"toast", "Skip button", "Skip", "reference/upstream/toast/soft-light.png", image.Rect(769, 473, 807, 501), 12.5, th.WeightMedium, th.FG, toast.StageDemo},
		{"toast-stack", "top title", "12 slides ready", "reference/upstream/toast-stack/soft-light.png", image.Rect(622, 313, 713, 325), 13, th.WeightMedium, th.FG, toaststack.StageDemo},
		{"toast-stack", "top description", "Q3 planning deck", "reference/upstream/toast-stack/soft-light.png", image.Rect(622, 332, 822, 343), 12, th.WeightRegular, th.Muted, toaststack.StageDemo},
		{"toast-stack", "Undo button", "Undo", "reference/upstream/toast-stack/soft-light.png", image.Rect(790, 380, 832, 409), 12.5, th.WeightMedium, th.FG, toaststack.StageDemo},
		{"toast-stack", "middle title", "Frames synced", "reference/upstream/toast-stack/soft-light.png", image.Rect(578, 452, 672, 464), 13, th.WeightMedium, th.FG, toaststack.StageDemo},
		{"toast-stack", "middle description", "6 frames from Pricing.fig", "reference/upstream/toast-stack/soft-light.png", image.Rect(578, 469, 854, 482), 12, th.WeightRegular, th.Muted, toaststack.StageDemo},
		{"toast-stack", "View diff button", "View diff", "reference/upstream/toast-stack/soft-light.png", image.Rect(831, 601, 882, 611), 12.5, th.WeightMedium, th.FG, toaststack.StageDemo},
		{"terminal-stream", "Passed tag", "Passed", "reference/upstream/terminal-stream/soft-light.png", image.Rect(646, 266, 687, 277), 12, th.WeightRegular, th.OK, terminalstream.StageDemo},
		{"terminal-stream", "Exit tag", "Exit 1", "reference/upstream/terminal-stream/soft-light.png", image.Rect(848, 399, 890, 410), 11.5, th.WeightMedium, th.Bad, terminalstream.StageDemo},
		{"terminal-stream", "fold button", "Show 3 more lines", "reference/upstream/terminal-stream/soft-light.png", image.Rect(558, 421, 663, 430), 12, th.WeightRegular, th.Muted, terminalstream.StageDemo},
		{"terminal-stream", "agent note", "The test expects whole dollars, but formatPrice always adds cents. Dropping them for round amounts.", "reference/upstream/terminal-stream/soft-light.png", image.Rect(540, 534, 924, 566), 12.5, th.WeightRegular, th.FG2, terminalstream.StageDemo},
		{"terminal-stream", "summary", "Ran 3 commands", "reference/upstream/terminal-stream/soft-light.png", image.Rect(541, 629, 646, 641), 13, th.WeightRegular, th.FG, func(t tokens.Theme) func() {
			return func() { terminalstream.GalleryDemo(t) }
		}},
	}

	// Hard fact: upstream WOFF2 and the bundled TTF have identical glyph
	// outlines for every face used here. The hashes are captured in the
	// proof file; a mismatch there invalidates the whole audit.
	var hashes struct {
		Pairs []struct {
			Label string `json:"label"`
			Match bool   `json:"match"`
		} `json:"pairs"`
	}
	hf, err := os.Open(filepath.Join("..", "..", "proof/font/lane4-outline-hashes.json"))
	if err != nil {
		t.Fatal(err)
	}
	if err := json.NewDecoder(hf).Decode(&hashes); err != nil {
		hf.Close()
		t.Fatal(err)
	}
	hf.Close()
	if len(hashes.Pairs) != 3 {
		t.Fatalf("outline hash proof has %d pairs, want 3", len(hashes.Pairs))
	}
	for _, p := range hashes.Pairs {
		if !p.Match {
			t.Errorf("outline hash mismatch for %s", p.Label)
		}
	}

	fmt.Println("| Component | Node | size/weight | Real 190 | Isolated 190 | Δ190 ink/avg | Real 220 | Isolated 220 | Δ220 ink/avg | Upstream raw 190 / 220 (raster-only) | Gate |")
	fmt.Println("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |")
	for _, n := range nodes {
		up := lane4PNG(t, n.file)
		up190 := fontMetrics(up, n.rect, 190, n.color, 60)
		up220 := fontMetrics(up, n.rect, 220, n.color, 60)
		tt := ui.NewTester(n.view(th), 1440, 900)
		tt.Frame()
		r, ok := tt.Find(n.text)
		if !ok {
			t.Errorf("%s/%s: tt.Find(%q) failed", n.component, n.name, n.text)
			continue
		}
		nat190 := fontMetrics(tt.Image(), nodeRect(tt, r), 190, n.color, 60)
		nat220 := fontMetrics(tt.Image(), nodeRect(tt, r), 220, n.color, 60)
		isoStyle := s.Of(s.FontSize(n.size), s.TextColor(n.color), s.Width(s.Length(r.W)), s.FixedLineHeight(19))
		if n.component == "terminal-stream" && n.name == "summary" {
			isoStyle = s.Of(isoStyle, s.FontFeatures("tnum"), s.FixedLineHeight(19.5))
		}
		iso := ui.NewTester(func() {
			ui.Text(n.text).Style(tokens.Font(th, n.weight), isoStyle)
		}, 1000, 160)
		iso.Frame()
		ir, ok := iso.Find(n.text)
		if !ok {
			t.Errorf("%s/%s: isolated tt.Find failed", n.component, n.name)
			continue
		}
		iso190 := fontMetrics(iso.Image(), nodeRect(iso, ir), 190, n.color, 60)
		iso220 := fontMetrics(iso.Image(), nodeRect(iso, ir), 220, n.color, 60)

		d190i, d190a := diff(nat190, iso190)
		d220i, d220a := diff(nat220, iso220)
		gate := "PASS"
		if d190i > 0.15 || d190a > 0.15 || d220i > 0.15 || d220a > 0.15 {
			gate = "FAIL"
			t.Errorf("%s/%s: real vs isolated Inter %d: 190 ink %.1f%% avg %.1f%%, 220 ink %.1f%% avg %.1f%% (limit 15%%)",
				n.component, n.name, n.weight, 100*d190i, 100*d190a, 100*d220i, 100*d220a)
		}
		fmt.Printf("| %s | %s | %.1fpx/%d | %d/%.2f | %d/%.2f | %+.1f%%/%+.1f%% | %d/%.2f | %d/%.2f | %+.1f%%/%+.1f%% | %d/%.2f / %d/%.2f | %s |\n",
			n.component, n.name, n.size, n.weight,
			nat190.ink, nat190.avg, iso190.ink, iso190.avg, 100*d190i, 100*d190a,
			nat220.ink, nat220.avg, iso220.ink, iso220.avg, 100*d220i, 100*d220a,
			up190.ink, up190.avg, up220.ink, up220.avg, gate)
	}
}
