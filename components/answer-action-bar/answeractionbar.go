// Package answeractionbar is the native port of DesignMe's AnswerActionBar:
// copy, regenerate, rate and read an answer from one row under it.
package answeractionbar

import (
	"strings"
	"time"

	"github.com/czn574775237/mygo-designme/internal/lane2"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Rating is one thumb, as AnswerBarRating upstream.
type Rating string

const (
	RatingNone Rating = ""
	RatingUp   Rating = "up"
	RatingDown Rating = "down"
)

// ReadingState is upstream's ReadingState.
type ReadingState string

const (
	ReadingIdle    ReadingState = "idle"
	ReadingPlaying ReadingState = "playing"
	ReadingPaused  ReadingState = "paused"
)

// Version is one AnswerVersion upstream.
type Version struct {
	Text    string
	Changed string
	Meta    string
	Rating  Rating
}

// Live holds the values that change after the view is made.
type Live struct {
	Version    *ui.Signal[int]
	Versions   *ui.Signal[[]Version]
	Rating     *ui.Signal[Rating]
	Asked      *ui.Signal[map[int]string]
	Reading    *ui.Signal[ReadingState]
	Position   *ui.Signal[float32] // elapsed seconds of the reading clock
	Streaming  *ui.Signal[bool]
	Status     *ui.Signal[string]
	StatusTone *ui.Signal[string]
}

// Props is the static configuration.
type Props struct {
	Prompt          string
	Versions        []Version
	Version         int
	Streaming       bool
	Status          string
	StatusTone      string // "", "warn" or "ok"
	Reading         ReadingState
	SecondsPerWord  float32
	Reasons         []string
	Bare            bool
	OnVersionChange func(int)
	OnRegenerate    func()
	OnCopy          func(string)
	OnRate          func(int, Rating)
	OnReason        func(int, string)
	OnReadingChange func(ReadingState)
	Live            *Live
}

var defaultReasons = []string{"Wrong numbers", "Too long", "Not our tone", "Missed the brief"}

// New builds the action bar. Changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.SecondsPerWord <= 0 {
		p.SecondsPerWord = 0.28
	}
	if len(p.Reasons) == 0 {
		p.Reasons = defaultReasons
	}
	versionSig := ui.NewSignal(p.Version)
	if p.Live != nil && p.Live.Version != nil {
		versionSig = p.Live.Version
	}
	versionsOf := func() []Version { return p.Versions }
	if p.Live != nil && p.Live.Versions != nil {
		versionsOf = p.Live.Versions.Get
	}
	all := p.Versions
	if p.Live != nil && p.Live.Versions != nil {
		all = p.Live.Versions.Peek()
	}
	initialRating := RatingNone
	if versionSig.Peek() >= 0 && versionSig.Peek() < len(all) {
		initialRating = all[versionSig.Peek()].Rating
	}
	ratingSig := ui.NewSignal(initialRating)
	if p.Live != nil && p.Live.Rating != nil {
		ratingSig = p.Live.Rating
	}
	readingSig := ui.NewSignal(p.Reading)
	if p.Live != nil && p.Live.Reading != nil {
		readingSig = p.Live.Reading
	}
	positionSig := ui.NewSignal(float32(0))
	if p.Live != nil && p.Live.Position != nil {
		positionSig = p.Live.Position
	}
	streamingOf := func() bool { return p.Streaming }
	if p.Live != nil && p.Live.Streaming != nil {
		streamingOf = p.Live.Streaming.Get
	}
	statusOf := func() string { return p.Status }
	if p.Live != nil && p.Live.Status != nil {
		statusOf = p.Live.Status.Get
	}
	toneOf := func() string { return p.StatusTone }
	if p.Live != nil && p.Live.StatusTone != nil {
		toneOf = p.Live.StatusTone.Get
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
	version := func() Version {
		i := at()
		if i >= len(versionsOf()) {
			return Version{}
		}
		return versionsOf()[i]
	}
	wordsOf := func() []string { return lane2.SplitWords(version().Text) }
	total := func() float32 { return float32(len(wordsOf())) * p.SecondsPerWord }
	peekVersion := func() int {
		v := versionSig.Peek()
		n := len(p.Versions)
		if p.Live != nil && p.Live.Versions != nil {
			n = len(p.Live.Versions.Peek())
		}
		if v < 0 {
			return 0
		}
		if v > n-1 {
			return n - 1
		}
		return v
	}
	lastPeek := func() int {
		n := len(p.Versions)
		if p.Live != nil && p.Live.Versions != nil {
			n = len(p.Live.Versions.Peek())
		}
		return n - 1
	}
	busyPeek := func() bool {
		if p.Live != nil && p.Live.Streaming != nil {
			return p.Live.Streaming.Peek()
		}
		return p.Streaming
	}
	goTo := func(next int) {
		if next < 0 || next > lastPeek() || busyPeek() {
			return
		}
		versionSig.Set(next)
		if p.Live != nil && p.Live.Rating != nil {
			all := p.Versions
			if p.Live.Versions != nil {
				all = p.Live.Versions.Peek()
			}
			if next < len(all) {
				ratingSig.Set(all[next].Rating)
			}
		}
		positionSig.Set(0)
		if readingSig.Peek() != ReadingIdle {
			readingSig.Set(ReadingIdle)
			if p.OnReadingChange != nil {
				p.OnReadingChange(ReadingIdle)
			}
		}
		if p.OnVersionChange != nil {
			p.OnVersionChange(next)
		}
	}
	asked := ui.NewSignalFunc(map[int]string{}, func(a, b map[int]string) bool {
		if len(a) != len(b) {
			return false
		}
		for k, v := range a {
			if b[k] != v {
				return false
			}
		}
		return true
	})
	if p.Live != nil && p.Live.Asked != nil {
		asked = p.Live.Asked
	}
	copied := ui.NewSignal(false)
	spin := ui.NewSignal(false)

	root := ui.Box().Style(s.Of(s.Width(s.Fill), s.Gap(12), s.FontSize(14)))
	root.Children(func() {
		if p.Prompt != "" {
			lane2.Bubble(t, p.Prompt)
		}
		answerText := ui.Box().Style(s.Of(s.Width(s.Fill)))
		answerText.Children(func() {
			ui.Dynamic(func() {
				pos := positionSig.Get()
				lit := -1
				if pos > 0 {
					lit = int(pos / p.SecondsPerWord)
				}
				answerWords(t, version, func() int { return lit })
			})
		})
		row := ui.Row().Style(s.Of(s.Width(s.Fill), s.Gap(8), s.Align(s.Center), s.Wrap(true)))
		row.Children(func() {
			toolbar(t, p, at, goTo, version, versionsOf, wordsOf, positionSig, readingSig, total,
				streamingOf, busyPeek, peekVersion, copied, spin, ratingSig, asked)
			ui.Text(func() string { return version().Meta }).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(12), s.LineHeight(1.5), s.TextColor(t.Muted),
				s.NoWrap(true),
			))
		})
		ui.Show(func() bool {
			return ratingSig.Get() == RatingDown && asked.Get()[at()] == ""
		}, func() {
			reasons(t, p, peekVersion, asked)
		})
		ui.Show(func() bool { return statusOf() != "" }, func() {
			statusLine(t, statusOf, toneOf, streamingOf)
		})
	})
	return root
}

func toolbar(t tokens.Theme, p Props, at func() int, goTo func(int), version func() Version,
	versionsOf func() []Version, wordsOf func() []string, positionSig *ui.Signal[float32],
	readingSig *ui.Signal[ReadingState], total func() float32, streaming func() bool,
	busyPeek func() bool, peekVersion func() int, copied, spin *ui.Signal[bool],
	ratingSig *ui.Signal[Rating], asked *ui.Signal[map[int]string]) {

	bar := ui.Row().Style(s.Of(
		s.Gap(1), s.Padding(3), s.Radius(t.RadiusPill),
		s.Background(t.Surface), t.ShadowAttr(), s.Align(s.Center),
	))
	bar.Children(func() {
		cp := ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(func() string {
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
		cp.OnClick(func() {
			text := version().Text
			copied.Set(true)
			if p.OnCopy != nil {
				p.OnCopy(text)
			}
			ui.Current().After(1600*time.Millisecond, func() { copied.Set(false) })
		})
		cp.Children(func() {
			ui.Icon(func() *ui.SVG {
				if copied.Get() {
					return lane2.Icon("check", t.Style == tokens.Studio)
				}
				return lane2.Icon("copy", t.Style == tokens.Studio)
			}).Style(s.Width(16), s.Height(16))
		})

		if p.OnRegenerate != nil {
			reg := lane2.IconButton(t, "refresh", "Regenerate", 16, s.Of(
				ui.Animate(motion.Transition(t, "base", ui.Transition{Colors: true})),
				s.Disabled(s.TextColor(t.Disabled), s.Background(s.Transparent)),
			))
			reg.Disabled(streaming).Style(s.Dynamic(func() s.Attr {
				return s.When(spin.Get(), s.Rotate(360))
			})).OnClick(func() {
				if busyPeek() {
					return
				}
				spin.Set(true)
				ui.Current().After(700*time.Millisecond, func() { spin.Set(false) })
				readingSig.Set(ReadingIdle)
				positionSig.Set(0)
				p.OnRegenerate()
			})
		}

		ui.Show(func() bool { return len(versionsOf()) > 1 }, func() {
			pg := ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(0)))
			pg.Children(func() {
				lane2.IconButton(t, "chev-l", "Previous version", 12, s.Disabled(s.TextColor(t.Disabled), s.Background(s.Transparent))).
					Disabled(func() bool { return at() == 0 || streaming() }).
					OnClick(func() { goTo(peekVersion() - 1) })
				ui.Text(func() string { return lane2.Itoa(at()+1) + " / " + lane2.Itoa(len(versionsOf())) }).
					Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(12), s.LineHeight(1.5), s.TextColor(t.Muted),
					s.Width(32), s.Align(s.Center),
				))
				lane2.IconButton(t, "chev-r", "Next version", 12, s.Disabled(s.TextColor(t.Disabled), s.Background(s.Transparent))).
					Disabled(func() bool { return at() == len(versionsOf())-1 || streaming() }).
					OnClick(func() { goTo(peekVersion() + 1) })
			})
		})

		sep(t)

		thumb(t, "up-thumb", "Good answer", RatingUp, peekVersion, ratingSig, p.OnRate, asked)
		thumb(t, "down-thumb", "Bad answer", RatingDown, peekVersion, ratingSig, p.OnRate, asked)

		sep(t)

		readControl(t, p, wordsOf, positionSig, readingSig, total, streaming)
	})
}

func lastIndex(v []Version) int {
	if len(v) == 0 {
		return 0
	}
	return len(v) - 1
}

func sep(t tokens.Theme) {
	ui.Box().Style(s.Of(s.Width(1), s.Height(16), s.Background(t.Line), s.Margin(0, 4)))
}

func thumb(t tokens.Theme, icon, label string, rating Rating, at func() int,
	ratingSig *ui.Signal[Rating], onRate func(int, Rating), asked *ui.Signal[map[int]string]) {
	pressed := func() bool { return ratingSig.Get() == rating }
	fg := func() s.Color {
		if !pressed() {
			return t.FG2
		}
		if t.Style == tokens.Studio {
			return t.FG
		}
		if rating == RatingUp {
			return t.OK
		}
		return t.Bad
	}
	bg := func() s.Color {
		if !pressed() {
			return s.Transparent
		}
		if t.Style == tokens.Studio {
			return t.Row
		}
		if rating == RatingUp {
			return t.OKBg
		}
		return t.BadBg
	}
	b := ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(label).Style(s.Of(
		s.Width(28), s.Height(28), s.Radius(t.RadiusPill),
		s.Align(s.Center), s.Justify(s.Center),
		s.TextColor(fg), s.Background(bg),
		s.Hover(s.Background(t.Row)), s.Pressed(s.Background(t.Press)),
		s.When(t.Style == tokens.Studio, s.Pressed(s.Scale(0.97))),
	))
	b.OnClick(func() {
		next := rating
		if ratingSig.Peek() == rating {
			next = RatingNone
		}
		ratingSig.Set(next)
		if next != RatingDown {
			m := map[int]string{}
			for k, v := range asked.Peek() {
				m[k] = v
			}
			delete(m, at())
			asked.Set(m)
		}
		if onRate != nil {
			onRate(at(), next)
		}
	})
	b.Children(func() {
		ui.Icon(lane2.Icon(icon, t.Style == tokens.Studio)).Style(s.Width(16), s.Height(16))
	})
}

func readControl(t tokens.Theme, p Props, wordsOf func() []string,
	positionSig *ui.Signal[float32], readingSig *ui.Signal[ReadingState],
	total func() float32, streaming func() bool) {
	b := ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(func() string {
		switch readingSig.Get() {
		case ReadingPlaying:
			return "Pause reading"
		case ReadingPaused:
			return "Resume reading"
		}
		return "Read aloud"
	}).Style(s.Of(
		s.Height(28), s.Padding(0, 7), s.Radius(t.RadiusPill), s.Align(s.Center),
		s.TextColor(func() s.Color {
			if readingSig.Get() == ReadingPlaying {
				if t.Style == tokens.Studio {
					return t.FG
				}
				return t.AccentFG
			}
			if readingSig.Get() == ReadingPaused {
				return t.FG2
			}
			return t.FG2
		}),
		s.Background(func() s.Color {
			switch readingSig.Get() {
			case ReadingPlaying:
				return t.AccentBG
			case ReadingPaused:
				return t.Chip
			}
			return s.Transparent
		}),
		s.Hover(s.Background(t.Row)),
		s.Disabled(s.TextColor(t.Disabled)),
	))
	b.Disabled(func() bool { return streaming() || len(wordsOf()) == 0 })
	b.OnClick(func() {
		switch readingSig.Peek() {
		case ReadingPlaying:
			readingSig.Set(ReadingPaused)
		default:
			readingSig.Set(ReadingPlaying)
			startClock(p, wordsOf, positionSig, readingSig)
		}
		if p.OnReadingChange != nil {
			p.OnReadingChange(readingSig.Peek())
		}
	})
	b.Children(func() {
		ui.Box().Style(s.Of(s.Width(14), s.Align(s.Center))).Children(func() {
			ui.Icon(func() *ui.SVG {
				switch readingSig.Get() {
				case ReadingPlaying:
					return lane2.Icon("pause", t.Style == tokens.Studio)
				case ReadingPaused:
					return lane2.Icon("play", t.Style == tokens.Studio)
				}
				return lane2.Icon("vol", t.Style == tokens.Studio)
			}).Style(s.Width(12), s.Height(12))
		})
		ui.Show(func() bool { return readingSig.Get() != ReadingIdle }, func() {
			ui.Box().Style(s.Of(s.Width(56), s.Height(3), s.Radius(t.RadiusTiny), s.Background(alpha(t.FG2, 0.22)), s.Margin(0, 0, 0, 8))).Children(func() {
				ui.Box().Style(s.Dynamic(func() s.Attr {
					n := len(wordsOf())
					w := float32(0)
					if n > 0 {
						w = 56 * positionSig.Get() / (float32(n) * p.SecondsPerWord)
					}
					return s.Of(s.Width(w), s.Height(3), s.Radius(t.RadiusTiny), s.Background(t.FG2))
				}))
			})
			ui.Text(func() string {
				return lane2.Clock(positionSig.Get()*p.SecondsPerWord) + " / " + lane2.Clock(total())
			}).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(11.5), s.TextColor(t.FG2), s.Margin(0, 0, 0, 8),
			))
		})
	})
}

func startClock(p Props, wordsOf func() []string, positionSig *ui.Signal[float32], readingSig *ui.Signal[ReadingState]) {
	c := ui.Current()
	var tick func()
	tick = func() {
		if readingSig.Peek() != ReadingPlaying {
			return
		}
		positionSig.Set(positionSig.Peek() + 0.1)
		if positionSig.Peek()*p.SecondsPerWord >= float32(len(wordsOf()))*p.SecondsPerWord {
			readingSig.Set(ReadingIdle)
			positionSig.Set(0)
			if p.OnReadingChange != nil {
				p.OnReadingChange(ReadingIdle)
			}
			return
		}
		c.After(100*time.Millisecond, tick)
	}
	c.After(100*time.Millisecond, tick)
}

func reasons(t tokens.Theme, p Props, at func() int, asked *ui.Signal[map[int]string]) {
	ui.Column().Style(s.Of(s.Width(s.Fill), s.Gap(8), s.Padding(2, 0, 4, 0))).Children(func() {
		ui.Text("What was off?").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(13), s.FontWeight(t.WeightMedium), s.TextColor(t.FG),
		))
		ui.Row().Style(s.Of(s.Gap(6), s.Wrap(true))).Children(func() {
			for _, reason := range p.Reasons {
				label := reason
				b := ui.ButtonBase().Label(label).OnClick(func() {
					m := map[int]string{}
					for k, v := range asked.Peek() {
						m[k] = v
					}
					m[at()] = label
					asked.Set(m)
					if p.OnReason != nil {
						p.OnReason(at(), label)
					}
				})
				b.Style(s.Of(
					s.Height(24), s.Padding(0, 9), s.Radius(t.RadiusPill),
					s.FontSize(12), s.TextColor(t.FG2),
					s.Background(func() s.Color {
						if t.Style == tokens.Studio {
							return t.Press
						}
						return t.Hover
					}),
					s.Hover(s.Background(t.Press)),
				)).Children(func() {
					ui.Text(label).Style(tokens.Font(t, t.WeightRegular))
				})
			}
		})
	})
}

func statusLine(t tokens.Theme, status func() string, tone func() string, streaming func() bool) {
	ui.Row().Style(s.Of(s.Gap(6), s.Align(s.Center), s.MinHeight(0))).Children(func() {
		ui.Show(func() bool { return tone() == "ok" }, func() {
			ui.Icon(lane2.Icon("ok", t.Style == tokens.Studio)).Style(s.Width(12), s.Height(12), s.TextColor(t.OK))
		})
		ui.Text(status).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(12.5), s.LineHeight(1.5),
			s.TextColor(func() s.Color {
				if tone() == "warn" {
					return t.Warn
				}
				if streaming() && tone() != "ok" {
					return t.Faint
				}
				return t.Muted
			}),
		))
	})
}

// answerWords draws the changed phrase (answer-action-bar.css:22) and the
// word the reading clock is on (:23, :79).
func answerWords(t tokens.Theme, version func() Version, litOf func() int) {
	row := ui.Row().Style(s.Of(s.Wrap(true), s.Gap(0), s.FontSize(14), s.LineHeight(1.65), s.TextColor(t.FG)))
	row.Children(func() {
		v := version()
		words := lane2.SplitWords(v.Text)
		lit := litOf()
		for i, w := range words {
			shown := w
			if i > 0 {
				shown = " " + w
			}
			word := ui.Text(shown).Style(tokens.Font(t, t.WeightRegular))
			changed := v.Changed != "" && strings.Contains(" "+v.Changed+" ", " "+w+" ")
			reading := i == lit
			if changed || reading {
				word.Style(s.Of(
					s.Background(func() s.Color {
						if reading {
							if t.Style == tokens.Studio {
								return t.Press
							}
							return t.AccentBG
						}
						return lane2.Highlight(t)
					}),
					s.TextColor(func() s.Color {
						if reading {
							if t.Style == tokens.Studio {
								return t.FG
							}
							return t.AccentFG
						}
						return t.FG
					}),
				))
			}
		}
	})
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }
