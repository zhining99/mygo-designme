// Package feedbacksheet is the native port of DesignMe's FeedbackSheet: thumbs
// under an answer, and a short sheet for the reasons and comment behind a bad
// rating.
package feedbacksheet

import (
	"slices"
	"strings"
	"time"

	"github.com/czn574775237/mygo-designme/internal/lane2"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Rating is one thumb, as upstream's FeedbackRating.
type Rating string

const (
	RatingNone Rating = ""
	RatingUp   Rating = "up"
	RatingDown Rating = "down"
)

// Feedback is what Send hands to OnSubmit.
type Feedback struct {
	Reasons []string
	Comment string
}

// Live holds the values that may change after the view is made. A nil signal
// falls back to the matching Props field.
type Live struct {
	Rating   *ui.Signal[Rating]
	Open     *ui.Signal[bool]
	Selected *ui.Signal[[]string]
	Comment  *ui.Signal[string]
	Sending  *ui.Signal[bool]
	Sent     *ui.Signal[*Feedback]
}

// Props is the static configuration.
type Props struct {
	// Message is the answer being rated, shown above the thumbs.
	Message string

	Rating   Rating
	Open     bool
	Selected []string
	Comment  string
	Sending  bool
	Sent     *Feedback

	Question    string
	Reasons     []string
	Placeholder string
	Note        string
	// Card gives the sheet a card of its own; the zero value sits flat under
	// an answer, as upstream's bare default.
	Card bool
	// Thanks replaces upstream's default thank-you line.
	Thanks func(Feedback) string

	OnRatingChange   func(Rating)
	OnOpenChange     func(bool)
	OnSelectedChange func([]string)
	OnCommentChange  func(string)
	OnSentChange     func(*Feedback)
	// OnSubmit receives the picked reasons and the trimmed comment. An error
	// keeps the sheet open so the person can try again.
	OnSubmit func(Feedback) error
	Live     *Live
}

// DefaultReasons is upstream's REASONS list.
var DefaultReasons = []string{"Wrong spacing", "Ignored my tokens", "Too many changes", "Broke the layout"}

// DefaultThanks is upstream's THANKS line.
func DefaultThanks(f Feedback) string {
	verb := "use this"
	if len(f.Reasons) > 0 {
		verb = "avoid this"
	}
	return "Thanks. The agent will " + verb + " next time in this project."
}

// SameFeedback is a ui.Signal equality function for *Feedback.
func SameFeedback(a, b *Feedback) bool {
	if a == nil || b == nil {
		return a == b
	}
	return a.Comment == b.Comment && slices.Equal(a.Reasons, b.Reasons)
}

const (
	upThumbPath   = "M7.5 10.5V20H5a1.5 1.5 0 0 1-1.5-1.5V12A1.5 1.5 0 0 1 5 10.5zM7.5 10.5 11 3.5a2.2 2.2 0 0 1 2.4 2.6L13 9.5h5.3a2 2 0 0 1 2 2.4l-1.3 6.3a2.2 2.2 0 0 1-2.2 1.8H7.5"
	downThumbPath = "M16.5 13.5V4H19a1.5 1.5 0 0 1 1.5 1.5V12a1.5 1.5 0 0 1-1.5 1.5zM16.5 13.5 13 20.5a2.2 2.2 0 0 1-2.4-2.6l.4-3.4H5.7a2 2 0 0 1-2-2.4L5 5.8A2.2 2.2 0 0 1 7.2 4h9.3"
)

func filledThumb(path string, studio bool) *ui.SVG {
	width := "1.7"
	if studio {
		width = "1.5"
	}
	return ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="currentColor" stroke="currentColor" stroke-width="` + width + `" stroke-linecap="round" stroke-linejoin="round"><path d="` + path + `"/></svg>`))
}

type state struct {
	t        tokens.Theme
	p        Props
	rating   *ui.Signal[Rating]
	open     *ui.Signal[bool]
	selected *ui.Signal[[]string]
	comment  *ui.Signal[string]
	sending  *ui.Signal[bool]
	sent     *ui.Signal[*Feedback]
	busy     *ui.Signal[bool]
	area     *ui.TextAreaElement
	hasArea  bool
	ctx      *ui.Context
}

// New builds the feedback sheet. It runs once; later changes arrive through
// signals.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Question == "" {
		p.Question = "What went wrong?"
	}
	if p.Reasons == nil {
		p.Reasons = DefaultReasons
	}
	if p.Placeholder == "" {
		p.Placeholder = "Anything else the agent should know"
	}
	if p.Note == "" {
		p.Note = "Shared with the agent for this project"
	}
	if p.Thanks == nil {
		p.Thanks = DefaultThanks
	}

	v := &state{t: t, p: p}
	v.rating = ui.NewSignal(p.Rating)
	if p.Live != nil && p.Live.Rating != nil {
		v.rating = p.Live.Rating
	}
	v.open = ui.NewSignal(p.Open)
	if p.Live != nil && p.Live.Open != nil {
		v.open = p.Live.Open
	}
	v.selected = ui.NewSignalFunc(append([]string(nil), p.Selected...), slices.Equal)
	if p.Live != nil && p.Live.Selected != nil {
		v.selected = p.Live.Selected
	}
	v.comment = ui.NewSignal(p.Comment)
	if p.Live != nil && p.Live.Comment != nil {
		v.comment = p.Live.Comment
	}
	v.busy = ui.NewSignal(p.Sending)
	v.sending = v.busy
	if p.Live != nil && p.Live.Sending != nil {
		v.sending = p.Live.Sending
	}
	v.sent = ui.NewSignalFunc(p.Sent, SameFeedback)
	if p.Live != nil && p.Live.Sent != nil {
		v.sent = p.Live.Sent
	}
	v.ctx = ui.Current()
	return v.view()
}

func (v *state) setRating(r Rating) {
	v.rating.Set(r)
	if v.p.OnRatingChange != nil {
		v.p.OnRatingChange(r)
	}
}

func (v *state) setOpen(open bool) {
	v.open.Set(open)
	if v.p.OnOpenChange != nil {
		v.p.OnOpenChange(open)
	}
}

func (v *state) setSelected(next []string) {
	v.selected.Set(next)
	if v.p.OnSelectedChange != nil {
		v.p.OnSelectedChange(next)
	}
}

func (v *state) setSent(f *Feedback) {
	v.sent.Set(f)
	if v.p.OnSentChange != nil {
		v.p.OnSentChange(f)
	}
}

func (v *state) view() ui.Element {
	t := v.t
	rootStyle := s.Of(
		s.Width(s.Fill),
		s.Gap(t.Space2),
		s.Font(t.Sans),
		s.FontSize(14),
		s.TextColor(t.FG),
		ui.Animate(&ui.Transition{
			Animation: ui.Animation{
				Duration: time.Duration(float64(motion.Animation(t, "in").Duration) * 1.4),
				Ease:     motion.Ease(t),
			},
			Size: true,
		}),
	)
	if v.p.Card {
		rootStyle = s.Of(rootStyle, t.CardStyle(), s.Padding(t.Space4))
	}
	root := ui.Box().Style(rootStyle)
	root.Children(func() {
		inner := ui.Column().Style(s.Of(s.Width(s.Fill), s.Gap(t.Space2)))
		inner.Children(func() {
			if v.p.Message != "" {
				ui.Text(v.p.Message).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(14), s.LineHeight(1.65), s.TextColor(t.FG),
				))
			}
			v.bar()
			ui.Show(func() bool { return v.open.Get() }, func() { v.sheet() })
			ui.Show(func() bool { return v.sent.Get() != nil }, func() { v.thanks() })
		})
	})
	return root
}

func (v *state) bar() {
	rowStyle := s.Of(
		s.Width(s.Fill), s.Gap(2), s.Align(s.Center), s.MarginLeft(-8),
	)
	ui.Row().Style(rowStyle).Children(func() {
		v.thumb("Good answer", RatingUp, func() bool { return v.rating.Get() == RatingUp }, func() {
			on := v.rating.Peek() != RatingUp
			if on {
				v.setRating(RatingUp)
			} else {
				v.setRating(RatingNone)
			}
			v.setOpen(false)
		})
		v.thumb("Bad answer", RatingDown, func() bool { return v.rating.Get() == RatingDown }, func() {
			on := v.rating.Peek() != RatingDown
			if on {
				v.setRating(RatingDown)
			} else {
				v.setRating(RatingNone)
			}
			v.setOpen(on)
			if on {
				c := v.ctx
				c.After(350*time.Millisecond, func() {
					if v.hasArea {
						v.area.Focus()
					}
				})
			}
		})
		v.statusLine()
	})
}

func (v *state) thumb(label string, rating Rating, pressed func() bool, click func()) {
	t := v.t
	studio := t.Style == tokens.Studio
	iconName := "up-thumb"
	path := upThumbPath
	if rating == RatingDown {
		iconName = "down-thumb"
		path = downThumbPath
	}
	b := ui.ButtonBase().Label(label).Tooltip(label).OnClick(click)
	b.Style(s.Of(
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true, Pose: true})),
		tokens.Font(t, t.WeightRegular),
		s.Width(30), s.Height(30), s.Radius(t.RadiusPill), s.Padding(0),
		s.Align(s.Center), s.Justify(s.Center),
		s.Dynamic(func() s.Attr {
			if pressed() {
				if studio {
					return s.Of(s.Background(t.RowOn), s.TextColor(t.FG))
				}
				if rating == RatingUp {
					return s.Of(s.Background(t.AccentBG), s.TextColor(t.AccentFG))
				}
				return s.Of(s.Background(t.BadBg), s.TextColor(t.Bad))
			}
			return s.Of(
				s.Background(s.Transparent), s.TextColor(t.FG2),
				s.Hover(
					s.Background(s.RGBA(t.FG.R, t.FG.G, t.FG.B, 0.05)),
					s.TextColor(t.FG),
				),
				s.Pressed(s.Background(t.RowPress)),
			)
		}),
	))
	b.Children(func() {
		wrapper := ui.Box().Style(s.Of(
			s.Width(14), s.Height(14),
			ui.Animate(&ui.Transition{
				Animation: ui.Animation{Duration: 450 * time.Millisecond, Ease: motion.Ease(t)},
				Pose:      true,
			}),
			s.Dynamic(func() s.Attr {
				if !studio && pressed() {
					return s.Rotate(-8)
				}
				return s.Rotate(0)
			}),
		))
		wrapper.Children(func() {
			if studio {
				ui.Show(pressed, func() {
					ui.Icon(filledThumb(path, true)).Style(s.Width(14), s.Height(14))
				}, func() {
					ui.Icon(lane2.Icon(iconName, true)).Style(s.Width(14), s.Height(14))
				})
			} else {
				ui.Icon(lane2.Icon(iconName, false)).Style(s.Width(14), s.Height(14))
			}
		})
	})
}

func (v *state) statusLine() ui.Element {
	t := v.t
	studio := t.Style == tokens.Studio
	blueprint := t.Style == tokens.Blueprint
	statusOf := func() string {
		if v.sent.Get() != nil {
			return ""
		}
		if v.rating.Get() == RatingUp {
			return "Thanks, noted"
		}
		return ""
	}
	initial := ""
	if v.sent.Peek() == nil && v.rating.Peek() == RatingUp {
		initial = "Thanks, noted"
	}
	shown := ui.NewSignal(initial)
	out := ui.NewSignal(false)
	var cancel func()
	ui.OnCleanup(func() {
		if cancel != nil {
			cancel()
		}
	})
	ui.Watch(statusOf, func(next, prev string) {
		if next == shown.Peek() {
			return
		}
		if cancel != nil {
			cancel()
		}
		out.Set(true)
		c := v.ctx
		cancel = c.After(170*time.Millisecond, func() {
			shown.Set(next)
			out.Set(false)
		})
	})
	swapDur := 200 * time.Millisecond
	if studio {
		swapDur = motion.Animation(t, "fast").Duration
	}
	return ui.Text(func() string { return shown.Get() }).Style(s.Of(
		ui.Animate(&ui.Transition{
			Animation: ui.Animation{Duration: swapDur, Ease: motion.Ease(t)},
			Opacity:   true,
			Pose:      true,
		}),
		tokens.Font(t, t.WeightRegular),
		s.FontSize(12.5), s.LineHeight(1.5), s.TextColor(t.Muted), s.MarginLeft(6),
		s.Dynamic(func() s.Attr {
			if out.Get() {
				if studio {
					return s.Of(s.Opacity(0), s.Y(3))
				}
				if blueprint {
					return s.Of(s.Opacity(0), s.Y(-3))
				}
				return s.Of(s.Opacity(0), s.Blur(3), s.Y(3))
			}
			return s.Of(s.Opacity(1), s.Blur(0), s.Y(0))
		}),
	))
}

func (v *state) sheet() {
	t := v.t
	studio := t.Style == tokens.Studio
	panelStyle := s.Of(
		t.CardStyle(),
		s.Width(s.Fill),
		s.Padding(t.Space4),
		s.Gap(10),
		s.MarginTop(4),
		ui.Animate(&ui.Transition{
			Animation: motion.Animation(t, "base"),
			Opacity:   true,
		}),
		s.Enter(s.Opacity(0), s.Collapse(true)),
		s.Exit(s.Opacity(0), s.Collapse(true)),
	)
	if studio {
		panelStyle = s.Of(panelStyle, s.Padding(t.Space4, 0, 0, 0), s.Gap(12), s.Overflow(s.Clip))
	}
	content := func() {
		if studio {
			ui.Text(v.p.Question).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
				s.FontSize(14), s.FixedLineHeight(20), s.TextColor(t.FG),
			))
		} else {
			ui.Text(v.p.Question).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
				s.FontSize(13.5), s.LineHeight(1.5), s.TextColor(t.FG),
			))
		}

		if len(v.p.Reasons) > 0 {
			chips := ui.Row().Style(s.Of(s.Gap(6), s.Wrap(true)))
			chips.Children(func() {
				for _, reason := range v.p.Reasons {
					reason := reason
					on := func() bool {
						return slices.Contains(v.selected.Get(), reason)
					}
					chip := ui.ButtonBase().Label(reason).Style(chipStyle(t, on))
					chip.OnClick(func() {
						next := append([]string(nil), v.selected.Peek()...)
						if slices.Contains(next, reason) {
							next = slices.DeleteFunc(next, func(x string) bool { return x == reason })
						} else {
							next = append(next, reason)
						}
						v.setSelected(next)
					})
					chip.Children(func() {
						ui.Text(reason).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.LineHeight(1.5))
					})
				}
			})
		}

		area := ui.TextArea(v.comment).Placeholder(v.p.Placeholder).Lines(2, 2)
		area.Label("Feedback comment")
		radius := t.RadiusFieldSq
		if studio {
			radius = t.RadiusField
		}
		area.Style(s.Of(
			tokens.Font(t, t.WeightRegular),
			s.Width(s.Fill), s.MinHeight(60.5), s.BorderWidth(0),
			s.Padding(10, t.Space3),
			s.Background(t.Surface), s.Radius(radius),
			s.PlaceholderColor(t.Muted),
			s.TextColor(t.FG), s.FontSize(13.5), s.LineHeight(1.5),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Shadow: true})),
			s.Shadow(s.BoxShadow{Inset: true, Spread: 1, Color: alpha(t.FieldLine, 0.5)}),
			s.Focused(s.Shadow(s.BoxShadow{Inset: true, Spread: 1, Color: alpha(t.FieldLineStrong, 0.5)})),
		))
		area.OnChange(func() {
			if v.p.OnCommentChange != nil {
				v.p.OnCommentChange(v.comment.Peek())
			}
		})
		v.area = area
		v.hasArea = true
	}
	footer := func() {
		footerStyle := s.Of(
			s.Width(s.Fill), s.Align(s.Center), s.Gap(6),
			s.MarginTop(4), s.PaddingTop(16),
			s.BorderWidth(1, 0, 0, 0),
			s.BorderColor(alpha(t.Line, 0.5)),
		)
		if studio {
			footerStyle = s.Of(
				s.Width(s.Fill), s.Align(s.Center), s.Gap(8),
				s.MarginTop(4), s.Padding(16),
				s.Background(t.Strip),
				s.BorderWidth(1, 0, 0, 0),
				s.BorderColor(t.Line),
			)
		}
		ui.Row().Style(footerStyle).Children(func() {
			noteStyle := s.Of(
				tokens.Font(t, t.WeightRegular),
				s.FontSize(12), s.LineHeight(1.5), s.TextColor(t.Muted), s.Grow(1), s.MinWidth(0),
			)
			if studio {
				noteStyle = s.Of(noteStyle, s.NoWrap(true), s.MaxLines(1))
			}
			ui.Text(v.p.Note).Style(noteStyle)

			cancel := ui.ButtonBase().Label("Cancel").Style(ghostButtonStyle(t)).OnClick(func() {
				v.setOpen(false)
				v.setRating(RatingNone)
			})
			cancel.Children(func() {
				ui.Text("Cancel").Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5), s.LineHeight(1.5))
			})

			send := ui.ButtonBase().Label("Send").Style(primaryButtonStyle(t))
			send.Disabled(func() bool { return !v.canSend() })
			send.Busy(func() bool { return v.sending.Get() })
			send.OnClick(v.send)
			send.Children(func() {
				ui.Show(func() bool { return v.sending.Get() }, func() {
					ui.Spinner().Style(s.Width(12), s.Height(12))
				}, func() {
					ui.Text("Send").Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5), s.LineHeight(1.5))
				})
			})
		})
	}
	panel := ui.Column().Style(panelStyle)
	panel.Children(func() {
		if studio {
			inner := ui.Column().Style(s.Of(s.Width(s.Fill), s.PaddingX(t.Space4), s.Gap(12)))
			inner.Children(content)
		} else {
			content()
		}
		footer()
	})
}

func (v *state) canSend() bool {
	return len(v.selected.Get()) > 0 || strings.TrimSpace(v.comment.Get()) != ""
}

func (v *state) send() {
	if !v.canSend() || v.sending.Peek() {
		return
	}
	f := Feedback{
		Reasons: append([]string(nil), v.selected.Peek()...),
		Comment: strings.TrimSpace(v.comment.Peek()),
	}
	v.busy.Set(true)
	if v.p.OnSubmit != nil {
		if err := v.p.OnSubmit(f); err != nil {
			v.busy.Set(false)
			return
		}
	}
	v.busy.Set(false)
	v.setOpen(false)
	c := v.ctx
	c.After(300*time.Millisecond, func() { v.setSent(&f) })
}

func (v *state) thanks() {
	t := v.t
	studio := t.Style == tokens.Studio
	ui.Row().Style(s.Of(
		s.Width(s.Fill), s.Gap(t.Space2), s.Align(s.Center),
		ui.Animate(motion.Transition(t, "slow", ui.Transition{Opacity: true, Pose: true})),
		s.Enter(s.Opacity(0), s.Y(6), s.Blur(4)),
	)).Role(ui.RoleStatus).Children(func() {
		ui.Icon(lane2.Icon("ok", studio)).Style(s.Width(14), s.Height(14), s.TextColor(t.OKMark))
		ui.Text(func() string {
			f := v.sent.Get()
			if f == nil {
				return ""
			}
			return v.p.Thanks(*f)
		}).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(13), s.FixedLineHeight(20), s.TextColor(t.FG2), s.Grow(1),
		))
	})
}

func chipStyle(t tokens.Theme, on func() bool) s.Attr {
	studio := t.Style == tokens.Studio
	blueprint := t.Style == tokens.Blueprint
	return s.Of(
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		tokens.Font(t, t.WeightRegular),
		s.Height(24), s.Padding(0, 9), s.Radius(t.RadiusPill),
		s.Align(s.Center), s.Justify(s.Center), s.FontSize(12), s.NoWrap(true),
		s.Dynamic(func() s.Attr {
			if on() {
				if studio {
					return s.Of(s.Background(t.Btn2), s.TextColor(t.OnButton),
						s.Shadow(s.BoxShadow{Inset: true, Spread: 1, Color: t.Btn2}))
				}
				st := s.Of(s.Background(t.AccentBG), s.TextColor(t.AccentFG))
				if blueprint {
					st = s.Of(st, s.Shadow(s.BoxShadow{Inset: true, Spread: 1, Color: alpha(t.PickOn, 0.5)}))
				}
				return st
			}
			if studio {
				return s.Of(s.Background(t.Chip), s.TextColor(t.FG2),
					s.Hover(s.Background(t.Chip), s.Shadow(s.BoxShadow{Inset: true, Spread: 99, Color: t.Row}), s.TextColor(t.FG)))
			}
			return s.Of(s.Background(t.Hover), s.TextColor(t.FG2),
				s.Hover(s.Background(t.Press), s.TextColor(t.FG)))
		}),
	)
}

func ghostButtonStyle(t tokens.Theme) s.Attr {
	st := s.Of(
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true, Pose: true})),
		tokens.Font(t, t.WeightMedium),
		s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill),
		s.Align(s.Center), s.Justify(s.Center), s.FontSize(12.5), s.NoWrap(true),
		s.TextColor(t.FG2), s.Background(s.Transparent),
		s.Hover(s.Background(t.Row), s.TextColor(t.FG)),
		s.Pressed(s.Background(t.RowPress)),
	)
	return st
}

func primaryButtonStyle(t tokens.Theme) s.Attr {
	studio := t.Style == tokens.Studio
	blueprint := t.Style == tokens.Blueprint
	base := s.Of(
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true, Pose: true, Shadow: true})),
		tokens.Font(t, t.WeightMedium),
		s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill),
		s.Align(s.Center), s.Justify(s.Center), s.FontSize(12.5), s.NoWrap(true),
	)
	hoverMix := tokens.Mix(t.Btn1, s.Hex("#808080"), 0.88)
	if studio {
		base = s.Of(base,
			s.TextColor(t.OnButton),
			ui.GradientFill(ui.LinearGradient{From: t.Btn1, To: t.Btn2, Angle: 180}),
			s.Shadow(t.BtnDepthShadows),
			s.Hover(
				ui.GradientFill(ui.LinearGradient{From: hoverMix, To: t.Btn2, Angle: 180}),
				s.Shadow(t.BtnDepthShadows),
			),
			s.Pressed(s.Scale(0.97), s.Shadow(t.BtnPressShadows)),
			s.Disabled(
				s.TextColor(t.Disabled),
				s.Background(t.DisFill),
				s.Shadow(t.SoftRingShadows),
			),
		)
		return base
	}
	base = s.Of(base,
		s.Background(t.Accent), s.TextColor(t.OnAccent),
		s.Hover(s.Background(t.Accent2)),
	)
	if blueprint {
		base = s.Of(base, s.Pressed(s.Y(1)))
	}
	dis := s.Of(
		s.TextColor(t.Disabled),
		s.Background(t.DisFill),
		s.Shadow(t.SoftRingShadows),
	)
	if blueprint {
		dis = s.Of(dis,
			ui.GradientFill(ui.Stripes{Color: tokens.HatchColor(t), Width: 1, Gap: 4, Angle: 135}),
		)
	}
	return s.Of(base, s.Disabled(dis))
}

func alpha(c s.Color, a float32) s.Color {
	return s.RGBA(c.R, c.G, c.B, float32(c.A)/255*a)
}
