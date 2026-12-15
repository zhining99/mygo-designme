// Package answerthread is the gallery's complete turn: one conversation card
// with the person's message and the agent's whole answer — its thoughts, its
// tool calls, its reasoning trail, the answer and its sources and actions.
// Upstream has no one-to-one original; the card composes LiveAnswer, Thinking,
// TraceView and ReasoningTrail in their shared visual language.
package answerthread

import (
	"strconv"
	"strings"
	"time"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/lane2"
	"github.com/czn574775237/mygo-designme/internal/lane3glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Tool is one call the agent made while answering.
type Tool struct {
	Key     string
	Icon    string
	Name    string
	Args    string
	Running bool
}

// Live holds the values that change after the view is made.
type Live struct {
	ThinkingOpen  *ui.Signal[bool]
	CitationHover *ui.Signal[int]
	Elapsed       *ui.Signal[int] // whole seconds of the running tool call
}

// Props is the static configuration.
type Props struct {
	Prompt       string
	Attachment   string
	Model        string
	Meta         string
	Thoughts     []string
	ThoughtFor   int
	Tools        []Tool
	Decisions    []string
	Answer       []string
	Citation     int
	Sources      []string
	ThinkingOpen bool
	Elapsed      int
	OnCopy       func(string)
	OnRetry      func()
	OnRate       func(string) // "good", "bad" or "" when a thumb is pressed again
	Live         *Live
}

func itoa(v int) string { return strconv.Itoa(v) }

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

// New builds one complete turn. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Citation == 0 {
		p.Citation = 1
	}
	if p.ThoughtFor <= 0 {
		p.ThoughtFor = 4
	}

	openSig := ui.NewSignal(p.ThinkingOpen)
	hoverSig := ui.NewSignal(0)
	elapsedSig := ui.NewSignal(p.Elapsed)
	if p.Live != nil {
		if p.Live.ThinkingOpen != nil {
			openSig = p.Live.ThinkingOpen
		}
		if p.Live.CitationHover != nil {
			hoverSig = p.Live.CitationHover
		}
		if p.Live.Elapsed != nil {
			elapsedSig = p.Live.Elapsed
		}
	}
	elapsedOf := func() int { return elapsedSig.Get() }

	if len(p.Tools) > 0 && runningTool(p.Tools) {
		startElapsed(elapsedSig)
	}

	root := ui.Box().Style(s.Of(
		tokens.Font(t, t.WeightRegular),
		t.CardStyle(),
		s.Width(440), s.Padding(t.Space4), s.Gap(14),
		s.FontSize(14), s.LineHeight(1.5),
	)).Role(ui.RoleGroup).Label("Answer thread")
	root.Children(func() {
		if p.Prompt != "" || p.Attachment != "" {
			userMessage(t, p)
		}
		if p.Model != "" || p.Meta != "" {
			agentHeader(t, p)
		}
		if len(p.Thoughts) > 0 {
			thinkingBlock(t, p, openSig)
		}
		if len(p.Tools) > 0 {
			toolList(t, p.Tools, elapsedOf)
		}
		if len(p.Decisions) > 0 {
			reasoningList(t, p.Decisions)
		}
		if len(p.Answer) > 0 {
			answerText(t, p, hoverSig)
		}
		footer(t, p, hoverSig)
	})
	return root
}

func runningTool(tools []Tool) bool {
	for _, tool := range tools {
		if tool.Running {
			return true
		}
	}
	return false
}

// startElapsed keeps the running tool call's clock moving while the card is
// mounted. ui.Current's After is cancelled with the component.
func startElapsed(elapsed *ui.Signal[int]) {
	c := ui.Current()
	var tick func()
	tick = func() {
		elapsed.Set(elapsed.Peek() + 1)
		c.After(time.Second, tick)
	}
	c.After(time.Second, tick)
}

// userMessage mirrors Composer's .dm-bub: a right-aligned card with the file
// chip above the words (composer/composer.go messageBubble).
func userMessage(t tokens.Theme, p Props) {
	width := float32(374)
	if t.Style == tokens.Blueprint {
		width = 300
	}
	card := s.Of(
		tokens.Font(t, t.WeightRegular),
		s.MaxWidth(width), s.Align(s.Start), s.Padding(t.Space4),
		s.Background(t.Hover), s.Radius(t.RadiusCard),
		s.FontSize(14), s.LineHeight(1.45), s.TextColor(t.FG),
	)
	if t.Style == tokens.Blueprint {
		card = s.Of(card, s.Background(t.Chip), s.BorderWidth(1), s.BorderColor(alpha(t.Line, 0.5)))
	}
	ui.Row().Style(s.Of(s.Justify(s.End))).Children(func() {
		ui.Box().Style(card).Children(func() {
			if p.Attachment != "" {
				ui.Row().Style(s.Of(s.Gap(6), s.Padding(0, 0, 6, 0), s.Wrap(true), s.Align(s.Start))).Children(func() {
					attachmentChip(t, p.Attachment)
				})
			}
			text := s.Of(s.FontSize(14), s.TextColor(t.FG))
			if t.Style == tokens.Blueprint {
				text = s.Of(text, s.NoWrap(true))
			}
			ui.Text(p.Prompt).Style(tokens.Font(t, t.WeightRegular)).Style(text).Role(ui.RoleText)
		})
	})
}

func attachmentChip(t tokens.Theme, label string) {
	radius := t.RadiusPill
	if t.Style == tokens.Blueprint {
		radius = 0
	}
	ui.Row().Style(s.Of(
		tokens.Font(t, t.WeightRegular),
		s.Height(26), s.Gap(6), s.Padding(0, 10, 0, 8), s.Radius(radius),
		s.Background(t.Surface),
		s.FontSize(12.5), s.TextColor(t.FG),
	)).Children(func() {
		ui.Icon(glyphs.Get("frame", t.Style == tokens.Studio)).Style(s.Width(12), s.Height(12))
		ui.Text(label).Style(tokens.Font(t, t.WeightRegular))
	})
}

func agentHeader(t tokens.Theme, p Props) {
	ui.Row().Style(s.Of(s.Gap(10), s.Align(s.Center))).Children(func() {
		ui.Box().Style(s.Of(
			s.Width(22), s.Height(22), s.Align(s.Center), s.Justify(s.Center),
			s.Radius(agentMarkRadius(t)), s.Background(t.AccentBG), s.TextColor(t.AccentMark),
		)).Children(func() {
			ui.Icon(glyphs.Get("radar", t.Style == tokens.Studio)).Style(s.Width(13), s.Height(13))
		})
		ui.Column().Style(s.Of(s.Gap(0), s.Grow(1))).Children(func() {
			if p.Model != "" {
				ui.Text(p.Model).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
					s.FontSize(13.5), s.FontWeight(t.WeightMedium), s.TextColor(t.FG),
				))
			}
			if p.Meta != "" {
				ui.Text(p.Meta).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(12), s.TextColor(t.Muted),
				))
			}
		})
	})
}

func agentMarkRadius(t tokens.Theme) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	return t.RadiusPill
}

// thinkingBlock is the folded Thoughts control from LiveAnswer over the
// ReasoningTrail's list of notes.
func thinkingBlock(t tokens.Theme, p Props, open *ui.Signal[bool]) {
	ui.Box().Style(s.Of(s.Align(s.Start))).Children(func() {
		ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Expanded(open).Label("Toggle thinking").OnClick(func() {
			open.Set(!open.Peek())
		}).Style(s.Of(
			s.Gap(6), s.Padding(2, 8), s.MarginLeft(-8), s.Align(s.Center),
			s.Radius(t.RadiusPill), s.Background(s.Transparent), s.TextColor(t.Muted),
			s.FontSize(13.5), s.FontWeight(t.WeightRegular),
			s.Hover(s.TextColor(t.FG2), s.Background(t.Row)),
			s.Pressed(s.Background(t.Press)),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		)).Children(func() {
			ui.Text("Thought for "+itoa(p.ThoughtFor)+"s").
				Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13.5), s.TextColor(t.Muted))
			ui.Icon(lane3glyphs.Get("chev-d", t.Style == tokens.Studio)).Style(s.Of(
				s.Width(11), s.Height(11), s.TextColor(t.Muted),
				s.Dynamic(func() s.Attr {
					if open.Get() {
						return s.Attr{}
					}
					return s.Rotate(-90)
				}),
				ui.Animate(motion.Transition(t, "base", ui.Transition{Pose: true})),
			))
		})
		ui.Show(open, func() {
			ui.Box().Style(s.Of(
				s.Padding(2, 0, 2, 12),
				s.BorderWidth(0, 0, 0, 1), s.BorderColor(alpha(t.Rail, 0.5)),
				s.Gap(5),
				ui.Animate(motion.Transition(t, "in", ui.Transition{Opacity: true, Pose: true})),
				s.Enter(s.Opacity(0), s.Y(-4)), s.Exit(s.Opacity(0), s.Y(-4)),
			)).Children(func() {
				for _, thought := range p.Thoughts {
					ui.Text(thought).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
						s.FontSize(13), s.TextColor(t.Muted), s.LineHeight(1.5),
					)).Role(ui.RoleText)
				}
			})
		})
	})
}

func toolList(t tokens.Theme, tools []Tool, elapsedOf func() int) {
	ui.Column().Style(s.Of(s.Gap(2))).Role(ui.RoleList).Children(func() {
		for _, tool := range tools {
			toolRow(t, tool, elapsedOf)
		}
	})
}

func toolRow(t tokens.Theme, tool Tool, elapsedOf func() int) {
	ui.Row().Style(s.Of(
		tokens.Font(t, t.WeightRegular),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		s.Gap(10), s.Padding(7, 8), s.Radius(t.RadiusIn), s.Align(s.Center),
		s.Background(s.Transparent), s.Hover(s.Background(t.Row)),
	)).Children(func() {
		icon := ui.Box().Style(s.Of(
			s.Width(24), s.Height(24), s.Align(s.Center), s.Justify(s.Center),
			s.Radius(t.RadiusSm), s.Background(t.Chip), s.TextColor(t.FG2),
		))
		icon.Children(func() {
			name := tool.Icon
			if name == "" {
				name = "term"
			}
			ui.Icon(lane2.Icon(name, t.Style == tokens.Studio)).Style(s.Width(13), s.Height(13))
		})
		ui.Text(tool.Name).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(13), s.TextColor(t.FG), s.NoWrap(true),
		))
		ui.Text(tool.Args).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.Font(t.Mono), s.FontWeight(s.Weight(t.WeightRegular)),
			s.FontSize(11.5), s.TextColor(t.Muted), s.Grow(1), s.MaxLines(1),
		))
		if tool.Running {
			ui.Spinner().Style(s.Of(s.Width(11), s.Height(11), s.TextColor(t.AccentMark))).Label("Running tool")
			ui.Text(func() string { return "Running · " + itoa(elapsedOf()) + "s" }).
				Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(12), s.TextColor(t.Muted), s.NoWrap(true),
			))
			return
		}
		ui.Icon(lane2.Icon("check", t.Style == tokens.Studio)).Style(s.Of(
			s.Width(12), s.Height(12), s.TextColor(t.OK),
		))
		ui.Text("Done").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(12), s.TextColor(t.Muted),
		))
	})
}

// reasoningList is ReasoningTrail's numbered rail, shortened to the decisions
// that mattered: a small numbered marker over a muted connector.
func reasoningList(t tokens.Theme, decisions []string) {
	ui.Column().Style(s.Of(s.Gap(0))).Role(ui.RoleList).Children(func() {
		for i, decision := range decisions {
			last := i == len(decisions)-1
			ui.Box().Style(s.Of(s.Position(s.Relative), s.Padding(3, 0, 3, 26))).Children(func() {
				if !last {
					rail := s.Of(
						s.Position(s.Absolute), s.Left(8), s.Top(22), s.Bottom(-3),
						s.Width(1), s.Background(t.Line),
					)
					if t.Style == tokens.Blueprint {
						rail = s.Of(rail, ui.GradientFill(ui.Stripes{Color: t.Rail, Width: 1, Gap: 2, Angle: 180}))
					}
					ui.Box().Style(rail)
				}
				ui.Box().Style(s.Of(
					s.Position(s.Absolute), s.Left(0), s.Top(3),
					s.Width(17), s.Height(17), s.Align(s.Center), s.Justify(s.Center),
					s.Radius(t.RadiusTiny), s.Background(t.Hover), s.TextColor(t.FG2),
					s.FontSize(10.5), s.FontWeight(t.WeightMedium),
				)).Children(func() {
					ui.Text(itoa(i + 1)).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(10.5))
				})
				ui.Text(decision).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(13), s.TextColor(t.FG2), s.LineHeight(1.6),
				))
			})
		}
	})
}

// answerText wraps each paragraph word by word so the citation chip can sit
// inline, as LiveAnswer's paragraphs do.
func answerText(t tokens.Theme, p Props, hover *ui.Signal[int]) {
	ui.Box().Style(s.Of(s.Gap(8))).Children(func() {
		for _, paragraph := range p.Answer {
			answerParagraph(t, paragraph, p.Citation, hover)
		}
	})
}

func answerParagraph(t tokens.Theme, paragraph string, n int, hover *ui.Signal[int]) {
	mark := "[" + itoa(n) + "]"
	before, after, found := strings.Cut(paragraph, mark)
	ui.Row().Style(s.Of(
		s.GapX(4), s.GapY(0), s.Wrap(true), s.FontSize(14), s.LineHeight(1.65),
	)).Children(func() {
		for _, word := range strings.Fields(before) {
			answerWord(t, word)
		}
		if found {
			citationChip(t, n, hover)
			for _, word := range strings.Fields(after) {
				answerWord(t, word)
			}
		}
	})
}

func answerWord(t tokens.Theme, word string) {
	ui.Text(word).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
		s.FontSize(14), s.LineHeight(1.65), s.TextColor(t.FG),
	)).Role(ui.RoleText)
}

func citationChip(t tokens.Theme, n int, hover *ui.Signal[int]) {
	// As live-answer's chip: 17px, top-aligned in the line like CSS's
	// vertical-align: super.
	chip := ui.Box().Style(s.Of(
		s.MinWidth(17), s.Height(17), s.Padding(0, 4), s.Margin(0, 2),
		s.AlignSelf(s.Start),
		s.Radius(t.RadiusTiny), s.Align(s.Center),
		s.FontSize(10.5), s.FontWeight(t.WeightMedium),
		s.Dynamic(func() s.Attr {
			if hover.Get() == n {
				return s.Of(s.Background(t.AccentBG), s.TextColor(t.AccentFG))
			}
			return s.Of(s.Background(t.Hover), s.TextColor(t.FG2))
		}),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
	)).Label("Source " + itoa(n)).Role(ui.RoleButton)
	chip.OnHover(func(in bool) {
		if in {
			hover.Set(n)
			return
		}
		if hover.Peek() == n {
			hover.Set(0)
		}
	})
	chip.Children(func() {
		// Centred by the text's own box: a justified child paints its
		// glyphs a pixel off the box that measures them.
		ui.Text(itoa(n)).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
			s.Width(s.Fill), s.TextAlign(s.Center), s.FontSize(10.5),
		))
	})
}

func footer(t tokens.Theme, p Props, hover *ui.Signal[int]) {
	ui.Box().Style(s.Of(
		s.Gap(10), s.Padding(12, 0, 0, 0),
		s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line),
	)).Children(func() {
		if len(p.Sources) > 0 {
			sourcesRow(t, p.Sources, hover)
		}
		actionBar(t, p)
	})
}

func sourcesRow(t tokens.Theme, sources []string, hover *ui.Signal[int]) {
	ui.Row().Style(s.Of(s.Gap(6), s.Align(s.Center))).Children(func() {
		ui.Text("Sources").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(12), s.TextColor(t.Muted),
		))
		for i, source := range sources {
			n := i + 1
			chip := ui.Box().Style(s.Of(
				s.Width(18), s.Height(18), s.Align(s.Center), s.Justify(s.Center),
				s.Radius(t.RadiusTiny), s.FontSize(9.5), s.FontWeight(t.WeightMedium),
				s.Dynamic(func() s.Attr {
					if hover.Get() == n {
						return s.Of(s.Background(t.AccentBG), s.TextColor(t.AccentFG))
					}
					return s.Of(s.Background(t.Chip), s.TextColor(t.FG2))
				}),
				ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
			)).Label(source)
			chip.Children(func() {
				ui.Text(itoa(n)).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(9.5))
			})
		}
	})
}

func actionBar(t tokens.Theme, p Props) {
	copied := ui.NewSignal(false)
	rating := ui.NewSignal("")
	studio := t.Style == tokens.Studio

	ui.Row().Style(s.Of(s.Gap(2), s.MarginLeft(-7), s.Align(s.Center))).Children(func() {
		actionButton(t, "Copy", func() *ui.SVG {
			if copied.Get() {
				return lane2.Icon("check", studio)
			}
			return lane2.Icon("copy", studio)
		}, func() {
			copied.Set(true)
			if p.OnCopy != nil {
				p.OnCopy(plainText(p.Answer, p.Citation))
			}
			ui.Current().After(1600*time.Millisecond, func() { copied.Set(false) })
		}, func() bool { return copied.Get() })

		actionButton(t, "Try again", func() *ui.SVG {
			return lane2.Icon("refresh", studio)
		}, func() {
			if p.OnRetry != nil {
				p.OnRetry()
			}
		}, func() bool { return false })

		actionButton(t, "Good answer", func() *ui.SVG {
			return lane2.Icon("up-thumb", studio)
		}, func() {
			next := ""
			if rating.Peek() != "good" {
				next = "good"
			}
			rating.Set(next)
			if p.OnRate != nil {
				p.OnRate(next)
			}
		}, func() bool { return rating.Get() == "good" })

		actionButton(t, "Bad answer", func() *ui.SVG {
			return lane2.Icon("down-thumb", studio)
		}, func() {
			next := ""
			if rating.Peek() != "bad" {
				next = "bad"
			}
			rating.Set(next)
			if p.OnRate != nil {
				p.OnRate(next)
			}
		}, func() bool { return rating.Get() == "bad" })
	})
}

func actionButton(t tokens.Theme, label string, icon func() *ui.SVG, onClick func(), on func() bool) {
	ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(label).OnClick(onClick).Style(s.Of(
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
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
	)).Children(func() {
		ui.Icon(icon).Style(s.Of(s.Width(14), s.Height(14))).
			ContentTransition(ui.ContentTransition{Morph: true, Animation: motion.Animation(t, "in")})
	})
}

// plainText is the copied answer with its citation marker removed.
func plainText(paragraphs []string, n int) string {
	mark := "[" + itoa(n) + "]"
	out := make([]string, 0, len(paragraphs))
	for _, paragraph := range paragraphs {
		out = append(out, strings.TrimSpace(strings.ReplaceAll(paragraph, mark, "")))
	}
	return strings.Join(out, "\n\n")
}
