// Package terminalstream is the native port of DesignMe's TerminalStream: a
// compact panel of the shell commands an agent runs, with their output, exit
// codes, notes, edits and the summary at the foot.
package terminalstream

import (
	"fmt"
	"strings"
	"sync"
	"time"

	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Tone colors one output line.
type Tone string

const (
	Neutral Tone = ""
	OK      Tone = "ok"
	Bad     Tone = "bad"
	Muted   Tone = "muted"
)

// Line is one line of captured output.
type Line struct {
	Text string
	Tone Tone
}

// EntryKind picks which shape an Entry has.
type EntryKind string

const (
	CommandEntry EntryKind = "command"
	NoteEntry    EntryKind = "note"
	EditEntry    EntryKind = "edit"
)

// CmdStatus is a command's or edit's state.
type CmdStatus string

const (
	Running  CmdStatus = "running"
	OKDone   CmdStatus = "ok"
	Failed   CmdStatus = "failed"
	Stopped  CmdStatus = "stopped"
	EditDone CmdStatus = "done"
)

// RunStatus is the whole run's tag.
type RunStatus string

const (
	RunRunning RunStatus = "running"
	RunPassed  RunStatus = "passed"
	RunFailed  RunStatus = "failed"
	RunStopped RunStatus = "stopped"
)

// Entry is a command, an agent note, or a file edit. Unused fields are empty.
type Entry struct {
	Kind     EntryKind
	Command  string
	Output   []Line
	Status   CmdStatus
	ExitCode int
	Duration string
	Text     string
	File     string
	Added    int
	Removed  int
	Diff     []string
}

// Labels are the English strings, overridable by the caller.
type Labels struct {
	Running string
	Passed  string
	Failed  string
	Stopped string
	Stop    string
	Copy    string
	Copied  string
	Fewer   string
	Edit    string
}

// Live holds values that may change after the view is built.
type Live struct {
	Entries *ui.Signal[[]Entry]
	Status  *ui.Signal[RunStatus]
	Elapsed *ui.Signal[string]
	Copied  *ui.Signal[bool]
}

// Props is the static configuration of the panel.
type Props struct {
	CWD     string
	Entries []Entry
	Status  RunStatus
	Elapsed string
	// Summary is the line at the foot. Empty means "Ran N commands"; set it
	// to "-" to hide the foot.
	Summary  string
	Tail     int
	OnStop   func()
	OnCopy   func(text string)
	Labels   Labels
	Disabled bool
	Live     *Live
	// PinScroll parks the log at a fixed offset instead of following its end.
	// The static proof uses it to match upstream's captured build-row view.
	PinScroll float32
}

func (p Props) entriesOf() []Entry {
	if p.Live != nil && p.Live.Entries != nil {
		return p.Live.Entries.Get()
	}
	return p.Entries
}

func (p Props) statusOf() RunStatus {
	if p.Live != nil && p.Live.Status != nil {
		return p.Live.Status.Get()
	}
	return p.Status
}

func (p Props) elapsedOf() string {
	if p.Live != nil && p.Live.Elapsed != nil {
		return p.Live.Elapsed.Get()
	}
	return p.Elapsed
}

func (p Props) label() Labels {
	l := p.Labels
	if l.Running == "" {
		l.Running = "Running"
	}
	if l.Passed == "" {
		l.Passed = "Passed"
	}
	if l.Failed == "" {
		l.Failed = "Failed"
	}
	if l.Stopped == "" {
		l.Stopped = "Stopped"
	}
	if l.Stop == "" {
		l.Stop = "Stop"
	}
	if l.Copy == "" {
		l.Copy = "Copy"
	}
	if l.Copied == "" {
		l.Copied = "Copied to clipboard"
	}
	if l.Fewer == "" {
		l.Fewer = "Show fewer lines"
	}
	if l.Edit == "" {
		l.Edit = "Edit"
	}
	return l
}

func textOf(entries []Entry, l Labels) string {
	lines := make([]string, 0, len(entries))
	for _, e := range entries {
		switch e.Kind {
		case NoteEntry:
			lines = append(lines, "# "+e.Text)
		case EditEntry:
			head := fmt.Sprintf("# %s %s", l.Edit, e.File)
			if e.Added != 0 || e.Removed != 0 {
				head += fmt.Sprintf(" (+%d −%d)", e.Added, e.Removed)
			}
			lines = append(lines, head)
			if e.Status == EditDone || e.Status == "" {
				lines = append(lines, e.Diff...)
			}
		default:
			lines = append(lines, "$ "+e.Command)
			for _, ln := range e.Output {
				lines = append(lines, ln.Text)
			}
		}
	}
	return strings.Join(lines, "\n")
}

// iconPaths are the 24×24 line icons from upstream's icons.tsx used here.
var iconPaths = map[string]string{
	"term":   `<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="m7 10 3 2.5L7 15M12.5 15.5H17"/>`,
	"copy":   `<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>`,
	"check":  `<path d="m5 12.5 4.5 4.5L19 7.5"/>`,
	"stop":   `<rect x="6" y="6" width="12" height="12" rx="2"/>`,
	"spark":  `<path d="M12 3.5c.6 4.3 2.2 5.9 6.5 6.5-4.3.6-5.9 2.2-6.5 6.5-.6-4.3-2.2-5.9-6.5-6.5 4.3-.6 5.9-2.2 6.5-6.5zM18.5 15c.3 2 1 2.7 3 3-2 .3-2.7 1-3 3-.3-2-1-2.7-3-3 2-.3 2.7-1 3-3z"/>`,
	"edit":   `<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>`,
	"chev-d": `<path d="m6 9 6 6 6-6"/>`,
	"ok":     `<circle cx="12" cy="12" r="9"/><path d="m8.2 12.3 2.6 2.6 5-5.2"/>`,
	"alert":  `<circle cx="12" cy="12" r="9"/><path d="M12 7.5V13M12 16.5v.01"/>`,
}

var (
	iconMu    sync.Mutex
	iconCache = map[string]*ui.SVG{}
)

func icon(name string, stroke float32) *ui.SVG {
	key := fmt.Sprintf("%s/%.2f", name, stroke)
	iconMu.Lock()
	defer iconMu.Unlock()
	if v, ok := iconCache[key]; ok {
		return v
	}
	doc := fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="%g" stroke-linecap="round" stroke-linejoin="round">%s</svg>`, stroke, iconPaths[name])
	v := ui.MustParseSVG([]byte(doc))
	iconCache[key] = v
	return v
}

func strokeOf(t tokens.Theme) float32 {
	if t.Style == tokens.Studio {
		return 1.5
	}
	return 1.7
}

var (
	spinMu    sync.Mutex
	spinCache = map[int]*ui.SVG{}
)

// spinner is upstream's .dm-spin border ring (open right quarter) at a size.
func spinner(t tokens.Theme, size float32, color s.Color) ui.Element {
	px := int(size * 4)
	spinMu.Lock()
	svg, ok := spinCache[px]
	if !ok {
		stroke := 1.5 / size * 100
		r := 50 - stroke/2
		a := r * 0.70710678
		doc := fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100" fill="none" stroke="currentColor" stroke-width="%g"><path d="M %.3f %.3f A %.3f %.3f 0 1 1 %.3f %.3f"/></svg>`, stroke, 50+a, 50+a, r, r, 50+a, 50-a)
		svg = ui.MustParseSVG([]byte(doc))
		spinCache[px] = svg
	}
	spinMu.Unlock()
	dur := 800 * time.Millisecond
	ease := ui.Linear
	if t.Style == tokens.Blueprint {
		dur = 900 * time.Millisecond
		ease = stepsEasing(8)
	}
	rot := ui.Keyframes([]ui.Keyframe{
		{At: 0, Value: 0},
		{At: dur, Value: 360, Ease: ease},
	}, ui.KeyframeOptions{Repeat: ui.RepeatForever})
	b := ui.Box().Style(s.Of(
		s.Width(size), s.Height(size), s.TextColor(color),
		ui.LivePose(ui.AnimatedPose{Rotate: rot}),
	))
	b.Children(func() {
		ui.Icon(svg).Style(s.Width(size), s.Height(size), s.TextColor(color))
	})
	return b
}

