// Package approvalqueue is the native port of DesignMe's ApprovalQueue: every
// agent run in one list, grouped as Needs you, Running and Done, with live
// clocks and Approve / Retry buttons.
package approvalqueue

import (
	"math"
	"strconv"
	"strings"
	"time"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/lane1icons"
	"github.com/czn574775237/mygo-designme/internal/lane1tokens"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Group is upstream's InboxGroup.
type Group string

const (
	Needs   Group = "needs"
	Running Group = "running"
	Done    Group = "done"
)

// Run is one row of the inbox. Color is the avatar key: "l" Design, "m"
// Build, "t" Research, "p" Copy, "b" QA (designme.css:43-44).
type Run struct {
	ID, Title, Agent, Color string
	Group                   Group
	Detail                  string
	Failed                  bool
	Why                     string
	Seconds                 int
	Ended                   string
}

// Live holds the values that may change after the view is made.
type Live struct {
	Runs *ui.Signal[[]Run]
}

// Props is the static configuration. New runs once; callbacks change signals.
type Props struct {
	Runs      []Run
	OnApprove func(string)
	OnRetry   func(string)
	Title     string // defaults to "Inbox"
	Live      *Live
	// FrozenSpinner pins the running indicator to phase zero for static
	// capture; live views leave it false and keep MyGo's turning spinner.
	FrozenSpinner bool
}

var groups = []struct {
	Key   Group
	Label string
}{{Needs, "Needs you"}, {Running, "Running"}, {Done, "Done"}}

// SameRuns is a ui.Signal equality function for []Run.
func SameRuns(a, b []Run) bool {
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

func (p Props) runs() func() []Run {
	return func() []Run {
		if p.Live != nil && p.Live.Runs != nil {
			return p.Live.Runs.Get()
		}
		return p.Runs
	}
}

func clock(seconds int) string {
	if seconds < 0 {
		seconds = 0
	}
	return strconv.Itoa(seconds/60) + ":" + pad2(seconds%60)
}

func pad2(v int) string {
	if v < 10 {
		return "0" + strconv.Itoa(v)
	}
	return strconv.Itoa(v)
}

// New builds the inbox. The one-second clock is cancelled with the view.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Title == "" {
		p.Title = "Inbox"
	}
	runsOf := p.runs()
	tick := ui.NewSignal(0)
	c := ui.Current()
	var cancel func()
	var start func()
	start = func() {
		cancel = c.After(time.Second, func() {
			tick.Set(tick.Peek() + 1)
			cancel = nil
			start()
		})
	}
	start()
	ui.OnCleanup(func() {
		if cancel != nil {
			cancel()
		}
	})

	// Each running run counts on from the seconds it had when last given.
	base := map[string]struct{ s, at int }{}
	clockOf := func(r Run) string {
		b, ok := base[r.ID]
		if !ok || b.s != r.Seconds {
			base[r.ID] = struct{ s, at int }{r.Seconds, tick.Get()}
			return clock(r.Seconds)
		}
		return clock(r.Seconds + tick.Get() - b.at)
	}

	studio := t.Style == tokens.Studio
	root := ui.Box().Style(s.Of(
		t.CardStyle(), s.Width(440), s.Padding(t.Space4, t.Space4, t.Space2, t.Space4),
		s.FontSize(13), s.Font(t.Sans), s.TextColor(t.FG),
	)).Role(ui.RoleList).Label("Agent inbox")
	root.Children(func() {
		ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space3), s.Padding(0, 0, 4, 0))).Children(func() {
			ui.Box().Style(s.Of(s.Width(28), s.Height(28), s.Align(s.Center), s.Justify(s.Center), s.Radius(t.RadiusSm), s.Background(t.Chip), s.TextColor(t.FG2))).Children(func() {
				ui.Icon(lane1icons.Get("mail", studio)).Style(s.Width(16), s.Height(16))
			})
			// .dm-aib-h b: CSS line 13, 500 / 14px / 20px.
			ui.Text(p.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(14), s.FixedLineHeight(20), s.Grow(1), s.TextColor(t.FG)))
		})

		ui.Dynamic(func() {
			all := runsOf()
			for _, g := range groups {
				rows := []Run{}
				for _, r := range all {
					if r.Group == g.Key {
						rows = append(rows, r)
					}
				}
				if len(rows) == 0 {
					continue
				}
				section(t, g.Label, rows, p, studio, clockOf)
			}
		})
	})
	return root
}

