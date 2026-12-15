// Package reasoningtrail is the native port of DesignMe's ReasoningTrail: the
// agent's plan, notes, sources or edits under a header that folds away.
package reasoningtrail

import (
	"strconv"
	"time"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/lane3glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// StepState is upstream's done / now / next.
type StepState string

const (
	StepDone StepState = "done"
	StepNow  StepState = "now"
	StepNext StepState = "next"
)

// PlanStep is one line of the plan.
type PlanStep struct {
	Label  string
	Detail string
	State  StepState
}

// TrailSource is one file, frame or page the agent read.
type TrailSource struct {
	Label   string
	Kind    string // "figma", "ts", "tsx", "web"
	Tip     string
	Reading bool
}

// Edit is one drafted change, shown as a small diff.
type Edit struct {
	File    string
	Detail  string
	Removed []string
	Added   []string
}

// View selects what the trail shows.
type View string

const (
	ViewPlan    View = "plan"
	ViewNotes   View = "notes"
	ViewSources View = "sources"
	ViewEdits   View = "edits"
)

// Live holds values that change after the view is made.
type Live struct {
	Running *ui.Signal[bool]
	Seconds *ui.Signal[int]
	Plan    *ui.Signal[[]PlanStep]
	Notes   *ui.Signal[[]string]
	Sources *ui.Signal[[]TrailSource]
	Edits   *ui.Signal[[]Edit]
	View    *ui.Signal[View]
	Open    *ui.Signal[bool]
}

// Props is the static configuration. Settled skips entrance animations.
type Props struct {
	Running      bool
	Seconds      int
	Title        string
	Plan         []PlanStep
	Notes        []string
	Sources      []TrailSource
	Edits        []Edit
	View         View
	DefaultView  View
	OnViewChange func(View)
	Open         bool
	DefaultOpen  *bool
	OnOpenChange func(bool)
	Bare         bool
	Settled      bool
	Live         *Live
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

// strip is upstream --dm-strip: designme.css:555 (light) and :599 (dark).
func strip(t tokens.Theme) s.Color {
	if t.Mode == tokens.Dark {
		return s.Hex("#181818")
	}
	return s.Hex("#fafafa")
}

func (p Props) runningOf() func() bool {
	return func() bool {
		if p.Live != nil && p.Live.Running != nil {
			return p.Live.Running.Get()
		}
		return p.Running
	}
}

func (p Props) secondsOf() func() int {
	return func() int {
		if p.Live != nil && p.Live.Seconds != nil {
			return p.Live.Seconds.Get()
		}
		return p.Seconds
	}
}

func (p Props) planOf() func() []PlanStep {
	return func() []PlanStep {
		if p.Live != nil && p.Live.Plan != nil {
			return p.Live.Plan.Get()
		}
		return p.Plan
	}
}

func (p Props) notesOf() func() []string {
	return func() []string {
		if p.Live != nil && p.Live.Notes != nil {
			return p.Live.Notes.Get()
		}
		return p.Notes
	}
}

func (p Props) sourcesOf() func() []TrailSource {
	return func() []TrailSource {
		if p.Live != nil && p.Live.Sources != nil {
			return p.Live.Sources.Get()
		}
		return p.Sources
	}
}

func (p Props) editsOf() func() []Edit {
	return func() []Edit {
		if p.Live != nil && p.Live.Edits != nil {
			return p.Live.Edits.Get()
		}
		return p.Edits
	}
}

func (p Props) viewOf() func() View {
	return func() View {
		if p.Live != nil && p.Live.View != nil {
			return p.Live.View.Get()
		}
		if p.View != "" {
			return p.View
		}
		if p.DefaultView != "" {
			return p.DefaultView
		}
		return ViewPlan
	}
}

// New builds the trail. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	open := true
	if p.DefaultOpen != nil {
		open = *p.DefaultOpen
	}
	if p.Open {
		open = true
	}
	openSig := p.OpenValue()
	if openSig == nil {
		openSig = ui.NewSignal(open)
	}
	runningOf := p.runningOf()
	secondsOf := p.secondsOf()
	planOf := p.planOf()
	viewOf := p.viewOf()
	studio := t.Style == tokens.Studio

	root := ui.Box().Style(s.Of(s.Width(s.Fill), s.Padding(6))).Role(ui.RoleList) // reasoning-trail.css:3
	if studio {
		// reasoning-trail.css:28: a card of its own in Studio.
		root = ui.Box().Style(s.Of(t.CardStyle(), s.Width(s.Fill), s.Overflow(s.Clip)))
	}
	root.Children(func() {
		ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Toggle reasoning trail").Expanded(openSig).OnClick(func() {
			v := !openSig.Peek()
			openSig.Set(v)
			if p.OnOpenChange != nil {
				p.OnOpenChange(v)
			}
		}).Style(headerStyle(t, studio)).Children(func() {
			mark(t, runningOf)
			title(t, p, runningOf, secondsOf)
			ui.Icon(lane3glyphs.Get("chev-d", studio)).Style(s.Of(
				s.Width(14), s.Height(14), s.TextColor(t.Muted),
				chevronStyle(t, studio, openSig),
			))
		})

		ui.Show(openSig, func() {
			body := ui.Box().Style(s.Dynamic(func() s.Attr {
				return bodyStyle(t, studio, viewOf())
			})).Role(ui.RoleList)
			body.Children(func() {
				ui.DynamicOn(viewOf, func(v View) {
					switch v {
					case ViewNotes:
						notes(t, p, p.notesOf())
					case ViewSources:
						sources(t, p, p.sourcesOf())
					case ViewEdits:
						edits(t, p, p.editsOf())
					default:
						plan(t, p, planOf, studio)
					}
				})
			})
			if studio {
				foot(t, p, planOf, runningOf)
			}
		})
	})
	return root
}

// OpenValue returns the caller's open signal, if any.
func (p Props) OpenValue() *ui.Signal[bool] {
	if p.Live != nil {
		return p.Live.Open
	}
	return nil
}

func headerStyle(t tokens.Theme, studio bool) s.Attr {
	base := s.Of(
		s.Gap(10), s.Width(s.Fill), s.Padding(10, 12),
		s.Radius(t.RadiusIn), s.FontSize(13.5), s.TextColor(t.FG),
		s.Hover(s.Background(t.Row)), s.Pressed(s.Background(t.Press)),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
	)
	if studio {
		// reasoning-trail.css:31-32: no header hover in Studio; the
		// chevron takes the hover instead.
		return s.Of(
			s.Gap(12), s.Width(s.Fill), s.MinHeight(44), s.Padding(0, 23, 0, 16),
			s.Radius(0), s.FontSize(13.5), s.TextColor(t.FG),
			s.Pressed(s.Background(t.Press)),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		)
	}
	return base
}

func chevronStyle(t tokens.Theme, studio bool, open *ui.Signal[bool]) s.Attr {
	return s.Dynamic(func() s.Attr {
		rotate := s.Attr{}
		if !open.Get() {
			rotate = s.Rotate(-90) // reasoning-trail.css:10
		}
		if studio {
			// reasoning-trail.css:39-40: 14px disc with a 7px hover halo.
			return s.Of(
				s.Radius(t.RadiusPill), s.BorderWidth(1), s.BorderColor(t.Hair),
				s.Hover(s.Background(t.Row)), s.Pressed(s.Background(t.Press)), rotate,
				ui.Animate(motion.Transition(t, "base", ui.Transition{Colors: true, Pose: true})),
			)
		}
		return s.Of(rotate, ui.Animate(motion.Transition(t, "base", ui.Transition{Pose: true})))
	})
}

// mark is upstream's Think: four 3.4px dots in a 2x2 grid inside 14px,
// positioned at +/-3.6px from the centre (designme.css:290-292). While
// running the group turns 180 degrees over 1.6s (designme.css:293-296).
func mark(t tokens.Theme, runningOf func() bool) {
	color := t.FG2
	st := s.Of(s.Width(14), s.Height(14), s.Position(s.Relative))
	if t.Style == tokens.Studio {
		color = t.FG // reasoning-trail.css:35
		st = s.Of(st, s.Margin(0, 1))
	}
	box := ui.Box().Style(st)
	if runningOf() {
		rot := ui.Keyframes([]ui.Keyframe{
			{At: 0, Value: 0},
			{At: 800 * time.Millisecond, Value: 90},
			{At: 1600 * time.Millisecond, Value: 180},
		}, ui.KeyframeOptions{Repeat: ui.RepeatForever})
		box.Style(ui.LivePose(ui.AnimatedPose{Rotate: rot}))
	}
	box.Children(func() {
		// 7 - 1.7 - 3.6 = 1.7; 7 - 1.7 + 3.6 = 8.9.
		for _, at := range [][2]float32{{1.7, 1.7}, {8.9, 1.7}, {8.9, 8.9}, {1.7, 8.9}} {
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Left(at[0]), s.Top(at[1]),
				s.Width(3.4), s.Height(3.4), s.Radius(t.RadiusPill),
				s.Background(color),
			))
		}
	})
}

func title(t tokens.Theme, p Props, runningOf func() bool, secondsOf func() int) {
	weight := t.WeightRegular
	if t.Style == tokens.Studio {
		weight = t.WeightMedium // reasoning-trail.css:36
	}
	head := func() string {
		if p.Title != "" {
			return p.Title
		}
		if runningOf() {
			return "Reasoning"
		}
		secs := secondsOf()
		if secs < 1 {
			secs = 1
		}
		return "Reasoned for " + strconv.Itoa(secs) + "s"
	}
	ui.Text(head).Style(tokens.Font(t, weight)).Style(s.Of(
		s.FontSize(13.5), s.FontWeight(s.Weight(weight)), s.TextColor(t.FG2), s.Grow(1),
	))
	ui.Show(runningOf, func() {
		ui.Text(func() string { return strconv.Itoa(secondsOf()) + "s" }).
			Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(13), s.TextColor(t.Muted), s.When(t.Style == tokens.Studio, s.Grow(1)),
		))
	})
}

func bodyStyle(t tokens.Theme, studio bool, view View) s.Attr {
	if studio {
		// reasoning-trail.css:44-45: 10px 16px, or 16px all round on sources.
		padding := s.Padding(10, 16)
		if view == ViewSources {
			padding = s.Padding(16)
		}
		return s.Of(padding, s.BorderWidth(0, 0, 1, 0), s.BorderColor(t.Line), s.Gap(0))
	}
	return s.Of(s.Padding(4, 12, 10, 12), s.Gap(0)) // reasoning-trail.css:11
}

// plan is the rail-and-marks version of the step list.
func plan(t tokens.Theme, p Props, planOf func() []PlanStep, studio bool) {
	ui.For(planOf, func(st PlanStep) string { return st.Label }, func(step PlanStep) {
		steps := planOf()
		index := 0
		for i, s := range steps {
			if s.Label == step.Label && s.State == step.State {
				index = i
				break
			}
		}
		hasNext := index < len(steps)-1
		enterAttr := s.Attr{}
		if !p.Settled {
			// ReasoningTrail.tsx:158: rows enter 50ms apart.
			enterAttr = s.Enter(s.Opacity(0), s.Y(3), ui.Animate(&ui.Transition{
				Animation: ui.Animation{Duration: 420 * time.Millisecond, Ease: motion.Ease(t), Delay: time.Duration(index*50) * time.Millisecond},
				Opacity:   true, Pose: true,
			}))
		}
		// Upstream .dm-rtr-li has 6px vertical padding (css:10); 5px here
		// compensates for mygo's 1px taller text metrics, restoring the
		// 51px row pitch so the CSS rail spans 32px from top 25 to bottom -6.
		row := ui.Box().Style(s.Of(s.Position(s.Relative), s.Padding(5, 0, 5, 26), s.Gap(10), enterAttr))
		if studio {
			row = ui.Box().Style(s.Of(s.Position(s.Relative), s.PaddingLeft(28), s.Gap(10), s.FixedLineHeight(20), enterAttr))
		}
		row.Children(func() {
			if hasNext {
				planRail(t, studio, step.State == StepDone)
			}
			ui.Box().Style(s.Of(s.Position(s.Absolute), s.Left(0), s.Top(7), s.Width(16), s.Height(16), s.Align(s.Center), s.Justify(s.Center), s.TextColor(t.Muted))).Children(func() {
				stepMark(t, step.State, studio)
			})
			fg := t.FG2
			if step.State == StepNow {
				fg = t.FG // reasoning-trail.css:16
			}
			ui.Text(step.Label).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13.5), s.TextColor(fg)))
			detail := "Next"
			if step.State == StepDone {
				if step.Detail != "" {
					detail = step.Detail
				} else {
					detail = "Done"
				}
			} else if step.State == StepNow {
				detail = "Working"
			}
			ui.Text(detail).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.Muted)))
		})
	})
}

func planRail(t tokens.Theme, studio, done bool) {
	// Geometry from reasoning-trail.css:14 and :50,168-170: hairline under
	// each mark, left 7.5, top 25, bottom -6, 1px; Studio top 28, bottom
	// -4, 1.5px with 1px rounding; Blueprint's rail is a dash pattern.
	left, top, width, radius := float32(7.5), float32(25), float32(1), float32(0)
	bottom := float32(-6)
	baseColor := t.Rail
	if studio {
		top, bottom, width, radius = 28, -4, 1.5, 1
		baseColor = t.Line
	}
	base := s.Of(
		s.Position(s.Absolute), s.Left(left), s.Top(top), s.Bottom(bottom),
		s.Width(width), s.Radius(radius), s.Background(baseColor),
	)
	if t.Style == tokens.Blueprint {
		base = s.Of(base, ui.GradientFill(ui.Stripes{Color: t.Rail, Width: 1, Gap: 2, Angle: 180}))
	}
	ui.Box().Style(base)

	// Upstream keeps Soft/Blueprint rails grey (--dm-rail, css:14) and only
	// Studio fills the crossed segment with --dm-line-strong (css:52-53).
	// No green is used for the rail; green belongs to the tick and foot disc.
	if studio && done {
		ui.Box().Style(s.Of(
			s.Position(s.Absolute), s.Left(left), s.Top(top), s.Bottom(bottom),
			s.Width(width), s.Radius(radius), s.Background(t.LineStrong),
		))
	}
}

func stepMark(t tokens.Theme, state StepState, studio bool) {
	if studio {
		// reasoning-trail.css:57-60: a 16px disc; done is green, now a
		// turning ring, next a hairline circle.
		st := s.Of(s.Width(16), s.Height(16), s.Radius(t.RadiusPill))
		switch state {
		case StepDone:
			ui.Box().Style(s.Of(st, s.Background(t.OKMark), s.TextColor(t.Surface), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
				ui.Icon(lane3glyphs.Tick()).Style(s.Width(10), s.Height(10))
			})
		case StepNow:
			ui.Spinner().Style(s.Of(s.Width(10), s.Height(10), s.TextColor(t.FG))).Label("Working")
		default:
			ui.Box().Style(s.Of(st, s.BorderWidth(1), s.BorderColor(t.LineStrong)))
		}
		return
	}
	// Soft/Blueprint's done tick is a weak grey check in the mark column
	// (reasoning-trail.css:11: --dm-muted); the green disc is Studio-only
	// (reasoning-trail.css:60).
	switch state {
	case StepDone:
		ui.Icon(glyphs.Get("check", true)).Style(s.Of(s.Width(14), s.Height(14), s.TextColor(t.Muted)))
	case StepNow:
		ui.Spinner().Style(s.Of(s.Width(11), s.Height(11), s.TextColor(t.FG))).Label("Working")
	default:
		ui.Box().Style(s.Of(s.Width(5), s.Height(5), s.Radius(t.RadiusPill), s.Background(t.Faint)))
	}
}

func notes(t tokens.Theme, p Props, notesOf func() []string) {
	ui.For(notesOf, func(n string) string { return n }, func(note string) {
		row := ui.Box().Style(s.Of(s.Position(s.Relative), s.PaddingLeft(26), s.Gap(10)))
		row.Children(func() {
			ui.Box().Style(s.Of(s.Position(s.Absolute), s.Left(0), s.Top(7), s.Width(16), s.Height(16), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
				ui.Box().Style(s.Of(s.Width(5), s.Height(5), s.Radius(t.RadiusPill), s.Background(t.Faint)))
			})
			ui.Text(note).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13.5), s.TextColor(t.FG2)))
		})
	})
	if len(notesOf()) == 0 {
		empty(t, "notes")
	}
}

func sources(t tokens.Theme, p Props, sourcesOf func() []TrailSource) {
	gap := float32(6) // reasoning-trail.css:19
	if t.Style == tokens.Studio {
		gap = 8 // reasoning-trail.css:72
	}
	ui.Row().Style(s.Of(s.Gap(gap), s.Wrap(true))).Children(func() {
		ui.For(sourcesOf, func(src TrailSource) string { return src.Label }, func(src TrailSource) {
			name := src.Label
			if src.Tip != "" {
				name = src.Tip
			}
			icon := "file"
			switch src.Kind {
			case "figma":
				icon = "frame"
			case "web":
				icon = "web"
			}
			ui.Row().Label(name).Style(s.Of(
				s.Gap(6), s.Height(30), s.Padding(0, 12), s.Radius(t.RadiusPill),
				s.Background(t.Chip), s.TextColor(t.FG2), s.FontSize(13),
				s.Hover(s.Background(t.Hover), s.TextColor(t.FG)),
			)).Children(func() {
				ui.Icon(lane3glyphs.Get(icon, t.Style == tokens.Studio)).Style(s.Of(s.Width(12), s.Height(12)))
				ui.Text(src.Label).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13))
			})
		})
	})
	if len(sourcesOf()) == 0 {
		empty(t, "sources")
	}
}

func edits(t tokens.Theme, p Props, editsOf func() []Edit) {
	ui.For(editsOf, func(e Edit) string { return e.File }, func(e Edit) {
		ui.Box().Style(s.Of(s.Margin(4, 0, 8, 0))).Children(func() {
			ui.Box().Style(s.Of(s.Position(s.Relative), s.PaddingLeft(26), s.Gap(10))).Children(func() {
				ui.Box().Style(s.Of(s.Position(s.Absolute), s.Left(0), s.Top(7), s.Width(16), s.Height(16), s.Align(s.Center), s.Justify(s.Center), s.TextColor(t.Muted))).Children(func() {
					ui.Icon(glyphs.Get("edit", true)).Style(s.Width(12), s.Height(12))
				})
				ui.Text(e.File).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13.5))
				if e.Detail != "" {
					ui.Text(e.Detail).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted))
				}
			})
			radius := t.RadiusCard
			if t.Style == tokens.Studio {
				radius = t.RadiusBox // reasoning-trail.css:74
			}
			ui.Box().Style(s.Of(
				s.Background(t.Chip), s.Radius(radius), s.Padding(8, 10), s.LineHeight(1.65),
				s.Font(t.Mono),
			)).Children(func() {
				for _, line := range e.Removed {
					ui.Text(line).Style(s.Of(s.Font(t.Mono), s.FontSize(12), s.TextColor(t.Bad), s.Strikethrough(true)))
				}
				for _, line := range e.Added {
					ui.Text(line).Style(s.Of(s.Font(t.Mono), s.FontSize(12), s.TextColor(t.OK)))
				}
			})
		})
	})
	if len(editsOf()) == 0 {
		empty(t, "edits")
	}
}

func empty(t tokens.Theme, what string) {
	ui.Box().Style(s.Of(s.Position(s.Relative), s.PaddingLeft(26), s.Gap(10))).Children(func() {
		ui.Box().Style(s.Of(s.Position(s.Absolute), s.Left(0), s.Top(7), s.Width(16), s.Height(16), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
			ui.Box().Style(s.Of(s.Width(5), s.Height(5), s.Radius(t.RadiusPill), s.Background(t.Faint)))
		})
		ui.Text("No "+what+" yet").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13.5), s.TextColor(t.Muted))
	})
}

// foot is Studio's closing strip: reasoning-trail.css:76-81.
func foot(t tokens.Theme, p Props, planOf func() []PlanStep, runningOf func() bool) {
	ui.Show(func() bool { return !runningOf() && len(planOf()) > 0 }, func() {
		steps := planOf()
		doneN := 0
		for _, st := range steps {
			if st.State == StepDone {
				doneN++
			}
		}
		allDone := doneN == len(steps)
		left := strconv.Itoa(doneN) + " of " + strconv.Itoa(len(steps)) + " steps done"
		if allDone {
			left = "All " + strconv.Itoa(len(steps)) + " steps done"
		}
		parts := []string{}
		if len(p.sourcesOf()()) > 0 {
			parts = append(parts, strconv.Itoa(len(p.sourcesOf()()))+" sources")
		}
		if len(p.editsOf()()) > 0 {
			parts = append(parts, strconv.Itoa(len(p.editsOf()()))+" edits")
		}
		right := ""
		for i, part := range parts {
			if i > 0 {
				right += " · "
			}
			right += part
		}
		ui.Row().Style(s.Of(
			s.Gap(12), s.Align(s.Center), s.MinHeight(45), s.Padding(0, 16),
			s.Background(strip(t)), s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line),
			s.FontSize(12.5), s.TextColor(t.FG2),
		)).Children(func() {
			if allDone {
				ui.Box().Style(s.Of(s.Width(16), s.Height(16), s.Radius(t.RadiusPill), s.Background(t.OKMark), s.TextColor(t.Surface), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
					ui.Icon(lane3glyphs.Tick()).Style(s.Width(10), s.Height(10))
				})
			}
			ui.Text(left).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5))
			ui.Box().Style(s.Grow(1))
			ui.Text(right).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.Muted), s.MaxLines(1))
		})
	})
}
