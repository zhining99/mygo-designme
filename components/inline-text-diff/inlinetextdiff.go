// Package inlinetextdiff is the native port of DesignMe's InlineTextDiff: the
// agent's edits to a piece of copy, struck and added where they sit in the
// text, accepted or rejected one at a time.
package inlinetextdiff

import (
	"fmt"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Decision is what was decided for one edit.
type Decision string

const (
	Accepted Decision = "accepted"
	Rejected Decision = "rejected"
)

// Edit is one change: the words the copy has now and the agent's suggestion.
type Edit struct {
	Key  string
	From string
	To   string
	Note string // why the agent isn't sure; marks the edit and its toolbar
}

// Part is a plain run of the copy, or one edit.
type Part struct {
	Text string
	Edit *Edit
}

// Plain makes a run of text as it stands.
func Plain(text string) Part { return Part{Text: text} }

// Change makes one of the agent's edits.
func Change(e Edit) Part { return Part{Edit: &e} }

// Labels are the toolbar and header words.
type Labels struct {
	Accept, Reject, AcceptAll, RejectAll string
}

// Live holds the decisions that may change after the view is made.
type Live struct {
	Decisions *ui.Signal[map[string]Decision]
}

// Props is the static configuration.
type Props struct {
	Title             string
	Parts             []Part
	Decisions         map[string]Decision
	DefaultDecisions  map[string]Decision
	OnDecisionsChange func(map[string]Decision)
	DoneLabel         string
	Labels            Labels
	Live              *Live
}

// SameDecisions is a ui.Signal equality function for decisions.
func SameDecisions(a, b map[string]Decision) bool {
	if len(a) != len(b) {
		return false
	}
	for k, v := range a {
		if b[k] != v {
			return false
		}
	}
	return true
}

func editsOf(parts []Part) []Edit {
	var out []Edit
	for _, p := range parts {
		if p.Edit != nil {
			out = append(out, *p.Edit)
		}
	}
	return out
}

func copyDecisions(m map[string]Decision) map[string]Decision {
	out := make(map[string]Decision, len(m)+1)
	for k, v := range m {
		out[k] = v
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

func strip(t tokens.Theme) s.Color {
	if t.Mode == tokens.Dark {
		return s.Hex("#181818")
	}
	return s.Hex("#fafafa")
}

func primary(t tokens.Theme) (s.Color, s.Color) {
	if t.Style == tokens.Studio {
		return t.Ink, t.OnButton
	}
	return t.Accent, t.OnAccent
}

func rowOn(t tokens.Theme) s.Color {
	if t.Style == tokens.Studio {
		a := float32(0.065)
		if t.Mode == tokens.Dark {
			a = 0.12
		}
		return alpha(t.FG, a)
	}
	return t.Hover
}

// New builds the copy and its toolbars. It runs once; decisions change
// through Props.Live or the callbacks.
func New(t tokens.Theme, p Props) ui.Element {
	if p.DoneLabel == "" {
		p.DoneLabel = "Every edit reviewed"
	}
	if p.Labels.Accept == "" {
		p.Labels.Accept = "Accept"
	}
	if p.Labels.Reject == "" {
		p.Labels.Reject = "Reject"
	}
	if p.Labels.AcceptAll == "" {
		p.Labels.AcceptAll = "Accept all"
	}
	if p.Labels.RejectAll == "" {
		p.Labels.RejectAll = "Reject all"
	}
	studio := t.Style == tokens.Studio
	edits := editsOf(p.Parts)
	ordinal := make(map[string]int, len(edits))
	for i, e := range edits {
		ordinal[e.Key] = i
	}

	start := p.DefaultDecisions
	if p.Decisions != nil {
		start = p.Decisions
	}
	decSig := ui.NewSignalFunc(copyDecisions(start), SameDecisions)
	if p.Live != nil && p.Live.Decisions != nil {
		decSig = p.Live.Decisions
	}
	openSig := ui.NewSignal("")

	decision := func(key string) Decision { return decSig.Get()[key] }
	write := func(next map[string]Decision) {
		decSig.Set(next)
		if p.OnDecisionsChange != nil {
			p.OnDecisionsChange(next)
		}
	}
	left := func() int {
		m := decSig.Get()
		n := 0
		for _, e := range edits {
			if m[e.Key] == "" {
				n++
			}
		}
		return n
	}
	accepted := func() int {
		m := decSig.Get()
		n := 0
		for _, e := range edits {
			if m[e.Key] == Accepted {
				n++
			}
		}
		return n
	}
	status := func() string {
		n := left()
		if n == len(edits) {
			return fmt.Sprintf("%d edits to review", n)
		}
		if n > 0 {
			return fmt.Sprintf("%d of %d left", n, len(edits))
		}
		return fmt.Sprintf("%d accepted, %d rejected", accepted(), len(edits)-accepted())
	}
	decide := func(d Decision) {
		key := openSig.Peek()
		if key == "" {
			return
		}
		next := copyDecisions(decSig.Peek())
		next[key] = d
		openSig.Set("")
		write(next)
	}
	all := func(d Decision) {
		next := copyDecisions(decSig.Peek())
		for _, e := range edits {
			if next[e.Key] == "" {
				next[e.Key] = d
			}
		}
		openSig.Set("")
		write(next)
	}
	toggle := func(key string) {
		if openSig.Peek() == key {
			openSig.Set("")
		} else {
			openSig.Set(key)
		}
	}
	onKey := func(e ui.KeyEvent) bool {
		if e.Key == ui.KeyEscape && openSig.Peek() != "" {
			openSig.Set("")
			return true
		}
		return false
	}

	root := ui.Box().Style(s.Of(s.Width(440), s.Font(t.Sans), s.TextColor(t.FG))).OnKey(onKey)
	root.Children(func() {
		ui.Column().Style(s.Of(
			s.Width(s.Fill), s.Gap(t.Space3), s.Padding(t.Space4),
			t.CardStyle(),
			ui.Animate(motion.Transition(t, "base", ui.Transition{Height: true, Colors: true})),
		)).Children(func() {
			head(t, p, studio, status, left, func(d Decision) { all(d) })
			ui.RichText(func() {
				for _, part := range p.Parts {
					if part.Edit == nil {
						if part.Text != "" {
							ui.Text(part.Text)
						}
						continue
					}
					editRuns(t, *part.Edit, ordinal[part.Edit.Key], len(edits), openSig, decision, toggle)
				}
			}).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(14), s.FixedLineHeight(25), s.TextColor(t.FG))
			toolbar(t, studio, p, edits, decSig, openSig, decide)
			footer(t, studio, p, left)
		})
	})
	return root
}

func head(t tokens.Theme, p Props, studio bool, status func() string, left func() int, all func(Decision)) {
	rowStyle := s.Of(s.Width(s.Fill), s.Align(s.Center), s.Gap(t.Space3))
	content := func() {
		ui.Column().Style(s.Of(s.Grow(1), s.Gap(0), s.MaxLines(1))).Children(func() {
			ui.Text(p.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(14), s.FixedLineHeight(20), s.TextColor(t.FG))
			ui.Text(status).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.FixedLineHeight(18), s.TextColor(t.Muted), s.MaxLines(1))
		})
		ui.Show(func() bool { return left() > 0 }, func() {
			ui.Row().Style(s.Of(s.Gap(6), s.Align(s.Center))).Children(func() {
				ghost(t, p.Labels.RejectAll, p.Labels.RejectAll, func() { all(Rejected) })
				bg, fg := primary(t)
				primaryButton(t, p.Labels.AcceptAll, p.Labels.AcceptAll, bg, fg, func() { all(Accepted) })
			})
		})
	}
	if studio {
		ui.Row().Style(s.Of(rowStyle, s.Margin(0, -t.Space4, 0, -t.Space4), s.Padding(0, t.Space4, t.Space4, t.Space4), s.BorderWidth(0, 0, 1, 0), s.BorderColor(t.Line))).Children(content)
		return
	}
	ui.Row().Style(rowStyle).Children(content)
}

func editRuns(t tokens.Theme, e Edit, index, total int, openSig *ui.Signal[string], decision func(string) Decision, toggle func(string)) {
	key := e.Key
	label := fmt.Sprintf("Edit %d of %d: %s, suggested %s", index+1, total, e.From, e.To)
	runs := func() []ui.Span {
		d := decision(key)
		var out []ui.Span
		if d != Accepted {
			st := s.Of(s.TextColor(t.Bad), s.Strikethrough(true), s.Background(t.BadBg), s.Padding(0, 2), s.Margin(0, 6, 0, -2), s.Radius(t.RadiusTiny))
			if d == Rejected {
				st = s.Of(s.TextColor(t.FG), s.Strikethrough(false), s.Background(s.Transparent), s.Padding(0))
			}
			out = append(out, ui.Span{Text: e.From, Style: st})
		}
		if d != Rejected {
			ink, bg := t.OK, t.OKBg
			if d == Accepted {
				ink, bg = t.FG, s.Transparent
			} else if e.Note != "" {
				ink, bg = t.Warn, t.WarnBg
			}
			out = append(out, ui.Span{Text: e.To, Style: s.Of(s.TextColor(ink), s.Background(bg), s.Padding(0, 2), s.MarginLeft(-2), s.Radius(t.RadiusTiny))})
		}
		return out
	}
	ui.Spans(runs).Label(label).Role(ui.RoleButton).
		Expanded(func() bool { return openSig.Get() == key }).
		OnClick(func() { toggle(key) }).
		OnKey(func(ev ui.KeyEvent) bool {
			if ev.Key == ui.KeyEnter || ev.Key == ui.KeySpace {
				toggle(key)
				return true
			}
			return false
		}).
		Style(s.Of(
			s.Radius(t.RadiusTiny),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
			s.Hover(s.Background(t.Row)),
		)).
		Style(s.Dynamic(func() s.Attr {
			if openSig.Get() == key {
				return s.Background(rowOn(t))
			}
			return s.Of()
		}))
}

func toolbar(t tokens.Theme, studio bool, p Props, edits []Edit, decSig *ui.Signal[map[string]Decision], openSig *ui.Signal[string], decide func(Decision)) {
	ui.DynamicOn(func() string { return openSig.Get() }, func(key string) {
		if key == "" {
			return
		}
		var edit Edit
		for _, e := range edits {
			if e.Key == key {
				edit = e
			}
		}
		barStyle := s.Of(
			s.Width(260), s.Gap(t.Space2), s.Padding(t.Space2),
			s.Background(t.Raised), s.Radius(t.RadiusIn), s.Shadow(t.ShadowPops[0], t.ShadowPops[1:]...),
			ui.Animate(motion.Transition(t, "in", ui.Transition{Opacity: true, Pose: true})),
			s.Enter(s.Opacity(0), s.Scale(0.96)),
		)
		if studio {
			barStyle = s.Of(
				s.Width(260), s.Gap(t.Space2), s.Padding(t.Space2),
				s.Background(t.Raised), s.Radius(t.RadiusCard), s.Shadow(t.ShadowPops[0], t.ShadowPops[1:]...),
				ui.Animate(motion.Transition(t, "in", ui.Transition{Opacity: true, Pose: true})),
				s.Enter(s.Opacity(0), s.Scale(0.96)),
			)
		}
		if edit.Note != "" {
			barStyle = s.Of(barStyle, s.Background(tokens.Mix(t.WarnBg, t.Surface, 0.45)))
		}
		ui.Column().Style(barStyle).Role(ui.RoleDialog).Label("Edit").Children(func() {
			if edit.Note != "" {
				ui.Row().Style(s.Of(s.Align(s.Start), s.Gap(t.Space2), s.Padding(2, 2, 0, 2))).Children(func() {
					ui.Icon(warnSign()).Style(s.Width(16), s.Height(16), s.TextColor(t.WarnMark))
					ui.Text(edit.Note).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.FixedLineHeight(18), s.TextColor(t.FG))
				})
			}
			row := s.Of(s.Align(s.Center), s.Gap(6))
			if edit.Note != "" {
				row = s.Of(s.Align(s.Center), s.Gap(6), s.Justify(s.End))
			}
			ui.Row().Style(row).Children(func() {
				if edit.Note != "" {
					lineButton(t, p.Labels.Accept, "Accept", "check", t.FG, func() { decide(Accepted) })
					warnButton(t, p.Labels.Reject, "Reject", func() { decide(Rejected) })
				} else {
					bg, fg := primary(t)
					iconButton(t, p.Labels.Accept, "Accept", "check", bg, fg, func() { decide(Accepted) })
					ghost(t, p.Labels.Reject, "Reject", func() { decide(Rejected) })
				}
			})
		})
	})
}

func footer(t tokens.Theme, studio bool, p Props, left func() int) {
	ui.Show(func() bool { return left() == 0 }, func() {
		style := s.Of(
			s.Width(s.Fill), s.Align(s.Center), s.Gap(6),
			s.PaddingTop(t.Space4), s.BorderWidth(1, 0, 0, 0), s.BorderColor(hair(t)),
		)
		if studio {
			style = s.Of(
				s.Width(s.Fill), s.Align(s.Center), s.Gap(6),
				s.Margin(t.Space1, -t.Space4, -t.Space4, -t.Space4), s.Padding(21, t.Space4),
				s.Background(strip(t)), s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line),
				s.Radius(0, 0, t.RadiusCard, t.RadiusCard),
			)
		}
		ui.Row().Style(style).Role(ui.RoleStatus).Children(func() {
			ui.Icon(glyphs.Get("check", studio)).Style(s.Width(13), s.Height(13), s.TextColor(t.OKMark))
			ui.Text(p.DoneLabel).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.FixedLineHeight(20), s.TextColor(t.FG))
		})
	})
}

func ghost(t tokens.Theme, label, text string, fn func()) {
	ui.ButtonBase().Label(label).OnClick(fn).Style(s.Of(
		s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill),
		s.Background(s.Transparent), s.FontSize(12.5),
		s.Hover(s.Background(t.Row)),
	)).Children(func() {
		ui.Text(text).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.FG2))
	})
}

func primaryButton(t tokens.Theme, label, text string, bg, fg s.Color, fn func()) {
	ui.ButtonBase().Label(label).OnClick(fn).Style(s.Of(
		s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill),
		s.Background(bg), s.TextColor(fg), s.FontSize(12.5),
	)).Children(func() {
		ui.Text(text).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(fg))
	})
}

func iconButton(t tokens.Theme, label, text, iconName string, bg, fg s.Color, fn func()) {
	ui.ButtonBase().Label(label).OnClick(fn).Style(s.Of(
		s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.Gap(7),
		s.Background(bg), s.TextColor(fg), s.FontSize(12.5),
		s.Align(s.Center), s.Justify(s.Center),
	)).Children(func() {
		ui.Icon(glyphs.Get(iconName, t.Style == tokens.Studio)).Style(s.Width(12), s.Height(12), s.TextColor(fg))
		ui.Text(text).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(fg))
	})
}

func lineButton(t tokens.Theme, label, text, iconName string, fg s.Color, fn func()) {
	ui.ButtonBase().Label(label).OnClick(fn).Style(s.Of(
		s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.Gap(7),
		s.Background(t.Surface), s.TextColor(fg), s.FontSize(12.5),
		s.Shadow(s.BoxShadow{Inset: true, Spread: 1, Color: hair(t)}),
		s.Align(s.Center), s.Justify(s.Center),
		s.Hover(s.Background(t.Surface)),
	)).Children(func() {
		ui.Icon(glyphs.Get(iconName, t.Style == tokens.Studio)).Style(s.Width(12), s.Height(12), s.TextColor(fg))
		ui.Text(text).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(fg))
	})
}

func warnButton(t tokens.Theme, label, text string, fn func()) {
	ui.ButtonBase().Label(label).OnClick(fn).Style(s.Of(
		s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.Gap(7),
		s.Background(t.WarnBg), s.TextColor(t.Warn), s.FontSize(12.5),
		s.Shadow(s.BoxShadow{Inset: true, Spread: 1, Color: alpha(t.WarnMark, 0.35)}),
		s.Align(s.Center), s.Justify(s.Center),
	)).Children(func() {
		ui.Icon(glyphs.Get("x", t.Style == tokens.Studio)).Style(s.Width(12), s.Height(12), s.TextColor(t.Warn))
		ui.Text(text).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(t.Warn))
	})
}

var warn = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16"><path d="M8 1.8 15 14.2H1z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 6.3v3.6M8 12v.01" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"/></svg>`))

func warnSign() *ui.SVG { return warn }
