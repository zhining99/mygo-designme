// Package setlimit is the native port of DesignMe's SetLimit: a monthly
// agent budget on a bar with a draggable cap, a forecast and a switch for
// what runs do at the cap.
package setlimit

import (
	"fmt"
	"math"
	"strconv"
	"strings"

	"github.com/czn574775237/mygo-designme/internal/lane1tokens"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Message is what a custom line under the bar receives.
type Message struct {
	Over       bool // the forecast goes past the cap
	Cap        float64
	Left       float64 // the cap minus the forecast
	PauseAtCap bool
}

// Live holds the values that may change after the view is made.
type Live struct {
	Value      *ui.Signal[float64]
	PauseAtCap *ui.Signal[bool]
}

// Props is the static configuration of the card.
type Props struct {
	Value      float64 // the cap; 200 by default
	Min, Max   float64 // the slider's ends; 50 and 500 by default
	Step       float64 // 10 by default
	Spent      float64 // 128 by default
	Forecast   float64 // 184 by default
	PauseAtCap *bool   // nil is on
	PauseLabel string  // "Pause runs at the cap" by default
	Title      string  // "Monthly agent budget" by default
	Subtitle   string  // "Resets Nov 1" by default
	PassesOn   string  // "Oct 27" by default
	Format     func(float64) string
	CapLabel   string // "Cap" by default
	Editable   *bool  // nil is editable
	// Message replaces the line under the bar. Its state carries whether
	// the forecast is over, the cap, what is left and whether runs pause.
	Message            func(Message) string
	OnValueChange      func(float64)
	OnPauseAtCapChange func(bool)
	Live               *Live
}

func fmtAmount(n float64) string {
	return "$" + strconv.FormatFloat(math.Round(n), 'f', -1, 64)
}

// New builds the card. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Min == 0 {
		p.Min = 50
	}
	if p.Max == 0 {
		p.Max = 500
	}
	if p.Step == 0 {
		p.Step = 10
	}
	if p.Value == 0 {
		p.Value = 200
	}
	if p.Spent == 0 {
		p.Spent = 128
	}
	if p.Forecast == 0 {
		p.Forecast = 184
	}
	if p.Title == "" {
		p.Title = "Monthly agent budget"
	}
	if p.Subtitle == "" {
		p.Subtitle = "Resets Nov 1"
	}
	if p.PassesOn == "" {
		p.PassesOn = "Oct 27"
	}
	if p.CapLabel == "" {
		p.CapLabel = "Cap"
	}
	if p.PauseLabel == "" {
		p.PauseLabel = "Pause runs at the cap"
	}
	if p.Format == nil {
		p.Format = fmtAmount
	}
	clamp := func(v float64) float64 {
		return math.Max(p.Min, math.Min(p.Max, v))
	}
	p.Value = clamp(p.Value)

	pause := true
	if p.PauseAtCap != nil {
		pause = *p.PauseAtCap
	}
	editable := true
	if p.Editable != nil {
		editable = *p.Editable
	}

	capSig := ui.NewSignal(p.Value)
	pauseSig := ui.NewSignal(pause)
	if p.Live != nil {
		if p.Live.Value != nil {
			capSig = p.Live.Value
		}
		if p.Live.PauseAtCap != nil {
			pauseSig = p.Live.PauseAtCap
		}
	}
	capOf := func() float64 { return clamp(capSig.Get()) }
	pauseOf := func() bool { return pauseSig.Get() }
	format := p.Format

	firstValue := true
	ui.Watch(capOf, func(v, _ float64) {
		if firstValue {
			firstValue = false
			return
		}
		if p.OnValueChange != nil {
			p.OnValueChange(v)
		}
	})
	firstPause := true
	ui.Watch(pauseOf, func(v, _ bool) {
		if firstPause {
			firstPause = false
			return
		}
		if p.OnPauseAtCapChange != nil {
			p.OnPauseAtCapChange(v)
		}
	})

	capText := ui.NewSignal(strconv.Itoa(int(clamp(capSig.Peek()))))
	if editable {
		// The field takes digits and keeps the cap while it stays in range;
		// a figure outside it is held to the ends, as upstream's commit.
		ui.Watch(capText.Get, func(raw, _ string) {
			var b strings.Builder
			for _, r := range raw {
				if r >= '0' && r <= '9' && b.Len() < 6 {
					b.WriteRune(r)
				}
			}
			clean := b.String()
			if clean != raw {
				capText.Set(clean)
				return
			}
			if clean == "" {
				return
			}
			n, _ := strconv.Atoi(clean)
			v := float64(n)
			if v >= p.Min && v <= p.Max && v != capOf() {
				capSig.Set(v)
			}
		})
		ui.Watch(func() string { return strconv.Itoa(int(capOf())) }, func(v, _ string) {
			if capText.Peek() != v {
				capText.Set(v)
			}
		})
	}

	pct := func(v float64) float64 {
		return math.Max(0, math.Min(100, (v-p.Min)/(p.Max-p.Min)*100))
	}
	// Upstream scales both fills by the cap: spent/cap and forecast/cap of
	// the cap's own place on the bar, so the forecast's own band starts
	// where the spent fill ends.
	usedPct := func() float64 {
		cap := capOf()
		return math.Max(0, math.Min(100, p.Spent/cap*pct(cap)))
	}
	fcPct := func() float64 {
		cap := capOf()
		return math.Max(0, math.Min(pct(cap), p.Forecast/cap*pct(cap)))
	}

	studio := t.Style == tokens.Studio
	card := s.Of(
		t.CardStyle(), s.Width(440), s.FontSize(14), s.Font(t.Sans),
		s.TextColor(t.FG), s.Padding(t.Space4), s.Gap(14),
	)
	root := ui.Column().Style(card)

	root.Children(func() {
		ui.Row().Style(s.Of(s.Width(s.Fill), s.Align(s.End), s.Justify(s.SpaceBetween), s.Gap(t.Space3))).Children(func() {
			ui.Column().Style(s.Of(s.Gap(0))).Children(func() {
				ui.Text(p.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
					s.FontSize(14), s.FixedLineHeight(20), s.TextColor(t.FG),
				))
				if p.Subtitle != "" {
					ui.Text(p.Subtitle).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
						s.FontSize(12), s.FixedLineHeight(18), s.TextColor(t.Muted),
					))
				}
			})
			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space2), s.NoShrink(true))).Children(func() {
				ui.Text(p.CapLabel).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(12), s.TextColor(t.Muted),
				))
				if editable {
					capField(t, studio, p, capText, format)
				} else {
					ui.Text(func() string { return format(capOf()) }).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
						s.FontSize(14), s.TextColor(t.FG),
					))
				}
			})
		})

		bar := s.Of(
			s.Width(s.Fill), s.Height(12), s.Position(s.Relative),
			s.Radius(6*t.RK), s.Background(t.Chip), s.Margin(t.Space2, 0),
		)
		if studio {
			bar = s.Of(bar, s.Shadow(s.BoxShadow{Spread: 1, Color: t.Hair}))
		}
		ui.Box().Style(bar).Children(func() {
			slider := ui.SliderBase(capSig, p.Min, p.Max, ui.SliderOptions{Step: p.Step})
			slider.Label("Budget cap")
			slider.Style(s.Of(
				s.Position(s.Absolute), s.Left(0), s.Top(0), s.Right(0), s.Bottom(0),
				s.Radius(6*t.RK), s.Cursor(s.CursorPointer),
				ui.Animate(motion.Transition(t, "base", ui.Transition{Colors: true})),
			))
			slider.Children(func() {
				ui.Box().Style(s.Of(
					s.Position(s.Absolute), s.Left(0), s.Top(0), s.Bottom(0),
					s.Width(func() s.Length { return s.Percent(float32(usedPct())) }),
					s.Radius(6*t.RK), s.Background(t.AccentMark),
					ui.Animate(&ui.Transition{Animation: motion.Animation(t, "base"), Width: true}),
				))
				ui.Box().Style(s.Of(
					s.Position(s.Absolute), s.Top(0), s.Bottom(0),
					s.Left(func() s.Length { return s.Percent(float32(usedPct())) }),
					s.Width(func() s.Length {
						return s.Percent(float32(math.Max(0, fcPct()-usedPct())))
					}),
					s.Radius(6*t.RK), s.Background(alpha(t.AccentMark, 0.18)),
					ui.GradientFill(ui.Stripes{Color: alpha(t.AccentMark, 0.45), Width: 3, Gap: 3, Angle: 315}),
					ui.Animate(&ui.Transition{Animation: motion.Animation(t, "base"), Position: true, Width: true}),
				))
				ui.Box().Style(s.Of(
					s.Position(s.Absolute), s.Top(-7), s.Width(6), s.Height(26),
					s.TranslatePercent(-50, 0), s.Radius(t.RadiusPill),
					s.Background(t.FG), s.Cursor(s.CursorPointer),
					ui.Animate(&ui.Transition{Animation: motion.Animation(t, "base"), Position: true}),
					s.Left(func() s.Length { return s.Percent(float32(pct(capOf()))) }),
				))
			})
		})

		// the legend, with the same fill and stripes as the bar
		ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space4))).Children(func() {
			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(6))).Children(func() {
				ui.Box().Style(s.Of(s.Width(8), s.Height(8), s.Radius(t.RadiusTiny), s.Background(t.AccentMark)))
				ui.Text("Spent").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted))
				ui.Text(func() string { return format(p.Spent) }).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12), s.TextColor(t.FG))
			})
			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(6))).Children(func() {
				ui.Box().Style(s.Of(
					s.Width(8), s.Height(8), s.Radius(t.RadiusTiny),
					s.Background(alpha(t.AccentMark, 0.18)),
					ui.GradientFill(ui.Stripes{Color: alpha(t.AccentMark, 0.45), Width: 2, Gap: 2, Angle: 315}),
				))
				ui.Text("Forecast").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted))
				ui.Text(func() string { return format(p.Forecast) }).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12), s.TextColor(t.FG))
			})
		})

		// the line under the bar: on track, or a warning notice
		ui.Dynamic(func() {
			cap := capOf()
			left := cap - p.Forecast
			text := ""
			if p.Message != nil {
				text = p.Message(Message{Over: p.Forecast > cap, Cap: cap, Left: left, PauseAtCap: pauseOf()})
			} else if p.Forecast > cap {
				text = fmt.Sprintf("Forecast passes your cap around %s. %s", p.PassesOn,
					pauseWords(pauseOf()))
			} else {
				text = fmt.Sprintf("On track. About %s left at month end.", format(left))
			}
			if p.Forecast > cap {
				notice := s.Of(
					s.Width(s.Fill), s.Align(s.Start), s.Gap(t.Space2),
					s.Padding(t.Space2, 10), s.Radius(t.RadiusIn),
					s.Background(alpha(t.WarnBg, 0.45)),
				)
				if t.Style == tokens.Blueprint {
					notice = s.Of(notice, s.Radius(0))
				}
				ui.Row().Style(notice).Role(ui.RoleStatus).Children(func() {
					ui.Icon(warningIcon()).Style(s.Width(16), s.Height(16), s.TextColor(t.WarnMark))
					ui.Text(text).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
						s.Grow(1), s.FontSize(12.5), s.FixedLineHeight(18),
						s.TextColor(t.FG), s.MaxLines(3),
					))
				})
				return
			}
			ui.Row().Style(s.Of(s.Width(s.Fill), s.Align(s.Center), s.Gap(t.Space2))).Role(ui.RoleStatus).Children(func() {
				ui.Icon(okMark).Style(s.Width(16), s.Height(16), s.TextColor(t.OKMark))
				ui.Text(text).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.Grow(1), s.FontSize(12.5), s.FixedLineHeight(18),
					s.TextColor(t.FG2), s.MaxLines(2),
				))
			})
		})

		foot := s.Of(
			s.Width(s.Fill), s.Align(s.Center), s.Justify(s.SpaceBetween),
			s.Gap(t.Space3), s.Padding(t.Space4, 0, 0, 0),
			s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)),
		)
		if studio {
			foot = s.Of(
				s.Width(s.Fill), s.Align(s.Center), s.Justify(s.SpaceBetween),
				s.Gap(t.Space3), s.Padding(16, t.Space4),
				s.Margin(0, -t.Space4, -t.Space4, -t.Space4),
				s.Background(lane1tokens.Strip(t)), s.BorderWidth(1, 0, 0, 0),
				s.BorderColor(t.Line), s.Radius(0, 0, t.RadiusCard, t.RadiusCard),
			)
		}
		ui.Row().Style(foot).Children(func() {
			ui.Text(p.PauseLabel).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(13), s.FixedLineHeight(20), s.TextColor(t.FG),
			))
			runSwitch(t, p.PauseLabel, pauseSig)
		})
	})
	return root
}

