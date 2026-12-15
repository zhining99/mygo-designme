// Package composer is the native port of DesignMe's Composer: a message box
// with attachments, context and mode menus, dictation and send/stop.
package composer

import (
	"strings"
	"time"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Attachment status, as ComposerAttachment upstream.
const (
	StatusReady   = "ready"
	StatusLoading = "loading"
	StatusError   = "error"
)

// Attachment is a file or frame chip above the text.
type Attachment struct {
	Key    string
	Label  string
	Icon   string
	Status string
}

// Bubble is one message in the conversation above the box. "user" is a
// right-aligned card, "agent" is a quiet line, as upstream's .bub/.cpx-ag.
type Bubble struct {
	Role        string // "user" or "agent"
	Text        string
	Attachments []Attachment
}

// Option is one row of the attach, context or mode menu.
type Option struct {
	Value  string
	Label  string
	Detail string
	Icon   string
}

// Message is the value passed to OnSubmit.
type Message struct {
	Text        string
	Attachments []Attachment
}

// DefaultAddOptions is upstream's ADD list, copied as MIT-licensed text.
var DefaultAddOptions = []Option{
	{Value: "file", Label: "Upload a file", Detail: "Images, PDFs or code", Icon: "file"},
	{Value: "figma", Label: "Link a Figma frame", Detail: "From any file you can open", Icon: "frame"},
	{Value: "shot", Label: "Add a screenshot", Detail: "Of the window you're in", Icon: "image"},
}

// DefaultModes is upstream's MODES list.
var DefaultModes = []Option{
	{Value: "ask", Label: "Ask", Detail: "Answer only, change nothing", Icon: "eye"},
	{Value: "edit", Label: "Edit", Detail: "Change frames on a new page", Icon: "edit"},
	{Value: "plan", Label: "Plan", Detail: "Propose steps before it starts", Icon: "list"},
}

const DefaultPlaceholder = "Ask the design agent, or attach a frame"

// Live holds the values that change after the view is made.
type Live struct {
	Value            *ui.Signal[string]
	Attachments      *ui.Signal[[]Attachment]
	Context          *ui.Signal[string]
	Mode             *ui.Signal[string]
	Busy             *ui.Signal[bool]
	Dictating        *ui.Signal[bool]
	DictationSeconds *ui.Signal[int]
	Disabled         *ui.Signal[bool]
}

// Props is the static configuration.
type Props struct {
	Value            string
	Placeholder      string
	Attachments      []Attachment
	Thread           []string
	Bubbles          []Bubble
	Contexts         []Option
	Context          string
	AddOptions       []Option
	Modes            []Option
	Mode             string
	Busy             bool
	Dictating        bool
	DictationSeconds int
	ShowDictate      bool
	Disabled         bool
	OnSubmit         func(Message)
	OnStop           func()
	OnAdd            func(string)
	OnRetry          func(string)
	OnContextChange  func(string)
	OnModeChange     func(string)
	OnDictate        func()
	OnDictationEnd   func(bool)
	Live             *Live
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func sameAttachments(a, b []Attachment) bool {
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

// New builds the composer. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	value := p.Value
	if p.Live != nil && p.Live.Value != nil {
		value = p.Live.Value.Peek()
	}
	attachments := p.Attachments
	if p.Live != nil && p.Live.Attachments != nil {
		attachments = p.Live.Attachments.Peek()
	}
	context := p.Context
	if p.Live != nil && p.Live.Context != nil {
		context = p.Live.Context.Peek()
	}
	mode := p.Mode
	if p.Live != nil && p.Live.Mode != nil {
		mode = p.Live.Mode.Peek()
	}

	if p.Placeholder == "" {
		p.Placeholder = DefaultPlaceholder
	}
	if len(p.AddOptions) == 0 {
		p.AddOptions = DefaultAddOptions
	}
	if len(p.Modes) == 0 {
		p.Modes = DefaultModes
	}
	if mode == "" {
		mode = p.Modes[0].Value
	}

	valueSig := ui.NewSignal(value)
	attSig := ui.NewSignalFunc(attachments, sameAttachments)
	ctxSig := ui.NewSignal(context)
	modeSig := ui.NewSignal(mode)
	if p.Live != nil {
		if p.Live.Value != nil {
			valueSig = p.Live.Value
		}
		if p.Live.Attachments != nil {
			attSig = p.Live.Attachments
		}
		if p.Live.Context != nil {
			ctxSig = p.Live.Context
		}
		if p.Live.Mode != nil {
			modeSig = p.Live.Mode
		}
	}
	busyOf := signalOr(p.Live, func(l *Live) *ui.Signal[bool] { return l.Busy }, p.Busy)
	dictatingOf := signalOr(p.Live, func(l *Live) *ui.Signal[bool] { return l.Dictating }, p.Dictating)
	secondsOf := signalOrInt(p.Live, func(l *Live) *ui.Signal[int] { return l.DictationSeconds }, p.DictationSeconds)

	valueOf := func() string { return valueSig.Get() }
	attachmentsOf := func() []Attachment { return attSig.Get() }
	canSend := func() bool {
		if strings.TrimSpace(valueOf()) == "" && len(attachmentsOf()) == 0 {
			return false
		}
		for _, a := range attachmentsOf() {
			if a.Status == StatusLoading || a.Status == StatusError {
				return false
			}
		}
		return true
	}
	submitWith := func(text string) {
		if !canSend() || busyOf() {
			return
		}
		if p.OnSubmit != nil {
			p.OnSubmit(Message{Text: strings.TrimSpace(text), Attachments: attachmentsOf()})
		}
		valueSig.Set("")
		attSig.Set(nil)
	}
	submit := func() { submitWith(valueOf()) }

	studio := t.Style == tokens.Studio
	root := ui.Box().Style(s.Of(s.Width(440), s.FontSize(14), s.LineHeight(1.5)))
	if p.Live != nil && p.Live.Disabled != nil {
		root.Disabled(p.Live.Disabled)
	} else if p.Disabled {
		root.Disabled(true)
	}
	root.Children(func() {
		if len(p.Bubbles) > 0 {
			ui.Column().Style(s.Of(s.Gap(t.Space3), s.Padding(t.Space4, 0), s.Align(s.End))).Children(func() {
				for _, b := range p.Bubbles {
					messageBubble(t, b)
				}
			})
		} else if len(p.Thread) > 0 {
			ui.Column().Style(s.Of(s.Gap(6), s.Padding(t.Space4, 0))).Children(func() {
				for _, line := range p.Thread {
					ui.Text(line).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.TextColor(t.FG2), s.FontWeight(t.WeightRegular), s.MaxLines(3)))
				}
			})
		}

		boxShadow := t.ShadowAttr()
		if t.Style == tokens.Blueprint {
			boxShadow = s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.Line, 0.5)})
		}
		box := ui.Box().Style(s.Of(
			s.Background(t.Surface), s.Radius(boxRadius(t)), boxShadow,
			s.Padding(14, t.Space4, 4, t.Space4),
			s.When(studio, s.Radius(16)),
		))
		box.Children(func() {
			ui.Show(func() bool { return len(attachmentsOf()) > 0 }, func() {
				ui.Row().Style(s.Of(s.Gap(6), s.Padding(0, 0, t.Space4, 0), s.Wrap(true))).Children(func() {
					ui.For(attachmentsOf, func(a Attachment) string { return a.Key + a.Label }, func(a Attachment) {
						attachmentChip(t, p, a)
					})
				})
			})

			placeholder := func() string {
				if dictatingOf() {
					return "Listening…"
				}
				return p.Placeholder
			}
			ta := ui.TextArea(valueSig).Placeholder(placeholder).Lines(1, 7)
			ta.Label("Message")
			ta.Style(s.Of(
				tokens.Font(t, t.WeightRegular),
				s.Width(s.Fill), s.MinHeight(54), s.MaxHeight(160),
				s.Background(s.Transparent), s.BorderWidth(0),
				s.TextColor(t.FG), s.FontSize(14), s.FontWeight(t.WeightRegular),
			))
			ta.OnTextKey(func(k ui.TextKey) bool {
				if k.Key == ui.KeyEnter && k.Mods == 0 {
					submitWith(k.Text())
					return true
				}
				if k.Key == ui.KeyEscape && dictatingOf() {
					endDictation(p, false)
					return true
				}
				return false
			})

			ui.Show(dictatingOf, func() {
				voiceBar(t, p, secondsOf)
			}, func() {
				toolbar(t, p, valueSig, attSig, ctxSig, modeSig, busyOf, canSend, submit)
			})
		})
	})
	return root
}

func boxRadius(t tokens.Theme) float32 {
	switch t.Style {
	case tokens.Blueprint:
		return 0
	case tokens.Studio:
		return 16
	}
	return 22 // Soft's squircle box: 14px at rk 1.7
}

func signalOr(l *Live, get func(*Live) *ui.Signal[bool], fallback bool) func() bool {
	if l != nil && get(l) != nil {
		return get(l).Get
	}
	return func() bool { return fallback }
}

func signalOrInt(l *Live, get func(*Live) *ui.Signal[int], fallback int) func() int {
	if l != nil && get(l) != nil {
		return get(l).Get
	}
	return func() int { return fallback }
}

func endDictation(p Props, keep bool) {
	if p.OnDictationEnd != nil {
		p.OnDictationEnd(keep)
	}
}

func iconButtonStyle(t tokens.Theme) s.Attr {
	return s.Of(
		tokens.Font(t, t.WeightRegular),
		s.Width(32), s.Height(32), s.Radius(t.RadiusPill),
		s.Align(s.Center), s.Justify(s.Center), s.TextColor(t.FG2),
		s.Background(s.Transparent),
		s.Hover(s.Background(t.Row)),
	)
}

func chipStyle(t tokens.Theme) s.Attr {
	return s.Of(
		tokens.Font(t, t.WeightRegular),
		s.Height(32), s.Padding(0, t.Space3), s.Gap(6), s.Radius(t.RadiusPill),
		s.Align(s.Center), s.FontSize(13), s.TextColor(t.FG2),
		s.Background(s.Transparent),
		s.Hover(s.Background(t.Row)),
	)
}

func menuStyle(t tokens.Theme) s.Attr {
	return s.Of(
		ui.Animate(motion.Transition(t, "in", ui.Transition{Opacity: true, Pose: true})),
		s.Enter(s.Opacity(0), s.Y(-6), s.Scale(0.96)), s.Exit(s.Opacity(0)),
		s.Width(264), s.Padding(4), s.Background(t.Surface), s.Radius(t.RadiusCard),
		t.ShadowAttr(), s.FontSize(13), tokens.Font(t, t.WeightRegular),
	)
}

func menuItem(t tokens.Theme, o Option, selected bool, index int) func() {
	return func() {
		ui.Row().Style(s.Of(tokens.Font(t, t.WeightRegular),
			s.Gap(8), s.Padding(8), s.Radius(t.RadiusSm), s.Align(s.Center),
			ui.Animate(&ui.Transition{Animation: ui.Animation{
				Duration: motion.Animation(t, "in").Duration, Ease: motion.Ease(t),
				Delay: time.Duration(index) * motion.ExactDuration(t, "menu-row"),
			}, Opacity: true, Pose: true}),
			s.Enter(s.Opacity(0), s.Y(-6)),
			s.Hover(s.Background(t.Row)),
			s.When(selected, s.Background(t.Row)),
		)).Children(func() {
			ui.Icon(glyphs.Get(o.Icon, t.Style == tokens.Studio)).Style(s.Width(16), s.Height(16))
			ui.Column().Style(s.Grow(1)).Children(func() {
				ui.Text(o.Label).Style(tokens.Font(t, t.WeightRegular)).Style(s.TextColor(t.FG))
				if o.Detail != "" {
					ui.Text(o.Detail).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted))
				}
			})
			if selected {
				ui.Icon(glyphs.Get("check", t.Style == tokens.Studio)).Style(s.Width(14), s.Height(14), s.TextColor(t.AccentMark))
			}
		})
	}
}

