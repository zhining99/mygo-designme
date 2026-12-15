// Package planreview is the native port of DesignMe's PlanReview: a plan the
// agent proposes before it starts, as a numbered list a person can change.
package planreview

import (
	"strconv"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/lane1icons"
	"github.com/czn574775237/mygo-designme/internal/lane1tokens"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// StepState is upstream's run / retry / done step marker.
type StepState string

const (
	Run   StepState = "run"
	Retry StepState = "retry"
	Done  StepState = "done"
)

// Phase is upstream's PlanPhase.
type Phase string

const (
	Review  Phase = "review"
	Running Phase = "running"
	DoneP   Phase = "done"
)

// Step is one numbered line of the plan.
type Step struct {
	ID      string
	Text    string
	Skipped bool
	Edited  bool
	State   StepState
	Detail  string
}

// Live holds the values that may change after the view is made.
type Live struct {
	Steps  *ui.Signal[[]Step]
	Phase  *ui.Signal[Phase]
	Status *ui.Signal[string]
}

// Props is the static configuration. New runs once.
type Props struct {
	Title            string
	Steps            []Step
	OnStepsChange    func([]Step)
	Phase            Phase
	Status           string
	Note             string
	Meta             string
	OnApprove        func()
	OnRequestChanges func()
	OnStop           func()
	OnSeeChanges     func()
	Bare             bool
	Live             *Live
}

// SameSteps is a ui.Signal equality function for []Step.
func SameSteps(a, b []Step) bool {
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

func (p Props) steps() func() []Step {
	return func() []Step {
		if p.Live != nil && p.Live.Steps != nil {
			return p.Live.Steps.Get()
		}
		return p.Steps
	}
}

func (p Props) phase() func() Phase {
	return func() Phase {
		if p.Live != nil && p.Live.Phase != nil {
			return p.Live.Phase.Get()
		}
		return p.Phase
	}
}
func (p Props) status(stepsOf func() []Step) func() string {
	return func() string {
		if p.Live != nil && p.Live.Status != nil {
			return p.Live.Status.Get()
		}
		if p.Status != "" {
			return p.Status
		}
		n := 0
		for _, st := range stepsOf() {
			if !st.Skipped {
				n++
			}
		}
		if n < 1 {
			n = 1
		}
		return "About " + strconv.Itoa((n*8)/10) + " min"
	}
}

func defaultNote(phase Phase) string {
	if phase == Review {
		return "Click a step to edit it"
	}
	return ""
}

// New builds the plan. Text edits and skips call OnStepsChange; the caller
// writes the new list back through Live.Steps.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Phase == "" {
		p.Phase = Review
	}
	studio := t.Style == tokens.Studio
	stepsOf := p.steps()
	phaseOf := p.phase()
	statusOf := p.status(stepsOf)
	// One editor signal per step keeps the caret while the list is rebuilt.
	editors := map[string]*ui.Signal[string]{}
	editorFor := func(st Step) *ui.Signal[string] {
		sig, ok := editors[st.ID]
		if !ok {
			sig = ui.NewSignal(st.Text)
			editors[st.ID] = sig
		}
		return sig
	}
	write := func(list []Step) {
		if p.Live != nil && p.Live.Steps != nil {
			p.Live.Steps.Set(list)
		}
		if p.OnStepsChange != nil {
			p.OnStepsChange(list)
		}
	}
	update := func(id string, change func(*Step)) {
		list := append([]Step{}, stepsOf()...)
		for i := range list {
			if list[i].ID == id {
				change(&list[i])
			}
		}
		write(list)
	}

	root := ui.Box().Style(s.Of(s.Width(440), s.Gap(10), s.Font(t.Sans), s.TextColor(t.FG)))
	if !p.Bare {
		root.Style(t.CardStyle()).Style(s.Padding(t.Space4))
	}
	if studio && !p.Bare {
		root.Style(s.Padding(t.Space4, t.Space4, 0, t.Space4))
	}
	root.Children(func() {
		ui.Row().Style(s.Of(s.Width(s.Fill), s.Align(s.Center), s.Gap(10))).Children(func() {
			mark := t.AccentFG
			if studio {
				mark = t.AccentMark
			}
			ui.Box().Style(s.Of(s.Width(32), s.Align(s.Center), s.Justify(s.Center), s.TextColor(mark))).Children(func() {
				ui.Icon(lane1icons.Get("think4", studio)).Style(s.Width(14), s.Height(14))
			})
			ui.Column().Style(s.Of(s.Grow(1), s.Gap(0))).Children(func() {
				// .dm-plx-ht b: CSS line 13, 500 / 13.5px.
				ui.Text(p.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(13.5), s.TextColor(t.FG))
				// .dm-plx-st: CSS line 14, 12.5px / muted.
				ui.Text(statusOf).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.Muted))
			})
			if p.Meta != "" {
				// .dm-plx-tm: CSS line 33, 12px / muted.
				ui.Text(p.Meta).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted))
			}
		})

		ui.Dynamic(func() {
			list := ui.Column().Style(s.Of(s.Width(s.Fill), s.Gap(0), s.Margin(0, -t.Space2, 0, -t.Space2)))
			list.Children(func() {
				n := 0
				ui.For(stepsOf, func(st Step) string { return st.ID }, func(st Step) {
					step(t, p, st, studio, &n, editorFor, update, phaseOf)
				})
			})
		})

		ui.Show(func() bool { return phaseOf() == Review }, func() {
			ui.ButtonBase().Label("Add a step").OnClick(func() {
				list := append([]Step{}, stepsOf()...)
				list = append(list, Step{ID: "new-" + strconv.Itoa(len(list)+1), Text: "New step"})
				write(list)
			}).Style(s.Of(
				s.Width(s.Fill), s.Justify(s.Start), s.Align(s.Center), s.Gap(10),
				s.Margin(0, -t.Space2, 0, -t.Space2), s.Padding(6, t.Space2), s.Radius(10*t.RK),
				s.FontSize(12.5), s.TextColor(t.FG2), s.Background(s.Transparent), s.Hover(s.Background(t.Row)),
			)).Children(func() {
				ui.Box().Style(s.Width(32), s.Align(s.Center), s.Justify(s.Center)).Children(func() {
					ui.Icon(lane1icons.Get("plus", studio)).Style(s.Width(12), s.Height(12))
				})
				ui.Text("Add a step").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.FG2))
			})
		})

		footer(t, p, studio, phaseOf)
	})
	return root
}

func step(t tokens.Theme, p Props, st Step, studio bool, n *int, editorFor func(Step) *ui.Signal[string], update func(string, func(*Step)), phase func() Phase) {
	if !st.Skipped {
		*n++
	}
	num := strconv.Itoa(*n)
	if st.Skipped {
		num = "–"
	}
	stRow := s.Of(s.Width(s.Fill), s.Align(s.Start), s.Gap(10), s.Padding(7, t.Space2), s.Radius(10*t.RK), s.FontSize(13),
		s.Hover(s.Background(t.Row)), ui.Animate(motion.Transition(t, "base", ui.Transition{Colors: true, Opacity: true})),
		s.Enter(s.Opacity(0)))
	if studio {
		stRow = s.Of(s.Width(s.Fill), s.Align(s.Start), s.Gap(t.Space3), s.Padding(7, t.Space2), s.Radius(7*t.RK), s.FontSize(13), s.Hover(s.Background(t.Row)))
	}
	if st.Skipped {
		stRow = s.Of(stRow, s.Opacity(0.45))
	}
	ui.Row().Style(stRow).Children(func() {
		// .dm-plx-s .dm-n (CSS line 21; Studio :78-83): a 20px circular badge
		// with a visible neutral fill and hairline ring in every style.
		marker := s.Of(s.Width(20), s.Height(20), s.Radius(10), s.Align(s.Center), s.Justify(s.Center),
			s.Background(t.Chip), s.BorderWidth(1), s.BorderColor(alpha(t.LineStrong, 0.5)),
			s.TextColor(t.Muted), s.FontSize(11))
		if studio {
			marker = s.Of(s.Width(20), s.Height(20), s.Radius(10), s.Align(s.Center), s.Justify(s.Center),
				s.Background(t.Chip), s.TextColor(t.FG), s.BorderWidth(1), s.BorderColor(alpha(t.LineStrong, 0.5)))
		}
		switch st.State {
		case Run:
			if studio {
				marker = s.Of(marker, s.TextColor(t.FG), s.BorderWidth(0)) // CSS :80
			} else {
				marker = s.Of(marker, s.Background(t.AccentBG), s.TextColor(t.AccentFG))
			}
		case Retry:
			col := t.Warn
			if studio {
				col = t.WarnMark
				marker = s.Of(marker, s.TextColor(col), s.BorderColor(col)) // CSS :82
			} else {
				marker = s.Of(marker, s.Background(t.WarnBg), s.TextColor(col))
			}
		case Done:
			col := t.OK
			if studio {
				col = t.OKMark
				marker = s.Of(marker, s.Background(t.Surface), s.TextColor(col), s.BorderColor(col)) // CSS :83
			} else {
				marker = s.Of(marker, s.Background(t.Chip), s.TextColor(col))
			}
		}
		ui.Box().Style(marker).Children(func() {
			switch st.State {
			case Run:
				ui.Spinner().Style(s.Width(10), s.Height(10))
			case Retry:
				ui.Icon(glyphs.Get("clock", studio)).Style(s.Width(11), s.Height(11))
			case Done:
				ui.Icon(glyphs.Get("check", studio)).Style(s.Width(11), s.Height(11))
			default:
				ui.Text(num).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(11), s.FontFeatures("tnum"))
			}
		})

		ui.Column().Style(s.Of(s.Grow(1), s.Gap(0))).Children(func() {
			editor := editorFor(st)
			ui.Show(func() bool { return phase() == Review }, func() {
				input := ui.TextInputBase(editor).Placeholder("Step " + num).OnSubmit(func() {
					value := editor.Peek()
					update(st.ID, func(dst *Step) {
						if value != dst.Text {
							dst.Text = value
							dst.Edited = true
						}
					})
				})
				input.Label("Step " + num)
				input.Style(s.Of(tokens.Font(t, t.WeightRegular), s.FontSize(13), s.TextColor(t.FG), s.FixedLineHeight(20), s.Background(s.Transparent), s.MaxLines(1)))
				if st.Skipped {
					input.Style(s.Strikethrough(true))
				}
			}, func() {
				txt := ui.Text(st.Text).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.TextColor(t.FG), s.FixedLineHeight(20))
				if st.Skipped {
					txt.Style(s.Strikethrough(true))
				}
			})
			if st.Edited {
				col := t.AccentFG
				if studio {
					col = t.Muted
				}
				ui.Text("edited").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(11), s.TextColor(col))
			}
			if st.Detail != "" {
				col := t.Muted
				if st.State == Retry {
					col = t.Warn
				}
				// .dm-plx-s .dm-d: CSS line 27, 12px / muted.
				ui.Text(st.Detail).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(col), s.FixedLineHeight(18))
			}
		})

		ui.Show(func() bool { return phase() == Review }, func() {
			label := "Skip step"
			if st.Skipped {
				label = "Include step"
			}
			ui.ButtonBase().Label(label).OnClick(func() {
				update(st.ID, func(dst *Step) { dst.Skipped = !dst.Skipped })
			}).Style(s.Of(s.Width(24), s.Height(24), s.Align(s.Center), s.Justify(s.Center), s.Radius(t.RadiusPill), s.TextColor(t.FG2), s.Opacity(0), s.Hover(s.Opacity(1)), s.Focused(s.Opacity(1)), s.Hover(s.Background(t.Row)))).Children(func() {
				icon := "x"
				if st.Skipped {
					icon = "refresh"
				}
				ui.Icon(glyphs.Get(icon, studio)).Style(s.Width(12), s.Height(12))
			})
		})
	})
}

func phaseOf(p Props) Phase {
	if p.Live != nil && p.Live.Phase != nil {
		return p.Live.Phase.Peek()
	}
	return p.Phase
}

func footer(t tokens.Theme, p Props, studio bool, phaseOf func() Phase) {
	foot := ui.Row().Style(s.Of(s.Width(s.Fill), s.Align(s.Center), s.Justify(s.End), s.Gap(6), s.PaddingTop(t.Space4), s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5))))
	if studio && !p.Bare {
		foot.Style(s.Of(s.Margin(6, -t.Space4, 0, -t.Space4), s.Padding(16, t.Space4), s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line), s.Background(lane1tokens.Strip(t))))
	}
	foot.Children(func() {
		ui.Dynamic(func() {
			ph := phaseOf()
			note := p.Note
			if note == "" {
				note = defaultNote(ph)
			}
			if note != "" {
				// .dm-plx-n: CSS line 56, 12px / muted.
				ui.Text(note).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted), s.Grow(1))
			} else {
				ui.Box().Style(s.Grow(1))
			}
			bg, fg := lane1tokens.Primary(t)
			switch ph {
			case Review:
				// Ghost pill: designme.css:173,192,205 — no border upstream.
				ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Ask for changes").OnClick(func() {
					if p.OnRequestChanges != nil {
						p.OnRequestChanges()
					}
				}).Style(s.Of(s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.FontSize(12.5),
					s.Background(s.Transparent), s.BorderWidth(0), s.TextColor(t.FG2),
					s.Hover(s.Background(t.Row)),
					s.Disabled(s.Background(s.Transparent), s.TextColor(t.Disabled)))).Children(func() {
					ui.Text("Ask for changes").Style(tokens.Font(t, t.WeightRegular))
				})
				ui.ButtonBase().Style(tokens.Font(t, t.WeightMedium)).Label("Approve plan").OnClick(func() {
					if p.OnApprove != nil {
						p.OnApprove()
					}
				}).Style(s.Of(s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.FontSize(12.5), s.Background(bg), s.TextColor(fg),
					s.Hover(s.Background(bg), s.TextColor(fg)), s.Pressed(s.Background(bg)))).Children(func() {
					ui.Text("Approve plan").Style(tokens.Font(t, t.WeightMedium))
				})
			case Running:
				ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Stop").OnClick(func() {
					if p.OnStop != nil {
						p.OnStop()
					}
				}).Style(s.Of(s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.FontSize(12.5), s.TextColor(t.FG2), s.Hover(s.Background(t.Row)))).Children(func() {
					ui.Text("Stop").Style(tokens.Font(t, t.WeightRegular))
				})
			case DoneP:
				ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("See changes").OnClick(func() {
					if p.OnSeeChanges != nil {
						p.OnSeeChanges()
					}
				}).Style(s.Of(s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.FontSize(12.5), s.TextColor(t.FG), s.Background(t.Surface), lane1tokens.OnTint(t))).Children(func() {
					ui.Text("See changes").Style(tokens.Font(t, t.WeightRegular))
				})
			}
		})
	})
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }
