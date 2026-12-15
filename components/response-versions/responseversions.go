// Package responseversions is the native port of DesignMe's ResponseVersions:
// an answer with its earlier versions a click away, plus regenerate and copy.
package responseversions

import (
	"time"

	"github.com/czn574775237/mygo-designme/internal/lane2"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Live holds values that change after the view is made.
type Live struct {
	Version   *ui.Signal[int]
	Versions  *ui.Signal[[]string]
	Streaming *ui.Signal[bool]
	Status    *ui.Signal[string]
}

// Props is the static configuration.
type Props struct {
	Prompt          string
	Versions        []string
	Version         int
	Streaming       bool
	Status          string
	Bare            bool
	OnVersionChange func(int)
	OnRegenerate    func()
	OnCopy          func(string)
	Live            *Live
}

// New builds the versions view. Changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	version := p.Version
	if p.Live != nil && p.Live.Version != nil {
		version = p.Live.Version.Peek()
	}
	versionSig := ui.NewSignal(version)
	if p.Live != nil && p.Live.Version != nil {
		versionSig = p.Live.Version
	}
	streamingOf := func() bool { return p.Streaming }
	if p.Live != nil && p.Live.Streaming != nil {
		streamingOf = p.Live.Streaming.Get
	}
	statusOf := func() string { return p.Status }
	if p.Live != nil && p.Live.Status != nil {
		statusOf = p.Live.Status.Get
	}
	versionsOf := func() []string { return p.Versions }
	if p.Live != nil && p.Live.Versions != nil {
		versionsOf = p.Live.Versions.Get
	}
	lastOf := func() int {
		n := len(versionsOf()) - 1
		if n < 0 {
			return 0
		}
		return n
	}
	at := func() int {
		v := versionSig.Get()
		if v < 0 {
			return 0
		}
		if v > lastOf() {
			return lastOf()
		}
		return v
	}
	goTo := func(next int) {
		max := len(p.Versions) - 1
		if p.Live != nil && p.Live.Versions != nil {
			max = len(p.Live.Versions.Peek()) - 1
		}
		busy := p.Streaming
		if p.Live != nil && p.Live.Streaming != nil {
			busy = p.Live.Streaming.Peek()
		}
		if next < 0 || next > max || busy {
			return
		}
		versionSig.Set(next)
		if p.OnVersionChange != nil {
			p.OnVersionChange(next)
		}
	}
	text := func() string {
		i := at()
		all := versionsOf()
		if i < len(all) {
			return all[i]
		}
		return ""
	}
	copied := ui.NewSignal(false)
	spin := ui.NewSignal(false)
	textPeek := func() string {
		i := versionSig.Peek()
		all := p.Versions
		if p.Live != nil && p.Live.Versions != nil {
			all = p.Live.Versions.Peek()
		}
		if i < 0 || i >= len(all) {
			return ""
		}
		return all[i]
	}
	busyPeek := func() bool {
		if p.Live != nil && p.Live.Streaming != nil {
			return p.Live.Streaming.Peek()
		}
		return p.Streaming
	}
	peek := func() int {
		v := versionSig.Peek()
		if v < 0 {
			return 0
		}
		n := len(p.Versions)
		if p.Live != nil && p.Live.Versions != nil {
			n = len(p.Live.Versions.Peek())
		}
		if v > n-1 {
			return n - 1
		}
		return v
	}

	root := ui.Box().Style(s.Of(s.Width(s.Fill), s.Gap(14), s.FontSize(14)))
	root.Children(func() {
		answer := ui.Box().Style(s.Of(s.Width(s.Fill), s.Gap(0)))
		if t.Style == tokens.Studio {
			answer.Style(s.Of(
				s.Background(t.Surface), s.Radius(t.RadiusCard), t.ShadowAttr(),
				s.Overflow(s.Clip),
			))
		}
		answer.Children(func() {
			if p.Prompt != "" {
				box := ui.Box().Style(s.Of(s.Padding(16, 16, 0, 16)))
				box.Children(func() { lane2.Bubble(t, p.Prompt) })
			}
			answerText := ui.Box().Style(s.Of(s.Padding(func() float32 {
				if t.Style == tokens.Studio {
					return 16
				}
				return 0
			}())))
			answerText.Children(func() {
				ui.Dynamic(func() { words(t, text(), streamingOf) })
			})

			barStyle := s.Of(s.Gap(2), s.Align(s.Center))
			if t.Style == tokens.Studio {
				barStyle = s.Of(barStyle, s.Padding(16), s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line))
			} else {
				barStyle = s.Of(barStyle, s.Margin(0, 0, 0, -6))
			}
			bar := ui.Row().Style(barStyle)
			bar.Children(func() {
				pager(t, peek, at, goTo, lastOf, streamingOf)
				statusLine := func() {
					ui.Show(func() bool { return statusOf() != "" }, func() {
						ui.Text(func() string { return statusOf() }).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.FontSize(12), s.TextColor(func() s.Color {
								if streamingOf() {
									return t.Faint
								}
								return t.Muted
							}),
							s.Margin(0, 0, 0, 6),
						))
					})
				}
				// response-versions.css:43-45: in Studio the status sits
				// before Regenerate and Copy, which are pushed right.
				if t.Style == tokens.Studio {
					statusLine()
				}
				if p.OnRegenerate != nil {
					reg := lane2.IconButton(t, "refresh", "Regenerate", 16, ui.Animate(motion.Transition(t, "base", ui.Transition{Colors: true})))
					reg.Disabled(streamingOf).Style(s.Dynamic(func() s.Attr {
						return s.When(spin.Get(), s.Rotate(360))
					})).OnClick(func() {
						if busyPeek() {
							return
						}
						spin.Set(true)
						ui.Current().After(700*time.Millisecond, func() { spin.Set(false) })
						p.OnRegenerate()
					})
				}
				copyButton(t, copied, textPeek, p.OnCopy)
				if t.Style != tokens.Studio {
					statusLine()
				}
			})
		})
	})
	return root
}

func pager(t tokens.Theme, peek, at func() int, goTo func(int), lastOf func() int, streaming func() bool) {
	pg := ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(0)))
	pg.Children(func() {
		lane2.IconButton(t, "chev-l", "Previous version", 16, s.Disabled(s.TextColor(t.Disabled), s.Background(s.Transparent))).
			Disabled(func() bool { return at() == 0 || streaming() }).
			OnClick(func() { goTo(peek() - 1) })
		ui.Text(func() string { return lane2.Itoa(at()+1) + " / " + lane2.Itoa(lastOf()+1) }).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(12), s.LineHeight(1.5), s.TextColor(t.Muted),
			s.Width(34), s.Align(s.Center),
		))
		lane2.IconButton(t, "chev-r", "Next version", 16, s.Disabled(s.TextColor(t.Disabled), s.Background(s.Transparent))).
			Disabled(func() bool { return at() == lastOf() || streaming() }).
			OnClick(func() { goTo(peek() + 1) })
	})
}

func copyButton(t tokens.Theme, copied *ui.Signal[bool], text func() string, onCopy func(string)) {
	c := ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(func() string {
		if copied.Get() {
			return "Copied to clipboard"
		}
		return "Copy"
	}).Style(s.Of(
		s.Width(28), s.Height(28), s.Radius(t.RadiusPill),
		s.Align(s.Center), s.Justify(s.Center),
		s.TextColor(t.FG2), s.Background(s.Transparent),
		s.Hover(s.Background(t.Row)), s.Pressed(s.Background(t.Press)),
		s.Dynamic(func() s.Attr { return s.When(copied.Get(), s.TextColor(t.OK)) }),
	))
	c.OnClick(func() {
		value := text()
		copied.Set(true)
		if onCopy != nil {
			onCopy(value)
		}
		ctx := ui.Current()
		ctx.After(1600*time.Millisecond, func() { copied.Set(false) })
	})
	c.Children(func() {
		ui.Icon(func() *ui.SVG {
			if copied.Get() {
				return lane2.Icon("check", t.Style == tokens.Studio)
			}
			return lane2.Icon("copy", t.Style == tokens.Studio)
		}).Style(s.Width(16), s.Height(16))
	})
}

// words is upstream's dm-rvx-t .dm-w (response-versions.css:14-17,33-34):
// each word fades in over 450ms (440ms in Studio, without the blur).
func words(t tokens.Theme, text string, streaming func() bool) {
	row := ui.Row().Style(s.Of(s.Wrap(true), s.Gap(0), s.FontSize(14), s.LineHeight(1.65), s.TextColor(t.FG)))
	row.Children(func() {
		all := splitWords(text)
		for i, w := range all {
			shown := w
			if i > 0 {
				shown = " " + w
			}
			word := ui.Text(shown).Style(tokens.Font(t, t.WeightRegular))
			if streaming() {
				a := motion.Animation(t, "slow")
				a.Delay = time.Duration(i) * 12 * time.Millisecond
				word.Style(s.Of(
					ui.Animate(&ui.Transition{Animation: a, Opacity: true}),
					s.Enter(s.Opacity(0)),
				))
			}
		}
	})
}

func splitWords(text string) []string {
	out := []string{}
	cur := ""
	for _, r := range text {
		if r == ' ' {
			if cur != "" {
				out = append(out, cur)
				cur = ""
			}
			continue
		}
		cur += string(r)
	}
	if cur != "" {
		out = append(out, cur)
	}
	return out
}
