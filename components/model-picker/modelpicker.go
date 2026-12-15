// Package modelpicker is the native port of DesignMe's ModelPicker: a model
// radio list with speed, quality and cost meters, a busy/checking status, a
// way out when a model cannot take the request, and the thinking effort.
package modelpicker

import (
	"strings"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/lane1tokens"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Status is what a model is doing, as upstream's ModelOption status.
const (
	StatusReady    = "ready"
	StatusChecking = "checking"
	StatusBusy     = "busy"
)

// Tone keys the model tile colour. They are upstream's --dm-pl, --dm-c1 and
// --dm-pm; tokens.Theme exposes no model palette, so the two measured anchors
// live here and are named in parity.md.
const (
	ToneAccent = "c1"
	TonePurple = "pl"
	ToneGreen  = "pm"
)

// Model is one row of the list.
type Model struct {
	ID   string
	Name string
	// Mark is the letter in the tile; it defaults to the first letter of Name.
	Mark string
	// Tone is ToneAccent, TonePurple or ToneGreen.
	Tone string
	// Note is the quiet line under the name.
	Note        string
	Speed       int
	Quality     int
	Cost        int
	SpeedDetail string
	QualityDet  string
	CostDetail  string
	// Status is StatusReady, StatusChecking or StatusBusy. Checking spins
	// beside the name; busy turns the tile and line amber.
	Status string
	// StatusText replaces Note while checking or busy.
	StatusText string
}

// Effort is one thinking level.
type Effort struct {
	Label  string
	Detail string
}

// Action is one button on the suggestion notice.
type Action struct {
	Label   string
	OnClick func()
}

// Suggestion is the way out when the picked model cannot take the request.
type Suggestion struct {
	Text    string
	Actions []Action
}

// Live holds the values that may change after the view is made. A nil signal
// falls back to the matching Props field.
type Live struct {
	Models     *ui.Signal[[]Model]
	Value      *ui.Signal[string]
	Effort     *ui.Signal[string]
	Open       *ui.Signal[bool]
	Suggestion *ui.Signal[*Suggestion]
	Note       *ui.Signal[string]
}

// Props is the static configuration.
type Props struct {
	Models []Model
	Value  string
	Effort string
	// Efforts defaults to DefaultEfforts.
	Efforts    []Effort
	Open       bool
	Suggestion *Suggestion
	Note       string
	// Label defaults to "Model for this chat".
	Label string

	OnValueChange  func(string)
	OnEffortChange func(string)
	OnOpenChange   func(bool)
	Live           *Live
}

// DefaultEfforts is upstream's EFFORTS list.
var DefaultEfforts = []Effort{
	{Label: "Off", Detail: "Answers straight away"},
	{Label: "Low", Detail: "Up to 2k thinking tokens"},
	{Label: "Medium", Detail: "Up to 8k thinking tokens"},
	{Label: "High", Detail: "Up to 24k thinking tokens"},
}

// SameModels is a ui.Signal equality function for []Model.
func SameModels(a, b []Model) bool {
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

var (
	brain     = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 4.5a2.5 2.5 0 0 0-2.5 2.5 3 3 0 0 0-2.2 5 3 3 0 0 0 1.7 5A3 3 0 0 0 12 18V6.5a2 2 0 0 0-2.5-2zM14.5 4.5A2.5 2.5 0 0 1 17 7a3 3 0 0 1 2.2 5 3 3 0 0 1-1.7 5A3 3 0 0 1 12 18"/></svg>`))
	check     = glyphs.Get("check", false)
	chevronUp = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 10 8 6 12 10"/></svg>`))
)

type state struct {
	t    tokens.Theme
	p    Props
	ms   *ui.Signal[[]Model]
	val  *ui.Signal[string]
	eff  *ui.Signal[string]
	open *ui.Signal[bool]
	sug  *ui.Signal[*Suggestion]
	note *ui.Signal[string]
	// focus is the model row the keyboard wants focused.
	focus   *ui.Signal[string]
	efforts []Effort
}

// New builds the picker. It runs once; later changes arrive through signals.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Label == "" {
		p.Label = "Model for this chat"
	}
	if len(p.Efforts) == 0 {
		p.Efforts = DefaultEfforts
	}
	initial := p.Models
	if p.Live != nil && p.Live.Models != nil {
		initial = p.Live.Models.Peek()
	}
	value := p.Value
	if value == "" && len(initial) > 0 {
		value = initial[0].ID
	}
	effort := p.Effort
	if effort == "" {
		effort = p.Efforts[min(2, len(p.Efforts)-1)].Label
	}

	v := &state{t: t, p: p, efforts: p.Efforts}
	v.ms = ui.NewSignalFunc(initial, SameModels)
	if p.Live != nil && p.Live.Models != nil {
		v.ms = p.Live.Models
	}
	v.val = ui.NewSignal(value)
	if p.Live != nil && p.Live.Value != nil {
		v.val = p.Live.Value
	}
	v.eff = ui.NewSignal(effort)
	if p.Live != nil && p.Live.Effort != nil {
		v.eff = p.Live.Effort
	}
	v.open = ui.NewSignal(p.Open)
	if p.Live != nil && p.Live.Open != nil {
		v.open = p.Live.Open
	}
	v.sug = ui.NewSignal(p.Suggestion)
	if p.Live != nil && p.Live.Suggestion != nil {
		v.sug = p.Live.Suggestion
	}
	v.note = ui.NewSignal(p.Note)
	if p.Live != nil && p.Live.Note != nil {
		v.note = p.Live.Note
	}
	v.focus = ui.NewSignal("")
	return v.view()
}

func (v *state) setValue(id string) {
	v.val.Set(id)
	if v.p.OnValueChange != nil {
		v.p.OnValueChange(id)
	}
}

func (v *state) setEffort(label string) {
	v.eff.Set(label)
	if v.p.OnEffortChange != nil {
		v.p.OnEffortChange(label)
	}
}

func (v *state) setOpen(open bool) {
	v.open.Set(open)
	if v.p.OnOpenChange != nil {
		v.p.OnOpenChange(open)
	}
}

func (v *state) picked() Model {
	ms := v.ms.Get()
	id := v.val.Get()
	for _, m := range ms {
		if m.ID == id {
			return m
		}
	}
	if len(ms) > 0 {
		return ms[0]
	}
	return Model{}
}

func (v *state) effortDetail() string {
	label := v.eff.Get()
	for _, e := range v.efforts {
		if e.Label == label {
			return e.Detail
		}
	}
	return ""
}

func (v *state) view() ui.Element {
	t := v.t
	studio := t.Style == tokens.Studio
	var trigger ui.Element
	root := ui.Box().Style(s.Of(
		s.Width(420), s.Gap(t.Space2), s.FontSize(13),
		tokens.Font(t, t.WeightRegular), s.TextColor(t.FG),
	)).OnKey(func(k ui.KeyEvent) bool {
		if k.Key == ui.KeyEscape && v.open.Get() {
			v.setOpen(false)
			trigger.Focus()
			return true
		}
		return false
	})
	root.Children(func() {
		ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(10))).Children(func() {
			ui.Text(v.p.Label).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12.5), s.TextColor(t.Muted), s.Grow(1)))
			trigger = v.trigger()
		})

		ui.Show(func() bool { return v.open.Get() }, func() {
			v.panel(studio)
		})

		if !studio {
			v.noteLine(false)
		}
	})
	return root
}

func (v *state) trigger() ui.Element {
	t := v.t
	studio := t.Style == tokens.Studio
	st := s.Of(
		tokens.Font(t, t.WeightMedium),
		s.Height(32), s.Padding(0, 10, 0, 6), s.Gap(7),
		s.Radius(t.RadiusPill), s.Background(t.Surface), s.TextColor(t.FG),
		s.FontSize(13), lane1tokens.OnTint(t),
		s.Hover(lane1tokens.OnTint(t)),
	)
	if studio {
		top, _ := lane1tokens.Btn2(t)
		st = s.Of(
			tokens.Font(t, t.WeightMedium),
			s.Height(32), s.Padding(0, 10, 0, 6), s.Gap(8),
			s.Radius(t.RadiusPill), s.Background(top), s.TextColor(t.FG),
			s.FontSize(13), lane1tokens.Btn2Depth(t),
			s.Hover(lane1tokens.Btn2Hover(t)),
		)
	}
	el := ui.ButtonBase().Label("Model for this chat").Style(st).Expanded(func() bool { return v.open.Get() })
	el.OnClick(func() { v.setOpen(!v.open.Get()) })
	el.Children(func() {
		picked := func() Model { return v.picked() }
		ui.Box().Style(s.Of(
			s.Width(20), s.Height(20), s.Align(s.Center), s.Justify(s.Center),
			s.Radius(v.markRadius()), s.FontSize(11),
			s.Background(func() s.Color { return toneBg(t, picked().Tone) }),
			s.TextColor(func() s.Color { return toneInk(t, picked().Tone) }),
		)).Children(func() {
			ui.Text(func() string {
				m := picked()
				if m.Mark == "" {
					return firstLetter(m.Name)
				}
				return m.Mark
			}).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(11))
		})
		ui.Text(func() string { return picked().Name }).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(13), s.TextColor(t.FG))
		ui.Text(func() string { return v.eff.Get() }).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.Muted))
		ui.Show(func() bool { return v.open.Get() }, func() {
			ui.Icon(chevronUp).Style(s.Width(12), s.Height(12), s.TextColor(t.Muted))
		}, func() {
			ui.Icon(glyphs.Get("chevron", studio)).Style(s.Width(12), s.Height(12), s.TextColor(t.Muted))
		})
	})
	return el
}

func (v *state) markRadius() float32 {
	t := v.t
	if t.Style == tokens.Studio {
		return 10
	}
	return 6 * t.RK
}

func (v *state) panel(studio bool) {
	t := v.t
	pad := float32(6)
	if studio {
		pad = 0
	}
	ui.Box().Style(s.Of(t.CardStyle(), s.Width(s.Fill), s.Padding(pad))).Children(func() {
		v.head(studio)
		v.list(studio)
		ui.Dynamic(func() {
			if s := v.sug.Get(); s != nil {
				v.suggestion(s, studio)
			}
		})
		v.thinking(studio)
		if studio {
			v.noteLine(true)
		}
	})
}

func (v *state) head(studio bool) {
	t := v.t
	pad, width := s.Padding(4, 10, 2, 10), float32(34)
	if studio {
		pad, width = s.Padding(16, 16, 0, 16), 40
	}
	ui.Row().Style(s.Of(s.Gap(10), pad, s.Align(s.Center))).Children(func() {
		ui.Box().Style(s.Width(20))
		ui.Box().Style(s.Grow(1))
		for _, label := range []string{"Speed", "Quality", "Cost"} {
			ui.Text(label).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.Width(width), s.FontSize(11), s.TextColor(t.Muted), s.TextAlign(s.Center), s.NoWrap(true),
			))
		}
	})
}

func (v *state) list(studio bool) {
	st := s.Of(s.Width(s.Fill), s.Gap(0))
	if studio {
		st = s.Of(st, s.Padding(0, 8, 8, 8))
	}
	el := ui.Column().Style(st).Role(ui.RoleRadioGroup).Label("Model")
	el.OnKey(func(k ui.KeyEvent) bool {
		d := 0
		switch k.Key {
		case ui.KeyDown, ui.KeyRight:
			d = 1
		case ui.KeyUp, ui.KeyLeft:
			d = -1
		}
		if d == 0 {
			return false
		}
		ms := v.ms.Get()
		if len(ms) == 0 {
			return true
		}
		at := 0
		current := v.val.Get()
		for i, m := range ms {
			if m.ID == current {
				at = i
			}
		}
		at = (at + d + len(ms)) % len(ms)
		v.setValue(ms[at].ID)
		v.focus.Set(ms[at].ID)
		return true
	})
	el.Children(func() {
		ui.For(v.ms, func(m Model) string { return m.ID }, func(m Model) {
			v.row(m)
		})
	})
}

func (v *state) row(m Model) {
	t := v.t
	studio := t.Style == tokens.Studio
	busy := m.Status == StatusBusy
	selected := func() bool { return v.val.Get() == m.ID }
	selBg := t.AccentBG
	if studio {
		selBg = studioRowOn(t)
	}
	note := m.Note
	if m.Status != "" && m.Status != StatusReady && m.StatusText != "" {
		note = m.StatusText
	}

	tileBg := toneBg(t, m.Tone)
	tileInk := toneInk(t, m.Tone)
	if busy {
		tileBg, tileInk = t.WarnMark, t.OnInk
	}

	pad, radius := s.Padding(8, 10), t.RadiusIn
	if studio {
		pad, radius = s.Padding(8), 14
	}
	st := s.Of(
		tokens.Font(t, t.WeightRegular),
		s.Width(s.Fill), pad, s.Gap(10),
		s.Align(s.Center), s.Radius(radius), s.FontSize(13), s.TextColor(t.FG),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		s.Hover(s.Background(t.Row)),
		s.When(selected, s.Background(selBg)),
	)
	el := ui.ButtonBase().Role(ui.RoleRadio).Style(st).Checked(selected).FocusBind(v.focus, m.ID)
	el.OnClick(func() {
		v.setValue(m.ID)
		v.focus.Set(m.ID)
	})
	el.Children(func() {
		ui.Box().Style(s.Of(
			s.Width(20), s.Height(20), s.Align(s.Center), s.Justify(s.Center),
			s.Radius(v.markRadius()), s.FontSize(11),
			s.Background(tileBg), s.TextColor(tileInk),
		)).Children(func() {
			mark := m.Mark
			if mark == "" {
				mark = firstLetter(m.Name)
			}
			ui.Text(mark).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(11), s.TextColor(tileInk))
		})

		ui.Column().Style(s.Of(s.Grow(1), s.Gap(0))).Children(func() {
			ui.Row().Style(s.Of(s.Gap(6), s.Align(s.Center))).Children(func() {
				ui.Text(m.Name).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(13), s.TextColor(t.FG))
				if m.Status == StatusChecking {
					ui.Spinner().Style(s.Width(10), s.Height(10), s.TextColor(t.Muted)).Label("Checking " + m.Name)
				} else {
					ui.Show(selected, func() {
						color := t.AccentFG
						if studio {
							color = t.FG
						}
						ui.Icon(check).Style(s.Width(12), s.Height(12), s.TextColor(color))
					})
				}
			})
			ui.Text(note).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(12), s.NoWrap(true), s.MaxLines(1),
				s.TextColor(t.Muted),
				s.When(selected, s.TextColor(t.FG2)),
				s.When(busy, s.TextColor(t.Warn)),
			))
		})

		width := float32(34)
		if studio {
			width = 40
		}
		v.meter(m.Speed, m.SpeedDetail, selected, m, busy, width)
		v.meter(m.Quality, m.QualityDet, selected, m, busy, width)
		v.meter(m.Cost, m.CostDetail, selected, m, busy, width)
	})
}

func (v *state) meter(value int, detail string, selected func() bool, m Model, busy bool, width float32) {
	t := v.t
	studio := t.Style == tokens.Studio
	onColor := func() s.Color {
		if selected() && !busy {
			if studio {
				return t.FG
			}
			return t.AccentMark
		}
		return t.FG2
	}
	meta := ui.Row().Style(s.Of(s.Width(width), s.Height(8), s.Gap(2), s.Align(s.Center)))
	if detail != "" {
		meta.Tooltip(detail)
	}
	meta.Children(func() {
		for k := 1; k <= 5; k++ {
			on := k <= value
			ui.Box().Style(s.Of(
				s.Width((width-8)/5), s.Height(8), s.Radius(2),
				s.Background(func() s.Color {
					if on {
						return onColor()
					}
					if studio && selected() {
						return t.Faint
					}
					return t.Rail
				}),
			))
		}
	})
}

func (v *state) suggestion(sg *Suggestion, studio bool) {
	t := v.t
	notice := s.Of(
		s.Width(s.Fill), s.Gap(10), s.Padding(10), s.Radius(t.RadiusIn),
		s.Background(warnTint(t)),
	)
	if studio {
		notice = s.Of(s.Width(s.Fill), s.Gap(12), s.Padding(12, 8), s.Radius(t.RadiusIn), s.Background(warnTint(t)))
	}
	ui.Column().Style(notice).Children(func() {
		ui.Row().Style(s.Of(s.Width(s.Fill), s.Gap(10), s.Align(s.Start))).Children(func() {
			ui.Box().Style(s.Of(s.Width(20), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
				ui.Icon(glyphs.Get("alert", studio)).Style(s.Width(16), s.Height(16), s.TextColor(t.WarnMark))
			})
			ui.Text(sg.Text).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.Grow(1), s.FontSize(12.5), s.FixedLineHeight(18), s.TextColor(t.FG),
			))
		})
		ui.Row().Style(s.Of(s.Width(s.Fill), s.Gap(6), s.Align(s.Center), s.Justify(s.End), s.Wrap(true))).Children(func() {
			for i, a := range sg.Actions {
				a := a
				last := i == len(sg.Actions)-1
				btn := ui.ButtonBase().Label(a.Label).Style(noticeButton(t, studio, last))
				btn.OnClick(func() {
					if a.OnClick != nil {
						a.OnClick()
					}
				})
				btn.Children(func() {
					ui.Text(a.Label).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5))
				})
			}
		})
	})
}

func (v *state) thinking(studio bool) {
	t := v.t
	hair := s.Of(s.Width(s.Fill), s.Height(1), s.MarginTop(6), s.Background(alpha(t.Line, 0.5)))
	pad := s.Padding(16, 10, 10, 10)
	if studio {
		hair = s.Of(s.Width(s.Fill), s.Height(1), s.Background(t.Line))
		pad = s.Padding(16)
		pad = s.Of(pad, s.Background(lane1tokens.Strip(t)), s.Radius(0, 0, t.RadiusCard, t.RadiusCard))
	}
	ui.Box().Style(hair)
	ui.Row().Style(s.Of(s.Width(s.Fill), pad, s.Gap(t.Space3), s.Align(s.Center), s.Wrap(true))).Children(func() {
		ui.Row().Style(s.Of(s.Gap(10), s.Align(s.Center), s.Grow(1))).Children(func() {
			ui.Box().Style(s.Of(s.Width(20), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
				ui.Icon(brain).Style(s.Width(16), s.Height(16), s.TextColor(t.Muted))
			})
			ui.Column().Style(s.Of(s.Gap(0))).Children(func() {
				ui.Text("Thinking").Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(13), s.TextColor(t.FG))
				ui.Text(func() string { return v.effortDetail() }).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(12), s.TextColor(t.Muted), s.NoWrap(true), s.MaxLines(1),
				))
			})
		})
		v.effortMenu(studio)
	})
}

func (v *state) effortMenu(studio bool) {
	t := v.t
	open := ui.NewSignal(false)
	menu := ui.MenuBase(open)
	menu.Trigger.Label("Thinking effort").Style(s.Of(
		tokens.Font(t, t.WeightRegular),
		s.Height(28), s.Padding(0, 8, 0, 10), s.Gap(6), s.Radius(t.RadiusPill),
		s.Background(chipFill(t)), s.TextColor(t.FG), s.FontSize(13),
		s.Hover(s.Background(t.Hover)),
	))
	if studio {
		top, _ := lane1tokens.Btn2(t)
		menu.Trigger.Style(s.Of(
			tokens.Font(t, t.WeightMedium),
			s.Height(28), s.Padding(0, 10, 0, 12), s.Gap(6), s.Radius(t.RadiusPill),
			s.Background(top), s.TextColor(t.FG), s.FontSize(13),
			lane1tokens.Btn2Depth(t), s.Hover(lane1tokens.Btn2Hover(t)),
		))
	}
	menu.Trigger.Children(func() {
		ui.Text(func() string { return v.eff.Get() }).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.TextColor(t.FG))
		ui.Icon(glyphs.Get("chevron", studio)).Style(s.Width(12), s.Height(12), s.TextColor(t.Muted))
	})
	menu.Popup(func(panel ui.Element) {
		panel.Style(s.Of(
			ui.Animate(motion.Transition(t, "in", ui.Transition{Opacity: true, Pose: true})),
			s.Width(220), s.Padding(4), s.Background(t.Surface), s.Radius(t.RadiusCard),
			t.ShadowAttr(), s.FontSize(13), tokens.Font(t, t.WeightRegular),
		))
		for _, e := range v.efforts {
			e := e
			item := menu.RadioItem(v.eff, e.Label)
			item.Style(s.Of(
				tokens.Font(t, t.WeightRegular),
				s.Gap(8), s.Padding(8), s.Radius(t.RadiusSm), s.Align(s.Center),
				s.Hover(s.Background(t.Row)),
			))
			item.OnClick(func() { v.setEffort(e.Label) })
			item.Children(func() {
				ui.Column().Style(s.Grow(1)).Children(func() {
					ui.Text(e.Label).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.TextColor(t.FG))
					ui.Text(e.Detail).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted))
				})
				ui.Show(func() bool { return v.eff.Get() == e.Label }, func() {
					ui.Icon(check).Style(s.Width(14), s.Height(14), s.TextColor(t.AccentMark))
				})
			})
		}
	})
}

func (v *state) noteLine(strip bool) {
	t := v.t
	ui.Show(func() bool { return v.note.Get() != "" }, func() {
		if strip {
			ui.Box().Style(s.Of(s.Width(s.Fill), s.Height(1), s.Background(t.Line)))
		}
		st := s.Of(s.Gap(6), s.Align(s.Center), s.MinHeight(20), s.Padding(0, 2))
		if strip {
			st = s.Of(st, s.Width(s.Fill), s.Padding(16), s.Background(lane1tokens.Strip(t)))
		}
		line := ui.Row().Style(st)
		line.Role(ui.RoleStatus)
		line.Children(func() {
			ui.Icon(glyphs.Get("check", t.Style == tokens.Studio)).Style(s.Width(12), s.Height(12), s.TextColor(t.OKMark))
			ui.Text(func() string { return v.note.Get() }).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(12.5), s.TextColor(t.Muted), s.NoWrap(true), s.MaxLines(1),
			))
		})
	})
}

func noticeButton(t tokens.Theme, studio bool, warn bool) s.Attr {
	st := s.Of(
		tokens.Font(t, t.WeightMedium),
		s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill),
		s.FontSize(12.5), s.Align(s.Center), s.Justify(s.Center),
	)
	if warn {
		return s.Of(st, s.Background(t.WarnBg), s.TextColor(t.Warn))
	}
	if studio {
		top, _ := lane1tokens.Btn2(t)
		return s.Of(st, s.Background(top), s.TextColor(t.FG), lane1tokens.Btn2Depth(t), s.Hover(lane1tokens.Btn2Hover(t)))
	}
	return s.Of(st, s.Background(t.Surface), s.TextColor(t.FG), lane1tokens.OnTint(t), s.Hover(s.Background(t.Hover)))
}

func toneBg(t tokens.Theme, tone string) s.Color {
	switch tone {
	case TonePurple:
		if t.Mode == tokens.Dark {
			return s.Hex("#c0b6fd")
		}
		return s.Hex("#7314fa")
	case ToneGreen:
		if t.Mode == tokens.Dark {
			return s.Hex("#6ad485")
		}
		return s.Hex("#0c7a38")
	}
	return t.AccentMark
}

func toneInk(t tokens.Theme, tone string) s.Color {
	switch tone {
	case TonePurple, ToneGreen:
		return t.OnInk
	}
	return t.OnAccent
}

func warnTint(t tokens.Theme) s.Color {
	a := float32(t.WarnBg.A) / 255 * 0.45
	if a == 0 {
		a = 0.45
	}
	return s.RGBA(t.WarnBg.R, t.WarnBg.G, t.WarnBg.B, a)
}

func chipFill(t tokens.Theme) s.Color {
	if t.Mode == tokens.Dark {
		return s.RGBA(255, 255, 255, 0.06)
	}
	return s.RGBA(0, 0, 0, 0.04)
}

func studioRowOn(t tokens.Theme) s.Color {
	if t.Mode == tokens.Dark {
		return s.RGBA(t.FG.R, t.FG.G, t.FG.B, 0.12)
	}
	return s.RGBA(t.FG.R, t.FG.G, t.FG.B, 0.065)
}

func alpha(c s.Color, a float32) s.Color {
	return s.RGBA(c.R, c.G, c.B, float32(c.A)/255*a)
}

func firstLetter(v string) string {
	for _, r := range v {
		return strings.ToUpper(string(r))
	}
	return "?"
}
