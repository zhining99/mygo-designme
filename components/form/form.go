// Package form is the native port of DesignMe's Form: a short card, a project
// brief by default, that an agent can draft and that checks every field on
// submit before showing a confirmation.
package form

import (
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Option is one chip of a choice field.
type Option struct {
	Value string
	Label string
	Tone  string // "b", "l", "m", "p", "r", "y", "k" or "t"
}

// Field is one field of the brief.
type Field struct {
	Key         string
	Label       string
	Type        string // "" or "text", "textarea", "choice"
	Placeholder string
	MaxLength   int
	Rows        int
	Options     []Option
	Validate    func(value string, values map[string]string) string
}

// Live holds values that change after the view is made. A nil signal falls
// back to the static field.
type Live struct {
	Values   *ui.Signal[map[string]string]
	Drafting *ui.Signal[bool]
	Done     *ui.Signal[bool]
}

// Props is the static configuration.
type Props struct {
	Title           string
	Fields          []Field
	Values          map[string]string
	DefaultValues   map[string]string
	OnValuesChange  func(map[string]string)
	OnDraft         func()
	DraftLabel      string
	DraftingLabel   string
	DraftedLabel    string
	DraftedMessage  string
	OnSubmit        func(map[string]string) error
	SubmitLabel     string
	SubmittingLabel string
	InvalidMessage  string
	ErrorMessage    string
	DoneTitle       func(map[string]string) string
	DoneDetail      string
	Live            *Live
}

var (
	sparkSVG = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M8 1.5 9.35 6.65 14.5 8 9.35 9.35 8 14.5 6.65 9.35 1.5 8 6.65 6.65Z"/></svg>`))
	checkSVG = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`))
)

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func cloneMap(m map[string]string) map[string]string {
	out := make(map[string]string, len(m))
	for k, v := range m {
		out[k] = v
	}
	return out
}

func equalMap(a, b map[string]string) bool {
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

func equalBools(a, b map[string]bool) bool {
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

func cloneBoolMap(m map[string]bool) map[string]bool {
	out := make(map[string]bool, len(m))
	for k, v := range m {
		out[k] = v
	}
	return out
}

func stripColor(t tokens.Theme) s.Color {
	if t.Mode == tokens.Dark {
		return s.Hex("#181818")
	}
	return s.Hex("#fafafa")
}

// tone returns the upstream core tag colour of a choice option.
func tone(t tokens.Theme, name string) (s.Color, s.Color) {
	dark := t.Mode == tokens.Dark
	switch name {
	case "b":
		if dark {
			return s.Hex("#9ac1fd"), s.Hex("#1b3051")
		}
		return s.Hex("#0963da"), s.Hex("#e0ecfe")
	case "l":
		if dark {
			return s.Hex("#c0b6fd"), s.Hex("#302a4f")
		}
		return s.Hex("#7314fa"), s.Hex("#eae8fe")
	case "m":
		if dark {
			return s.Hex("#6ad485"), s.Hex("#14391e")
		}
		return s.Hex("#0c7a38"), s.Hex("#d5f5da")
	case "p":
		if dark {
			return s.Hex("#fdab81"), s.Hex("#472806")
		}
		return s.Hex("#ab4d0a"), s.Hex("#fee6d3")
	case "r":
		if dark {
			return s.Hex("#fda8ab"), s.Hex("#4c2124")
		}
		return s.Hex("#ce1141"), s.Hex("#fee4e4")
	case "y":
		if dark {
			return s.Hex("#f5b23a"), s.Hex("#3b2f04")
		}
		return s.Hex("#8c610a"), s.Hex("#f7ebc6")
	case "k":
		if dark {
			return s.Hex("#fda4cb"), s.Hex("#492134")
		}
		return s.Hex("#c6107e"), s.Hex("#fee3ed")
	case "t":
		if dark {
			return s.Hex("#21dce2"), s.Hex("#05373c")
		}
		return s.Hex("#0c7679"), s.Hex("#c5f6fb")
	}
	return t.FG2, t.Chip
}

// New builds the form. It runs once; later changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Title == "" {
		p.Title = "New project brief"
	}
	if p.DraftLabel == "" {
		p.DraftLabel = "Draft with agent"
	}
	if p.DraftingLabel == "" {
		p.DraftingLabel = "Drafting"
	}
	if p.DraftedLabel == "" {
		p.DraftedLabel = "Drafted by the agent"
	}
	if p.DraftedMessage == "" {
		p.DraftedMessage = "Review what the agent drafted"
	}
	if p.SubmitLabel == "" {
		p.SubmitLabel = "Create brief"
	}
	if p.InvalidMessage == "" {
		p.InvalidMessage = "A few fields need a look"
	}
	if p.ErrorMessage == "" {
		p.ErrorMessage = "Something went wrong, try again"
	}
	if p.DoneDetail == "" {
		p.DoneDetail = "The agent is gathering references now"
	}

	initial := cloneMap(p.Values)
	if len(initial) == 0 {
		initial = cloneMap(p.DefaultValues)
	}
	vals := ui.NewSignalFunc(initial, equalMap)
	if p.Live != nil && p.Live.Values != nil {
		vals = p.Live.Values
	}
	drafting := ui.NewSignal(false)
	if p.Live != nil && p.Live.Drafting != nil {
		drafting = p.Live.Drafting
	}
	done := ui.NewSignal(false)
	if p.Live != nil && p.Live.Done != nil {
		done = p.Live.Done
	}
	errors := ui.NewSignalFunc(map[string]string{}, equalMap)
	message := ui.NewSignal("")
	ai := ui.NewSignalFunc(map[string]bool{}, equalBools)

	fieldSig := map[string]*ui.Signal[string]{}
	for _, f := range p.Fields {
		fieldSig[f.Key] = ui.NewSignal(vals.Peek()[f.Key])
	}
	editing := ""

	// Keep the field signals in step with controlled values, and mark the text
	// fields an agent filled while the draft runs until someone edits them.
	ui.WatchFunc(func() map[string]string { return vals.Get() }, func(m, prev map[string]string) {
		touched := map[string]bool{}
		filled := map[string]bool{}
		for _, f := range p.Fields {
			sig := fieldSig[f.Key]
			if sig.Peek() != m[f.Key] {
				sig.Set(m[f.Key])
			}
			if m[f.Key] == prev[f.Key] {
				continue
			}
			touched[f.Key] = true
			if f.Key != editing && f.Type != "choice" && drafting.Peek() {
				filled[f.Key] = true
			}
		}
		if len(touched) > 0 {
			errors.Update(func(e map[string]string) map[string]string {
				out := cloneMap(e)
				for k := range touched {
					delete(out, k)
				}
				return out
			})
		}
		if len(filled) > 0 {
			ai.Update(func(a map[string]bool) map[string]bool {
				out := cloneBoolMap(a)
				for k := range filled {
					out[k] = true
				}
				return out
			})
		}
	}, equalMap)
	ui.Watch(drafting.Get, func(v, prev bool) {
		if prev && !v {
			message.Set(p.DraftedMessage)
		}
	})

	setField := func(key, v string) {
		editing = key
		m := cloneMap(vals.Peek())
		m[key] = v
		vals.Set(m)
		editing = ""
		ai.Update(func(a map[string]bool) map[string]bool {
			out := cloneBoolMap(a)
			delete(out, key)
			return out
		})
		errors.Update(func(e map[string]string) map[string]string {
			out := cloneMap(e)
			delete(out, key)
			return out
		})
		message.Set("")
		if p.OnValuesChange != nil {
			p.OnValuesChange(m)
		}
	}

	runDraft := func() {
		if drafting.Peek() || p.OnDraft == nil {
			return
		}
		drafting.Set(true)
		p.OnDraft()
		if p.Live == nil || p.Live.Drafting == nil {
			drafting.Set(false)
		}
	}

	submit := func() {
		if done.Peek() {
			return
		}
		m := vals.Peek()
		found := map[string]string{}
		for _, f := range p.Fields {
			if f.Validate == nil {
				continue
			}
			if msg := f.Validate(m[f.Key], m); msg != "" {
				found[f.Key] = msg
			}
		}
		errors.Set(found)
		if len(found) > 0 {
			message.Set(p.InvalidMessage)
			return
		}
		message.Set("")
		if p.OnSubmit != nil {
			if err := p.OnSubmit(m); err != nil {
				msg := err.Error()
				if msg == "" {
					msg = p.ErrorMessage
				}
				message.Set(msg)
				return
			}
		}
		done.Set(true)
	}

	root := ui.Box().Style(s.Of(
		t.CardStyle(), s.Width(380), s.Padding(t.Space4), s.Gap(t.Space3),
		tokens.Font(t, t.WeightRegular), s.FontSize(13), s.TextColor(t.FG),
	)).Role(ui.RoleForm).Label(p.Title)

	root.Children(func() {
		ui.Show(done, func() {
			title := func() string {
				if p.DoneTitle != nil {
					return p.DoneTitle(vals.Get())
				}
				first := ""
				if len(p.Fields) > 0 {
					first = vals.Get()[p.Fields[0].Key]
				}
				return first + " created"
			}
			ui.Column().Role(ui.RoleStatus).Style(s.Of(
				s.Align(s.Center), s.Justify(s.Center), s.Gap(6),
				s.Padding(t.Space6, 0), s.TextAlign(s.Center),
			)).Children(func() {
				ui.Icon(checkSVG).Style(s.Of(s.Width(28), s.Height(28), s.TextColor(t.OKMark)))
				ui.Text(title).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(14), s.TextColor(t.FG)))
				ui.Text(p.DoneDetail).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13), s.TextColor(t.Muted)))
			})
		}, func() {
			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space2))).Children(func() {
				ui.Text(p.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(14), s.TextColor(t.FG)))
				ui.Box().Style(s.Of(s.Grow(1)))
				if p.OnDraft != nil {
					draftLabel := func() string {
						if drafting.Get() {
							return p.DraftingLabel
						}
						return p.DraftLabel
					}
					ui.ButtonBase().Label(draftLabel).Disabled(drafting).OnClick(runDraft).Style(s.Of(
						s.Height(28), s.Padding(0, 12), s.Gap(6), s.Radius(t.RadiusPill),
						s.Background(t.Surface), s.BorderWidth(1), s.BorderColor(alpha(t.Line, 0.5)),
						s.Align(s.Center), s.TextColor(t.FG), s.FontSize(12.5),
						s.Hover(s.Background(t.Row)),
						ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
					)).Children(func() {
						ui.Icon(sparkSVG).Style(s.Of(s.Width(12), s.Height(12), s.TextColor(t.Muted)))
						ui.Text(draftLabel).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(12.5), s.TextColor(t.FG)))
					})
				}
			})

			for _, f := range p.Fields {
				field(t, f, fieldSig[f.Key], errors, ai, p, setField)
			}

			ui.Row().Style(s.Of(
				s.Align(s.Center), s.Gap(t.Space2), s.MarginTop(t.Space1),
				s.PaddingTop(t.Space4), s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)),
				s.Dynamic(func() s.Attr {
					if t.Style == tokens.Studio {
						return s.Of(
							s.Margin(t.Space1, -t.Space4, -t.Space4, -t.Space4),
							s.Padding(12, t.Space4), s.BorderWidth(0),
							s.Background(stripColor(t)), s.Radius(0, 0, t.RadiusCard, t.RadiusCard),
							s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line),
						)
					}
					return s.Attr{}
				}),
			)).Children(func() {
				ui.Text(func() string { return message.Get() }).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(12), s.TextColor(t.Muted), s.Grow(1), s.MaxLines(2),
				))
				ui.ButtonBase().Label(p.SubmitLabel).OnClick(submit).Style(s.Of(
					s.Height(28), s.Padding(0, 14), s.Radius(t.RadiusPill),
					s.Align(s.Center), s.Justify(s.Center), s.FontSize(12.5),
					tokens.Font(t, t.WeightMedium),
					s.Background(t.Accent), s.TextColor(t.OnAccent),
					s.Hover(s.Background(t.Accent2)),
				)).Children(func() {
					ui.Text(p.SubmitLabel).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(12.5), s.TextColor(t.OnAccent)))
				})
			})
		})
	})
	return root
}

func field(t tokens.Theme, f Field, sig *ui.Signal[string], errors *ui.Signal[map[string]string], ai *ui.Signal[map[string]bool], p Props, set func(key, value string)) {
	key := f.Key
	errOf := func() string { return errors.Get()[key] }
	bad := func() bool { return errOf() != "" }

	ui.Column().Style(s.Of(s.Gap(5), s.FontSize(12.5), tokens.Font(t, t.WeightMedium))).Children(func() {
		ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space1))).Children(func() {
			ui.Text(f.Label).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(12.5), s.TextColor(t.FG)))
			ui.Show(func() bool { return ai.Get()[key] }, func() {
				ui.Icon(sparkSVG).Role(ui.RoleImage).Label(p.DraftedLabel).Tooltip(p.DraftedLabel).Style(s.Of(
					s.Width(12), s.Height(12), s.TextColor(t.AccentMark),
				))
			})
		})

		style := s.Of(
			s.Height(t.FieldH), s.Padding(10, t.Space3), s.Radius(t.RadiusField),
			s.Background(t.Surface), s.BorderWidth(1), s.BorderColor(alpha(t.FieldLine, 0.5)),
			s.FontSize(13.5), s.TextColor(t.FG), s.PlaceholderColor(t.Muted),
			s.Focused(s.BorderColor(alpha(t.FieldLineStrong, 0.5))),
			s.Invalid(s.BorderColor(t.Bad)),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		)

		switch f.Type {
		case "choice":
			ui.Row().Style(s.Of(s.Gap(6))).Children(func() {
				for _, o := range f.Options {
					choice(t, f, o, sig, set)
				}
			})
		case "textarea":
			rows := f.Rows
			if rows <= 0 {
				rows = 2
			}
			area := ui.TextArea(sig)
			area.Placeholder(f.Placeholder)
			area.Label(f.Label).Invalid(bad)
			area.Style(s.Of(style, s.Padding(10, t.Space3), s.Height(float32(rows)*20+20), s.MinHeight(float32(rows)*20+20), s.LineHeight(1.45)))
			area.OnChange(func() { set(key, sig.Peek()) })
		default:
			ui.Box().Style(s.Of(s.Position(s.Relative))).Children(func() {
				input := ui.TextInput(sig)
				input.Placeholder(f.Placeholder).MaxLength(f.MaxLength)
				input.Label(f.Label).Invalid(bad)
				input.Style(style)
				input.OnChange(func() { set(key, sig.Peek()) })
				if f.MaxLength > 0 {
					ui.Row().Style(s.Of(
						s.Position(s.Absolute), s.Right(t.Space3), s.Top(0), s.Bottom(0), s.Align(s.Center),
					)).Children(func() {
						ui.Text(func() string { return itoa(len(sig.Get())) + "/" + itoa(f.MaxLength) }).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.FontSize(11), s.TextColor(t.Muted),
						))
					})
				}
			})
		}

		ui.Show(bad, func() {
			ui.Text(errOf).Role(ui.RoleAlert).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(11.5), s.TextColor(t.Bad),
			))
		})
	})
}

func choice(t tokens.Theme, f Field, o Option, sig *ui.Signal[string], set func(key, value string)) {
	fg, bg := tone(t, o.Tone)
	on := func() bool { return sig.Get() == o.Value }
	ui.ButtonBase().Label(o.Label).Role(ui.RoleToggleButton).Checked(on).OnClick(func() {
		set(f.Key, o.Value)
	}).Style(s.Of(
		s.Height(26), s.Padding(0, 10), s.Gap(6), s.Radius(t.RadiusTag),
		s.Align(s.Center), s.Background(t.Surface), s.BorderWidth(1),
		s.TextColor(t.FG), s.FontSize(12.5),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		s.Dynamic(func() s.Attr {
			switch {
			case on() && o.Tone != "":
				return s.Of(s.Background(bg), s.TextColor(fg), s.BorderColor(alpha(t.FieldLineStrong, 0.5)))
			case on():
				return s.Of(s.BorderColor(alpha(t.FieldLineStrong, 0.5)), s.Hover(s.Background(t.Hover)))
			default:
				return s.Of(s.BorderColor(alpha(t.FieldLine, 0.5)), s.Hover(s.Background(t.Hover)))
			}
		}),
	)).Children(func() {
		if o.Tone != "" {
			ui.Box().Style(s.Of(s.Width(6), s.Height(6), s.Radius(t.RadiusPill), s.Background(fg)))
		}
		ui.Text(o.Label).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12.5), s.Dynamic(func() s.Attr {
			if on() && o.Tone != "" {
				return s.TextColor(fg)
			}
			return s.TextColor(t.FG)
		})))
	})
}

func itoa(v int) string {
	if v == 0 {
		return "0"
	}
	neg := v < 0
	if neg {
		v = -v
	}
	var b [20]byte
	i := len(b)
	for v > 0 {
		i--
		b[i] = byte('0' + v%10)
		v /= 10
	}
	if neg {
		i--
		b[i] = '-'
	}
	return string(b[i:])
}
