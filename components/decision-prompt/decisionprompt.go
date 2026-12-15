// Package decisionprompt is the native port of DesignMe's DecisionPrompt: the
// agent asks a few quick multiple-choice questions before it starts, one at a
// time, then shows a summary of the answers and a line saying it has started.
package decisionprompt

import (
	"fmt"
	"strconv"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Option is one answer row.
type Option struct {
	Label  string
	Detail string // quiet text at the end, like "3 frames" or "Recommended"
}

// Question is one question and its choices. Label is the short name used in
// the summary, like "Scope".
type Question struct {
	Question string
	Label    string
	Options  []Option
}

// Skipped answers a question with "let the agent decide".
const Skipped = -1

// Live holds the values that may change after the view is made.
type Live struct {
	Answers *ui.Signal[[]int]
	Started *ui.Signal[bool]
}

// Props is the static configuration. Answers hold an option index per
// question, or Skipped; an unset entry is still waiting.
type Props struct {
	Questions       []Question
	Answers         []int
	DefaultAnswers  []int
	OnAnswersChange func([]int)
	OnComplete      func([]int)
	SkippedLabel    string
	StartLabel      string
	Started         bool
	StartedLabel    string
	Bare            bool
	Live            *Live
}

// SameAnswers is a ui.Signal equality function for []int.
func SameAnswers(a, b []int) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

func indexes(n int) []int {
	out := make([]int, n)
	for i := range out {
		out[i] = i
	}
	return out
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func hair(t tokens.Theme) s.Color {
	if t.Style == tokens.Studio {
		return t.Hair
	}
	return alpha(t.Line, 0.5)
}

// New builds the prompt. It runs once; answers and the started flag change
// through Props.Live or the callbacks.
func New(t tokens.Theme, p Props) ui.Element {
	if p.SkippedLabel == "" {
		p.SkippedLabel = "Agent decides"
	}
	if p.StartLabel == "" {
		p.StartLabel = "Starting"
	}
	studio := t.Style == tokens.Studio
	n := len(p.Questions)

	answersVal := p.DefaultAnswers
	if p.Answers != nil {
		answersVal = p.Answers
	}
	answersSig := ui.NewSignalFunc(answersVal, SameAnswers)
	if p.Live != nil && p.Live.Answers != nil {
		answersSig = p.Live.Answers
	}
	startedSig := ui.NewSignal(p.Started)
	if p.Live != nil && p.Live.Started != nil {
		startedSig = p.Live.Started
	}
	selSig := ui.NewSignal(0)

	at := func() int { return len(answersSig.Get()) }
	done := func() bool { return at() >= n }
	write := func(all []int) {
		answersSig.Set(all)
		if p.OnAnswersChange != nil {
			p.OnAnswersChange(all)
		}
	}
	next := func(skipped bool) {
		all := append([]int{}, answersSig.Peek()...)
		if len(all) >= n {
			return
		}
		answer := selSig.Peek()
		if skipped {
			answer = Skipped
		}
		all = append(all, answer)
		selSig.Set(0)
		write(all)
		if len(all) >= n && p.OnComplete != nil {
			p.OnComplete(all)
		}
	}
	onKey := func(e ui.KeyEvent) bool {
		if done() {
			return false
		}
		q := p.Questions[at()]
		if len(q.Options) == 0 {
			return false
		}
		if e.Key >= ui.Key0 && e.Key <= ui.Key9 {
			i := int(e.Key - ui.Key0)
			if i >= 1 && i <= len(q.Options) {
				selSig.Set(i - 1)
				return true
			}
			return false
		}
		switch e.Key {
		case ui.KeyEnter:
			next(false)
			return true
		case ui.KeyDown:
			selSig.Set((selSig.Peek() + 1) % len(q.Options))
			return true
		case ui.KeyUp:
			selSig.Set((selSig.Peek() + len(q.Options) - 1) % len(q.Options))
			return true
		}
		return false
	}

	root := ui.Box().Style(s.Of(
		s.Width(440), s.Gap(t.Space3), s.Font(t.Sans), s.TextColor(t.FG),
		s.Radius(t.RadiusIn), t.CardStyle(),
		s.Padding(t.Space4),
		ui.Animate(motion.Transition(t, "base", ui.Transition{Height: true, Colors: true})),
	)).Focusable().Role(ui.RoleGroup).Label("Decision prompt").OnKey(onKey)
	if p.Bare {
		root = ui.Box().Style(s.Of(
			s.Width(440), s.Gap(t.Space3), s.Font(t.Sans), s.TextColor(t.FG),
			s.Radius(t.RadiusIn), s.Padding(t.Space4, 0),
			ui.Animate(motion.Transition(t, "base", ui.Transition{Height: true, Colors: true})),
		)).Focusable().Role(ui.RoleGroup).Label("Decision prompt").OnKey(onKey)
	} else if studio {
		root.Style(s.Of(s.Padding(t.Space4, t.Space4, 0, t.Space4), s.Overflow(s.Clip)))
	}

	root.Children(func() {
		ui.Show(func() bool { return !done() }, func() {
			ui.Row().Style(s.Of(s.Width(s.Fill), s.Align(s.Center), s.Gap(t.Space2))).Children(func() {
				ui.Text(func() string {
					return fmt.Sprintf("Question %d of %d", at()+1, n)
				}).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.FixedLineHeight(16), s.TextColor(t.Muted))
				ui.Box().Style(s.Grow(1))
				ui.Row().Style(s.Of(s.Gap(t.Space1), s.Align(s.Center))).Children(func() {
					ui.For(indexes(n), func(i int) int { return i }, func(i int) {
						ui.Box().Style(s.Of(s.Height(6), s.Radius(t.RadiusTiny), s.Dynamic(func() s.Attr {
							cur := at()
							switch {
							case done():
								return s.Of(s.Width(6), s.Background(t.AccentMark), s.Opacity(0.4))
							case i == cur:
								return s.Of(s.Width(16), s.Background(t.AccentMark))
							case i < cur:
								return s.Of(s.Width(6), s.Background(t.AccentMark), s.Opacity(0.4))
							}
							return s.Of(s.Width(6), s.Background(t.Line))
						})))
					})
				})
			})
		})

		ui.Dynamic(func() {
			all := answersSig.Get()
			if len(all) >= n {
				summary(t, p, all)
				return
			}
			q := p.Questions[len(all)]
			ui.Column().Style(s.Of(s.Gap(0))).Children(func() {
				ui.Text(q.Question).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(14), s.FixedLineHeight(20), s.MarginBottom(t.Space3), s.TextColor(t.FG))
				ui.Column().Style(s.Of(s.Gap(6))).Role(ui.RoleRadioGroup).Label(q.Question).Children(func() {
					for i, opt := range q.Options {
						option(t, studio, i, opt, selSig)
					}
				})
			})
		})

		ui.Dynamic(func() {
			if done() {
				runLine(t, studio, p, startedSig)
				return
			}
			foot := s.Of(
				s.Width(s.Fill), s.Align(s.Center), s.Justify(s.End), s.Gap(6),
				s.MarginTop(t.Space1), s.PaddingTop(t.Space4),
				s.BorderWidth(1, 0, 0, 0), s.BorderColor(hair(t)),
			)
			if studio && !p.Bare {
				foot = s.Of(
					s.Width(s.Fill), s.Align(s.Center), s.Justify(s.End), s.Gap(6),
					s.Margin(4, -t.Space4, 0, -t.Space4), s.Padding(16, t.Space4),
					s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line),
					s.Background(strip(t)), s.Radius(0, 0, t.RadiusCard, t.RadiusCard),
				)
			}
			ui.Row().Style(foot).Children(func() {
				ghostButton(t, "Skip", "Skip", func() { next(true) })
				bg, fg := primary(t)
				ui.ButtonBase().Label("Continue").OnClick(func() { next(false) }).Style(s.Of(
					s.Font(t.Sans), s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill),
					s.Align(s.Center), s.Justify(s.Center), s.Gap(7),
					s.Background(bg), s.TextColor(fg), s.FontSize(12.5),
				)).Children(func() {
					ui.Text("Continue").Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(fg))
					ui.Text("↵").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.TextColor(fg))
				})
			})
		})
	})
	return root
}

func option(t tokens.Theme, studio bool, i int, o Option, sel *ui.Signal[int]) {
	on := func() bool { return sel.Get() == i }
	base := s.Of(
		s.Width(s.Fill), s.MinHeight(40), s.Padding(6, 10), s.Gap(10),
		s.Align(s.Center), s.Justify(s.Start), s.FontSize(13.5), s.TextColor(t.FG2),
		s.Background(t.Surface),
		s.Radius(t.RadiusIn),
		ui.Animate(motion.Transition(t, "base", ui.Transition{Colors: true})),
		s.Hover(s.Background(t.Row)),
		s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.Rail, 0.5)}),
	)
	if studio {
		base = s.Of(
			s.Width(s.Fill), s.MinHeight(40), s.Padding(6, 10), s.Gap(10),
			s.Align(s.Center), s.Justify(s.Start), s.FontSize(13.5), s.TextColor(t.FG2),
			s.Background(t.Surface), s.Radius(10),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
			s.Hover(s.Background(t.Row)),
			s.Shadow(s.BoxShadow{Spread: 1, Color: hair(t)}),
		)
	}
	ui.ButtonBase().Label(o.Label).OnClick(func() { sel.Set(i) }).Role(ui.RoleRadio).AccessSelected(on).Style(base).Style(s.Dynamic(func() s.Attr {
		if on() {
			edge := t.Faint
			if studio {
				edge = s.RGBA(t.FG.R, t.FG.G, t.FG.B, 0.26)
			}
			return s.Of(s.TextColor(t.FG), s.Shadow(s.BoxShadow{Spread: 1, Color: edge}))
		}
		return s.Of()
	})).Children(func() {
		keyBg := t.Hover
		if studio {
			keyBg = t.Chip
		}
		keyInk := t.FG2
		if on() {
			keyBg, keyInk = primary(t)
		}
		ui.Box().Style(s.Of(
			s.Width(20), s.Height(20), s.Align(s.Center), s.Justify(s.Center),
			s.Radius(t.RadiusTiny), s.Background(keyBg), s.TextColor(keyInk),
			ui.Animate(motion.Transition(t, "base", ui.Transition{Colors: true})),
		)).Children(func() {
			ui.Text(strconv.Itoa(i+1)).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(11), s.TextColor(keyInk))
		})
		ui.Text(o.Label).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13.5), s.Dynamic(func() s.Attr {
			if on() {
				return s.TextColor(t.FG)
			}
			return s.TextColor(t.FG2)
		}))
		if o.Detail != "" {
			ui.Box().Style(s.Grow(1))
			ui.Text(o.Detail).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted))
		}
	})
}

func summary(t tokens.Theme, p Props, answers []int) {
	ui.Column().Style(s.Of(s.Width(s.Fill), s.Gap(0))).Children(func() {
		for i, q := range p.Questions {
			last := i == len(p.Questions)-1
			top := float32(8)
			if i == 0 {
				top = 0
			}
			bottom := float32(8)
			bw := float32(1)
			if last {
				bottom, bw = 0, 0
			}
			row := s.Of(s.Width(s.Fill), s.Align(s.Center), s.Gap(10), s.Padding(top, 0, bottom, 0), s.BorderWidth(bw, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)))
			ui.Row().Style(row).Children(func() {
				ui.Text(q.Label).Style(tokens.Font(t, t.WeightRegular)).Style(s.Width(92), s.FontSize(13), s.FixedLineHeight(20), s.TextColor(t.Muted))
				answer := p.SkippedLabel
				if answers[i] != Skipped && answers[i] >= 0 && answers[i] < len(q.Options) {
					answer = q.Options[answers[i]].Label
				}
				ui.Text(answer).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.FixedLineHeight(20), s.TextColor(t.FG))
			})
		}
	})
}

func runLine(t tokens.Theme, studio bool, p Props, started *ui.Signal[bool]) {
	style := s.Of(
		s.Width(s.Fill), s.Align(s.Center), s.Gap(t.Space2),
		s.MarginTop(t.Space1), s.PaddingTop(t.Space4), s.MinHeight(28),
		s.BorderWidth(1, 0, 0, 0), s.BorderColor(hair(t)),
	)
	if studio && !p.Bare {
		style = s.Of(
			s.Width(s.Fill), s.Align(s.Center), s.Gap(t.Space2), s.MinHeight(28),
			s.Margin(4, -t.Space4, 0, -t.Space4), s.Padding(16, t.Space4),
			s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line),
			s.Background(strip(t)), s.Radius(0, 0, t.RadiusCard, t.RadiusCard),
		)
	}
	ui.Row().Style(style).Role(ui.RoleStatus).Children(func() {
		ui.DynamicOn(func() bool { return started.Get() }, func(ok bool) {
			label := p.StartLabel
			if ok {
				if p.StartedLabel != "" {
					label = p.StartedLabel
				}
				mark := t.OKMark
				if studio {
					mark = tokens.Mix(t.OKMark, t.OK, 0.8)
				}
				ui.Icon(glyphs.Get("check", studio)).Style(s.Width(14), s.Height(14), s.TextColor(mark))
			} else {
				ui.Icon(glyphs.Get("think", studio)).Style(s.Width(14), s.Height(14), s.TextColor(t.AccentMark))
			}
			ui.Text(label).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.FixedLineHeight(20), s.TextColor(t.FG))
		})
	})
}

func ghostButton(t tokens.Theme, label, name string, fn func()) {
	ui.ButtonBase().Label(label).OnClick(fn).Style(s.Of(
		s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill),
		s.Background(s.Transparent), s.FontSize(12.5),
		s.Hover(s.Background(t.Row)),
	)).Children(func() {
		ui.Text(name).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.FG2))
	})
}

func primary(t tokens.Theme) (s.Color, s.Color) {
	if t.Style == tokens.Studio {
		return t.Ink, t.OnButton
	}
	return t.Accent, t.OnAccent
}

func strip(t tokens.Theme) s.Color {
	if t.Mode == tokens.Dark {
		return s.Hex("#181818")
	}
	return s.Hex("#fafafa")
}
