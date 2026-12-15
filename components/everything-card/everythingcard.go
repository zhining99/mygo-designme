// Package everythingcard is the gallery's single "everything at once" example:
// one 440px card that gathers the kinds of content the library renders, from
// a running header to sources and actions, so a reviewer sees the system in
// one frame. It is composed here rather than ported from an upstream card.
package everythingcard

import (
	"strconv"
	"time"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Live holds the values that move after the view is made.
type Live struct {
	// Step is the active run step, zero based.
	Step *ui.Signal[int]
	// Fill is how far the active step has got, in percent (0..100).
	Fill *ui.Signal[float32]
}

// Props is the static configuration of the card. The sections' copy is the
// gallery's settled example.
type Props struct {
	Title  string // defaults to "Design review · Pricing v4"
	Status string // defaults to "Running"
	Step   int    // active step before Live.Step moves it
	Live   *Live
}

var (
	steps = []string{"Brief", "Build", "Review", "Ship"}

	threadA = "Why does Pro land at $19 a month on the yearly plan?"
	threadB = "Yearly billing takes 21% off the $24 monthly price, so the page leads with yearly."

	toolA = "Read PricingCard.tsx"
	toolB = "Edited 2 plan files"

	legendA = "Pro"
	legendB = "Free"

	chartA = []float32{3.2, 4.1, 3.8, 5.4, 4.9, 7.1, 6.4}
	chartB = []float32{1.4, 2.0, 1.7, 2.4, 2.1, 2.8, 2.6}

	sources = []string{"Pricing brief", "Plan matrix", "Review notes"}
)

var moreIcon = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" stroke="none"><circle cx="3" cy="8" r="1.3"/><circle cx="8" cy="8" r="1.3"/><circle cx="13" cy="8" r="1.3"/></svg>`))

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

// radius squares Blueprint's corners, as the other components do.
func radius(t tokens.Theme, r float32) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	return r
}

func clampStep(v int) int {
	if v < 0 {
		return 0
	}
	if v > len(steps)-1 {
		return len(steps) - 1
	}
	return v
}

func clampFill(v float32) float32 {
	if v < 0 {
		return 0
	}
	if v > 100 {
		return 100
	}
	return v
}

// New builds the card. It runs once; Step and Fill move through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Title == "" {
		p.Title = "Design review · Pricing v4"
	}
	if p.Status == "" {
		p.Status = "Running"
	}

	stepSig := ui.NewSignal(clampStep(p.Step))
	if p.Live != nil && p.Live.Step != nil {
		stepSig = p.Live.Step
	}
	fillSig := ui.NewSignal(float32(0))
	if p.Live != nil && p.Live.Fill != nil {
		fillSig = p.Live.Fill
	}
	stepOf := func() int { return clampStep(stepSig.Get()) }
	fillOf := func() float32 { return clampFill(fillSig.Get()) }

	// The active step's fill circles forever, so the gallery shows a run in
	// progress and a test can advance the clock and see Fill move.
	loop := ui.Loop(1600*time.Millisecond, ui.Linear)
	ui.Watch(loop.Get, func(v, _ float32) { fillSig.Set(v * 100) })

	root := ui.Column().Style(s.Of(
		t.CardStyle(), s.Width(440), s.Font(t.Sans), s.TextColor(t.FG), s.Overflow(s.Clip),
	)).Role(ui.RoleGroup).Label("Everything card")
	root.Children(func() {
		header(t, p)
		rule(t)
		thread(t)
		rule(t)
		progress(t, stepOf, fillOf)
		rule(t)
		tools(t)
		rule(t)
		chart(t)
		rule(t)
		sourceChips(t)
		rule(t)
		actions(t)
	})
	return root
}

func rule(t tokens.Theme) ui.Element {
	return ui.Box().Style(s.Of(s.Width(s.Fill), s.Height(1), s.Background(t.Line)))
}

func section(t tokens.Theme, fn func()) {
	ui.Column().Style(s.Of(s.Width(s.Fill), s.Padding(t.Space4), s.Gap(t.Space2))).Children(fn)
}

func header(t tokens.Theme, p Props) {
	ui.Row().Style(s.Of(
		s.Width(s.Fill), s.Align(s.Center), s.Gap(10),
		s.Padding(t.Space4),
	)).Children(func() {
		ui.Text(p.Title).Style(tokens.Font(t, t.WeightSemibold)).Style(s.Of(
			s.Grow(1), s.MinWidth(0), s.FontSize(14), s.TextColor(t.FG), s.MaxLines(1), s.Ellipsis("…"),
		))
		ui.Row().Style(s.Of(
			s.Height(22), s.Padding(0, 8), s.Gap(6), s.Align(s.Center),
			s.Radius(radius(t, t.RadiusPill)), s.Background(t.OKBg), s.TextColor(t.OK),
		)).Role(ui.RoleStatus).Label("Run status").Children(func() {
			ui.Box().Style(s.Of(s.Width(6), s.Height(6), s.Radius(3), s.Background(t.OKMark)))
			ui.Text(p.Status).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(11.5), s.TextColor(t.OK))
		})
		iconButton(t, "More actions", moreIcon)
	})
}

func iconButton(t tokens.Theme, label string, icon *ui.SVG) {
	b := ui.ButtonBase().Label(label)
	b.Style(s.Of(
		s.Width(28), s.Height(28), s.Align(s.Center), s.Justify(s.Center),
		s.Radius(radius(t, t.RadiusSm)), s.Background(s.Transparent), s.TextColor(t.FG2),
		s.Hover(s.Background(t.Row), s.TextColor(t.FG)),
		s.Pressed(s.Background(t.Press)),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
	))
	b.Children(func() {
		ui.Icon(icon).Style(s.Of(s.Width(15), s.Height(15)))
	})
}

func thread(t tokens.Theme) {
	section(t, func() {
		line(t, "You", threadA, t.FG2)
		line(t, "Agent", threadB, t.FG)
	})
}

func line(t tokens.Theme, tag, text string, fg s.Color) {
	ui.Row().Style(s.Of(s.Width(s.Fill), s.Align(s.Center), s.Gap(8))).Children(func() {
		ui.Text(tag).Style(tokens.Font(t, t.WeightSemibold)).Style(s.Of(
			s.Width(40), s.NoShrink(true), s.FontSize(10.5), s.TextColor(t.Faint), s.NoWrap(true),
		))
		ui.Text(text).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.Width(s.Fill), s.FontSize(12.5), s.TextColor(fg), s.MaxLines(1), s.Ellipsis("…"),
		))
	})
}

func progress(t tokens.Theme, stepOf func() int, fillOf func() float32) {
	section(t, func() {
		ui.Row().Style(s.Of(s.Width(s.Fill), s.Gap(6))).Children(func() {
			for i := range steps {
				ui.Column().Style(s.Of(s.Grow(1), s.MinWidth(0), s.Gap(6))).Children(func() {
					ui.Box().Style(s.Of(
						s.Width(s.Fill), s.Height(4), s.Radius(2), s.Background(t.Chip),
						s.Position(s.Relative), s.Overflow(s.Clip),
					)).Children(func() {
						ui.Box().Style(s.Of(
							s.Height(s.Fill), s.Radius(2), s.Background(t.Accent),
							s.Dynamic(func() s.Attr {
								switch {
								case i < stepOf():
									return s.Width(s.Percent(100))
								case i > stepOf():
									return s.Width(0)
								}
								return s.Width(s.Percent(fillOf()))
							}),
						))
					})
					ui.Text(steps[i]).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
						s.FontSize(11), s.NoWrap(true), s.MaxLines(1),
						s.Dynamic(func() s.Attr {
							switch {
							case i < stepOf():
								return s.TextColor(t.Muted)
							case i == stepOf():
								return s.TextColor(t.FG)
							}
							return s.TextColor(t.Faint)
						}),
					))
				})
			}
		})
		ui.Text("$0.04 · 2,140 tokens · 6 steps").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(11.5), s.TextColor(t.Muted),
		))
	})
}

func tools(t tokens.Theme) {
	section(t, func() {
		tool(t, toolA, "0.8s")
		tool(t, toolB, "1.2s")
	})
}

func tool(t tokens.Theme, name, took string) {
	ui.Row().Style(s.Of(s.Width(s.Fill), s.Height(28), s.Align(s.Center), s.Gap(8))).Children(func() {
		ui.Icon(glyphs.Get("check", t.Style == tokens.Studio)).Style(s.Of(
			s.Width(13), s.Height(13), s.TextColor(t.OKMark),
		))
		ui.Text(name).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.Grow(1), s.MinWidth(0), s.FontSize(12.5), s.TextColor(t.FG2), s.NoWrap(true), s.MaxLines(1),
		))
		ui.Text(took).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(11), s.TextColor(t.Faint), s.NoWrap(true),
		))
	})
}

func chart(t tokens.Theme) {
	section(t, func() {
		ui.Row().Style(s.Of(s.Width(s.Fill), s.Align(s.Center), s.Gap(8))).Children(func() {
			ui.Text("Pricing traffic").Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
				s.Grow(1), s.FontSize(12), s.TextColor(t.FG2), s.NoWrap(true),
			))
			legendPoint(t, legendA, t.AccentMark)
			legendPoint(t, legendB, alpha(t.FG2, 0.55))
		})
		ui.Box().Style(s.Of(s.Width(s.Fill), s.Height(120), s.MarginTop(2))).Draw(func(p *ui.Painter, r ui.Rect) {
			drawSpark(p, r, t)
		})
	})
}

func legendPoint(t tokens.Theme, label string, color s.Color) {
	ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(5))).Children(func() {
		ui.Box().Style(s.Of(s.Width(6), s.Height(6), s.Radius(3), s.Background(color)))
		ui.Text(label).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(11), s.TextColor(t.Muted)))
	})
}

func drawSpark(p *ui.Painter, r ui.Rect, t tokens.Theme) {
	const top, bottom = 4, 6
	inner := ui.Rect{X: r.X + 1, Y: r.Y + top, W: r.W - 2, H: r.H - top - bottom}
	if inner.W <= 0 || inner.H <= 0 {
		return
	}
	grid := alpha(t.Line, 0.8)
	for i := 1; i <= 2; i++ {
		y := inner.Y + inner.H*float32(i)/3
		p.Line(inner.X, y, inner.X+inner.W, y, 1, grid)
	}

	maxV := float32(1)
	for _, v := range chartA {
		if v > maxV {
			maxV = v
		}
	}
	for _, v := range chartB {
		if v > maxV {
			maxV = v
		}
	}
	at := func(vs []float32, i int) (float32, float32) {
		x := inner.X + inner.W*float32(i)/float32(len(vs)-1)
		y := inner.Y + inner.H*(1-vs[i]/maxV)
		return x, y
	}

	area := &ui.Path{}
	area.MoveTo(inner.X, inner.Y+inner.H)
	for i := range chartA {
		x, y := at(chartA, i)
		area.LineTo(x, y)
	}
	area.LineTo(inner.X+inner.W, inner.Y+inner.H).Close()
	p.FillPath(area, s.RGBA(t.Accent.R, t.Accent.G, t.Accent.B, 0.09))

	for _, series := range []struct {
		values []float32
		color  s.Color
		width  float32
	}{
		{chartB, alpha(t.FG2, 0.55), 1.4},
		{chartA, t.AccentMark, 1.8},
	} {
		path := &ui.Path{}
		for i := range series.values {
			x, y := at(series.values, i)
			if i == 0 {
				path.MoveTo(x, y)
			} else {
				path.LineTo(x, y)
			}
		}
		p.StrokePath(path, series.width, series.color)
		x, y := at(series.values, len(series.values)-1)
		p.Fill(ui.Rect{X: x - 2.5, Y: y - 2.5, W: 5, H: 5}, series.color, 2.5)
	}
}

func sourceChips(t tokens.Theme) {
	section(t, func() {
		ui.Row().Style(s.Of(s.Width(s.Fill), s.Gap(6))).Children(func() {
			for i, name := range sources {
				i, name := i, name
				ui.Box().Style(s.Of(
					s.Grow(1), s.MinWidth(0), s.Height(28), s.Padding(0, 7),
					s.Direction(s.Horizontal), s.Align(s.Center), s.Gap(6),
					s.Background(t.Wash), s.Shadow(s.BoxShadow{Inset: true, Spread: 1, Color: t.Line}),
					s.Radius(radius(t, t.RadiusSm)),
					s.Hover(s.Background(t.Hover)),
					ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
				)).Label("Source " + strconv.Itoa(i+1) + ": " + name).Children(func() {
					ui.Box().Style(s.Of(
						s.Width(16), s.Height(16), s.Align(s.Center), s.Justify(s.Center),
						s.Radius(8), s.Background(t.Surface), s.TextColor(t.FG2),
					)).Children(func() {
						ui.Text(strconv.Itoa(i + 1)).Style(tokens.Font(t, t.WeightSemibold)).Style(s.FontSize(9.5))
					})
					ui.Text(name).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
						s.Grow(1), s.MinWidth(0), s.FontSize(11.5), s.TextColor(t.FG2), s.NoWrap(true), s.MaxLines(1),
					))
				})
			}
		})
	})
}

func actions(t tokens.Theme) {
	section(t, func() {
		ui.Row().Style(s.Of(s.Width(s.Fill), s.Align(s.Center), s.Gap(8))).Children(func() {
			secondary(t, "Review diff")
			ui.Box().Style(s.Grow(1))
			iconButton(t, "Copy", glyphs.Get("clip", t.Style == tokens.Studio))
			iconButton(t, "Regenerate", glyphs.Get("refresh", t.Style == tokens.Studio))
			iconButton(t, "Preview", glyphs.Get("eye", t.Style == tokens.Studio))
			primary(t, "Accept")
		})
	})
}

func secondary(t tokens.Theme, label string) {
	b := ui.ButtonBase().Label(label)
	b.Style(s.Of(
		s.Height(30), s.Padding(0, 13), s.Radius(radius(t, t.RadiusPill)),
		s.Background(t.Surface), s.TextColor(t.FG),
		s.Shadow(s.BoxShadow{Inset: true, Spread: 1, Color: alpha(t.LineStrong, 0.24)}),
		s.Hover(s.Background(t.Row)),
		s.Pressed(s.Background(t.Press)),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
	))
	b.Children(func() {
		ui.Text(label).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(t.FG))
	})
}

func primary(t tokens.Theme, label string) {
	b := ui.ButtonBase().Label(label)
	b.Style(s.Of(
		s.Height(30), s.Padding(0, 14), s.Radius(radius(t, t.RadiusPill)),
		s.Background(t.Accent), s.TextColor(t.OnAccent),
		s.Hover(s.Opacity(0.88)),
		s.Pressed(s.Opacity(0.76)),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true, Opacity: true})),
	))
	b.Children(func() {
		ui.Text(label).Style(tokens.Font(t, t.WeightSemibold)).Style(s.FontSize(12.5), s.TextColor(t.OnAccent))
	})
}