func section(t tokens.Theme, name string, rows []Run, p Props, studio bool, clockOf func(Run) string) {
	ui.Box().Style(s.Of(s.Width(s.Fill), s.Gap(0))).Children(func() {
		head := s.Of(s.FontSize(12), s.FixedLineHeight(18), s.TextColor(t.Muted), s.Align(s.Center), s.Gap(t.Space2), s.Padding(12, 0, 4, 0))
		if studio {
			head = s.Of(s.FontSize(11.5), s.FixedLineHeight(16), s.TextColor(t.Muted), s.Align(s.Center), s.Gap(t.Space2), s.Padding(16, 0, 4, 0))
		}
		ui.Row().Style(head).Children(func() {
			ui.Text(name).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(func() float32 {
				if studio {
					return 11.5
				}
				return 12
			}()))
			// .dm-aib-gh .dm-n inherits the group's size and muted colour.
			ui.Text(strconv.Itoa(len(rows))).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(func() float32 {
				if studio {
					return 11.5
				}
				return 12
			}()))
		})
		ui.Column().Style(s.Of(s.Width(s.Fill), s.Gap(0))).Children(func() {
			ui.For(rows, func(r Run) string { return r.ID }, func(r Run) {
				row(t, r, p, studio, clockOf)
			})
		})
	})
}

func row(t tokens.Theme, r Run, p Props, studio bool, clockOf func(Run) string) {
	st := s.Of(
		s.Width(s.Fill), s.Align(s.Center), s.Gap(t.Space3), s.Padding(8, 0, 8, 0),
		s.Radius(10*t.RK), s.FontSize(13),
		ui.Animate(motion.Transition(t, "out", ui.Transition{Colors: true})),
		s.Hover(s.Background(t.Row)),
	)
	if r.Failed && r.Group == Needs {
		st = s.Of(st, s.TextColor(t.Bad))
	}
	ui.Row().Style(st).Role(ui.RoleListItem).Children(func() {
		bg, ink := lane1tokens.AvatarInk(r.Color)
		ui.Box().Style(s.Of(s.Width(28), s.Height(28), s.Radius(t.RadiusSm), s.Align(s.Center), s.Justify(s.Center), s.Background(bg), s.TextColor(ink), s.FontSize(11))).Children(func() {
			ui.Text(firstLetter(r.Agent)).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(11), s.TextColor(ink))
		})

		ui.Column().Style(s.Of(s.Grow(1), s.Gap(0), s.MaxLines(1))).Children(func() {
			// .dm-aib-t b: CSS line 25, 500, inherits 13px.
			ui.Text(r.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(13), s.TextColor(t.FG), s.NoWrap(true), s.MaxLines(1))
			detail := r.Detail
			if r.Group == Done {
				detail = r.Agent
			}
			if detail != "" {
				col := t.Muted
				if r.Failed && r.Group == Needs {
					col = t.Bad // CSS line 27
				}
				// .dm-aib-t span: CSS line 26, 12px.
				ui.Text(detail).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(col), s.NoWrap(true), s.MaxLines(1)).Tooltip(r.Why)
			}
		})

		ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(6), s.FontSize(12.5), s.TextColor(t.FG2))).Children(func() {
			switch r.Group {
			case Needs:
				if r.Failed && p.OnRetry != nil {
					action(t, studio, "Retry", r, p.OnRetry)
				} else if !r.Failed && p.OnApprove != nil {
					approve(t, studio, r, p.OnApprove)
				}
			case Running:
				if p.FrozenSpinner {
					frozenSpinner(t)()
				} else {
					ui.Spinner().Style(s.Width(11), s.Height(11), s.TextColor(t.AccentFG))
				}
				// .dm-aib-r .dm-num inherits 12.5px / FG2.
				ui.Text(func() string { return clockOf(r) }).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.FG2))
			case Done:
				mark := t.OK
				if studio {
					mark = t.OKMark // CSS line 39
				}
				ui.Icon(glyphs.Get("check", studio)).Style(s.Width(12), s.Height(12), s.TextColor(mark))
				ui.Text(r.Ended).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.FG2))
			}
		})
	})
}

// frozenSpinner paints MyGo's 12-spoke spinner at phase zero. Static captures
// use it so a 1440x900 frame never depends on the wall clock.
func frozenSpinner(t tokens.Theme) func() {
	return func() {
		ui.Box().Style(s.Of(s.Width(11), s.Height(11), s.TextColor(t.AccentFG))).Draw(func(p *ui.Painter, r ui.Rect) {
			cx, cy := r.X+r.W/2, r.Y+r.H/2
			in, out, w := r.W*0.22, r.W*0.46, r.W*0.09
			for i := range 12 {
				sin, cos := math.Sincos(float64(i) * 2 * math.Pi / 12)
				sx, sy := float32(sin), -float32(cos)
				var path ui.Path
				path.MoveTo(cx+sx*in, cy+sy*in).LineTo(cx+sx*out, cy+sy*out)
				age := (12 - i) % 12
				p.StrokePath(&path, w, t.AccentFG.Alpha(1-float32(age)/12*0.85))
			}
		})
	}
}

func approve(t tokens.Theme, studio bool, r Run, fn func(string)) {
	bg, fg := lane1tokens.Primary(t)
	hover := t.Accent2
	if studio {
		hover = t.FG2
	}
	ui.ButtonBase().Style(tokens.Font(t, t.WeightMedium)).Label("Approve " + r.Title).OnClick(func() { fn(r.ID) }).Style(s.Of(
		s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.FontSize(12.5),
		s.Background(bg), s.TextColor(fg), s.Hover(s.Background(hover)),
	)).Children(func() {
		ui.Text("Approve").Style(tokens.Font(t, t.WeightMedium))
	})
}

func action(t tokens.Theme, studio bool, label string, r Run, fn func(string)) {
	// Upstream Retry is a .dm-pill shell: 28px tall, pill radius, 0 11px
	// padding, hairline on-tint ring and a press/hover state. Keep the icon
	// inside the button, as `<Icon/>Retry` is upstream.
	st := s.Of(
		s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.Align(s.Center), s.Justify(s.Center), s.Gap(7),
		s.Background(t.Surface), s.TextColor(t.FG), s.FontSize(12.5),
		s.BorderWidth(1), s.BorderColor(t.Line), lane1tokens.OnTint(t),
		s.Hover(s.Background(t.Hover)), s.Hover(s.BorderColor(t.LineStrong)),
	)
	if studio {
		top, _ := lane1tokens.Btn2(t)
		st = s.Of(
			s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.Align(s.Center), s.Justify(s.Center), s.Gap(7),
			s.Background(top), s.TextColor(t.FG), s.FontSize(12.5),
			s.BorderWidth(1), s.BorderColor(t.Line), lane1tokens.Btn2Depth(t),
			s.Hover(lane1tokens.Btn2Hover(t)),
		)
	}
	ui.ButtonBase().Label(label + " " + r.Title).OnClick(func() { fn(r.ID) }).Style(st).Children(func() {
		ui.Icon(glyphs.Get("refresh", studio)).Style(s.Width(12), s.Height(12))
		ui.Text(label).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(t.FG))
	})
}

func firstLetter(v string) string {
	for _, r := range v {
		return strings.ToUpper(string(r))
	}
	return ""
}
