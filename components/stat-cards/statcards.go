// Package statcards is the native port of DesignMe's StatCards: four
// headline numbers with sparklines and a period switch.
package statcards

import (
	"fmt"
	"math"
	"strconv"
	"strings"

	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Value is one period's number, its change against the period before, and
// the sparkline's points.
type Value struct {
	Value  float64
	Change float64
	Points []float64
}

// Stat is one headline card.
type Stat struct {
	Icon           string
	Label          string
	Values         []Value
	Prefix, Suffix string
	LowerIsBetter  bool
}

// Period is one option of the switch.
type Period struct {
	Label   string
	Compare string
}

// Live holds values that may change after the view is made.
type Live struct {
	Period *ui.Signal[int]
}

// Props is the static configuration of the row.
type Props struct {
	Title      string
	Stats      []Stat
	Periods    []Period
	Period     int
	SparkRange *[2]float64
	Live       *Live
}

const (
	panelW  = float32(440)
	cardGap = float32(10)
	cardW   = (panelW - 3*cardGap) / 4
	cardH   = float32(155)
	sparkH  = float32(30)
)

// New builds the stats. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	var period *ui.Signal[int]
	if p.Live != nil {
		period = p.Live.Period
	}
	if period == nil {
		period = ui.NewSignal(p.Period)
	}
	at := func() int {
		i := period.Get()
		if i < 0 {
			return 0
		}
		if len(p.Periods) > 0 && i >= len(p.Periods) {
			return len(p.Periods) - 1
		}
		return i
	}

	studio := t.Style == tokens.Studio
	radius := t.RadiusIn
	if t.Style == tokens.Blueprint {
		radius = 0
	}

	root := ui.Column().Style(s.Of(
		s.Width(panelW), s.Gap(cardGap), s.FontSize(13),
	))
	if studio {
		root.Style(s.Of(
			s.Width(panelW), s.Gap(0), s.FontSize(13),
			t.CardStyle(), s.Radius(radius), s.Overflow(s.Clip),
		))
	}
	root.Children(func() {
		// Head: what the numbers are about, and the period switch.
		head := ui.Row().Style(s.Of(s.Width(s.Fill), s.Align(s.Center), s.Justify(s.SpaceBetween), s.Gap(t.Space3)))
		if studio {
			head.Style(s.Of(
				s.Width(s.Fill), s.MinHeight(48), s.Padding(0, 16), s.Align(s.Center), s.Justify(s.SpaceBetween), s.Gap(t.Space3),
				s.Background(t.Wash), s.BorderWidth(0, 0, 1, 0), s.BorderColor(t.Line),
			))
		}
		head.Children(func() {
			if p.Title != "" {
				ui.Text(p.Title).Style(tokens.Font(t, t.WeightSemibold)).Style(s.FontSize(14), s.TextColor(t.FG), s.MaxLines(1))
			}
			if len(p.Periods) > 1 {
				labels := make([]string, len(p.Periods))
				for i, pr := range p.Periods {
					labels[i] = pr.Label
				}
				ui.Row().Style(s.Of(
					s.Background(t.Chip), s.Radius(t.RadiusField), s.Padding(2), s.Gap(2),
				)).Role(ui.RoleGroup).Label("Period").Children(func() {
					for i, label := range labels {
						i, label := i, label
						ui.ButtonBase().Label(label).Role(ui.RoleToggleButton).Checked(func() bool { return at() == i }).OnClick(func() {
							period.Set(i)
						}).Style(s.Of(
							s.Height(26), s.Padding(0, 9), s.Radius(t.RadiusField), s.FontSize(12),
							ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
							s.Dynamic(func() s.Attr {
								if at() == i {
									return s.Of(s.Background(t.Surface), s.TextColor(t.FG), t.ShadowAttr())
								}
								return s.Of(s.Background(s.Transparent), s.TextColor(t.Muted))
							}),
						)).Children(func() { ui.Text(label) })
					}
				})
			}
		})

		// Four cards across, or cells of one panel in Studio.
		row := ui.Row().Style(s.Of(s.Width(s.Fill), s.Gap(cardGap), s.Align(s.Stretch)))
		if studio {
			row.Style(s.Of(s.Width(s.Fill), s.Gap(1), s.Align(s.Stretch), s.Background(t.Line)))
		}
		row.Children(func() {
			ui.Dynamic(func() {
				index := at()
				compare := ""
				if index < len(p.Periods) {
					compare = p.Periods[index].Compare
				}
				for i, stat := range p.Stats {
					i, stat := i, stat
					card := ui.Column().Style(s.Of(
						s.Width(cardW), s.Height(cardH), s.Padding(12), s.Gap(6),
						s.Align(s.Stretch), s.Justify(s.SpaceBetween),
					))
					if studio {
						card.Style(s.Of(
							s.Width(0), s.Grow(1), s.Height(cardH), s.Padding(12), s.Gap(6),
							s.Align(s.Stretch), s.Justify(s.SpaceBetween), s.Background(t.Surface),
						))
					} else {
						card.Style(s.Of(
							s.Width(cardW), s.Height(cardH), s.Padding(12), s.Gap(6),
							s.Align(s.Stretch), s.Justify(s.SpaceBetween),
							t.CardStyle(), s.Radius(radius),
						))
					}
					card.Children(func() {
						v := Value{}
						if index < len(stat.Values) {
							v = stat.Values[index]
						}
						ui.Row().Style(s.Of(s.Align(s.Start), s.Gap(6), s.MinWidth(0))).Children(func() {
							ui.Box().Style(s.Of(s.Width(14), s.Height(14), s.TextColor(t.Muted), s.NoShrink(true))).Children(func() {
								ui.Icon(iconFor(stat.Icon, studio)).Style(s.Width(14), s.Height(14))
							})
							ui.Text(stat.Label).Style(s.Of(
								s.Width(46), s.FontSize(12.5), s.LineHeight(1.25), s.TextColor(t.FG2), s.MaxLines(2),
							))
						})
						ui.Row().Style(s.Of(s.Align(s.End), s.Gap(4), s.NoWrap(true))).Children(func() {
							ui.Text(stat.Prefix + formatNumber(v.Value) + stat.Suffix).Style(tokens.Font(t, t.WeightSemibold)).Style(s.Of(
								s.FontSize(19), s.LineHeight(1), s.TextColor(t.FG), s.NoWrap(true),
							))
							good := v.Change >= 0
							if stat.LowerIsBetter {
								good = v.Change <= 0
							}
							chip := ui.Box().Style(s.Of(
								s.Padding(1, 5), s.Radius(t.RadiusTag), s.FontSize(10), s.NoWrap(true),
								ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
							))
							if good {
								chip.Style(s.Of(s.Background(t.OKBg), s.TextColor(t.OK)))
							} else {
								chip.Style(s.Of(s.Background(t.BadBg), s.TextColor(t.Bad)))
							}
							change := changeText(v.Change)
							label := change
							if compare != "" {
								label += ", " + compare
							}
							chip.Label(label).Role(ui.RoleText).Children(func() {
								ui.Text(change).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(10))
							})
						})
						ui.Box().Style(s.Of(s.Width(s.Fill), s.Height(sparkH))).Children(func() {
							ui.Image(sparkSVG(t, stat, index, i, p.SparkRange, studio)).Fit(ui.FillBox).Style(s.Width(s.Fill), s.Height(sparkH))
						})
					})
				}
			})
		})
	})
	return root
}

func changeText(change float64) string {
	sign := ""
	if change > 0 {
		sign = "+"
	} else if change < 0 {
		sign = "−"
		change = -change
	}
	return sign + formatNumber(change) + "%"
}

// formatNumber writes a whole number with thousands separators.
func formatNumber(v float64) string {
	n := int64(math.Round(v))
	sign := ""
	if n < 0 {
		sign, n = "−", -n
	}
	digits := strconv.FormatInt(n, 10)
	var out strings.Builder
	for i, r := range digits {
		if i > 0 && (len(digits)-i)%3 == 0 {
			out.WriteByte(',')
		}
		out.WriteRune(r)
	}
	return sign + out.String()
}

func colorOf(t tokens.Theme, index int) s.Color {
	switch index % 4 {
	case 0:
		return t.AccentMark
	case 1:
		if t.Mode == tokens.Dark {
			return s.Hex("#9b7bff")
		}
		return s.Hex("#7c4dff")
	case 2:
		return t.OKMark
	default:
		return t.WarnMark
	}
}

func sparkSVG(t tokens.Theme, stat Stat, period, colorIndex int, shared *[2]float64, fill bool) *ui.SVG {
	v := Value{}
	if period < len(stat.Values) {
		v = stat.Values[period]
	}
	lo, hi := 0.0, 1.0
	if shared != nil {
		lo, hi = shared[0], shared[1]
	} else {
		first := true
		for _, val := range stat.Values {
			for _, y := range val.Points {
				if first || y < lo {
					lo = y
				}
				if first || y > hi {
					hi = y
				}
				first = false
			}
		}
	}
	if hi == lo {
		hi = lo + 1
	}
	p := v.Points
	if len(p) == 0 {
		p = []float64{lo}
	}
	const w, h = float32(100), float32(30)
	x := func(i int) float32 {
		if len(p) == 1 {
			return 0
		}
		return float32(i) / float32(len(p)-1) * w
	}
	y := func(val float64) float32 {
		return h - 1 - float32((val-lo)/(hi-lo))*(h-2)
	}
	var line strings.Builder
	for i, val := range p {
		if i == 0 {
			fmt.Fprintf(&line, "M%.1f %.1f", x(i), y(val))
		} else {
			fmt.Fprintf(&line, "L%.1f %.1f", x(i), y(val))
		}
	}
	color := css(colorOf(t, colorIndex))
	area := ""
	if fill {
		area = fmt.Sprintf(`<path d="%sL%.1f %.0fL0 %.0fZ" fill="%s" fill-opacity="0.16"/>`, line.String(), w, h, h, color)
	}
	doc := fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %.0f %.0f" width="%.0f" height="%.0f" preserveAspectRatio="none">`+
		`%s<path d="%s" fill="none" stroke="%s" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/></svg>`,
		w, h, w, h, area, line.String(), color)
	return ui.MustParseSVG([]byte(doc))
}

func css(c s.Color) string { return fmt.Sprintf("#%02x%02x%02x", c.R, c.G, c.B) }