func stepsEasing(steps int) ui.Easing {
	return func(t float32) float32 {
		if t <= 0 {
			return 0
		}
		i := int(t * float32(steps))
		if i >= steps {
			i = steps - 1
		}
		return float32(i) / float32(steps)
	}
}

func tagStyle(t tokens.Theme) s.Attr {
	st := s.Of(
		s.Height(20), s.Padding(0, 7), s.Radius(t.RadiusTag),
		s.Align(s.Center), s.Justify(s.Center),
		s.Background(t.Hover), s.TextColor(t.FG2),
		s.FontSize(11.5), s.FontWeight(t.WeightMedium), s.FixedLineHeight(15),
		s.NoWrap(true),
	)
	if t.Style == tokens.Blueprint {
		st = s.Of(st,
			s.Height(19), s.Padding(0, 6),
			s.FontSize(10.5), s.FixedLineHeight(14),
			s.LetterSpacing(0.32),
		)
	}
	return st
}

func plainTag(t tokens.Theme, text string) ui.Element {
	return ui.Text(text).Style(tokens.Font(t, t.WeightMedium)).Style(tagStyle(t))
}

func entryKey(e Entry) string {
	switch e.Kind {
	case NoteEntry:
		return "n\x00" + e.Text
	case EditEntry:
		return "e\x00" + e.File + "\x00" + string(e.Status) + fmt.Sprintf("\x00%d\x00%d", e.Added, e.Removed)
	default:
		return "c\x00" + e.Command + "\x00" + string(e.Status) + "\x00" + e.Duration + fmt.Sprintf("\x00%d", e.ExitCode)
	}
}