func capField(t tokens.Theme, studio bool, p Props, capText *ui.Signal[string], format func(float64) string) {
	// The symbols around the number, like the "$" in "$200", stay put while
	// the figure is typed.
	text := format(p.Value)
	first := strings.IndexAny(text, "0123456789")
	pre, post := "", ""
	if first >= 0 {
		last := len(text) - 1
		for last >= 0 && (text[last] < '0' || text[last] > '9') {
			last--
		}
		pre, post = text[:first], text[last+1:]
	}
	box := s.Of(
		s.Align(s.Center), s.Gap(2), s.Padding(3, t.Space2),
		s.Radius(t.RadiusField), s.Background(t.Surface),
		s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.FieldLine, 0.5)}),
	)
	ui.Row().Style(box).Children(func() {
		if pre != "" {
			ui.Text(pre).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(12), s.TextColor(t.Muted),
			))
		}
		ui.TextInputBase(capText).Label(p.Title + ", " + strings.ToLower(p.CapLabel)).Style(s.Of(
			s.Width(34), s.Height(20), s.FontSize(14), s.FontWeight(t.WeightMedium),
			s.TextColor(t.FG), s.Padding(0), s.Background(s.Transparent),
		))
		if post != "" {
			ui.Text(post).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(12), s.TextColor(t.Muted),
			))
		}
	})
}

