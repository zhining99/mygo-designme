// Package terminalstream is the native port of DesignMe's TerminalStream: a
// compact panel of the shell commands an agent runs, with their output, exit
// codes, notes, edits and the summary at the foot.
package terminalstream

import (
	"fmt"
	"strings"
	"time"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// The panel header uses a terminal prompt and the copy button a two-sheet
// copy mark; neither is in the shared glyph registry, so they live locally.
var (
	terminalGlyph = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="1.5" y="2.5" width="13" height="11" rx="2"/><path d="M4.5 6.5 7 8.5 4.5 10.5"/><path d="M8.5 10.5h3"/></svg>`))
	copyGlyph     = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="4.5" width="9" height="9" rx="1.8"/><path d="M11 4.5V3.7A1.7 1.7 0 0 0 9.3 2H3.7A1.7 1.7 0 0 0 2 3.7v5.6A1.7 1.7 0 0 0 3.7 11h.8"/></svg>`))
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

// New builds the terminal panel. New runs once; changes arrive through Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Tail <= 0 {
		p.Tail = 4
	}
	l := p.label()
	open := ui.NewSignal(0) // one bit per folded command
	openOf := func(i int) bool { return open.Get()&(1<<uint(i)) != 0 }
	toggle := func(i int) { open.Set(open.Get() ^ (1 << uint(i))) }
	copied := false
	if p.Live != nil && p.Live.Copied != nil {
		copied = p.Live.Copied.Peek()
	}

	studio := t.Style == tokens.Studio
	blueprint := t.Style == tokens.Blueprint
	root := ui.Box().Style(s.Of(
		s.Width(s.Fill), s.Height(420), s.MaxHeight(420), s.Overflow(s.Clip),
		s.Background(t.Surface), s.Radius(t.RadiusCard),
	)).Role(ui.RoleRegion).Label("Terminal output")
	root.Disabled(p.Disabled)
	if p.Disabled {
		root.Style(s.Disabled(s.Opacity(0.64)))
	}

	root.Children(func() {
		// header: the terminal mark, where it runs, the run's tag, Stop, Copy
		hh := float32(63)
		if studio {
			hh = 28 + 2*16 + 1
		}
		ui.Row().Style(s.Of(
			s.Height(hh), s.Padding(0, 16), s.Gap(8), s.Align(s.Center),
			s.BorderWidth(0, 0, 1, 0), s.BorderColor(alpha(t.Line, 0.5)),
			s.When(studio, s.Background(t.Soft)),
		)).Children(func() {
			ui.Box().Style(s.Of(s.Width(16), s.Align(s.Center), s.Justify(s.Center), s.TextColor(t.FG2))).Children(func() {
				ui.Icon(terminalGlyph).Style(s.Width(14), s.Height(14))
			})
			ui.Text(p.CWD).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(12.5), s.TextColor(t.FG2), s.MaxLines(1),
			)).Role(ui.RoleText)
			statusLabel(t, p, l, studio)
			ui.Box().Style(s.Grow(1))
			ui.Show(func() bool { return p.statusOf() == RunRunning && p.OnStop != nil }, func() {
				ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(l.Stop).OnClick(func() {
					if !p.Disabled && p.OnStop != nil {
						p.OnStop()
					}
				}).Style(s.Of(
					s.Height(28), s.Padding(0, 12), s.Radius(t.RadiusPill),
					s.Background(t.Surface), s.BorderWidth(1), s.BorderColor(alpha(t.Line, 0.5)),
					s.FontSize(12), s.TextColor(t.FG2),
				)).Children(func() {
					ui.Text("■").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(9))
					ui.Text(l.Stop).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12))
				})
			})
			copyBtn(t, p, l, &copied, studio)
		})

		// the log: commands, notes and edits, each with a rail on its left
		log := ui.Column().Style(s.Of(
			s.Padding(8, 0), s.Gap(4), s.Justify(s.Start),
			s.Height(s.Fill), s.MinHeight(0), s.Overflow(s.Scroll),
		)).Role(ui.RoleLog).Label("Terminal output")
		log.Children(func() {
			ui.Column().Style(s.Of(s.Gap(4), s.Y(-p.PinScroll))).Children(func() {
				ui.For(func() []Entry { return p.entriesOf() }, func(e Entry) string {
					if e.Kind == NoteEntry {
						return e.Text
					}
					if e.Kind == EditEntry {
						return e.File
					}
					return e.Command
				}, func(e Entry) {
					switch e.Kind {
					case NoteEntry:
						note(t, e, p.statusOf() == RunRunning)
					case EditEntry:
						edit(t, e, l, studio)
						_ = blueprint
					default:
						command(t, e, p, l, openOf, toggle, studio, blueprint)
					}
				})
			})
		})
		if p.PinScroll <= 0 {
			log.FollowEnd()
		}

		// the foot folds in once the run is over
		ui.Show(func() bool { return p.statusOf() != RunRunning && p.Summary != "-" }, func() {
			foot := p.Summary
			if foot == "" {
				seen := map[string]bool{}
				for _, e := range p.entriesOf() {
					if e.Kind == CommandEntry {
						seen[e.Command] = true
					}
				}
				foot = fmt.Sprintf("Ran %d command", len(seen))
				if len(seen) != 1 {
					foot += "s"
				}
			}
			mark := "check"
			color := t.OKMark
			if p.statusOf() == RunStopped {
				color, mark = t.Muted, "stop"
			}
			if p.statusOf() == RunFailed {
				color, mark = t.BadMark, "alert"
			}
			ui.Row().Style(s.Of(
				s.Padding(16), s.Gap(8), s.Align(s.Center),
				s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)),
				s.When(studio, s.Background(t.Soft)),
			)).Children(func() {
				ui.Box().Style(s.Of(s.Width(16), s.Align(s.Center), s.TextColor(color))).Children(func() {
					ui.Icon(glyphs.Get(mark, studio)).Style(s.Width(14), s.Height(14))
				})
				ui.Text(foot).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.TextColor(t.FG))
			})
		})
	})
	return root
}