func toolbar(t tokens.Theme, p Props, valueSig *ui.Signal[string], attSig *ui.Signal[[]Attachment], ctxSig, modeSig *ui.Signal[string], busyOf func() bool, canSend func() bool, submit func()) {
	ui.Row().Style(s.Of(s.Gap(4), s.Padding(4, t.Space4, t.Space4, t.Space4), s.Align(s.Center))).Children(func() {
		plusOpen := ui.NewSignal(false)
		plus := ui.MenuBase(plusOpen)
		plus.Trigger.Label("Attach a file or a frame").Style(iconButtonStyle(t)).Children(func() {
			ui.Icon(glyphs.Get("clip", t.Style == tokens.Studio)).Style(s.Width(16), s.Height(16))
		})
		plus.Popup(func(panel ui.Element) {
			panel.Style(menuStyle(t))
			for i, o := range p.AddOptions {
				opt := o
				plus.Item().Label(opt.Label).OnClick(func() {
					if p.OnAdd != nil {
						p.OnAdd(opt.Value)
					}
				}).Children(menuItem(t, opt, false, i))
			}
		})

		if len(p.Contexts) > 0 {
			ctxOpt := optionBy(p.Contexts, ctxSig.Peek())
			ctxOpen := ui.NewSignal(false)
			ctx := ui.MenuBase(ctxOpen)
			ctx.Trigger.Label("What the agent works on").Style(chipStyle(t)).Children(func() {
				ui.Icon(glyphs.Get(ctxOpt.Icon, t.Style == tokens.Studio)).Style(s.Width(16), s.Height(16))
				ui.Text(ctxOpt.Label).Style(tokens.Font(t, t.WeightRegular)).ContentTransition(ui.ContentTransition{Morph: true, Animation: motion.Animation(t, "in")}).Style(s.Of(s.FontSize(13), s.TextColor(t.FG2)))
				ui.Icon(glyphs.Get("chevron", t.Style == tokens.Studio)).Style(s.Width(12), s.Height(12))
			})
			ctx.Popup(func(panel ui.Element) {
				panel.Style(menuStyle(t))
				for i, o := range p.Contexts {
					opt := o
					ctx.Item().Label(opt.Label).OnClick(func() {
						ctxSig.Set(opt.Value)
						if p.OnContextChange != nil {
							p.OnContextChange(opt.Value)
						}
					}).Children(menuItem(t, opt, opt.Value == ctxOpt.Value, i))
				}
			})
		}

		ui.Box().Style(s.Grow(1))

		modeOpt := optionBy(p.Modes, modeSig.Peek())
		modeOpen := ui.NewSignal(false)
		mode := ui.MenuBase(modeOpen)
		mode.Trigger.Label("What the agent may do").Style(chipStyle(t)).Children(func() {
			ui.Icon(glyphs.Get(modeOpt.Icon, t.Style == tokens.Studio)).Style(s.Width(16), s.Height(16))
			ui.Text(modeOpt.Label).Style(tokens.Font(t, t.WeightRegular)).ContentTransition(ui.ContentTransition{Morph: true, Animation: motion.Animation(t, "in")}).Style(s.TextColor(t.FG2))
			ui.Icon(glyphs.Get("chevron", t.Style == tokens.Studio)).Style(s.Width(12), s.Height(12))
		})
		mode.Popup(func(panel ui.Element) {
			panel.Style(menuStyle(t))
			for i, o := range p.Modes {
				opt := o
				mode.Item().Label(opt.Label).OnClick(func() {
					modeSig.Set(opt.Value)
					if p.OnModeChange != nil {
						p.OnModeChange(opt.Value)
					}
				}).Children(menuItem(t, opt, opt.Value == modeOpt.Value, i))
			}
		})

		if p.ShowDictate || p.OnDictate != nil {
			ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Dictate").OnClick(func() {
				if p.OnDictate != nil {
					p.OnDictate()
				}
			}).Style(iconButtonStyle(t)).Children(func() {
				ui.Icon(glyphs.Get("mic", t.Style == tokens.Studio)).Style(s.Width(16), s.Height(16))
			})
		}

		ui.Show(busyOf, func() {
			ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Stop").OnClick(func() {
				if p.OnStop != nil {
					p.OnStop()
				}
			}).Style(s.Of(
				s.Width(32), s.Height(32), s.Radius(t.RadiusPill),
				s.Background(t.Ink), s.TextColor(t.OnButton), s.Align(s.Center), s.Justify(s.Center),
			)).Children(func() {
				ui.Icon(glyphs.Get("stop", t.Style == tokens.Studio)).Style(s.Width(14), s.Height(14))
			})
		}, func() {
			ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Send").Disabled(func() bool { return !canSend() }).OnClick(submit).
				Style(s.Of(
					ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true, Pose: true, Radius: true})),
					s.When(t.Style == tokens.Studio, s.Pressed(s.Scale(0.97))),
					s.Width(32), s.Height(32), s.Radius(sendRadius(t)),
					s.Background(t.Accent), s.TextColor(t.OnAccent),
					s.Align(s.Center), s.Justify(s.Center),
					s.Hover(s.Background(t.Accent2)),
					s.Disabled(disabledSendStyle(t)),
				)).Children(func() {
				if t.Style == tokens.Blueprint {
					ui.Show(func() bool { return !canSend() }, func() {
						ui.Box().Style(s.Of(
							s.Position(s.Absolute), s.Left(0), s.Top(0), s.Width(s.Fill), s.Height(s.Fill),
							ui.GradientFill(ui.Stripes{Color: alpha(t.FG, 0.28), Width: 1, Gap: 4, Angle: 135}),
						))
					})
				}
				ui.Icon(glyphs.Get("up", t.Style == tokens.Studio)).Style(s.Width(16), s.Height(16))
			})
		})
	})
}