func entryIndex(entries []Entry, e Entry) int {
	k := entryKey(e)
	seen := 0
	for i, x := range entries {
		if entryKey(x) == k {
			if seen == 0 {
				return i
			}
			seen--
		}
	}
	return 0
}

func entryMargins(entries []Entry, e Entry) (top, bottom float32) {
	i := entryIndex(entries, e)
	isNote := e.Kind == NoteEntry
	if isNote {
		if i == 0 || entries[i-1].Kind != NoteEntry {
			top = 8
		}
		if i == len(entries)-1 || entries[i+1].Kind != NoteEntry {
			bottom = 8
		}
		return
	}
	if i > 0 && entries[i-1].Kind != NoteEntry {
		top = 4
	}
	return
}

// New builds the terminal panel. New runs once; changes arrive through Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Tail <= 0 {
		p.Tail = 4
	}
	l := p.label()
	open := ui.NewSignal(0) // one bit per folded command
	openOf := func(i int) bool { return open.Get()&(1<<uint(i)) != 0 }
	toggle := func(i int) { open.Set(open.Get() ^ (1 << uint(i))) }

	copied := ui.NewSignal(false)
	if p.Live != nil && p.Live.Copied != nil {
		copied = p.Live.Copied
	}
	ctx := ui.Current()
	entriesOf := p.entriesOf
	statusOf := p.statusOf
	elapsedOf := p.elapsedOf

	studio := t.Style == tokens.Studio
	blueprint := t.Style == tokens.Blueprint
	stroke := strokeOf(t)
	radius := t.RadiusCard
	if blueprint {
		radius = 0
	}
	rootStyle := s.Of(
		s.Width(s.Fill), s.MaxHeight(420), s.Overflow(s.Clip),
		s.Position(s.Relative),
		s.Background(t.Surface), s.Radius(radius), t.ShadowAttr(),
	)
	root := ui.Column().Style(rootStyle).Role(ui.RoleRegion).Label("Terminal output")
	root.Disabled(p.Disabled)
	if p.Disabled {
		root.Style(s.Disabled(s.Opacity(0.64)))
	}

	root.Children(func() {
		// Header: terminal mark, cwd, run-state chip, spacer, Stop, Copy.
		hh := float32(30 + 2*16 + 1)
		if studio {
			hh = 28 + 2*16 + 1
		}
		headStyle := s.Of(
			s.Height(hh), s.NoShrink(true), s.Padding(0, 16), s.Gap(8), s.Align(s.Center),
			s.BorderWidth(0, 0, 1, 0), s.BorderColor(alpha(t.Line, 0.5)),
			s.Position(s.Relative),
		)
		if studio {
			headStyle = s.Of(headStyle, s.Background(t.Strip), s.BorderColor(t.Line),
				s.Radius(t.RadiusCard, t.RadiusCard, 0, 0))
		}
		ui.Row().Style(headStyle).Children(func() {
			ui.Box().Style(s.Of(s.Width(16), s.Height(14), s.Align(s.Center), s.Justify(s.Center), s.TextColor(t.FG2))).Children(func() {
				ui.Icon(icon("term", stroke)).Style(s.Width(14), s.Height(14), s.TextColor(t.FG2))
			})
			ui.Text(p.CWD).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(12.5), s.FixedLineHeight(15), s.TextColor(t.FG2), s.MaxLines(1),
			)).Role(ui.RoleText)

			statusChip(t, statusOf, elapsedOf, l, studio, stroke)

			ui.Box().Style(s.Grow(1))
			ui.Show(func() bool { return statusOf() == RunRunning && p.OnStop != nil }, func() {
				stopBtn(t, p, l)
			})
			copyBtn(t, p, l, copied, ctx, entriesOf, statusOf, studio, stroke)
		})

		// The log: commands, notes and edits in normal block flow order.
		vpad := float32(8)
		if studio {
			vpad = 12
		}
		log := ui.Column().Style(s.Of(
			s.Padding(vpad, 0), s.Gap(0), s.Justify(s.Start),
			s.Grow(1), s.MinHeight(0), s.Overflow(s.Scroll),
			s.FontSize(12),
		)).Role(ui.RoleLog).Label("Terminal output")
		log.Children(func() {
			inner := ui.Column().Style(s.Of(s.Gap(0), s.Y(-p.PinScroll)))
			inner.Children(func() {
				ui.For(func() []Entry { return entriesOf() }, func(e Entry) string {
					return entryKey(e)
				}, func(e Entry) {
					entries := entriesOf()
					mt, mb := entryMargins(entries, e)
					idx := entryIndex(entries, e)
					switch e.Kind {
					case NoteEntry:
						note(t, e, statusOf() == RunRunning && idx == len(entries)-1, mt, mb, studio, stroke)
					case EditEntry:
						edit(t, e, l, mt, mb, studio, blueprint, stroke)
					default:
						command(t, e, p, l, idx, openOf, toggle, mt, mb, studio, blueprint, stroke)
					}
				})
			})
		})
		if p.PinScroll <= 0 {
			log.FollowEnd()
		}

		// The foot folds in once the run is over.
		ui.Show(func() bool { return statusOf() != RunRunning && p.Summary != "-" }, func() {
			foot := p.Summary
			if foot == "" {
				seen := map[string]bool{}
				for _, e := range entriesOf() {
					if e.Kind == CommandEntry {
						seen[e.Command] = true
					}
				}
				foot = fmt.Sprintf("Ran %d command", len(seen))
				if len(seen) != 1 {
					foot += "s"
				}
			}
			failed := statusOf() == RunFailed
			stopped := statusOf() == RunStopped
			mark := "ok"
			color := t.OKMark
			if studio {
				color = tokens.Mix(t.OKMark, t.OK, 0.8)
			}
			if stopped {
				color, mark = t.Muted, "stop"
			}
			if failed {
				color, mark = t.BadMark, "alert"
			}
			fs := s.Of(
				s.Padding(16), s.NoShrink(true), s.Gap(8), s.Align(s.Center),
				s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)),
				s.FontSize(13),
			)
			if studio {
				fs = s.Of(fs,
					s.Background(t.Strip), s.BorderColor(t.Line),
					s.FontSize(12.5),
				)
			}
			ui.Row().Style(fs).Children(func() {
				ui.Box().Style(s.Of(s.Width(16), s.Height(14), s.Align(s.Center), s.Justify(s.Center), s.TextColor(color))).Children(func() {
					ui.Icon(icon(mark, stroke)).Style(s.Width(14), s.Height(14), s.TextColor(color))
				})
				textStyle := s.Of(
					s.FontSize(13), s.LineHeight(1.5), s.TextColor(t.FG), s.FontFeatures("tnum"),
				)
				if studio {
					textStyle = s.Of(s.FontSize(12.5), s.FixedLineHeight(28), s.TextColor(t.FG), s.FontFeatures("tnum"))
				}
				ui.Text(foot).Style(tokens.Font(t, t.WeightRegular)).Style(textStyle)
			})
		})
	})
	return root
}

func statusChip(t tokens.Theme, statusOf func() RunStatus, elapsedOf func() string, l Labels, studio bool, stroke float32) {
	ui.Row().Style(s.Of(
		s.Height(22), s.Padding(0, 8), s.Gap(6), s.Align(s.Center),
		s.Radius(t.RadiusTag),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		s.Dynamic(func() s.Attr {
			st := statusOf()
			switch st {
			case RunPassed:
				return s.Of(s.Background(t.OKBg), s.TextColor(t.OK))
			case RunFailed:
				return s.Of(s.Background(t.BadBg), s.TextColor(t.Bad))
			}
			return s.Of(s.Background(t.Hover), s.TextColor(t.FG2))
		}),
	)).Children(func() {
		ui.DynamicOn(statusOf, func(st RunStatus) {
			box := ui.Box().Style(s.Of(s.Width(12), s.Height(12), s.Align(s.Center), s.Justify(s.Center)))
			box.Children(func() {
				switch st {
				case RunRunning:
					spinner(t, 10, t.FG2)
				case RunPassed:
					ui.Icon(icon("check", stroke)).Style(s.Width(12), s.Height(12), s.TextColor(t.OK))
				default:
					color := t.FG2
					if st == RunFailed {
						color = t.Bad
					}
					ui.Icon(icon("stop", stroke)).Style(s.Width(12), s.Height(12), s.TextColor(color))
				}
			})
		})
		ui.Text(func() string {
			st := statusOf()
			switch st {
			case RunRunning:
				tag := l.Running
				if e := elapsedOf(); e != "" {
					tag += " · " + e
				}
				return tag
			case RunFailed:
				return l.Failed
			case RunStopped:
				return l.Stopped
			}
			return l.Passed
		}).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(12), s.FixedLineHeight(15), s.FontFeatures("tnum"),
		))
	})
}

func stopBtn(t tokens.Theme, p Props, l Labels) {
	radius := t.RadiusPill
	if t.Style == tokens.Blueprint {
		radius = 0
	}
	btn := ui.ButtonBase().Label(l.Stop).OnClick(func() {
		if !p.Disabled && p.OnStop != nil {
			p.OnStop()
		}
	}).Style(s.Of(
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true, Pose: true})),
		tokens.Font(t, t.WeightMedium),
		s.Height(28), s.Padding(0, 11), s.Radius(radius),
		s.Background(s.Transparent), s.TextColor(t.FG2),
		s.FontSize(12.5), s.NoWrap(true),
		s.Hover(s.Background(t.Row), s.TextColor(t.FG)),
		s.Pressed(s.Background(t.RowPress), s.Scale(1)),
	))
	btn.Children(func() {
		ui.Row().Style(s.Of(s.Gap(7), s.Align(s.Center))).Children(func() {
			ui.Icon(icon("stop", strokeOf(t))).Style(s.Width(12), s.Height(12), s.TextColor(t.FG2))
			ui.Text(l.Stop).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
				s.FontWeight(t.WeightMedium), s.FontSize(12.5), s.LineHeight(1.5),
			))
		})
	})
}

func copyBtn(t tokens.Theme, p Props, l Labels, copied *ui.Signal[bool], ctx *ui.Context, entriesOf func() []Entry, statusOf func() RunStatus, studio bool, stroke float32) {
	size := float32(30)
	if studio {
		size = 28
	}
	btn := ui.ButtonBase().Label("Copy the output").OnClick(func() {
		if p.Disabled {
			return
		}
		text := textOf(entriesOf(), l)
		copied.Set(true)
		ctx.After(1600*time.Millisecond, func() { copied.Set(false) })
		if p.OnCopy != nil {
			p.OnCopy(text)
		}
	}).Style(s.Of(
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true, Pose: true})),
		s.Width(size), s.Height(size), s.Radius(t.RadiusPill),
		s.Align(s.Center), s.Justify(s.Center), s.Background(s.Transparent),
		s.Dynamic(func() s.Attr {
			if copied.Get() {
				return s.Of(
					s.TextColor(t.OKMark),
					s.Hover(s.Background(t.Row), s.TextColor(t.OKMark)),
				)
			}
			return s.Of(
				s.TextColor(t.FG2),
				s.Hover(s.Background(t.Row), s.TextColor(t.FG)),
			)
		}),
		s.Pressed(s.Background(t.RowPress), s.Scale(1)),
	))
	btn.Children(func() {
		ui.Icon(func() *ui.SVG {
			if copied.Get() {
				return icon("check", stroke)
			}
			return icon("copy", stroke)
		}).Style(s.Width(14), s.Height(14)).Style(s.Of(
			s.Dynamic(func() s.Attr {
				if copied.Get() {
					return s.TextColor(t.OKMark)
				}
				return s.TextColor(t.FG2)
			}),
		)).ContentTransition(ui.ContentTransition{})
	})
	_ = statusOf
}

type edge struct {
	mt, mb, ml, mr float32
}

func (e edge) attr() s.Attr {
	return s.Of(s.MarginTop(e.mt), s.MarginBottom(e.mb), s.MarginLeft(e.ml), s.MarginRight(e.mr))
}

func note(t tokens.Theme, e Entry, shimmering bool, mt, mb float32, studio bool, stroke float32) {
	color := t.AccentFG
	if studio {
		color = t.FG2
	}
	ui.Row().Style(s.Of(
		s.MarginTop(mt), s.MarginBottom(mb), s.MarginLeft(16), s.MarginRight(16),
		s.Gap(8), s.Align(s.Start),
	)).Children(func() {
		ui.Icon(icon("spark", stroke)).Style(s.Of(
			s.Width(12), s.Height(12), s.MarginTop(3), s.MarginLeft(2), s.MarginRight(2),
			s.TextColor(color),
		))
		ui.Text(e.Text).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(12.5), s.LineHeight(1.5), s.TextColor(t.FG2), s.Grow(1), s.MinWidth(0),
			s.When(shimmering && !studio, s.TextColor(t.FG2)),
		))
	})
	_ = shimmering
}

func edit(t tokens.Theme, e Entry, l Labels, mt, mb float32, studio, blueprint bool, stroke float32) {
	blk := ui.Column().Style(s.Of(
		s.Position(s.Relative), s.MarginTop(mt), s.MarginBottom(mb),
	))
	blk.Children(func() {
		if !studio {
			railW := float32(2)
			if blueprint {
				railW = 1
			}
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Left(7), s.Top(4), s.Bottom(4),
				s.Width(railW), s.Background(t.Rail),
			))
		}
		ui.Row().Style(s.Of(
			s.Height(22), s.Padding(0, 16), s.Gap(8), s.Align(s.Center),
		)).Children(func() {
			ui.Box().Style(s.Of(s.Width(16), s.Height(22), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
				ui.Icon(icon("edit", stroke)).Style(s.Width(12), s.Height(12), s.TextColor(t.FG2))
			})
			ui.Text(l.Edit + " " + e.File).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.Font(t.Mono), s.FontWeight(t.WeightRegular), s.FontSize(12),
				s.FixedLineHeight(22), s.TextColor(t.FG), s.Grow(1), s.MaxLines(1),
			))
			ui.Row().Style(s.Of(s.Gap(6), s.Align(s.Center))).Children(func() {
				switch e.Status {
				case Running:
					spinner(t, 10, t.Muted)
				case Stopped:
					plainTag(t, l.Stopped)
				default:
					if e.Added != 0 || e.Status == EditDone || e.Status == "" {
						ui.Text(fmt.Sprintf("+%d", e.Added)).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.FontSize(12), s.FixedLineHeight(22), s.TextColor(t.Add),
						))
					}
					if e.Removed != 0 || e.Status == EditDone || e.Status == "" {
						ui.Text(fmt.Sprintf("−%d", e.Removed)).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.FontSize(12), s.FixedLineHeight(22), s.TextColor(t.Del),
						))
					}
				}
			})
		})
		if e.Status != Running && e.Status != Stopped && len(e.Diff) > 0 {
			diffRadius := t.RadiusSm
			if blueprint {
				diffRadius = 0
			}
			df := ui.Column().Style(s.Of(
				s.MarginTop(2), s.MarginRight(16), s.MarginLeft(32),
				s.Radius(diffRadius), s.Overflow(s.Clip),
			))
			df.Children(func() {
				for _, line := range e.Diff {
					bg := s.Transparent
					markColor := t.FG2
					if strings.HasPrefix(line, "+") {
						bg, markColor = alpha(t.Add, 0.10), t.Add
					}
					if strings.HasPrefix(line, "-") {
						bg, markColor = alpha(t.Del, 0.10), t.Del
					}
					row := ui.Row().Style(s.Of(
						s.Padding(1, 8), s.Background(bg), s.Align(s.Start),
					))
					row.Children(func() {
						if line == "" {
							ui.Text(" ").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
								s.Font(t.Mono), s.FontSize(12), s.FixedLineHeight(21.6), s.TextColor(t.FG2),
							))
							return
						}
						ui.Text(line[:1]).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.Font(t.Mono), s.FontSize(12), s.FixedLineHeight(21.6), s.TextColor(markColor),
						))
						ui.Text(line[1:]).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.Font(t.Mono), s.FontSize(12), s.FixedLineHeight(21.6), s.TextColor(t.FG2),
							s.Grow(1), s.MinWidth(0),
						))
					})
				}
			})
		}
	})
	_ = blueprint
}

func command(t tokens.Theme, e Entry, p Props, l Labels, idx int, openOf func(int) bool, toggle func(int), mt, mb float32, studio, blueprint bool, stroke float32) {
	all := len(e.Output)
	tail := p.Tail
	fold := all > tail+1
	start := 0
	if fold {
		start = all - tail
	}
	hidden := all - tail
	blk := ui.Column().Style(s.Of(
		s.Position(s.Relative), s.MarginTop(mt), s.MarginBottom(mb),
	))
	blk.Children(func() {
		if !studio {
			color := t.Rail
			if e.Status == Running {
				color = t.AccentMark
			}
			if e.Status == Failed {
				color = t.BadMark
			}
			railW := float32(2)
			railRadius := float32(1)
			if blueprint {
				railW = 1
				railRadius = 0
			}
			railStyle := s.Of(
				s.Position(s.Absolute), s.Left(7), s.Top(4), s.Bottom(4),
				s.Width(railW), s.Radius(railRadius), s.Background(color),
			)
			if e.Status == Running {
				var pulse *ui.Animated
				if blueprint {
					pulse = ui.Keyframes([]ui.Keyframe{
						{At: 0, Value: 1},
						{At: 550 * time.Millisecond, Value: 0.2, Ease: stepsEasing(1)},
						{At: 1100 * time.Millisecond, Value: 1, Ease: stepsEasing(1)},
					}, ui.KeyframeOptions{Repeat: ui.RepeatForever})
				} else {
					pulse = ui.Keyframes([]ui.Keyframe{
						{At: 0, Value: 1},
						{At: 700 * time.Millisecond, Value: 0.35, Ease: ui.CubicBezier(0.65, 0, 0.35, 1)},
						{At: 1400 * time.Millisecond, Value: 1, Ease: ui.CubicBezier(0.65, 0, 0.35, 1)},
					}, ui.KeyframeOptions{Repeat: ui.RepeatForever})
				}
				railStyle = s.Of(railStyle, ui.LiveOpacity(pulse))
			}
			ui.Box().Style(railStyle)
		}

		ui.Row().Style(s.Of(
			s.Height(22), s.Padding(0, 16), s.Gap(8), s.Align(s.Center),
		)).Children(func() {
			ui.Box().Style(s.Of(s.Width(16), s.Height(22), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
				ui.Text("$").Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
					s.Font(t.Mono), s.FontWeight(t.WeightMedium), s.FontSize(12),
					s.FixedLineHeight(22), s.TextColor(chipDollarColor(t, studio)),
				))
			})
			ui.Text(e.Command).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.Font(t.Mono), s.FontWeight(t.WeightRegular), s.FontSize(12),
				s.FixedLineHeight(22), s.TextColor(t.FG), s.Grow(1), s.MaxLines(1),
			)).Role(ui.RoleText)
			ui.Row().Style(s.Of(s.Gap(6), s.Align(s.Center))).Children(func() {
				switch e.Status {
				case Running:
					spinner(t, 10, t.Muted)
				case OKDone:
					ui.Box().Style(s.Of(s.Width(12), s.Height(12), s.Align(s.Center), s.Justify(s.Center), s.TextColor(t.OKMark))).Children(func() {
						ui.Icon(icon("check", stroke)).Style(s.Width(12), s.Height(12), s.TextColor(t.OKMark))
					})
				case Failed:
					code := e.ExitCode
					if code == 0 {
						code = 1
					}
					ui.Text(fmt.Sprintf("Exit %d", code)).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
						tagStyle(t), s.Background(t.BadBg), s.TextColor(t.Bad),
					))
				case Stopped:
					plainTag(t, l.Stopped)
				}
				if e.Duration != "" {
					ui.Text(e.Duration).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
						s.FontSize(12), s.FixedLineHeight(22), s.TextColor(t.Muted), s.FontFeatures("tnum"),
					))
				}
			})
		})

		if fold {
			moreOf := func() string {
				if openOf(idx) {
					return l.Fewer
				}
				label := fmt.Sprintf("Show %d more line", hidden)
				if hidden != 1 {
					label += "s"
				}
				return label
			}
			wrap := ui.Box().Style(s.Of(s.PaddingLeft(32), s.PaddingRight(16), s.Width(s.Fill)))
			wrap.Children(func() {
				moreRadius := t.RadiusSm
				if blueprint {
					moreRadius = 0
				}
				more := ui.ButtonBase().Label(moreOf).OnClick(func() {
					if !p.Disabled {
						toggle(idx)
					}
				}).Style(s.Of(
					s.Width(s.Fill), s.Height(21.6), s.Padding(0, 8), s.Gap(6),
					s.Align(s.Center), s.Justify(s.Start), s.Radius(moreRadius),
					s.Background(s.Transparent),
					s.FontSize(12), s.FixedLineHeight(21.6), s.TextColor(t.Muted),
					ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
					s.Hover(s.TextColor(t.FG), s.Background(t.Row)),
					s.Pressed(s.Background(t.RowPress), s.Scale(1)),
				))
				more.Children(func() {
					ui.Row().Style(s.Of(s.Gap(6), s.Align(s.Center), s.Width(s.Fill))).Children(func() {
						chev := ui.Icon(icon("chev-d", stroke)).Style(s.Of(
							s.Width(12), s.Height(12),
							ui.Animate(&ui.Transition{
								Animation: ui.Animation{Duration: motion.Animation(t, "base").Duration, Ease: motion.Ease(t)},
								Pose:      true,
							}),
							s.Dynamic(func() s.Attr {
								if openOf(idx) {
									return s.Rotate(180)
								}
								return s.Rotate(0)
							}),
						))
						_ = chev
						ui.Text(moreOf).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.FontSize(12), s.FixedLineHeight(21.6),
						))
						ui.Box().Style(s.Grow(1))
					})
				})
			})
			ui.Show(func() bool { return openOf(idx) }, func() {
				foldStyle := s.Of(
					ui.Animate(&ui.Transition{
						Animation: motion.Animation(t, "base"),
						Opacity:   true,
						Height:    true,
					}),
					s.Enter(s.Opacity(0), s.Collapse(true)),
					s.Exit(s.Opacity(0), s.Collapse(true)),
					s.Overflow(s.Clip),
				)
				box := ui.Column().Style(foldStyle)
				box.Children(func() {
					outputLines(t, e.Output[:start])
				})
			})
		}

		if len(e.Output[start:]) > 0 {
			outputLines(t, e.Output[start:])
		}
	})
}

func chipDollarColor(t tokens.Theme, studio bool) s.Color {
	if studio {
		return t.Muted
	}
	return t.AccentFG
}

func outputLines(t tokens.Theme, out []Line) {
	col := ui.Column().Style(s.Of(
		s.Padding(0, 16, 0, 40), s.Width(s.Fill),
	))
	col.Children(func() {
		for _, ln := range out {
			textStyle := s.Of(
				s.Font(t.Mono), s.FontSize(12), s.FixedLineHeight(21.6),
				s.TextColor(lineColor(t, ln.Tone)), s.Width(s.Fill),
			)
			ui.Text(ln.Text).Style(tokens.Font(t, t.WeightRegular)).Style(textStyle).Role(ui.RoleText)
		}
	})
}

func lineColor(t tokens.Theme, tone Tone) s.Color {
	switch tone {
	case OK:
		return t.OK
	case Bad:
		return t.Bad
	case Muted:
		return t.Muted
	}
	return t.FG2
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, float32(c.A)/255*a) }