func statusLabel(t tokens.Theme, p Props, l Labels, studio bool) {
	st := p.statusOf()
	bg, fg := t.Soft, t.FG2
	if st == RunFailed {
		bg, fg = t.BadBg, t.Bad
	}
	if st == RunPassed {
		bg, fg = t.OKBg, t.OK
	}
	tagOf := func() string {
		switch p.statusOf() {
		case RunRunning:
			tag := l.Running
			if p.elapsedOf() != "" {
				tag += " · " + p.elapsedOf()
			}
			return tag
		case RunFailed:
			return l.Failed
		case RunStopped:
			return l.Stopped
		}
		return l.Passed
	}
	ui.Row().Style(s.Of(
		s.Height(22), s.Padding(0, 8), s.Radius(t.RadiusTag), s.Gap(6), s.Align(s.Center),
		s.Background(bg), s.TextColor(fg),
	)).Children(func() {
		ui.Box().Style(s.Of(s.Width(10), s.Height(10), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
			if st == RunRunning {
				ui.Spinner().Style(s.Width(10), s.Height(10))
			} else {
				name := "check"
				if st == RunStopped {
					name = "stop"
				}
				ui.Icon(glyphs.Get(name, studio)).Style(s.Width(10), s.Height(10))
			}
		})
		ui.Text(tagOf).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(fg)))
	})
}

func copyBtn(t tokens.Theme, p Props, l Labels, copied *bool, studio bool) {
	label := l.Copy
	if *copied {
		label = l.Copied
	}
	btn := ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Copy the output").OnClick(func() {
		if p.Disabled {
			return
		}
		text := textOf(p.entriesOf(), l)
		*copied = true
		if p.Live != nil && p.Live.Copied != nil {
			p.Live.Copied.Set(true)
			c := ui.Current()
			if c != nil {
				c.After(1600*time.Millisecond, func() { p.Live.Copied.Set(false) })
			}
		}
		if p.OnCopy != nil {
			p.OnCopy(text)
		}
	}).Style(s.Of(
		s.Width(28), s.Height(28), s.Radius(t.RadiusPill),
		s.Align(s.Center), s.Justify(s.Center),
		s.When(*copied, s.TextColor(t.OKMark)),
	))
	btn.Children(func() {
		glyph := copyGlyph
		if *copied {
			glyph = glyphs.Get("check", studio)
		}
		ui.Icon(glyph).Style(s.Width(14), s.Height(14))
	})
	_ = label
}

func note(t tokens.Theme, e Entry, running bool) {
	ui.Row().Style(s.Of(s.Gap(8), s.Padding(8, 16), s.Align(s.Start))).Children(func() {
		ui.Icon(glyphs.Get("think", t.Style == tokens.Studio)).Style(s.Width(11), s.Height(11), s.TextColor(t.AccentMark))
		ui.Text(e.Text).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.FixedLineHeight(19), s.TextColor(t.FG2))
	})
	_ = running
}

func edit(t tokens.Theme, e Entry, l Labels, studio bool) {
	ui.Column().Style(s.Of(s.Padding(0, 16), s.Gap(2))).Children(func() {
		ui.Row().Style(s.Of(s.Gap(8), s.Align(s.Center), s.Height(22))).Children(func() {
			ui.Icon(glyphs.Get("edit", studio)).Style(s.Width(12), s.Height(12), s.TextColor(t.FG2))
			ui.Text(l.Edit + " " + e.File).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(12), s.Font(t.Mono), s.FontWeight(t.WeightMedium), s.TextColor(t.FG), s.Grow(1),
			))
			if e.Status == Running || e.Status == Stopped {
				ui.Text(l.Stopped).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted))
			} else {
				ui.Row().Style(s.Of(s.Gap(4), s.Align(s.Center))).Children(func() {
					ui.Text(fmt.Sprintf("+%d", e.Added)).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
						s.FontSize(12), s.TextColor(t.OKMark), s.FontFeatures("tnum"),
					))
					ui.Text(fmt.Sprintf("−%d", e.Removed)).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
						s.FontSize(12), s.TextColor(t.BadMark), s.FontFeatures("tnum"),
					))
				})
			}
		})
		ui.Column().Style(s.Of(
			s.MarginTop(2), s.MarginRight(16), s.MarginBottom(4), s.MarginLeft(32),
			s.Radius(t.RadiusSm), s.Overflow(s.Clip),
		)).Children(func() {
			for _, line := range e.Diff {
				tint, mark := s.Transparent, t.FG2
				if strings.HasPrefix(line, "+") {
					tint, mark = alpha(t.OK, 0.10), t.OK
				}
				if strings.HasPrefix(line, "-") {
					tint, mark = alpha(t.Bad, 0.10), t.Bad
				}
				ui.Row().Style(s.Of(s.Padding(1, 8), s.Background(tint), s.Gap(0))).Children(func() {
					if line == "" {
						return
					}
					ui.Text(line[:1]).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
						s.Font(t.Mono), s.FontSize(12), s.NoWrap(true), s.TextColor(mark),
					))
					ui.Text(line[1:]).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
						s.Font(t.Mono), s.FontSize(12), s.NoWrap(true), s.TextColor(t.FG2),
					))
				})
			}
		})
	})
}

func command(t tokens.Theme, e Entry, p Props, l Labels, openOf func(int) bool, toggle func(int), studio, blueprint bool) {
	_ = l
	_ = blueprint
	all := len(e.Output)
	tail := p.Tail
	fold := all > tail+1
	start := 0
	if fold {
		start = all - tail
	}
	ui.Column().Style(s.Of(s.Padding(0, 16), s.Gap(0), s.Position(s.Relative))).Children(func() {
		// the rail: neutral, accent while running, red when failed
		if !studio {
			color := t.Rail
			if e.Status == Running {
				color = t.AccentMark
			}
			if e.Status == Failed {
				color = t.BadMark
			}
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Left(-9), s.Top(4), s.Bottom(4),
				s.Width(1), s.Background(color),
			))
		}
		ui.Row().Style(s.Of(s.Gap(8), s.Align(s.Center), s.Height(22))).Children(func() {
			ui.Text("$").Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
				s.Width(16), s.Font(t.Mono), s.FontSize(12), s.Align(s.Center),
				s.When(studio, s.TextColor(t.Muted), s.TextColor(t.AccentFG)),
			))
			ui.Text(e.Command).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
				s.Font(t.Mono), s.FontSize(12), s.TextColor(t.FG), s.Grow(1), s.MaxLines(1),
			)).Role(ui.RoleText)
			ui.Row().Style(s.Of(s.Gap(6), s.Align(s.Center))).Children(func() {
				switch e.Status {
				case Running:
					ui.Box().Style(s.Of(s.Width(10), s.Height(10), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
						ui.Spinner().Style(s.Width(10), s.Height(10))
					})
				case OKDone:
					ui.Box().Style(s.Of(s.Width(10), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
						ui.Icon(glyphs.Get("check", studio)).Style(s.Width(10), s.Height(10), s.TextColor(t.OKMark))
					})
				case Failed:
					ui.Text(fmt.Sprintf("Exit %d", e.ExitCode)).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
						s.FontSize(11.5), s.NoWrap(true), s.Height(20), s.Padding(0, 7), s.Radius(t.RadiusTag),
						s.Background(t.BadBg), s.TextColor(t.Bad),
					))
				case Stopped:
					ui.Text(l.Stopped).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.NoWrap(true), s.TextColor(t.Muted)))
				}
				if e.Duration != "" {
					ui.Text(e.Duration).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted))
				}
			})
		})
		if fold {
			hidden := all - tail
			moreOf := func() string {
				if openOf(p.entriesIndex(e)) {
					return l.Fewer
				}
				label := fmt.Sprintf("Show %d more line", hidden)
				if hidden != 1 {
					label += "s"
				}
				return label
			}
			// The folded build output sits in a tinted, rounded row block:
			// --dm-row from designme.css, --dm-r-sm radius, 8px side padding
			// and 21.6px line height. It keeps the log from flattening to a
			// single white plane.
			ui.Column().Style(s.Of(
				s.MarginLeft(16), s.Radius(t.RadiusSm), s.Background(t.Row), s.Padding(0, 8), s.Gap(0),
			)).Children(func() {
				more := ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Toggle folded output").OnClick(func() {
					if !p.Disabled {
						toggle(p.entriesIndex(e))
					}
				}).Style(s.Of(
					s.Height(22), s.Padding(0, 8), s.Radius(t.RadiusSm),
					s.Justify(s.Start), s.Align(s.Start),
					s.FontSize(12), s.TextColor(t.Muted), s.Hover(s.Background(alpha(t.FG, 0.04))),
				))
				more.Children(func() {
					ui.Icon(glyphs.Get("chevron", studio)).Style(s.Width(10), s.Height(10))
					ui.Text(moreOf).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12))
				})
				ui.Show(func() bool { return openOf(p.entriesIndex(e)) }, func() {
					lines(t, e.Output[:start], 0)
				})
			})
		}
		lines(t, e.Output[start:], 24)
	})
}

// entriesIndex finds the index of e in the caller's current slice. Commands
// repeat (npm test runs twice), so identity is the command+status pair.
func (p Props) entriesIndex(e Entry) int {
	for i, x := range p.entriesOf() {
		if x.Command == e.Command && x.Status == e.Status && x.Duration == e.Duration {
			return i
		}
	}
	return 0
}

func lines(t tokens.Theme, out []Line, indent float32) {
	ui.Column().Style(s.Of(s.Padding(0, 0, 0, indent), s.Gap(0))).Children(func() {
		for _, ln := range out {
			ui.Text(ln.Text).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.Font(t.Mono), s.FontSize(12), s.FixedLineHeight(21.6), s.TextColor(lineColor(t, ln.Tone)),
			)).Role(ui.RoleText)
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

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }
