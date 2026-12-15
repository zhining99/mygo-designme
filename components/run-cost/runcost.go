// Package runcost is the native port of DesignMe's RunCost: credits a run
// has used against its budget, a meter with the pause cap, the token rows and
// a status chip with the cap switch and a status-driven action button.
package runcost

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

// Status is upstream's RunCostStatus.
type Status string

const (
	Idle    Status = "idle"
	Running Status = "running"
	Stopped Status = "stopped"
	Paused  Status = "paused"
	Spent   Status = "spent"
)

// Row is one label and count under the meter.
type Row struct {
	Label string
	Value float64
}

// Live holds values that may change after the view is made.
type Live struct {
	Used        *ui.Signal[float64]
	Budget      *ui.Signal[float64]
	CapAt       *ui.Signal[float32]
	CapOn       *ui.Signal[bool]
	Status      *ui.Signal[Status]
	StatusLabel *ui.Signal[string]
	ActionLabel *ui.Signal[string]
	Title       *ui.Signal[string]
	Rows        *ui.Signal[[]Row]
}

// Props is the static configuration of the card.
type Props struct {
	Used         float64
	Budget       float64
	CapAt        float32 // percent; 0 means 90
	CapOn        *bool
	DefaultCapOn *bool // nil means on
	OnCapChange  func(bool)
	Status       Status
	StatusLabel  string
	Rows         []Row
	ActionLabel  string
	OnAction     func()
	Title        string
	Bare         bool
	Live         *Live
}

func of[T any](v T, sig *ui.Signal[T]) func() T {
	if sig != nil {
		return sig.Get
	}
	return func() T { return v }
}

func (l *Live) used() *ui.Signal[float64] {
	if l != nil {
		return l.Used
	}
	return nil
}
func (l *Live) budget() *ui.Signal[float64] {
	if l != nil {
		return l.Budget
	}
	return nil
}
func (l *Live) capAt() *ui.Signal[float32] {
	if l != nil {
		return l.CapAt
	}
	return nil
}
func (l *Live) status() *ui.Signal[Status] {
	if l != nil {
		return l.Status
	}
	return nil
}
func (l *Live) title() *ui.Signal[string] {
	if l != nil {
		return l.Title
	}
	return nil
}
func (l *Live) rows() *ui.Signal[[]Row] {
	if l != nil {
		return l.Rows
	}
	return nil
}

func num(v float64) string {
	n := int64(math.Round(v))
	neg := n < 0
	if neg {
		n = -n
	}
	d := strconv.FormatInt(n, 10)
	var b strings.Builder
	for i := range d {
		if i > 0 && (len(d)-i)%3 == 0 {
			b.WriteByte(',')
		}
		b.WriteByte(d[i])
	}
	if neg {
		return "-" + b.String()
	}
	return b.String()
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func mix(a, b s.Color, w float32) s.Color { return tokens.Mix(a, b, w) }

// pb is upstream's --dm-pb / --dm-pb-bg tag pair, which tokens do not expose.
func pb(t tokens.Theme) (fg, bg s.Color) {
	if t.Mode == tokens.Dark {
		return s.Hex("#9ac1fd"), s.Hex("#1b3051")
	}
	return s.Hex("#0963da"), s.Hex("#e0ecfe")
}

func chipFill(t tokens.Theme) s.Color {
	if t.Style == tokens.Studio {
		return t.Chip
	}
	return t.Hover
}

func tagRadius(t tokens.Theme) float32 {
	switch t.Style {
	case tokens.Blueprint:
		return 0
	case tokens.Studio:
		return t.RadiusPill
	}
	return 12
}

func switchRadius(t tokens.Theme) float32 {
	switch t.Style {
	case tokens.Blueprint:
		return 0
	case tokens.Studio:
		return 12.6
	}
	return 15.3
}

func tagColors(t tokens.Theme, st Status) (bg, fg, dot s.Color) {
	switch st {
	case Running:
		if t.Style == tokens.Studio {
			return t.AccentBG, t.AccentFG, t.AccentMark
		}
		fg, bg = pb(t)
		return bg, fg, t.AccentMark
	case Paused:
		return t.WarnBg, t.Warn, t.WarnMark
	case Spent:
		return t.BadBg, t.Bad, t.BadMark
	}
	return chipFill(t), t.FG2, t.FG2
}

func strip(t tokens.Theme) s.Color {
	if t.Mode == tokens.Dark {
		return s.Hex("#181818")
	}
	return s.Hex("#fafafa")
}

func primary(t tokens.Theme) (bg, fg s.Color) {
	if t.Style == tokens.Studio {
		return t.Ink, t.OnInk
	}
	return t.Accent, t.OnAccent
}

func statusLabelOf(p Props, status func() Status, capAt func() float32, blueprint bool) func() string {
	return func() string {
		var word string
		switch {
		case p.Live != nil && p.Live.StatusLabel != nil:
			word = p.Live.StatusLabel.Get()
		case p.StatusLabel != "":
			word = p.StatusLabel
		default:
			switch status() {
			case Running:
				word = "Running"
			case Stopped:
				word = "Stopped"
			case Paused:
				word = fmt.Sprintf("Paused at %s%%", num(float64(capAt())))
			case Spent:
				word = "Budget used"
			default:
				word = "Idle"
			}
		}
		if blueprint {
			return strings.ToUpper(word)
		}
		return word
	}
}

func actionLabelOf(p Props, status func() Status) func() string {
	return func() string {
		if p.Live != nil && p.Live.ActionLabel != nil {
			return p.Live.ActionLabel.Get()
		}
		if p.ActionLabel != "" {
			return p.ActionLabel
		}
		switch status() {
		case Running:
			return "Stop"
		case Stopped:
			return "Resume"
		case Paused:
			return "Raise cap"
		case Spent:
			return "Start over"
		}
		return "Start run"
	}
}

func clamp(v float64) float32 {
	if v < 0 {
		return 0
	}
	if v > 100 {
		return 100
	}
	return float32(v)
}

// New builds the card. It runs once; later values arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Title == "" {
		p.Title = "Credits used"
	}
	if p.Budget <= 0 {
		p.Budget = 1
	}
	if p.CapAt == 0 {
		p.CapAt = 90
	}

	usedOf := of(p.Used, p.Live.used())
	budgetOf := of(p.Budget, p.Live.budget())
	capAtOf := of(p.CapAt, p.Live.capAt())
	statusOf := of(p.Status, p.Live.status())
	titleOf := of(p.Title, p.Live.title())
	rowsOf := of(p.Rows, p.Live.rows())

	on := p.DefaultCapOn == nil || *p.DefaultCapOn
	if p.CapOn != nil {
		on = *p.CapOn
	}
	var capSig *ui.Signal[bool]
	if p.Live != nil && p.Live.CapOn != nil {
		capSig = p.Live.CapOn
	} else {
		capSig = ui.NewSignal(on)
	}
	capOf := capSig.Get

	rootStyle := s.Of(s.Width(s.Fill), s.MaxWidth(440), s.AlignSelf(s.Center), s.FontSize(14), s.TextColor(t.FG))
	if !p.Bare {
		rootStyle = s.Of(rootStyle, t.CardStyle(), s.Padding(t.Space4))
	} else {
		rootStyle = s.Of(rootStyle, s.Padding(t.Space4, 0))
	}
	root := ui.Column().Style(rootStyle)

	root.Children(func() {
		// Head: title and status chip.
		ui.Row().Style(s.Of(s.Align(s.Center), s.Justify(s.SpaceBetween))).Children(func() {
			ui.Text(func() string { return titleOf() }).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.Muted))
			chip := ui.Row().Style(s.Of(s.Height(20), s.Padding(0, 7), s.Gap(5), s.Align(s.Center), s.Radius(tagRadius(t)), s.NoShrink(true),
				ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true}))))
			chip.Style(s.Dynamic(func() s.Attr {
				bg, fg, _ := tagColors(t, statusOf())
				return s.Of(s.Background(bg), s.TextColor(fg))
			}))
			chip.Children(func() {
				dotRadius := t.RadiusPill
				if t.Style == tokens.Blueprint {
					dotRadius = 0
				}
				ui.Box().Style(s.Of(
					s.Width(6), s.Height(6), s.Radius(dotRadius),
					s.Dynamic(func() s.Attr {
						_, _, dot := tagColors(t, statusOf())
						return s.Background(dot)
					}),
				))
				ui.Text(statusLabelOf(p, statusOf, capAtOf, t.Style == tokens.Blueprint)).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(11.5))
			})
		})

		// Big number and budget.
		ui.Row().Style(s.Of(s.MarginTop(6), s.Align(s.Baseline))).Children(func() {
			ui.Text(func() string { return num(usedOf()) }).Style(tokens.Font(t, t.WeightMedium)).Style(
				s.FontSize(14), s.TextColor(t.FG))
			ui.Text(func() string { return " / " + num(budgetOf()) }).Style(tokens.Font(t, t.WeightRegular)).Style(
				s.FontSize(13), s.TextColor(t.Muted))
		})

		// Meter rail, accent fill and the pause marker.
		trackStyle := s.Of(
			s.Width(s.Fill), s.Height(6), s.Radius(t.RadiusXs), s.Background(t.Rail),
			s.Margin(14, 0, t.Space4, 0), s.Position(s.Relative),
		)
		if t.Style == tokens.Studio {
			trackStyle = s.Of(trackStyle, s.Radius(t.RadiusTiny), s.Margin(12, 0, 10, 0))
		}
		track := ui.Box().Style(trackStyle).Role(ui.RoleMeter).Label(func() string { return titleOf() })
		track.Range(0, p.Budget, usedOf)
		track.Children(func() {
			ui.Box().Style(s.Of(
				s.Height(s.Fill), s.Radius(t.RadiusXs),
				s.Dynamic(func() s.Attr {
					bg := t.AccentMark
					if statusOf() == Paused {
						bg = t.WarnMark
					}
					return s.Of(s.Width(s.Percent(clamp(usedOf()/budgetOf()*100))), s.Background(bg))
				}),
			))
			capStyle := s.Of(
				s.Position(s.Absolute), s.Top(-5), s.Bottom(-5), s.Width(2), s.Radius(1),
				s.Background(t.FG2),
				s.Dynamic(func() s.Attr {
					op := float32(1)
					if !capOf() {
						op = 0.2
					}
					return s.Of(s.Left(s.Percent(clamp(float64(capAtOf())))), s.Opacity(op))
				}),
			)
			if t.Style == tokens.Studio {
				capStyle = s.Of(capStyle, s.Background(t.FG))
			}
			ui.Box().Style(capStyle).Tooltip("The agent pauses here")
		})

		// What the run used.
		ui.Show(func() bool { return len(rowsOf()) > 0 }, func() {
			ui.Column().Style(s.Of(s.Gap(2))).Children(func() {
				ui.For(func() []Row { return rowsOf() }, func(r Row) string { return r.Label }, func(r Row) {
					ui.Row().Style(s.Of(
						s.Width(s.Fill), s.Height(28), s.Padding(5, 0), s.Justify(s.SpaceBetween),
						s.FontSize(13), s.TextColor(t.FG2),
					)).Children(func() {
						ui.Text(r.Label).Style(tokens.Font(t, t.WeightRegular))
						ui.Text(func() string {
							for _, q := range rowsOf() {
								if q.Label == r.Label {
									return num(q.Value)
								}
							}
							return num(r.Value)
						}).Style(tokens.Font(t, t.WeightRegular)).Style(s.TextColor(t.FG))
					})
				})
			})
		})

		// Foot: cap switch and the action.
		footStyle := s.Of(
			s.Width(s.Fill), s.Gap(10), s.Align(s.Center), s.Justify(s.SpaceBetween),
			s.MarginTop(t.Space3), s.PaddingTop(t.Space4),
			s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)),
		)
		if t.Style == tokens.Studio {
			footStyle = s.Of(
				s.Width(s.Fill), s.Gap(10), s.Align(s.Center), s.Justify(s.SpaceBetween),
				s.MarginTop(11), s.Padding(t.Space4, t.Space4),
				s.Background(strip(t)), s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line),
				s.Radius(0, 0, t.RadiusCard, t.RadiusCard),
			)
		}
		ui.Row().Style(footStyle).Children(func() {
			swStyle := s.Of(s.Gap(9), s.Align(s.Center), s.FontSize(13), s.TextColor(t.FG2))
			if t.Style == tokens.Studio {
				swStyle = s.Of(swStyle, s.Height(28), s.Padding(0, 10, 0, 8), s.Radius(t.RadiusPill), s.MarginLeft(-8),
					s.Hover(s.Background(t.Row)),
					ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})))
			}
			sw := ui.SwitchBase(capSig).Label(func() string {
				return fmt.Sprintf("Pause at %s percent", num(float64(capAtOf())))
			})
			sw.Style(swStyle).OnChange(func() {
				if p.OnCapChange != nil {
					p.OnCapChange(capSig.Peek())
				}
			})
			sw.Children(func() {
				ui.Box().Style(s.Of(
					s.Width(30), s.Height(18), s.Radius(switchRadius(t)), s.Position(s.Relative), s.NoShrink(true),
					ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
					s.Dynamic(func() s.Attr {
						if capOf() {
							if t.Style == tokens.Studio {
								return s.Background(t.Ink)
							}
							return s.Of(s.Background(t.Accent), s.Shadow(s.BoxShadow{Spread: 1, Color: t.AccentMark}))
						}
						return s.Background(mix(t.Muted, t.Surface, 0.8))
					}),
				)).Children(func() {
					knobRadius := t.RadiusPill
					if t.Style == tokens.Blueprint {
						knobRadius = 0
					}
					ui.Box().Style(s.Of(
						s.Position(s.Absolute), s.Left(2), s.Top(2), s.Width(14), s.Height(14),
						s.Radius(knobRadius),
						ui.Animate(motion.Transition(t, "fast", ui.Transition{Pose: true, Colors: true})),
						s.Dynamic(func() s.Attr {
							col := s.Hex("#ffffff")
							x := float32(0)
							if capOf() {
								x = 12
								col = t.OnAccent
								if t.Style == tokens.Studio {
									col = t.OnInk
								}
							}
							return s.Of(s.Background(col), s.Pose(s.Transform{X: x}))
						}),
					))
				})
				ui.Text(func() string { return fmt.Sprintf("Pause at %s%%", num(float64(capAtOf()))) }).
					Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.NoWrap(true))
			})

			btnStyle := s.Of(s.Height(28), s.Padding(0, 11), s.FontSize(12.5), s.NoShrink(true), s.NoWrap(true),
				ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})))
			if t.Style == tokens.Blueprint {
				btnStyle = s.Of(btnStyle, s.Radius(0))
			} else {
				btnStyle = s.Of(btnStyle, s.Radius(t.RadiusPill))
			}
			btn := ui.ButtonBase().Style(tokens.Font(t, t.WeightMedium)).Label(actionLabelOf(p, statusOf)).Style(btnStyle)
			btn.Children(func() {
				ui.Text(actionLabelOf(p, statusOf)).Style(tokens.Font(t, t.WeightMedium))
			})
			btn.Style(s.Dynamic(func() s.Attr {
				line := statusOf() == Running || statusOf() == Stopped
				if !line {
					bg, fg := primary(t)
					return s.Of(s.Background(bg), s.TextColor(fg), s.BorderWidth(0))
				}
				if t.Style == tokens.Studio {
					return s.Of(s.Background(t.Surface), s.TextColor(t.FG), s.BorderWidth(0))
				}
				return s.Of(s.Background(t.Surface), s.TextColor(t.FG), s.BorderWidth(1), s.BorderColor(alpha(t.Line, 0.5)))
			}))
			btn.OnClick(func() {
				if p.OnAction != nil {
					p.OnAction()
				}
			})
		})
	})
	return root
}