func pauseWords(pause bool) string {
	if pause {
		return "Runs will pause."
	}
	return "Runs will keep going past it."
}

func runSwitch(t tokens.Theme, label string, state *ui.Signal[bool]) {
	ui.SwitchBase(state).Label(label).Style(s.Of(
		s.Width(30), s.Height(18), s.Radius(9*t.RK), s.NoShrink(true),
		s.Position(s.Relative), s.Cursor(s.CursorPointer),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
	)).Style(s.Dynamic(func() s.Attr {
		if state.Get() {
			return s.Background(t.Accent)
		}
		return s.Background(tokens.Mix(t.Muted, t.Surface, 0.8))
	})).Children(func() {
		ui.Box().Style(s.Of(
			s.Position(s.Absolute), s.Top(2), s.Width(14), s.Height(14),
			s.Radius(t.RadiusPill),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Position: true, Colors: true})),
			s.Dynamic(func() s.Attr {
				if state.Get() {
					return s.Of(s.Left(14), s.Background(t.OnAccent))
				}
				return s.Of(s.Left(2), s.Background(s.RGB(255, 255, 255)))
			}),
			s.Shadow(s.BoxShadow{Y: 1, Blur: 2, Color: s.RGBA(0, 0, 0, 0.2)}),
		))
	})
}

var okMark = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.2 12.3 2.6 2.6 5-5.2"/></svg>`))

var warningMark = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4M12 17v.01"/></svg>`))

func warningIcon() *ui.SVG { return warningMark }

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }
