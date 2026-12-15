// Package liveanswer is the native port of DesignMe's LiveAnswer: a question
// and an answer that arrives word by word, with citations, sources, actions
// and follow-up turns.
package liveanswer

import (
	"strconv"
	"strings"
	"time"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/lane3glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// AnswerState is upstream's waiting / thinking / answering / done.
type AnswerState string

const (
	Waiting   AnswerState = "waiting"
	Thinking  AnswerState = "thinking"
	Answering AnswerState = "answering"
	Done      AnswerState = "done"
)

// AnswerRating mirrors upstream's 'good' | 'bad' | null.
type AnswerRating string

const (
	RatingNone AnswerRating = ""
	RatingGood AnswerRating = "good"
	RatingBad  AnswerRating = "bad"
)

// AnswerSource is one numbered citation target.
type AnswerSource struct {
	N      int
	Title  string
	Detail string
	Tip    string
	Mark   string
	// Color is "blue", "purple", "red", or any #rrggbb. Upstream passes
	// var(--dm-av-l/b/r); those three names are the local stand-ins.
	Color string
}

// AnswerTurn is one question and its answer.
type AnswerTurn struct {
	Key        string
	Question   string
	State      AnswerState
	Text       string
	Thoughts   []string
	ThoughtFor int
	Sources    []AnswerSource
}

// Live holds values that change after the view is made.
type Live struct {
	Turns     *ui.Signal[[]AnswerTurn]
	FollowUps *ui.Signal[[]string]
}

// Props is the static configuration. Settled skips entrance animations for
// the offscreen static baselines; interactive and motion views leave it false.
type Props struct {
	Turns         []AnswerTurn
	FollowUps     []string
	OnFollowUp    func(string)
	OnRetry       func(int)
	OnRate        func(int, AnswerRating)
	OnCopy        func(int, string)
	OnSourceClick func(AnswerSource)
	Settled       bool
	Live          *Live
}

// Avatar badge fills, from designme.css:43 (--dm-av-l/b/r).
var badgeFills = map[string]s.Color{
	"purple": s.Hex("#834ff5"),
	"blue":   s.Hex("#126fe6"),
	"red":    s.Hex("#d73341"),
}

func badgeColor(name string) s.Color {
	if c, ok := badgeFills[name]; ok {
		return c
	}
	if strings.HasPrefix(name, "#") {
		return s.Hex(name)
	}
	return badgeFills["blue"]
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func (p Props) turnsOf() func() []AnswerTurn {
	return func() []AnswerTurn {
		if p.Live != nil && p.Live.Turns != nil {
			return p.Live.Turns.Get()
		}
		return p.Turns
	}
}

func (p Props) followUpsOf() func() []string {
	return func() []string {
		if p.Live != nil && p.Live.FollowUps != nil {
			return p.Live.FollowUps.Get()
		}
		return p.FollowUps
	}
}

// New builds the answer thread. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	turnsOf := p.turnsOf()
	root := ui.Box().Style(s.Of(s.Width(s.Fill), s.Gap(14))).Role(ui.RoleList) // live-answer.css:6
	root.Children(func() {
		ui.For(turnsOf, func(turn AnswerTurn) string {
			if turn.Key != "" {
				return turn.Key
			}
			return turn.Question + string(turn.State)
		}, func(turn AnswerTurn) {
			if turn.Question != "" {
				questionBubble(t, turn.Question)
			}
			turnView(t, p, turn, 0)
		})
	})
	return root
}

// questionBubble is the right-aligned question chip: designme.css:280,
// live-answer.css:13.
func questionBubble(t tokens.Theme, question string) {
	ui.Row().Style(s.Of(s.Justify(s.End))).Children(func() {
		style := s.Of(
			s.MaxWidth(s.Percent(85)), s.Background(t.Hover), s.Radius(t.RadiusCard),
			s.Padding(9, 13), s.FontSize(14), s.LineHeight(1.45), s.TextColor(t.FG),
		)
		if t.Style == tokens.Blueprint {
			// designme.css:507: the Blueprint bubble is the chip with a hairline.
			style = s.Of(
				s.MaxWidth(s.Percent(85)), s.Background(t.Chip),
				s.BorderWidth(1), s.BorderColor(alpha(t.Line, 0.5)), s.Radius(t.RadiusCard),
				s.Padding(9, 13), s.FontSize(14), s.LineHeight(1.45), s.TextColor(t.FG),
			)
		}
		ui.Text(question).Style(tokens.Font(t, t.WeightRegular)).Style(style).Role(ui.RoleText)
	})
}

// pickState is shared by a turn's citations and its source list, as upstream's
// hover/pin state is: hovering either highlights both.
type pickState struct {
	active   *ui.Signal[int]
	pin      *ui.Signal[int]
	listOpen *ui.Signal[bool]
}

func (st *pickState) isOn(n int) bool { return st.active.Get() == n || st.pin.Get() == n }

func (st *pickState) pick(n int) {
	if st.pin.Peek() == n {
		st.pin.Set(0)
		return
	}
	st.pin.Set(n)
	st.listOpen.Set(true)
}

func turnView(t tokens.Theme, p Props, turn AnswerTurn, index int) {
	done := turn.State == Done
	picks := &pickState{active: ui.NewSignal(0), pin: ui.NewSignal(0), listOpen: ui.NewSignal(false)}
	col := ui.Box().Style(s.Of(s.Gap(12))) // live-answer.css:17
	col.Children(func() {
		switch turn.State {
		case Waiting:
			return
		case Thinking:
			thinkingLine(t)
		case Answering, Done:
			if len(turn.Thoughts) > 0 {
				thoughtsToggle(t, turn)
			}
		}
		if turn.State == Answering || done {
			for _, par := range strings.Split(turn.Text, "\n\n") {
				if par != "" {
					paragraph(t, p, par, turn, done, picks)
				}
			}
		}
		if done {
			answerActions(t, p, turn, index, picks)
			if len(turn.Sources) > 0 {
				sourcesPanel(t, turn.Sources, p, picks)
			}
		}
	})
	// Follow-ups sit under the last answer, once the thread has a done turn.
	followUpsOf := p.followUpsOf()
	ui.Show(func() bool { return done && len(followUpsOf()) > 0 }, func() {
		followUps(t, p, followUpsOf)
	})
}

// thinkingLine is live-answer.css:18: the four-dot Think and "Thinking".
func thinkingLine(t tokens.Theme) {
	ui.Row().Style(s.Of(s.Gap(8), s.FontSize(13.5), s.TextColor(t.Muted))).Children(func() {
		ui.Row().Style(s.Of(s.Gap(2), s.Width(14), s.Align(s.Center), s.TextColor(t.FG2))).Children(func() {
			for range 4 {
				ui.Box().Style(s.Of(s.Width(2), s.Height(2), s.Radius(t.RadiusPill), s.Background(t.FG2)))
			}
		})
		shimmerLabel(t, "Thinking")
	})
}

// designme.css:304: a 260% band sweeps the text over 2.2s linear.
func shimmerLabel(t tokens.Theme, text string) {
	band := ui.Keyframes([]ui.Keyframe{
		{At: 0, Value: 100, Ease: ui.Linear},
		{At: 2200 * time.Millisecond, Value: -160, Ease: ui.Linear},
	}, ui.KeyframeOptions{Repeat: ui.RepeatForever})
	grad := ui.LinearGradient{Stops: []ui.GradientStop{
		{Color: t.FG2, At: 0}, {Color: t.FG2, At: 0.38},
		{Color: t.Faint, At: 0.5}, {Color: t.FG2, At: 0.62},
		{Color: t.FG2, At: 1},
	}, Angle: 90}
	ui.Box().Style(s.Of(
		s.Position(s.Relative), s.ClipInset(s.Inset{}),
		s.FontSize(13.5), s.TextColor(t.FG2),
	)).Children(func() {
		ui.Text(text).Style(tokens.Font(t, t.WeightRegular)).Style(s.TextColor(t.FG2), s.FontSize(13.5))
		ui.Box().Style(s.Of(
			s.Position(s.Absolute), s.Left(0), s.Top(0), s.Width(s.Fill), s.Height(s.Fill),
			ui.GradientFill(grad), ui.LivePose(ui.AnimatedPose{X: band}),
		))
	})
}

// thoughtsToggle is live-answer.css:19-23, "N steps · Xs" over a folded list.
func thoughtsToggle(t tokens.Theme, turn AnswerTurn) {
	open := ui.NewSignal(false)
	secs := turn.ThoughtFor
	if secs < 1 {
		secs = 1
	}
	label := "step"
	if len(turn.Thoughts) != 1 {
		label = "steps"
	}
	ui.Box().Style(s.Align(s.Start)).Children(func() {
		ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Expanded(open).Label("Toggle thinking steps").OnClick(func() {
			open.Set(!open.Peek())
		}).Style(s.Of(
			s.Gap(6), s.Padding(2, 8), s.MarginLeft(-8), s.Align(s.Center),
			s.Radius(t.RadiusPill), s.Background(s.Transparent), s.TextColor(t.Muted),
			s.FontSize(13.5), s.FontWeight(t.WeightRegular),
			s.Hover(s.TextColor(t.FG2), s.Background(t.Row)),
			s.Pressed(s.Background(t.Press)),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		)).Children(func() {
			ui.Text(strconv.Itoa(len(turn.Thoughts))+" "+label+" · "+strconv.Itoa(secs)+"s").
				Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13.5), s.TextColor(t.Muted))
			ui.Icon(lane3glyphs.Get("chev-d", t.Style == tokens.Studio)).Style(s.Of(
				s.Width(11), s.Height(11), s.TextColor(t.Muted),
				s.Dynamic(func() s.Attr {
					if open.Get() {
						return s.Rotate(180)
					}
					return s.Attr{}
				}),
				ui.Animate(motion.Transition(t, "fast", ui.Transition{Pose: true})),
			))
		})
		ui.Show(open, func() {
			ui.Box().Style(s.Of(
				s.PaddingLeft(12), s.BorderWidth(0, 0, 0, 1), s.BorderColor(alpha(t.Rail, 0.5)),
				s.Gap(4), s.Enter(s.Opacity(0), s.Y(-4)), s.Exit(s.Opacity(0), s.Y(-4)),
			)).Children(func() {
				for _, note := range turn.Thoughts {
					ui.Text(note).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
						s.FontSize(13), s.TextColor(t.Muted), s.LineHeight(1.5),
					)).Role(ui.RoleText)
				}
			})
		})
	})
}

type word struct {
	text  string
	cites []cite
}

type cite struct {
	n    int
	rest string
}

// splitWords hangs a [n] citation on the word before it, as LiveAnswer.tsx:64-75.
func splitWords(par string, streaming bool) []word {
	toks := strings.Fields(par)
	if streaming && len(toks) > 0 && strings.HasPrefix(toks[len(toks)-1], "[") && !strings.Contains(toks[len(toks)-1], "]") {
		toks = toks[:len(toks)-1]
	}
	out := []word{}
	for _, tok := range toks {
		if strings.HasPrefix(tok, "[") {
			if end := strings.Index(tok, "]"); end > 1 {
				if n, err := strconv.Atoi(tok[1:end]); err == nil {
					if len(out) > 0 {
						out[len(out)-1].cites = append(out[len(out)-1].cites, cite{n: n, rest: tok[end+1:]})
						continue
					}
				}
			}
		}
		out = append(out, word{text: tok})
	}
	return out
}

// paragraph is the wrapping answer text: live-answer.css:24-33.
func paragraph(t tokens.Theme, p Props, par string, turn AnswerTurn, done bool, picks *pickState) {
	byN := map[int]AnswerSource{}
	for _, src := range turn.Sources {
		byN[src.N] = src
	}
	tipOf := func(n int) string {
		if s, ok := byN[n]; ok {
			if s.Tip != "" {
				return s.Tip
			}
			return strings.TrimSuffix(s.Title+", "+s.Detail, ", ")
		}
		return "Source " + strconv.Itoa(n)
	}

	ui.Row().Style(s.Of(s.GapX(4), s.GapY(0), s.Wrap(true), s.FontSize(14), s.LineHeight(1.65))).Children(func() {
		for _, w := range splitWords(par, !done) {
			enterAttr := s.Attr{}
			if !p.Settled {
				if t.Style == tokens.Studio {
					enterAttr = s.Enter(s.Opacity(0)) // live-answer.css:66-67
				} else {
					enterAttr = s.Enter(s.Opacity(0), s.Blur(3), s.Y(2)) // live-answer.css:25-26
				}
			}
			wordBox := ui.Row().Style(s.Of(s.NoWrap(true), s.Align(s.Center)))
			wordBox.Children(func() {
				ui.Text(w.text).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(14), s.LineHeight(1.65), s.TextColor(t.FG), enterAttr,
				)).Role(ui.RoleText)
				for _, c := range w.cites {
					citeChip(t, c.n, done, picks, tipOf(c.n))
					if c.rest != "" {
						ui.Text(c.rest).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.FontSize(14), s.LineHeight(1.65), s.TextColor(t.FG), enterAttr,
						))
					}
				}
			})
		}
	})
}

func citeChip(t tokens.Theme, n int, done bool, picks *pickState, tip string) {
	// 17px box top-aligned in the line, the way CSS's vertical-align: super
	// raises a chip after a word (live-answer.css:27): it sits above the
	// baseline rather than centred on the line. Alignment, not a paint
	// offset, so the chip's box is where it draws.
	chip := ui.Box().Style(s.Of(
		s.MinWidth(17), s.Height(17), s.Padding(0, 4), s.Margin(0, 2),
		s.AlignSelf(s.Start),
		s.Radius(t.RadiusTiny), s.Align(s.Center),
		s.FontSize(10.5), s.FontWeight(t.WeightMedium),
		s.Dynamic(func() s.Attr {
			if picks.isOn(n) {
				return s.Of(s.Background(t.AccentBG), s.TextColor(t.AccentFG))
			}
			return s.Of(s.Background(t.Hover), s.TextColor(t.FG2))
		}),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
	)).Label(tip)
	if done {
		chip = chip.Role(ui.RoleButton).OnHover(func(in bool) {
			if in {
				picks.active.Set(n)
			} else if picks.active.Peek() == n {
				picks.active.Set(0)
			}
		}).OnClick(func() { picks.pick(n) })
	}
	chip.Children(func() {
		// Centred by the text's own box, not the parent's justify: a
		// justified child sits at a fractional x, so its glyphs paint a
		// pixel off the box that measures them.
		ui.Text(strconv.Itoa(n)).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
			s.Width(s.Fill), s.TextAlign(s.Center), s.FontSize(10.5),
		))
	})
}

func plain(text string) string {
	paras := strings.Split(text, "\n\n")
	out := make([]string, 0, len(paras))
	for _, par := range paras {
		var b strings.Builder
		for _, w := range splitWords(par, false) {
			if b.Len() > 0 {
				b.WriteByte(' ')
			}
			b.WriteString(w.text)
			for _, c := range w.cites {
				b.WriteString(c.rest)
			}
		}
		out = append(out, b.String())
	}
	return strings.Join(out, "\n\n")
}

func answerActions(t tokens.Theme, p Props, turn AnswerTurn, index int, picks *pickState) {
	studio := t.Style == tokens.Studio
	copied := ui.NewSignal(false)
	rating := ui.NewSignal(RatingNone)

	ui.Row().Style(s.Of(s.Gap(6))).Children(func() {
		ui.Row().Style(s.Of(s.Gap(2), s.MarginLeft(-10))).Children(func() {
			iconButton(t, "Copy", func() *ui.SVG {
				if copied.Get() {
					return glyphs.Get("check", studio)
				}
				return lane3glyphs.Get("copy", studio)
			}, func() {
				text := plain(turn.Text)
				copied.Set(true)
				if p.OnCopy != nil {
					p.OnCopy(index, text)
				}
				c := ui.Current()
				c.After(1600*time.Millisecond, func() { copied.Set(false) })
			}, func() bool { return copied.Get() })
			iconButton(t, "Good answer", func() *ui.SVG { return lane3glyphs.Get("up-thumb", studio) }, func() {
				next := RatingNone
				if rating.Peek() != RatingGood {
					next = RatingGood
				}
				rating.Set(next)
				if p.OnRate != nil {
					p.OnRate(index, next)
				}
			}, func() bool { return rating.Get() == RatingGood })
			iconButton(t, "Bad answer", func() *ui.SVG { return lane3glyphs.Get("down-thumb", studio) }, func() {
				next := RatingNone
				if rating.Peek() != RatingBad {
					next = RatingBad
				}
				rating.Set(next)
				if p.OnRate != nil {
					p.OnRate(index, next)
				}
			}, func() bool { return rating.Get() == RatingBad })
			if p.OnRetry != nil {
				iconButton(t, "Try again", func() *ui.SVG { return glyphs.Get("refresh", studio) }, func() {
					p.OnRetry(index)
				}, func() bool { return false })
			}
		})
		if len(turn.Sources) > 0 {
			sourcesButton(t, turn.Sources, p, picks)
		}
	})
}

func iconButton(t tokens.Theme, label string, icon func() *ui.SVG, onClick func(), on func() bool) {
	ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(label).OnClick(onClick).Style(s.Of(
		s.Width(28), s.Height(28), s.Align(s.Center), s.Justify(s.Center),
		s.Radius(t.RadiusSm), s.Background(s.Transparent), s.TextColor(t.FG2),
		s.Hover(s.Background(t.Row), s.TextColor(t.FG)),
		s.Pressed(s.Background(t.Press)),
		s.Dynamic(func() s.Attr {
			if on() {
				return s.Of(s.Background(t.Row), s.TextColor(t.AccentFG))
			}
			return s.Attr{}
		}),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
	)).Children(func() {
		ui.Icon(icon).Style(s.Of(s.Width(14), s.Height(14))).ContentTransition(ui.ContentTransition{Morph: true, Animation: motion.Animation(t, "in")})
	})
}

func sourcesButton(t tokens.Theme, sources []AnswerSource, p Props, picks *pickState) {
	open := picks.listOpen
	ui.Box().Children(func() {
		ui.ButtonBase().Expanded(open).Label("Sources").OnClick(func() { open.Set(!open.Peek()) }).Style(s.Of(
			s.Gap(8), s.Height(28), s.Padding(0, 9, 0, 6), s.Radius(t.RadiusPill),
			s.Background(s.Transparent), s.TextColor(t.FG2), s.FontSize(12.5),
			s.Hover(s.Background(t.Row), s.TextColor(t.FG)),
			s.Pressed(s.Background(t.Press)),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		)).Children(func() {
			ui.Row().Style(s.Of(s.Gap(2))).Children(func() {
				for _, src := range sources {
					mark := src.Mark
					if mark == "" && src.Title != "" {
						mark = src.Title[:1]
					}
					st := s.Of(
						s.Width(18), s.Height(18), s.Radius(t.RadiusTiny),
						s.Align(s.Center), s.Justify(s.Center),
						s.Background(badgeColor(src.Color)),
					)
					color := s.Hex("#ffffff")
					if t.Style == tokens.Studio {
						st = s.Of(
							s.Width(18), s.Height(18), s.Radius(t.RadiusTiny),
							s.Align(s.Center), s.Justify(s.Center),
							s.Background(t.Chip), s.BorderWidth(1), s.BorderColor(t.Hair),
						)
						color = t.FG2
					}
					ui.Box().Style(st).Children(func() {
						ui.Text(mark).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
							s.FontSize(9.5), s.TextColor(color),
						))
					})
				}
			})
			ui.Text(strconv.Itoa(len(sources)) + " " + func() string {
				if len(sources) == 1 {
					return "source"
				}
				return "sources"
			}()).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5))
			ui.Icon(lane3glyphs.Get("chev-d", t.Style == tokens.Studio)).Style(s.Of(
				s.Width(11), s.Height(11), s.TextColor(t.Muted),
				s.Dynamic(func() s.Attr {
					if open.Get() {
						return s.Rotate(180)
					}
					return s.Attr{}
				}),
				ui.Animate(motion.Transition(t, "fast", ui.Transition{Pose: true})),
			))
		})
	})
}

func sourcesPanel(t tokens.Theme, sources []AnswerSource, p Props, picks *pickState) {
	ui.Show(picks.listOpen, func() {
		ui.Box().Style(s.Of(
			s.Width(s.Fill), s.Gap(2), s.MarginX(-8),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Opacity: true, Pose: true})),
			s.Enter(s.Opacity(0), s.Y(-4)), s.Exit(s.Opacity(0), s.Y(-4)),
		)).Children(func() {
			for _, src := range sources {
				sourceRow(t, src, p, picks)
			}
		})
	})
}

func sourceRow(t tokens.Theme, src AnswerSource, p Props, picks *pickState) {
	ui.ButtonBase().Label(src.Title).OnHover(func(in bool) {
		if in {
			picks.active.Set(src.N)
		} else if picks.active.Peek() == src.N {
			picks.active.Set(0)
		}
	}).OnClick(func() {
		picks.pick(src.N)
		if p.OnSourceClick != nil {
			p.OnSourceClick(src)
		}
	}).Style(s.Of(
		s.Gap(10), s.Padding(7, 8), s.Radius(t.RadiusIn), s.Width(s.Fill), s.Align(s.Start),
		s.FontSize(13), s.TextColor(t.FG), s.Background(s.Transparent),
		s.Dynamic(func() s.Attr {
			if picks.isOn(src.N) {
				return s.Background(t.Row)
			}
			return s.Attr{}
		}),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
	)).Children(func() {
		// The digit centers in a Box: Align and Justify on a Text do not
		// move its glyphs, which stay at the text's start.
		ui.Box().Style(s.Of(
			s.Width(17), s.Height(17), s.Radius(t.RadiusTiny),
			s.Align(s.Center), s.Justify(s.Center), s.Background(t.Hover),
			s.Dynamic(func() s.Attr {
				if picks.isOn(src.N) {
					return s.Background(t.AccentBG)
				}
				return s.Attr{}
			}),
		)).Children(func() {
			ui.Text(strconv.Itoa(src.N)).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
				s.FontSize(10.5), s.LineHeight(1), s.TextColor(t.FG2),
				s.Dynamic(func() s.Attr {
					if picks.isOn(src.N) {
						return s.TextColor(t.AccentFG)
					}
					return s.Attr{}
				}),
			))
		})
		ui.Text(src.Title).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13))
		ui.Text(src.Detail).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(12), s.TextColor(t.Muted), s.Grow(1), s.MaxLines(1),
		))
		ui.Icon(lane3glyphs.Get("external", t.Style == tokens.Studio)).Style(s.Of(
			s.Width(11), s.Height(11), s.TextColor(t.Muted),
			s.Dynamic(func() s.Attr {
				if picks.isOn(src.N) {
					return s.Opacity(1)
				}
				return s.Opacity(0)
			}),
		))
	})
}

func followUps(t tokens.Theme, p Props, followUpsOf func() []string) {
	ui.Box().Style(s.Of(s.Gap(6), s.Align(s.Start))).Children(func() {
		i := 0
		ui.For(followUpsOf, func(q string) string { return q }, func(q string) {
			question := q
			delay := i * 90 // live-answer.html:1209 staggers follow-ups 90ms
			i++
			style := s.Of(
				s.Gap(8), s.Padding(6, 12, 6, 10), s.Radius(t.RadiusPill),
				s.Background(t.Surface), s.BorderWidth(1), s.BorderColor(alpha(t.Line, 0.5)),
				s.FontSize(13), s.TextColor(t.FG2),
				s.Hover(s.TextColor(t.FG), s.BorderColor(alpha(t.Faint, 0.5))),
				s.Pressed(s.Background(t.Press)),
			)
			if !p.Settled {
				style = s.Of(style, s.Enter(s.Opacity(0), s.Y(3)), ui.Animate(&ui.Transition{
					Animation: ui.Animation{Duration: 500 * time.Millisecond, Ease: motion.Ease(t), Delay: time.Duration(delay) * time.Millisecond},
					Opacity:   true, Pose: true,
				}))
			}
			ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(q).OnClick(func() {
				if p.OnFollowUp != nil {
					p.OnFollowUp(question)
				}
			}).Style(style).Children(func() {
				ui.Icon(lane3glyphs.Get("chev-r", t.Style == tokens.Studio)).Style(s.Width(11), s.Height(11))
				ui.Text(q).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13))
			})
		})
	})
}
