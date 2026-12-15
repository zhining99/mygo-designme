// Package contextmenu is the native port of DesignMe's ContextMenu: the
// actions of an agent reply, opened where it is right-clicked, with a
// submenu that asks the agent.
package contextmenu

import (
	"fmt"
	"time"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Item is one row of the menu.
type Item struct {
	Key   string
	Label string
	Icon  string
	// Shortcut is a hint at the right, like "⌘C".
	Shortcut string
	// Checked makes it a checkable item; nil is a plain item.
	Checked *bool
	Danger  bool
	// ConfirmLabel asks again before the action runs.
	ConfirmLabel string
	// Items opens a submenu.
	Items     []Item
	Separator bool
}

// Live holds values that may change after the view is made.
type Live struct {
	Open *ui.Signal[bool]
}

// Props is the static configuration of the reply and its menu.
type Props struct {
	Items       []Item
	OnSelect    func(string, Item)
	Label       string
	TargetLabel string
	Agent       string
	Time        string
	Text        string
	// FrozenNote keeps a chosen action's note in static captures.
	FrozenNote bool
	Live       *Live
}

func (p Props) label() string {
	if p.Label != "" {
		return p.Label
	}
	return "Actions"
}

func (p Props) targetLabel() string {
	if p.TargetLabel != "" {
		return p.TargetLabel
	}
	return "Press Shift+F10 for actions"
}

// Answer is the agent's reply to a submenu choice.
type Answer struct {
	Title string
	Icon  string
	Text  string
}

var answers = map[string]Answer{
	"explain": {"Explanation", "info", "On a phone the keyboard takes the lower half of the screen. The Continue button sits there, so people have to close the keyboard to find it, and many leave instead."},
	"sum":     {"Summary", "list", "Mobile shoppers drop at the address step because the keyboard hides Continue. Moving it up could win back about 300 orders a week."},
	"rewrite": {"Shorter", "edit", "Mobile checkout loses people at the address step: the keyboard hides Continue. Move it up to win back about 300 orders a week."},
}

var (
	menuW   = float32(224)
	menuH   = float32(252)
	subW    = float32(184)
	subTop  = float32(111)
	rootW   = float32(440)
	rootPad = float32(8)
)

// New builds the reply and its menus. It runs once; changes arrive through
// Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Agent == "" {
		p.Agent = "Agent"
	}
	if p.Time == "" {
		p.Time = "2:14 pm"
	}
	openSig := ui.NewSignal(false)
	if p.Live != nil && p.Live.Open != nil {
		openSig = p.Live.Open
	}
	x := ui.NewSignal(float32(16))
	y := ui.NewSignal(float32(36))
	subOpen := ui.NewSignal(false)
	asked := ui.NewSignal("")
	note := ui.NewSignal("")
	pinned := ui.NewSignal(false)
	deleted := ui.NewSignal(false)
	summary := ui.NewSignal("")
	checked := ui.NewSignal(checkable(p.Items))
	studio := t.Style == tokens.Studio
	c := ui.Current()
	var noteTimer func()

	setNote := func(v string) {
		note.Set(v)
		if noteTimer != nil {
			noteTimer()
			noteTimer = nil
		}
		if p.FrozenNote || v == "" {
			return
		}
		noteTimer = c.After(2400*time.Millisecond, func() { note.Set("") })
	}
	ui.OnCleanup(func() {
		if noteTimer != nil {
			noteTimer()
		}
	})

	openAt := func(px, py float32) {
		left := px
		if left+menuW > rootW-rootPad {
			left = px - menuW
		}
		if left < rootPad {
			left = rootPad
		}
		top := py
		if top+menuH > 400 {
			top = 400 - menuH
		}
		if top < rootPad {
			top = rootPad
		}
		x.Set(left)
		y.Set(top)
		subOpen.Set(false)
		asked.Set("")
		openSig.Set(true)
	}
	close := func() {
		openSig.Set(false)
		subOpen.Set(false)
		asked.Set("")
	}
	act := func(it Item) {
		switch {
		case it.Key == "ask" && len(it.Items) > 0:
			subOpen.Set(!subOpen.Peek())
			return
		case it.Checked != nil:
			checked.Set(!checked.Peek())
			if it.Key == "follow" {
				if checked.Peek() {
					setNote("Following replies")
				} else {
					setNote("Not following replies")
				}
			}
			if p.OnSelect != nil {
				p.OnSelect(it.Key, it)
			}
			close()
			return
		}
		if it.ConfirmLabel != "" && asked.Peek() != it.Key {
			asked.Set(it.Key)
			return
		}
		if it.Key == "del" {
			close()
			deleted.Set(true)
			setNote("Reply deleted")
			if p.OnSelect != nil {
				p.OnSelect(it.Key, it)
			}
			close()
			return
		}
		close()
		if p.OnSelect != nil {
			p.OnSelect(it.Key, it)
		}
		switch it.Key {
		case "copy":
			setNote("Copied")
		case "quote":
			setNote("Quoted in your reply")
		case "pin":
			pinned.Set(!pinned.Peek())
			if pinned.Peek() {
				setNote("Pinned to the thread")
			} else {
				setNote("Unpinned")
			}
		default:
			if _, ok := answers[it.Key]; ok {
				summary.Set(it.Key)
			}
		}
	}

	root := ui.Box().Style(s.Of(
		s.Width(s.Fill), s.MaxWidth(rootW), s.Position(s.Relative),
		tokens.Font(t, t.WeightRegular), s.FontSize(13), s.TextColor(t.FG),
	)).Role(ui.RoleGroup).Label("Reply actions").OnKey(func(k ui.KeyEvent) bool {
		if k.Key == ui.KeyEscape && openSig.Peek() {
			close()
			return true
		}
		return false
	})
	root.Children(func() {
		ui.Show(func() bool { return !deleted.Get() }, func() {
			msg := ui.Box().Style(s.Of(
				t.CardStyle(), s.Width(s.Fill), s.Padding(14, 16), s.Gap(8),
				ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
				s.Hover(s.Background(t.Wash)),
			)).Focusable().FocusRing(true).HasPopup(ui.PopupMenu).Label(p.targetLabel())
			msg.OnPointer(func(ev ui.PointerEvent) {
				if ev.Kind == ui.PointerPress && ev.Button == 1 {
					openAt(ev.X, ev.Y)
				}
			})
			msg.OnKey(func(k ui.KeyEvent) bool {
				if k.Key == ui.KeyF10 && k.Mods&ui.Shift != 0 || k.Key == ui.KeyContextMenu {
					openAt(16, 36)
					return true
				}
				return false
			})
			msg.Children(func() {
				// head: the agent, its time, what the last action did, and a pin
				ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(8))).Children(func() {
					ui.Box().Style(s.Of(s.Width(22), s.Height(22), s.Radius(t.RadiusPill), s.Align(s.Center), s.Justify(s.Center), s.Background(t.AccentBG), s.TextColor(t.AccentMark))).Children(func() {
						ui.Icon(icon("dots", studio)).Style(s.Width(16), s.Height(16))
					})
					ui.Text(p.Agent).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(13.5), s.TextColor(t.FG)))
					ui.Text(p.Time).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.Muted)))
					ui.Box().Style(s.Grow(1))
					ui.Show(func() bool { return note.Get() != "" }, func() {
						ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(4))).Children(func() {
							ui.Icon(glyphs.Get("check", studio)).Style(s.Width(12), s.Height(12), s.TextColor(t.OKMark))
							ui.Text(func() string { return note.Get() }).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.OKMark)))
						})
					})
					ui.Show(func() bool { return pinned.Get() }, func() {
						ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(4), s.Height(20), s.Padding(0, 6), s.Radius(t.RadiusTag), s.Background(t.Chip))).Children(func() {
							ui.Icon(icon("pin", studio)).Style(s.Width(11), s.Height(11), s.TextColor(t.FG2))
							ui.Text("Pinned").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(11), s.TextColor(t.FG2)))
						})
					})
				})
				ui.Text(p.Text).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13.5), s.FixedLineHeight(21), s.TextColor(t.FG)))
				ui.DynamicOn(func() string { return summary.Get() }, func(k string) {
					a, ok := answers[k]
					if !ok {
						return
					}
					ui.Column().Style(s.Of(s.PaddingTop(4), s.Gap(3))).Children(func() {
						ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(5))).Children(func() {
							ui.Icon(icon(a.Icon, studio)).Style(s.Width(12), s.Height(12), s.TextColor(t.AccentMark))
							ui.Text(a.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(12), s.TextColor(t.AccentMark)))
						})
						ui.Text(a.Text).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13), s.FixedLineHeight(20), s.TextColor(t.FG2)))
					})
				})
			})
		}, func() {
			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space3), s.Padding(t.Space4))).Children(func() {
				ui.Text("Reply deleted").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13.5), s.TextColor(t.FG)))
				ui.ButtonBase().Style(tokens.Font(t, t.WeightMedium)).Label("Undo").OnClick(func() {
					deleted.Set(false)
					setNote("Reply restored")
				}).Style(s.Of(
					s.Height(28), s.Padding(0, 10), s.Radius(t.RadiusPill),
					s.Background(s.Transparent), s.TextColor(t.FG2), s.Hover(s.Background(t.Row)),
				)).Children(func() {
					ui.Text("Undo").Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(12.5), s.TextColor(t.FG2)))
				})
			})
		})

		// the menu
		ui.Show(func() bool { return openSig.Get() }, func() {
			menu := ui.Column().Style(s.Of(
				s.Position(s.Absolute), s.Left(func() float32 { return x.Get() }), s.Top(func() float32 { return y.Get() }),
				s.Width(menuW), s.Padding(4), s.Background(t.Surface), s.Radius(t.RadiusCard),
				t.ShadowAttr(), s.ZIndex(30), s.Gap(0),
				ui.Animate(motion.Transition(t, "in", ui.Transition{Opacity: true, Pose: true})),
				s.Enter(s.Opacity(0), s.Scale(0.98)),
			)).Role(ui.RoleMenu).Label(p.label())
			menu.Children(func() {
				for _, it := range p.Items {
					it := it
					row(t, it, subOpen, checked, asked, act)
				}
			})
			ui.Show(func() bool { return subOpen.Get() }, func() {
				var ask Item
				for _, it := range p.Items {
					if it.Key == "ask" {
						ask = it
					}
				}
				sub := ui.Column().Style(s.Of(
					s.Position(s.Absolute),
					s.Left(func() float32 {
						left := x.Get() + menuW + 4
						if left+subW > rootW-rootPad {
							left = x.Get() - subW - 4
						}
						if left < rootPad {
							left = rootPad
						}
						return left
					}),
					s.Top(func() float32 { return y.Get() + subTop }),
					s.Width(subW), s.Padding(4), s.Background(t.Surface), s.Radius(t.RadiusCard),
					t.ShadowAttr(), s.ZIndex(31), s.Gap(0),
				)).Role(ui.RoleMenu).Label("Ask the agent")
				sub.Children(func() {
					for _, it := range ask.Items {
						it := it
						row(t, it, subOpen, checked, asked, act)
					}
				})
			})
		})
	})
	return root
}

func row(t tokens.Theme, it Item, subOpen, checked *ui.Signal[bool], asked *ui.Signal[string], act func(Item)) {
	studio := t.Style == tokens.Studio
	if it.Separator {
		ui.Box().Style(s.Of(s.Width(s.Fill), s.Height(1), s.MarginY(5), s.Background(t.Line))).Role(ui.RoleSeparator)
	}
	label := func() string {
		if it.ConfirmLabel != "" && asked.Get() == it.Key {
			return it.ConfirmLabel
		}
		return it.Label
	}
	role := ui.RoleMenuItem
	if it.Checked != nil {
		role = ui.RoleMenuItemCheckBox
	}
	fg := t.FG
	if it.Danger {
		fg = t.Bad
	}
	b := ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Role(role).Label(label)
	if it.Checked != nil {
		b.Checked(func() bool { return checked.Get() })
	}
	if len(it.Items) > 0 {
		b.HasPopup(ui.PopupMenu).Expanded(func() bool { return subOpen.Get() })
	}
	b.OnClick(func() { act(it) }).Style(s.Of(
		s.Width(s.Fill), s.MinHeight(32), s.Padding(0, 8), s.Gap(8), s.Radius(t.RadiusSm),
		s.Align(s.Center), s.Background(s.Transparent), s.Hover(s.Background(t.Row)),
	)).Children(func() {
		if it.Icon != "" {
			ui.Icon(icon(it.Icon, studio)).Style(s.Width(16), s.Height(16), s.TextColor(func() s.Color {
				if it.Danger {
					return t.Bad
				}
				return t.FG2
			}))
		}
		ui.Text(label).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.Grow(1), s.FontSize(13), s.TextColor(fg)))
		if it.Checked != nil {
			ui.Show(func() bool { return checked.Get() }, func() {
				ui.Icon(glyphs.Get("check", studio)).Style(s.Width(13), s.Height(13), s.TextColor(t.AccentMark))
			})
		}
		if it.Shortcut != "" {
			ui.Text(it.Shortcut).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(11.5), s.TextColor(t.Muted)))
		}
		if len(it.Items) > 0 {
			ui.Icon(icon("chev-r", studio)).Style(s.Width(12), s.Height(12), s.TextColor(t.Muted))
		}
	})
}

func checkable(items []Item) bool {
	for _, it := range items {
		if it.Checked != nil {
			return *it.Checked
		}
	}
	return false
}

func icon(name string, studio bool) *ui.SVG {
	stroke := 1.6
	if studio {
		stroke = 1.5
	}
	path := icons[name]
	if path == "" {
		path = icons["info"]
	}
	return ui.MustParseSVG([]byte(fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="%g" stroke-linecap="round" stroke-linejoin="round">%s</svg>`, stroke, path)))
}

var icons = map[string]string{
	"spark":  `<path d="M8 1.5 9.4 6.6 14.5 8 9.4 9.4 8 14.5 6.6 9.4 1.5 8 6.6 6.6Z"/>`,
	"copy":   `<rect x="5" y="5" width="8" height="9" rx="1"/><path d="M11 5V3.5a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1V11a1 1 0 0 0 1 1h1"/>`,
	"quote":  `<path d="M3 4h6v3.5H5.5V10H3zM9 4h4v3.5H11V10H9z"/>`,
	"pin":    `<path d="M6 2h4l-.6 3.4 2.1 2.1v1.2H4.5V7.5l2.1-2.1z"/><path d="M8 8.7V14"/>`,
	"bell":   `<path d="M4 6.5a4 4 0 0 1 8 0c0 3 1.3 4.5 1.3 4.5H2.7S4 9.5 4 6.5z"/><path d="M6.5 13.5a1.6 1.6 0 0 0 3 0"/>`,
	"trash":  `<path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5 5 13h6l.5-8.5M6.5 7v3.5M9.5 7v3.5"/>`,
	"info":   `<circle cx="8" cy="8" r="6"/><path d="M8 7.2V11M8 5v.5"/>`,
	"list":   `<path d="M3 4h10M3 8h10M3 12h7"/>`,
	"edit":   `<path d="M3 13h3l7-7-3-3-7 7z"/><path d="M10 3.5 12.5 6"/>`,
	"chev-r": `<polyline points="6 4 10 8 6 12"/>`,
	"dots":   `<circle cx="6" cy="6" r="1.4" fill="currentColor" stroke="none"/><circle cx="10" cy="6" r="1.4" fill="currentColor" stroke="none"/><circle cx="6" cy="10" r="1.4" fill="currentColor" stroke="none"/><circle cx="10" cy="10" r="1.4" fill="currentColor" stroke="none"/>`,
}
