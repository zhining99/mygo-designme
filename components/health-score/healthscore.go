// Package healthscore is the native port of DesignMe's HealthScore: an
// account's score ring, four factors that open, and the agent's next move.
package healthscore

import (
	"fmt"
	"math"
	"reflect"
	"strings"

	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Status is a factor's state: on track, watch or at risk.
type Status string

const (
	OK   Status = "ok"
	Warn Status = "warn"
	Bad  Status = "bad"
)

// Factor is one row under the score. Its points out of Max make up the score.
type Factor struct {
	Key     string
	Label   string
	Status  Status
	Value   string
	Unit    string
	Summary string
	Points  int
	Max     int
	Detail  []string
}

// Suggestion is the agent's next move at the foot.
type Suggestion struct {
	Text      string
	Action    string
	Icon      string
	Done      bool
	DoneText  string
	DoneLabel string
}

// Account is what the block shows.
type Account struct {
	Name       string
	Segment    string
	Factors    []Factor
	Score      int // 0 sums the factors' points
	Previous   int // 0 leaves out the change
	Suggestion *Suggestion
}

// Live holds values that may change after the view is made.
type Live struct {
	Account *ui.Signal[Account]
	Open    *ui.Signal[string]
	Busy    *ui.Signal[bool]
}

// Props is the static configuration of the health block.
type Props struct {
	Account  Account
	Label    string
	Period   string
	Bands    [2]int
	Verdicts map[Status]string
	Open     string
	OnOpen   func(key string)
	OnAction func(account Account)
	Live     *Live
}

func sameAccount(a, b Account) bool { return reflect.DeepEqual(a, b) }

func (p Props) label() string {
	if p.Label != "" {
		return p.Label
	}
	return "Account health"
}

func (p Props) period() string {
	if p.Period != "" {
		return p.Period
	}
	return "30 days"
}

func (p Props) bands() [2]int {
	if p.Bands[0] == 0 && p.Bands[1] == 0 {
		return [2]int{70, 50}
	}
	return p.Bands
}

func (p Props) verdict(st Status) string {
	if v, ok := p.Verdicts[st]; ok && v != "" {
		return v
	}
	switch st {
	case OK:
		return "Healthy"
	case Warn:
		return "Watch"
	default:
		return "At risk"
	}
}

func (p Props) factorWord(st Status) string {
	switch st {
	case OK:
		return "On track"
	case Warn:
		return "Watch"
	default:
		return "At risk"
	}
}

func scoreOf(a Account) int {
	if a.Score != 0 {
		return a.Score
	}
	total := 0
	for _, f := range a.Factors {
		total += f.Points
	}
	return total
}

func statusOf(t tokens.Theme, st Status) (mark, ink s.Color) {
	switch st {
	case OK:
		return t.OKMark, t.OK
	case Warn:
		return t.WarnMark, t.Warn
	default:
		return t.BadMark, t.Bad
	}
}

func weakOf(a Account) *Factor {
	var weak *Factor
	for i := range a.Factors {
		f := &a.Factors[i]
		if f.Status == OK {
			continue
		}
		if weak == nil {
			weak = f
			continue
		}
		ma, mb := f.Max, weak.Max
		if ma <= 0 {
			ma = 1
		}
		if mb <= 0 {
			mb = 1
		}
		if float32(f.Points)/float32(ma) < float32(weak.Points)/float32(mb) {
			weak = f
		}
	}
	return weak
}

func bandOf(score int, bands [2]int) Status {
	if score >= bands[0] {
		return OK
	}
	if score >= bands[1] {
		return Warn
	}
	return Bad
}

func changeText(score, previous int, period string) string {
	change := score - previous
	sign := "+"
	if change < 0 {
		sign = "−"
		change = -change
	}
	return fmt.Sprintf("%s%d in %s", sign, change, period)
}

// New builds the health block. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	var account *ui.Signal[Account]
	var open *ui.Signal[string]
	var busy *ui.Signal[bool]
	if p.Live != nil {
		account, open, busy = p.Live.Account, p.Live.Open, p.Live.Busy
	}
	if account == nil {
		account = ui.NewSignalFunc(p.Account, sameAccount)
	}
	if open == nil {
		open = ui.NewSignal(p.Open)
	}
	if busy == nil {
		busy = ui.NewSignal(false)
	}

	studio := t.Style == tokens.Studio
	radius := t.RadiusIn
	if t.Style == tokens.Blueprint {
		radius = 0
	}
	root := ui.Column().Style(s.Of(
		t.CardStyle(), s.Width(440), s.Padding(t.Space4), s.Gap(0),
		s.FontSize(13), s.Radius(radius),
	)).Role(ui.RoleGroup).Label(p.label())

	root.Children(func() {
		ui.Dynamic(func() {
			a := account.Get()
			score := scoreOf(a)
			if score > 100 {
				score = 100
			}
			if score < 0 {
				score = 0
			}
			band := bandOf(score, p.bands())
			_, verdictInk := statusOf(t, band)
			mark, _ := statusOf(t, band)
			verdict := p.verdict(band)
			onTrack := 0
			for _, f := range a.Factors {
				if f.Status == OK {
					onTrack++
				}
			}
			track := fmt.Sprintf("%d of %d", onTrack, len(a.Factors))
			if onTrack == len(a.Factors) {
				track = fmt.Sprintf("all %d", onTrack)
			}
			line := p.label() + ", " + track + " on track"
			change := ""
			if a.Previous != 0 {
				change = changeText(score, a.Previous, p.period())
			}
			weak := weakOf(a)

			if a.Name != "" {
				ui.Column().Style(s.Of(
					s.Width(s.Fill), s.PaddingBottom(19),
					s.BorderWidth(0, 0, 1, 0), s.BorderColor(alpha(t.Line, 0.5)),
				)).Children(func() {
					ui.Text(a.Name).Style(tokens.Font(t, t.WeightSemibold)).Style(s.Of(s.FontSize(15), s.TextColor(t.FG)))
					if a.Segment != "" {
						ui.Text(a.Segment).Style(s.Of(s.FontSize(12.5), s.TextColor(t.Muted)))
					}
				})
			}

			// The score's head: the ring, the verdict and the change.
			ui.Row().Style(s.Of(s.Width(s.Fill), s.Align(s.Center), s.Gap(t.Space3), s.Padding(12, 0))).Children(func() {
				ring := ui.Box().Style(s.Of(s.Width(44), s.Height(44), s.Position(s.Relative))).Role(ui.RoleImage).Label(func() string {
					label := fmt.Sprintf("Health %d of 100, %s", score, strings.ToLower(verdict))
					if change != "" {
						dir := "up"
						delta := score - a.Previous
						if delta < 0 {
							dir, delta = "down", -delta
						}
						label += fmt.Sprintf(", %s %d in %s", dir, delta, p.period())
					}
					return label
				})
				ring.Children(func() {
					ui.Image(ringSVG(t, score, mark)).Style(
						s.Width(44), s.Height(44),
						ui.Animate(motion.Transition(t, "slow", ui.Transition{Pose: true})),
						s.Enter(s.Rotate(-90)),
					)
					ui.Box().Style(s.Of(
						s.Position(s.Absolute), s.Left(0), s.Top(0), s.Width(44), s.Height(44),
						s.Align(s.Center), s.Justify(s.Center),
					)).Children(func() {
						ui.Text(fmt.Sprintf("%d", score)).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(14), s.TextColor(t.FG))
					})
				})
				ui.Column().Style(s.Of(s.Grow(1), s.MinWidth(0))).Children(func() {
					ui.Row().Style(s.Of(s.Width(s.Fill), s.Align(s.End), s.Justify(s.SpaceBetween))).Children(func() {
						ui.Text(verdict).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(14), s.TextColor(verdictInk))
						if change != "" {
							ui.Text(change).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.Muted))
						}
					})
					ui.Text(line).Style(s.Of(s.FontSize(12.5), s.TextColor(t.Muted), s.MaxLines(2)))
				})
			})

			// The four factor rows, each opening its detail under itself.
			ui.Column().Style(s.Of(s.Width(s.Fill), s.Gap(0))).Children(func() {
				for _, f := range a.Factors {
					f := f
					row := ui.ButtonBase().Label(func() string {
						label := f.Label + ": " + f.Summary + ". " + p.factorWord(f.Status)
						if weak != nil && weak.Key == f.Key {
							label += ", the weakest factor"
						}
						return label
					}).Expanded(func() bool { return open.Get() == f.Key }).OnClick(func() {
						next := ""
						if open.Peek() != f.Key {
							next = f.Key
						}
						open.Set(next)
						if p.OnOpen != nil {
							p.OnOpen(next)
						}
					}).Style(s.Of(
						s.Width(s.Fill), s.MinHeight(44), s.Padding(10, 0), s.Gap(t.Space3), s.Align(s.Center),
						s.Background(s.Transparent), s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)),
						s.Radius(t.RadiusSm), s.Hover(s.Background(t.Row)),
						ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
					))
					row.Children(func() {
						dot, _ := statusOf(t, f.Status)
						ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(6), s.Grow(1), s.MinWidth(0))).Children(func() {
							ui.Box().Style(s.Of(s.Width(8), s.Height(8), s.Radius(t.RadiusPill), s.Background(dot)))
							ui.Text(f.Label).Style(ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true}))).Style(s.Dynamic(func() s.Attr {
								if open.Get() == f.Key {
									return s.Of(s.FontSize(13), s.TextColor(t.FG), s.MaxLines(1))
								}
								return s.Of(s.FontSize(13), s.TextColor(t.FG2), s.MaxLines(1))
							}))
							if weak != nil && weak.Key == f.Key {
								ui.Text("Weakest").Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
									s.FontSize(10.5), s.Padding(2, 6), s.Radius(t.RadiusTag),
									s.Background(t.Chip), s.TextColor(t.Muted), s.MaxLines(1),
								))
							}
						})
						ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(5), s.NoShrink(true))).Children(func() {
							ui.Text(f.Value).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(14), s.TextColor(t.FG))
							if f.Unit != "" {
								ui.Text(f.Unit).Style(s.FontSize(12), s.TextColor(t.Muted))
							}
						})
						ui.Box().Style(s.Of(
							s.Width(16), s.Height(16), s.Align(s.Center), s.Justify(s.Center),
							s.TextColor(t.Muted), ui.Animate(motion.Transition(t, "fast", ui.Transition{Pose: true, Colors: true})), s.Dynamic(func() s.Attr {
								if open.Get() == f.Key {
									return s.Of(s.Rotate(180), s.TextColor(t.FG2))
								}
								return s.Of(s.Rotate(0))
							}),
						)).Children(func() {
							ui.Icon(chevron(studio)).Style(s.Width(13), s.Height(13))
						})
					})
					ui.Show(func() bool { return open.Get() == f.Key }, func() {
						ui.Column().Style(s.Of(
							s.Width(s.Fill), s.Padding(0, 0, t.Space3, 20),
							ui.Animate(motion.Transition(t, "out", ui.Transition{Pose: true, Opacity: true})),
							s.Enter(s.Opacity(0), s.Y(6)), s.Exit(s.Opacity(0), s.Y(4)),
						)).Role(ui.RoleGroup).Label(f.Label + " details").Children(func() {
							for _, text := range f.Detail {
								ui.Text(text).Style(s.Of(s.FontSize(12.5), s.LineHeight(1.5), s.TextColor(t.FG), s.MaxLines(3)))
							}
							ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space2), s.PaddingTop(t.Space2))).Children(func() {
								ui.Text(fmt.Sprintf("%d of %d points", f.Points, f.Max)).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted))
								ui.Box().Style(s.Of(s.Width(4), s.Height(4), s.Radius(t.RadiusPill), s.Background(t.Faint)))
								ui.Text(p.factorWord(f.Status)).Style(s.FontSize(12), s.TextColor(t.Muted))
							})
						})
					})
				}
			})

			// The agent's next move.
			if sug := a.Suggestion; sug != nil {
				ui.Row().Style(s.Of(
					s.Width(s.Fill), s.Align(s.Center), s.Gap(t.Space3), s.MinHeight(44),
					s.PaddingTop(t.Space4), s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)),
				)).Children(func() {
					ui.Row().Style(s.Of(s.Grow(1), s.Align(s.Start), s.Gap(t.Space3), s.MinWidth(0))).Children(func() {
						ui.Box().Style(s.Of(s.Width(14), s.Height(14), s.TextColor(t.AccentMark), s.PaddingTop(2))).Children(func() {
							ui.Icon(spark(studio)).Style(s.Width(14), s.Height(14))
						})
						words := sug.Text
						if sug.Done {
							words = sug.DoneText
							if words == "" {
								words = sug.Text
							}
						}
						ui.Text(words).Style(s.Of(s.FontSize(12.5), s.LineHeight(1.45), s.TextColor(t.FG2), s.MaxLines(4)))
					})
					if sug.Done {
						label := sug.DoneLabel
						if label == "" {
							label = "Done"
						}
						ui.Row().Style(s.Of(
							s.Padding(3, 8), s.Gap(4), s.Radius(t.RadiusTag),
							s.Background(t.OKBg), s.TextColor(t.OK), s.NoShrink(true),
						)).Children(func() {
							ui.Icon(check(studio)).Style(s.Width(12), s.Height(12))
							ui.Text(label).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(11))
						})
					} else if p.OnAction != nil {
						ui.Show(func() bool { return busy.Get() }, func() {
							ui.Row().Style(s.Of(
								s.Height(28), s.Padding(0, 12), s.Gap(6), s.NoShrink(true),
								s.Radius(actionRadius(t)), s.Background(actionFill(t, t.Accent)),
								s.TextColor(t.OnAccent),
							)).Children(func() {
								ui.Spinner().Style(s.Width(12), s.Height(12), s.TextColor(t.OnAccent)).Label("Working")
								ui.Text("Working").Style(s.FontSize(12))
							})
						}, func() {
							ui.ButtonBase().Label(sug.Action).OnClick(func() {
								if busy.Peek() {
									return
								}
								busy.Set(true)
								p.OnAction(a)
								busy.Set(false)
							}).Style(s.Of(
								s.Height(28), s.Padding(0, 14), s.Gap(5), s.NoShrink(true),
								s.Radius(actionRadius(t)), s.FontSize(12.5), s.FontWeight(t.WeightMedium),
								s.Background(actionFill(t, t.Accent)),
								s.TextColor(t.OnAccent), s.Hover(s.Background(actionFill(t, t.Accent2))),
								ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
							)).Children(func() {
								if sug.Icon == "mail" {
									ui.Icon(mailIcon(studio)).Style(s.Width(12), s.Height(12))
								} else if sug.Icon == "cal" {
									ui.Icon(calIcon(studio)).Style(s.Width(12), s.Height(12))
								}
								ui.Text(sug.Action).Style(s.FontSize(12.5))
							})
						})
					}
				})
			}
		})
	})
	return root
}

func actionRadius(t tokens.Theme) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	return t.RadiusPill
}

func actionFill(t tokens.Theme, normal s.Color) s.Color {
	if t.Style == tokens.Studio {
		if t.Mode == tokens.Dark {
			return t.Ink
		}
		return t.Ink
	}
	return normal
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func css(c s.Color) string { return fmt.Sprintf("#%02x%02x%02x", c.R, c.G, c.B) }

func ringSVG(t tokens.Theme, score int, mark s.Color) *ui.SVG {
	const (
		cx, cy, r = 22.0, 22.0, 18.0
	)
	body := fmt.Sprintf(`<circle cx="%.0f" cy="%.0f" r="%.0f" fill="none" stroke="%s" stroke-width="4"/>`, cx, cy, r, css(t.Line))
	if score >= 100 {
		body += fmt.Sprintf(`<circle cx="%.0f" cy="%.0f" r="%.0f" fill="none" stroke="%s" stroke-width="4" stroke-linecap="round"/>`, cx, cy, r, css(mark))
	} else if score > 0 {
		frac := float64(score) / 100
		a0 := -math.Pi / 2
		a1 := a0 + frac*2*math.Pi
		x0, y0 := cx+r*math.Cos(a0), cy+r*math.Sin(a0)
		x1, y1 := cx+r*math.Cos(a1), cy+r*math.Sin(a1)
		large := 0
		if frac > .5 {
			large = 1
		}
		body += fmt.Sprintf(`<path d="M%.2f %.2f A%.0f %.0f 0 %d 1 %.2f %.2f" fill="none" stroke="%s" stroke-width="4" stroke-linecap="round"/>`,
			x0, y0, r, r, large, x1, y1, css(mark))
	}
	doc := fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" width="44" height="44">%s</svg>`, body)
	return ui.MustParseSVG([]byte(doc))
}