func voiceBar(t tokens.Theme, p Props, secondsOf func() int) {
	ui.Row().Style(s.Of(s.Gap(6), s.Padding(4, t.Space4, t.Space4, t.Space4), s.Align(s.Center))).Children(func() {
		ui.Box().Style(s.Of(s.Width(8), s.Height(8), s.Radius(t.RadiusPill), s.Background(t.Bad)))
		ui.Text("Listening").Style(tokens.Font(t, t.WeightRegular)).Style(s.TextColor(t.FG2))
		ui.Text(func() string { return clock(secondsOf()) }).Style(tokens.Font(t, t.WeightRegular)).Style(s.TextColor(t.Muted), s.FontSize(12))
		ui.Box().Style(s.Grow(1))
		ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Cancel").OnClick(func() { endDictation(p, false) }).Style(s.Of(
			s.Height(28), s.Padding(0, t.Space3), s.Radius(t.RadiusPill), s.TextColor(t.FG2),
			s.Background(s.Transparent), s.Hover(s.Background(t.Row)),
		)).Children(func() { ui.Text("Cancel").Style(tokens.Font(t, t.WeightRegular)) })
		ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Done").OnClick(func() { endDictation(p, true) }).Style(s.Of(
			s.Height(28), s.Padding(0, t.Space3), s.Radius(t.RadiusPill),
			s.Background(t.Accent), s.TextColor(t.OnAccent),
		)).Children(func() { ui.Text("Done").Style(tokens.Font(t, t.WeightRegular)) })
	})
}

func attachmentChip(t tokens.Theme, p Props, a Attachment) {
	ui.Row().Style(s.Of(
		ui.Animate(motion.Transition(t, "base", ui.Transition{Opacity: true, Position: true, Colors: true})),
		s.Enter(s.Opacity(0), s.Y(6)), s.Exit(s.Opacity(0)),
		s.Height(30), s.Gap(4), s.Padding(0, 8), s.Radius(t.RadiusTag),
		s.Background(t.Chip), s.FontSize(12), s.TextColor(t.FG2),
		s.When(a.Status == StatusError, s.TextColor(t.Bad)),
	)).Children(func() {
		switch a.Status {
		case StatusLoading:
			ui.Spinner().Style(s.Width(14), s.Height(14)).Label("Loading attachment")
		case StatusError:
			ui.Icon(glyphs.Get("alert", t.Style == tokens.Studio)).Style(s.Width(14), s.Height(14))
		default:
			icon := a.Icon
			if icon == "" {
				icon = "clip"
			}
			ui.Icon(glyphs.Get(icon, t.Style == tokens.Studio)).Style(s.Width(14), s.Height(14))
		}
		ui.Text(a.Label).Style(tokens.Font(t, t.WeightRegular))
		if a.Status == StatusError && p.OnRetry != nil {
			ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Try again").OnClick(func() { p.OnRetry(a.Key) }).Style(iconButtonStyle(t)).Children(func() {
				ui.Icon(glyphs.Get("refresh", t.Style == tokens.Studio)).Style(s.Width(12), s.Height(12))
			})
		}
		ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Remove " + a.Label).Style(iconButtonStyle(t)).Children(func() {
			ui.Icon(glyphs.Get("x", t.Style == tokens.Studio)).Style(s.Width(12), s.Height(12))
		})
	})
}

func optionBy(options []Option, value string) Option {
	for _, o := range options {
		if o.Value == value {
			return o
		}
	}
	if len(options) == 0 {
		return Option{}
	}
	return options[0]
}

func clock(seconds int) string {
	if seconds < 0 {
		seconds = 0
	}
	return itoa(seconds/60) + ":" + pad2(seconds%60)
}

func pad2(v int) string {
	if v < 10 {
		return "0" + itoa(v)
	}
	return itoa(v)
}

func itoa(v int) string {
	if v == 0 {
		return "0"
	}
	var b [20]byte
	i := len(b)
	for v > 0 {
		i--
		b[i] = byte('0' + v%10)
		v /= 10
	}
	return string(b[i:])
}

// messageBubble draws the upstream thread hierarchy: a user message is a
// card with its file chips above the words; an agent message is a quiet line.
func messageBubble(t tokens.Theme, b Bubble) {
	if b.Role == "agent" {
		ui.Text(b.Text).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(14), s.TextColor(t.FG2), s.Align(s.End)))
		return
	}
	cardWidth := float32(374)
	if t.Style == tokens.Blueprint {
		cardWidth = 300
	}
	card := s.Of(
		tokens.Font(t, t.WeightRegular),
		s.MaxWidth(cardWidth), s.Align(s.Start), s.Padding(t.Space4),
		s.Background(t.Hover), s.Radius(t.RadiusCard),
		s.FontSize(14), s.LineHeight(1.45), s.TextColor(t.FG),
	)
	if t.Style == tokens.Blueprint {
		card = s.Of(card, s.Background(t.Chip), s.BorderWidth(1), s.BorderColor(alpha(t.Line, 0.5)))
	}
	ui.Box().Style(card).Children(func() {
		if len(b.Attachments) > 0 {
			ui.Row().Style(s.Of(s.Gap(6), s.Padding(0, 0, 6, 0), s.Wrap(true), s.Justify(s.Start), s.Align(s.Start))).Children(func() {
				for _, a := range b.Attachments {
					messageChip(t, a)
				}
			})
		}
		textStyle := s.Of(s.FontSize(14), s.FontWeight(s.Regular), s.TextColor(t.FG))
		if t.Style == tokens.Blueprint {
			textStyle = s.Of(textStyle, s.NoWrap(true))
		}
		ui.Text(b.Text).Style(tokens.Font(t, t.WeightRegular)).Style(textStyle)
	})
}

func messageChip(t tokens.Theme, a Attachment) {
	ui.Row().Style(s.Of(
		tokens.Font(t, t.WeightRegular),
		s.Height(26), s.Gap(6), s.Padding(0, 10, 0, 8), s.Radius(chipRadius(t)),
		s.Background(t.Surface),
		s.FontSize(12.5), s.FontWeight(s.Regular), s.TextColor(t.FG),
	)).Children(func() {
		icon := a.Icon
		if icon == "" {
			icon = "clip"
		}
		ui.Icon(glyphs.Get(icon, t.Style == tokens.Studio)).Style(s.Width(12), s.Height(12))
		ui.Text(a.Label).Style(tokens.Font(t, t.WeightRegular))
	})
}

func chipRadius(t tokens.Theme) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	return t.RadiusPill
}

func disabledSendStyle(t tokens.Theme) s.Attr {
	if t.Style == tokens.Blueprint {
		return s.Of(
			s.Background(t.Soft),
			ui.GradientFill(ui.Stripes{Color: tokens.HatchColor(t), Width: 1, Gap: 4, Angle: 135}),
			s.TextColor(t.Disabled),
		)
	}
	return s.Of(s.Background(t.Soft), s.TextColor(t.Disabled))
}

// sendRadius follows upstream's current static baseline: square in
// Blueprint, a 32px disc in Soft, and 6px in Studio (card radius - 16px).
func sendRadius(t tokens.Theme) float32 {
	switch t.Style {
	case tokens.Blueprint:
		return 0
	case tokens.Studio:
		return t.RadiusXs
	default:
		return t.RadiusPill
	}
}
