// Package comments is the native port of DesignMe's Comments: a design
// thread where people reply and can @mention the agent.
package comments

import (
	"fmt"
	"maps"
	"strings"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/lane1tokens"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Person is one author, and who the reply field can @mention.
type Person struct {
	Name     string
	Initials string
	// Color is the avatar key: l, m, t, p or b (designme.css:43-44).
	Color string
	// Handle follows the @ to mention them, like "agent".
	Handle string
}

// Action is a button under a comment, such as Apply to all.
type Action struct {
	Label   string
	Primary bool
	OnClick func()
	// Resolution replaces the buttons once the action is used.
	Resolution string
}

// Comment is one entry in the thread. The first starts it; later ones are
// replies, indented under it.
type Comment struct {
	ID       string
	Author   Person
	Text     string
	Time     string
	Agent    bool
	Thinking bool
	Actions  []Action
	// Resolution replaces Actions once one is used.
	Resolution string
	// Agrees counts other people; yours is added on top.
	Agrees int
}

// Live holds values that may change after the view is made.
type Live struct {
	Comments *ui.Signal[[]Comment]
	Value    *ui.Signal[string]
	Resolved *ui.Signal[bool]
}

// Props is the static configuration of the thread.
type Props struct {
	Title    string
	Pin      string // defaults to "1"
	Comments []Comment
	People   []Person
	Value    string
	// Chip is a settled mention shown at the left of the reply field,
	// like "@agent". It is included in the text passed to OnSend.
	Chip             string
	Placeholder      string
	Resolved         bool
	Agreed           []string
	OnSend           func(string)
	OnResolvedChange func(bool)
	OnAgreedChange   func([]string)
	Live             *Live
}

// SameComments is a ui.Signal equality function for []Comment.
func SameComments(a, b []Comment) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		x, y := a[i], b[i]
		if x.ID != y.ID || x.Text != y.Text || x.Time != y.Time || x.Agent != y.Agent ||
			x.Thinking != y.Thinking || x.Resolution != y.Resolution || x.Agrees != y.Agrees ||
			x.Author != y.Author || len(x.Actions) != len(y.Actions) {
			return false
		}
	}
	return true
}

func (p Props) commentsOf() func() []Comment {
	return func() []Comment {
		if p.Live != nil && p.Live.Comments != nil {
			return p.Live.Comments.Get()
		}
		return p.Comments
	}
}

func avatar(t tokens.Theme, p Person) {
	bg, _ := lane1tokens.AvatarInk(p.Color)
	tint := tokens.Mix(bg, t.Surface, 0.16)
	initials := p.Initials
	if initials == "" {
		initials = strings.ToUpper(firstRunes(p.Name, 2))
	}
	ui.Box().Style(s.Of(
		s.Width(24), s.Height(24), s.Radius(t.RadiusPill), s.Align(s.Center), s.Justify(s.Center),
		s.Background(tint), s.TextColor(bg), s.FontSize(10),
	)).Children(func() {
		ui.Text(initials).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(10), s.TextColor(bg)))
	})
}

func firstRunes(s string, n int) string {
	r := []rune(s)
	if len(r) > n {
		r = r[:n]
	}
	return string(r)
}

func mention(text string, handles []string) (base string, at string, ok bool) {
	i := strings.LastIndex(text, "@")
	if i < 0 {
		return text, "", false
	}
	tail := text[i+1:]
	for _, c := range tail {
		if !(c >= 'a' && c <= 'z' || c >= 'A' && c <= 'Z' || c >= '0' && c <= '9' || c == '_') {
			return text, "", false
		}
	}
	return text[:i], tail, true
}

// New builds the thread. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Pin == "" {
		p.Pin = "1"
	}
	if p.Placeholder == "" && p.Chip == "" {
		p.Placeholder = "Reply, or @agent to ask"
	}
	var draft *ui.Signal[string]
	var resolved *ui.Signal[bool]
	if p.Live != nil {
		draft, resolved = p.Live.Value, p.Live.Resolved
	}
	if draft == nil {
		draft = ui.NewSignal(p.Value)
	}
	if resolved == nil {
		resolved = ui.NewSignal(p.Resolved)
	}
	agreed := ui.NewSignalFunc(p.Agreed, func(a, b []string) bool { return maps.Equal(slicesToMap(a), slicesToMap(b)) })
	resolutions := ui.NewSignalFunc(map[string]string{}, maps.Equal)
	studio := t.Style == tokens.Studio

	commentsOf := p.commentsOf()
	handles := make([]string, 0, len(p.People))
	for _, person := range p.People {
		if person.Handle != "" {
			handles = append(handles, person.Handle)
		}
	}
	matchesOf := func() []Person {
		_, word, ok := mention(draft.Get(), handles)
		if !ok {
			return nil
		}
		var out []Person
		for _, person := range p.People {
			if person.Handle != "" && strings.HasPrefix(strings.ToLower(person.Handle), strings.ToLower(word)) {
				out = append(out, person)
			}
		}
		return out
	}
	send := func() {
		v := strings.TrimSpace(draft.Get())
		if p.Chip != "" {
			if v != "" {
				v = p.Chip + " " + v
			} else {
				v = p.Chip
			}
		}
		if v == "" {
			return
		}
		draft.Set("")
		if p.OnSend != nil {
			p.OnSend(v)
		}
	}
	agree := func(id string) {
		ids := agreed.Get()
		next := make([]string, 0, len(ids)+1)
		found := false
		for _, x := range ids {
			if x == id {
				found = true
				continue
			}
			next = append(next, x)
		}
		if !found {
			next = append(next, id)
		}
		agreed.Set(next)
		if p.OnAgreedChange != nil {
			p.OnAgreedChange(next)
		}
	}
	var input *ui.TextInputElement
	pick := func(person Person) {
		text, _, ok := mention(draft.Get(), handles)
		if !ok {
			return
		}
		next := text + "@" + person.Handle + " "
		if input != nil {
			input.ReplaceText(0, int(^uint(0)>>1), next)
			input.Focus()
		} else {
			draft.Set(next)
		}
	}

	root := ui.Box().Style(s.Of(t.CardStyle(), s.Width(440), tokens.Font(t, t.WeightRegular), s.FontSize(13), s.TextColor(t.FG))).Role(ui.RoleGroup).Label("Comments")
	root.Children(func() {
		// head: the pin, the title, the resolved chip and the resolve button
		ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(12), s.Padding(16, 16, 14, 16))).Children(func() {
			ui.Box().Style(s.Of(s.Width(20), s.Height(20), s.TextColor(func() s.Color {
				if resolved.Get() {
					return t.OK
				}
				return t.Accent
			}))).Label("Pin " + p.Pin).Children(func() {
				ui.Icon(pinGlyph(studio)).Style(s.Width(20), s.Height(20))
			})
			ui.Text(p.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(13.5), s.TextColor(t.FG), s.Grow(1)))
			ui.Show(func() bool { return resolved.Get() }, func() {
				ui.Box().Style(s.Of(
					s.Height(20), s.Padding(0, 7), s.Radius(t.RadiusTag), s.Align(s.Center),
					s.Background(t.OKBg), s.TextColor(t.OKMark),
				)).Children(func() {
					ui.Text("Resolved").Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(11), s.TextColor(t.OKMark)))
				})
			})
			ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Resolve thread").Expanded(func() bool { return resolved.Get() }).OnClick(func() {
				v := !resolved.Get()
				resolved.Set(v)
				if p.OnResolvedChange != nil {
					p.OnResolvedChange(v)
				}
			}).Style(s.Of(
				ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
				s.Width(28), s.Height(28), s.Radius(t.RadiusSm), s.Align(s.Center), s.Justify(s.Center),
				s.Background(s.Transparent), s.TextColor(t.Muted), s.Hover(s.Background(t.Row)),
			)).Children(func() {
				ui.Show(func() bool { return resolved.Get() }, func() {
					ui.Icon(glyphs.Get("refresh", studio)).Style(s.Width(14), s.Height(14))
				}, func() {
					ui.Icon(glyphs.Get("check", studio)).Style(s.Width(14), s.Height(14))
				})
			})
		})

		ui.Box().Style(s.Of(s.Width(s.Fill), s.Height(1), s.Background(tokens.Mix(t.Line, t.Surface, 0.5))))

		// the thread: the first comment, then the replies on a thin line
		ui.Box().Style(s.Of(s.Padding(12, 16, 10, 16))).Role(ui.RoleRegion).Label("Thread").Children(func() {
			ui.For(commentsOf, func(c Comment) string { return c.ID }, func(c Comment) {
				ui.Dynamic(func() {
					first := len(commentsOf()) > 0 && commentsOf()[0].ID == c.ID
					resolve := func(id, text string) {
						m := maps.Clone(resolutions.Get())
						m[id] = text
						resolutions.Set(m)
					}
					if first {
						ui.Dynamic(func() {
							commentRow(t, c, handles, agreed.Get(), agree, resolutions.Get(), resolve)
						})
						return
					}
					ui.Row().Style(s.Of(
						ui.Animate(motion.Transition(t, "out", ui.Transition{Pose: true, Opacity: true})),
						s.Enter(s.Opacity(0), s.Y(6)), s.Exit(s.Opacity(0), s.Y(4)),
						s.Align(s.Start), s.Gap(0),
					)).Children(func() {
						// the unbroken thin line down from the first avatar
						ui.Box().Style(s.Of(s.Width(1), s.Height(s.Fill), s.Background(t.Line), s.MarginLeft(11.5), s.MarginTop(-2), s.MarginBottom(6)))
						ui.Box().Style(s.Of(s.Grow(1), s.PaddingLeft(16))).Children(func() {
							ui.Dynamic(func() {
								commentRow(t, c, handles, agreed.Get(), agree, resolutions.Get(), resolve)
							})
						})
					})
				})
			})
		})

		// the reply field and its mention menu
		ui.Box().Style(s.Of(s.Padding(0, 16, 13, 16))).Children(func() {
			ui.Show(func() bool { return !resolved.Get() }, func() {
				box := ui.Row().Style(s.Of(s.Position(s.Relative), s.Height(40), s.Padding(0, 9), s.Gap(6), s.Align(s.Center), s.Radius(t.RadiusField),
					s.Background(t.Surface), s.BorderWidth(1), s.BorderColor(t.FieldLine), s.FocusWithin(s.BorderColor(t.FieldLineStrong))))
				box.Children(func() {
					if p.Chip != "" {
						ui.Box().Style(s.Of(s.Height(22), s.Padding(0, 7), s.Radius(t.RadiusTag), s.Align(s.Center),
							s.Background(t.AccentBG), s.TextColor(t.AccentFG))).Children(func() {
							ui.Text(p.Chip).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(12), s.TextColor(t.AccentFG)))
						})
					}
					input = ui.TextInput(draft)
					input.FocusRing(false)
					input.Placeholder(p.Placeholder).Label("Reply")
					input.OnSubmit(send)
					input.Style(s.Of(
						tokens.Font(t, t.WeightRegular), s.Grow(1), s.Height(s.Fill), s.MinHeight(28),
						s.Padding(0, 0, 0, 12), s.Background(s.Transparent), s.BorderWidth(0),
						s.FontSize(13), s.TextColor(t.FG),
					))
					ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Send").Disabled(func() bool {
						return strings.TrimSpace(draft.Get()) == "" && p.Chip == ""
					}).OnClick(send).Style(s.Of(
						ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
						s.Width(30), s.Height(30), s.MarginRight(5), s.Radius(t.RadiusPill),
						s.Align(s.Center), s.Justify(s.Center),
						s.Background(t.Accent), s.TextColor(t.OnAccent),
						s.Hover(s.Background(t.Accent2)),
						s.Disabled(s.Of(s.Background(t.DisFill), s.TextColor(t.Disabled))),
					)).Children(func() {
						ui.Icon(glyphs.Get("up", studio)).Style(s.Width(14), s.Height(14))
					})
					ui.Show(func() bool { return len(matchesOf()) > 0 }, func() {
						ui.Column().Style(s.Of(
							ui.Animate(motion.Transition(t, "out", ui.Transition{Pose: true, Opacity: true})),
							s.Enter(s.Opacity(0), s.Y(6)), s.Exit(s.Opacity(0), s.Y(4)),
							s.Position(s.Absolute), s.Left(0), s.Width(210), s.Bottom(46), s.Padding(4),
							s.Background(t.Surface), s.Radius(t.RadiusCard), t.ShadowAttr(), s.Gap(2), s.ZIndex(20),
						)).Role(ui.RoleList).Label("Mention").Children(func() {
							ui.For(matchesOf, func(person Person) string { return person.Handle }, func(person Person) {
								ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(person.Name).OnClick(func() { pick(person) }).Style(s.Of(
									ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
									s.Height(34), s.Padding(0, 8), s.Radius(t.RadiusSm), s.Gap(8), s.Align(s.Center),
									s.Background(s.Transparent), s.Hover(s.Background(t.Row)),
								)).Children(func() {
									ui.Box().Style(s.Of(s.Width(20), s.Height(20), s.Radius(t.RadiusPill), s.Align(s.Center), s.Justify(s.Center), s.Background(func() s.Color {
										bg, _ := lane1tokens.AvatarInk(person.Color)
										return bg
									}()))).Children(func() {
										_, ink := lane1tokens.AvatarInk(person.Color)
										ui.Text(person.Initials).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(9), s.TextColor(ink)))
									})
									ui.Text(person.Name).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13), s.TextColor(t.FG)))
									ui.Text("@" + person.Handle).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.Muted)))
								})
							})
						})
					})
				})
			})
		})
	})
	return root
}

func commentRow(t tokens.Theme, c Comment, handles []string, agreed []string, agree func(string), resolutions map[string]string, resolve func(id, text string)) {
	studio := t.Style == tokens.Studio
	mine := false
	for _, id := range agreed {
		if id == c.ID {
			mine = true
		}
	}
	count := c.Agrees
	if mine {
		count++
	}
	ui.Row().Style(s.Of(s.Align(s.Start), s.Gap(12), s.Padding(0, 0, 14, 0))).Group().Children(func() {
		avatar(t, c.Author)
		ui.Column().Style(s.Of(s.Grow(1), s.Gap(3))).Children(func() {
			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(6))).Children(func() {
				ui.Text(c.Author.Name).Style(tokens.Font(t, t.WeightSemibold)).Style(s.Of(s.FontSize(13), s.TextColor(t.FG)))
				ui.Text(c.Time).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.Muted)))
				ui.Box().Style(s.Grow(1))
				ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Agree").Expanded(mine).OnClick(func() { agree(c.ID) }).Style(s.Of(
					ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
					s.Width(24), s.Height(24), s.Radius(t.RadiusSm), s.Align(s.Center), s.Justify(s.Center), s.Opacity(0), s.GroupHover(s.Opacity(1)), s.GroupFocusWithin(s.Opacity(1)),
					s.Background(s.Transparent), s.TextColor(t.Muted), s.Hover(s.Background(t.Row)),
				)).Children(func() {
					ui.Icon(thumb()).Style(s.Width(13), s.Height(13))
				})
			})
			switch {
			case c.Thinking:
				ui.Row().Style(s.Of(s.Width(s.Fill), s.Height(20), s.Align(s.Center), s.Justify(s.Start), s.TextColor(t.AccentMark))).Children(func() {
					ui.Icon(glyphs.Get("think", studio)).Style(s.Width(16), s.Height(16))
				})
			case c.Agent:
				ui.Text(c.Text).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13.5), s.FixedLineHeight(20), s.TextColor(t.FG2)))
			default:
				runs(t, c.Text, handles)
			}
			if count > 0 {
				bg, fg, ring := t.Surface, t.FG2, tokens.Mix(t.Line, t.Surface, 0.5)
				if mine {
					bg, fg, ring = t.AccentBG, t.AccentFG, tokens.Mix(t.AccentMark, t.Surface, 0.75)
				}
				label := fmt.Sprintf("Agree, %d %s", count, plural(count))
				if mine {
					label += ", including you"
				}
				ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(label).Expanded(mine).OnClick(func() { agree(c.ID) }).Style(s.Of(
					ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
					s.AlignSelf(s.Start), s.Height(22), s.Padding(0, 8), s.Radius(t.RadiusPill), s.Gap(4), s.Align(s.Center),
					s.Background(bg), s.BorderWidth(1), s.BorderColor(ring), s.TextColor(fg), s.Hover(s.Background(t.Hover)),
				)).Children(func() {
					ui.Icon(thumb()).Style(s.Width(11), s.Height(11))
					ui.Text(fmt.Sprintf("%d", count)).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(12), s.TextColor(fg)))
				})
			}
			resolution := c.Resolution
			if v, ok := resolutions[c.ID]; ok {
				resolution = v
			}
			if resolution != "" {
				ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(4), s.Height(24))).Children(func() {
					ui.Icon(glyphs.Get("check", studio)).Style(s.Width(12), s.Height(12), s.TextColor(t.OKMark))
					ui.Text(resolution).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.FG2)))
				})
			} else if len(c.Actions) > 0 {
				ui.Row().Style(s.Of(s.Gap(6), s.Padding(2, 0, 0, 0))).Children(func() {
					for _, a := range c.Actions {
						a := a
						bg, fg, hover := t.Surface, t.FG, t.Hover
						if a.Primary {
							bg, fg, hover = t.Accent, t.OnAccent, t.Accent2
						}
						ui.ButtonBase().Style(tokens.Font(t, t.WeightMedium)).Label(a.Label).OnClick(func() {
							if a.OnClick != nil {
								a.OnClick()
							}
							text := a.Resolution
							if text == "" {
								text = a.Label
							}
							resolve(c.ID, text)
						}).Style(s.Of(
							ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
							s.Height(26), s.Padding(0, 10), s.Radius(actionRadius(t)), s.FontSize(12),
							s.Background(bg), s.TextColor(fg), s.Hover(s.Background(hover)),
							s.When(!a.Primary, s.BorderWidth(1), s.BorderColor(t.Line)),
						)).Children(func() {
							ui.Text(a.Label).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(12), s.TextColor(fg)))
						})
					}
				})
			}
		})
	})
}

func runs(t tokens.Theme, text string, handles []string) {
	ui.Row().Style(s.Of(s.Wrap(true), s.GapX(4), s.GapY(0), s.FontSize(13.5), s.FixedLineHeight(20))).Children(func() {
		parts := strings.Fields(text)
		for _, word := range parts {
			hit := false
			if strings.HasPrefix(word, "@") {
				handle := strings.ToLower(strings.TrimPrefix(word, "@"))
				if len(handles) == 0 {
					hit = true
				} else {
					for _, h := range handles {
						if h == handle {
							hit = true
						}
					}
				}
			}
			style := s.Of(s.FontSize(13.5), s.FixedLineHeight(20), s.TextColor(t.FG2))
			if hit {
				style = s.Of(s.FontSize(13.5), s.FixedLineHeight(20), s.TextColor(t.AccentFG), s.FontWeight(t.WeightMedium),
					s.Background(t.AccentBG), s.Padding(0, 2), s.Radius(t.RadiusXs))
			}
			ui.Text(word).Style(tokens.Font(t, t.WeightRegular)).Style(style)
		}
	})
}

func thumb() *ui.SVG {
	return ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7.5 7.5 2.5c1.2 0 2 .8 2 2V7h3.2c.9 0 1.5.8 1.3 1.7l-.9 4c-.1.5-.5.8-1 .8H5"/><path d="M2 7h3v6H2z"/></svg>`))
}

func plural(n int) string {
	if n == 1 {
		return "person"
	}
	return "people"
}

func actionRadius(t tokens.Theme) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	return t.RadiusTag
}

func slicesToMap(v []string) map[string]bool {
	m := make(map[string]bool, len(v))
	for _, x := range v {
		m[x] = true
	}
	return m
}

func pinGlyph(studio bool) *ui.SVG {
	stroke := 1.7
	if studio {
		stroke = 1.5
	}
	return ui.MustParseSVG([]byte(fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="%g" stroke-linecap="round" stroke-linejoin="round"><path d="M8 14.2s5.4-5 5.4-8.3a5.4 5.4 0 1 0-10.8 0C2.6 9.2 8 14.2 8 14.2z"/><circle cx="8" cy="5.9" r="1.8"/></svg>`, stroke)))
}
