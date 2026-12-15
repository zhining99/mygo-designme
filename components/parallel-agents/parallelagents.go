// Package parallelagents is the native port of DesignMe's ParallelAgents:
// several agents in their own hue, handing work down a relay line.
package parallelagents

import (
	"strconv"
	"strings"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/lane3glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// LaneStatus is upstream's queued / waiting / working / paused / done.
type LaneStatus string

const (
	LaneQueued  LaneStatus = "queued"
	LaneWaiting LaneStatus = "waiting"
	LaneWorking LaneStatus = "working"
	LanePaused  LaneStatus = "paused"
	LaneDone    LaneStatus = "done"
)

// LaneTone is one of the eight agent hues.
type LaneTone string

const (
	ToneBlue   LaneTone = "blue"
	TonePurple LaneTone = "purple"
	ToneGreen  LaneTone = "green"
	ToneOrange LaneTone = "orange"
	ToneRed    LaneTone = "red"
	ToneYellow LaneTone = "yellow"
	TonePink   LaneTone = "pink"
	ToneTeal   LaneTone = "teal"
)

// LogEntry is one line in an expanded lane.
type LogEntry struct {
	Text string
	Time string
}

// AgentLane is one agent's row.
type AgentLane struct {
	Key      string
	Name     string
	Icon     string
	Tone     LaneTone
	Status   LaneStatus
	Activity string
	Steps    int
	Done     int
	Progress float32 // 0..1 of the step in hand
	Log      []LogEntry
}

// AgentHandoff is one agent passing work to another.
type AgentHandoff struct {
	From string
	To   string
	What string
}

// Live holds values that change after the view is made.
type Live struct {
	Lanes    *ui.Signal[[]AgentLane]
	Paused   *ui.Signal[bool]
	Handoff  *ui.Signal[*AgentHandoff]
	Expanded *ui.Signal[[]string]
	Relayed  *ui.Signal[[]string]
	Seconds  *ui.Signal[int]
}

// Props is the static configuration. Settled skips entrance animations.
type Props struct {
	Lanes            []AgentLane
	Title            string
	Seconds          int
	Paused           bool
	OnPausedChange   func(bool)
	Handoff          *AgentHandoff
	Expanded         []string
	Relayed          []string // hand-offs whose light has arrived, "from>to"
	OnExpandedChange func([]string)
	Bare             bool
	Settled          bool
	Live             *Live
}

// Tone fills are designme.css:36-37 (light) and :82 (dark). The livelier
// marks are parallel-agents.css:12-14.
type toneColor struct {
	text, bg, mark s.Color
}

var lightTones = map[LaneTone]toneColor{
	ToneBlue:   {s.Hex("#0963da"), s.Hex("#e0ecfe"), s.Hex("#2a7bff")},
	TonePurple: {s.Hex("#7314fa"), s.Hex("#eae8fe"), s.Hex("#7a5af5")},
	ToneGreen:  {s.Hex("#0c7a38"), s.Hex("#d5f5da"), s.Hex("#1daa51")},
	ToneOrange: {s.Hex("#ab4d0a"), s.Hex("#fee6d3"), s.Hex("#ab4d0a")},
	ToneRed:    {s.Hex("#ce1141"), s.Hex("#fee4e4"), s.Hex("#ce1141")},
	ToneYellow: {s.Hex("#8c610a"), s.Hex("#f7ebc6"), s.Hex("#8c610a")},
	TonePink:   {s.Hex("#c6107e"), s.Hex("#fee3ed"), s.Hex("#c6107e")},
	ToneTeal:   {s.Hex("#0c7679"), s.Hex("#c5f6fb"), s.Hex("#0c7679")},
}

var darkTones = map[LaneTone]toneColor{
	ToneBlue:   {s.Hex("#9ac1fd"), s.Hex("#1b3051"), s.Hex("#9ac1fd")},
	TonePurple: {s.Hex("#c0b6fd"), s.Hex("#302a4f"), s.Hex("#c0b6fd")},
	ToneGreen:  {s.Hex("#6ad485"), s.Hex("#14391e"), s.Hex("#4ade80")},
	ToneOrange: {s.Hex("#fdab81"), s.Hex("#472806"), s.Hex("#fdab81")},
	ToneRed:    {s.Hex("#fda8ab"), s.Hex("#4c2124"), s.Hex("#fda8ab")},
	ToneYellow: {s.Hex("#f5b23a"), s.Hex("#3b2f04"), s.Hex("#f5b23a")},
	TonePink:   {s.Hex("#fda4cb"), s.Hex("#492134"), s.Hex("#fda4cb")},
	ToneTeal:   {s.Hex("#21dce2"), s.Hex("#05373c"), s.Hex("#21dce2")},
}

func tone(t tokens.Theme, name LaneTone) toneColor {
	m := lightTones
	if t.Mode == tokens.Dark {
		m = darkTones
	}
	if c, ok := m[name]; ok {
		return c
	}
	return m[ToneBlue]
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func (p Props) lanesOf() func() []AgentLane {
	return func() []AgentLane {
		if p.Live != nil && p.Live.Lanes != nil {
			return p.Live.Lanes.Get()
		}
		return p.Lanes
	}
}

func (p Props) pausedOf() func() bool {
	return func() bool {
		if p.Live != nil && p.Live.Paused != nil {
			return p.Live.Paused.Get()
		}
		return p.Paused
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

func (p Props) handoffOf() func() *AgentHandoff {
	return func() *AgentHandoff {
		if p.Live != nil && p.Live.Handoff != nil {
			return p.Live.Handoff.Get()
		}
		return p.Handoff
	}
}

func (p Props) expandedOf() func() []string {
	return func() []string {
		if p.Live != nil && p.Live.Expanded != nil {
			return p.Live.Expanded.Get()
		}
		return p.Expanded
	}
}
func (p Props) relayedOf() func() []string {
	return func() []string {
		if p.Live != nil && p.Live.Relayed != nil {
			return p.Live.Relayed.Get()
		}
		return p.Relayed
	}
}

// New builds the agents view. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	lanesOf := p.lanesOf()
	pausedOf := p.pausedOf()
	secondsOf := p.secondsOf()
	handoffOf := p.handoffOf()
	expandedOf := p.expandedOf()
	relayedOf := p.relayedOf()
	studio := t.Style == tokens.Studio

	root := ui.Box().Style(s.Of(s.Width(s.Fill))).Role(ui.RoleList)
	if !p.Bare {
		root.Style(t.CardStyle())
		if !studio {
			root.Style(s.Padding(16, 16, 4, 16)) // parallel-agents.css:9
		}
	}
	root.Children(func() {
		header(t, p, lanesOf, pausedOf, secondsOf)
		rows := ui.Box().Style(s.Of(s.Position(s.Relative), s.Gap(0), s.When(!studio, s.MarginX(-8))))
		rows.Children(func() {
			ui.For(lanesOf, func(l AgentLane) string { return l.Key }, func(lane AgentLane) {
				all := lanesOf()
				idx := 0
				for i, l := range all {
					if l.Key == lane.Key {
						idx = i
						break
					}
				}
				nextKey, nextTone := "", lane.Tone
				if idx+1 < len(all) {
					nextKey, nextTone = all[idx+1].Key, all[idx+1].Tone
				}
				ui.Show(func() bool {
					hand := handoffOf()
					return hand != nil && hand.To == lane.Key
				}, func() {
					if hand := handoffOf(); hand != nil {
						handoffLine(t, all, *hand)
					}
				})
				laneView(t, p, lane, laneIsLast(all, lane.Key), laneIsFirst(all, lane.Key), expandedOf, pausedOf, relayedOf, nextKey, nextTone)
			})
		})
		if studio {
			say(t, lanesOf, pausedOf, secondsOf, handoffOf)
		}
	})
	return root
}

func laneIsLast(lanes []AgentLane, key string) bool {
	return len(lanes) > 0 && lanes[len(lanes)-1].Key == key
}

func laneIsFirst(lanes []AgentLane, key string) bool {
	return len(lanes) > 0 && lanes[0].Key == key
}

func finishedOf(lanesOf func() []AgentLane) func() bool {
	return func() bool {
		lanes := lanesOf()
		if len(lanes) == 0 {
			return false
		}
		for _, l := range lanes {
			if l.Status != LaneDone {
				return false
			}
		}
		return true
	}
}

func stepsOf(lanes []AgentLane) (total, done int) {
	for _, l := range lanes {
		steps := l.Steps
		if steps == 0 {
			steps = 3
		}
		total += steps
		if l.Done > steps {
			done += steps
		} else {
			done += l.Done
		}
	}
	return
}

func header(t tokens.Theme, p Props, lanesOf func() []AgentLane, pausedOf func() bool, secondsOf func() int) {
	finished := finishedOf(lanesOf)
	ui.Row().Style(s.Of(s.Gap(10), s.Align(s.Center), s.PaddingBottom(8))).Children(func() {
		ui.Icon(func() *ui.SVG {
			if finished() {
				return lane3glyphs.Get("ok", t.Style == tokens.Studio)
			}
			return lane3glyphs.Get("users", t.Style == tokens.Studio)
		}).Style(s.Of(
			s.Width(14), s.Height(14),
			s.Dynamic(func() s.Attr {
				if finished() {
					return s.TextColor(t.OK)
				}
				return s.TextColor(t.FG2)
			}),
		))
		head := func() string {
			if p.Title != "" {
				return p.Title
			}
			lanes := lanesOf()
			switch {
			case finished():
				return "All " + strconv.Itoa(len(lanes)) + " agents finished"
			case pausedOf():
				return "All agents paused"
			default:
				return strconv.Itoa(len(lanes)) + " agents working"
			}
		}
		ui.Text(head).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(14), s.FontWeight(t.WeightMedium), s.TextColor(t.FG)))
		ui.Text(func() string { return clock(secondsOf()) }).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.Muted))
		ui.Text("· ").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.Muted))
		ui.Text(func() string {
			done, total := stepsOf(lanesOf())
			return strconv.Itoa(done) + " of " + strconv.Itoa(total) + " steps"
		}).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.Muted))
		ui.Box().Style(s.Grow(1))
		ui.Show(func() bool { return p.OnPausedChange != nil && !finished() }, func() {
			label := func() string {
				if pausedOf() {
					return "Resume"
				}
				return "Pause all"
			}
			ui.ButtonBase().Style(tokens.Font(t, t.WeightMedium)).Label(label).OnClick(func() {
				p.OnPausedChange(!pausedOf())
			}).Style(s.Of(
				s.Gap(7), s.Height(32), s.Padding(0, 14), s.Radius(t.RadiusPill),
				s.Background(s.Transparent), s.BorderWidth(1), s.BorderColor(t.Line),
				s.FontSize(13), s.FontWeight(t.WeightMedium), s.TextColor(t.FG2),
				s.Hover(s.Background(t.Row)), s.Pressed(s.Background(t.Press)),
			)).Children(func() {
				ui.Icon(func() *ui.SVG {
					if pausedOf() {
						return lane3glyphs.Get("play", t.Style == tokens.Studio)
					}
					return lane3glyphs.Get("pause", t.Style == tokens.Studio)
				}).Style(s.Width(11), s.Height(11))
				ui.Text(label).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(13))
			})
		})
	})
}

func clock(secs int) string {
	if secs < 0 {
		secs = 0
	}
	rest := strconv.Itoa(secs % 60)
	if len(rest) == 1 {
		rest = "0" + rest
	}
	return strconv.Itoa(secs/60) + ":" + rest
}

func laneView(t tokens.Theme, p Props, lane AgentLane, last, first bool, expandedOf func() []string, pausedOf func() bool, relayedOf func() []string, nextKey string, nextTone LaneTone) {
	statusOf := func() LaneStatus {
		if pausedOf() && lane.Status == LaneWorking {
			return LanePaused
		}
		return lane.Status
	}
	isExpanded := func() bool {
		for _, key := range expandedOf() {
			if key == lane.Key {
				return true
			}
		}
		return false
	}
	ui.DynamicOn(statusOf, func(status LaneStatus) {
		c := tone(t, lane.Tone)
		live := status == LaneWorking || status == LanePaused
		steps := lane.Steps
		if steps == 0 {
			steps = 3
		}

		box := ui.Box().Style(s.Of(s.Position(s.Relative), s.Radius(t.RadiusIn), s.Hover(s.Background(t.Row))))
		box.Children(func() {
			if !last {
				// parallel-agents.css:37-41: the relay line stops short of each badge.
				rail := s.Of(s.Position(s.Absolute), s.Left(24), s.Top(50), s.Bottom(0), s.Width(1), s.Background(t.Line))
				rail = s.Of(rail, s.Dynamic(func() s.Attr {
					for _, k := range relayedOf() {
						if k == lane.Key+">"+nextKey {
							return ui.GradientFill(ui.LinearGradient{From: c.mark, To: tone(t, nextTone).mark, Angle: 180})
						}
					}
					return s.Background(t.Line)
				}))
				if t.Style == tokens.Blueprint {
					rail = s.Of(rail, ui.GradientFill(ui.Stripes{Color: t.Rail, Width: 1, Gap: 2, Angle: 180}))
				}
				ui.Box().Style(rail)
			}
			if !first {
				ui.Box().Style(s.Of(s.Position(s.Absolute), s.Left(24), s.Top(0), s.Height(8), s.Width(1), s.Background(t.Line)))
			}
			row := ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Expanded(isExpanded).Label(lane.Name).OnClick(func() {
				if p.OnExpandedChange != nil {
					next := append([]string(nil), expandedOf()...)
					kept := []string{}
					for _, k := range next {
						if k != lane.Key {
							kept = append(kept, k)
						}
					}
					if !isExpanded() {
						kept = append(kept, lane.Key)
					}
					p.OnExpandedChange(kept)
				}
			}).Style(s.Of(
				s.Gap(12), s.Width(s.Fill), s.Padding(12, 8), s.Align(s.Center),
				s.Radius(t.RadiusIn), s.Hover(s.Background(t.Row)), s.Pressed(s.Background(t.Press)),
				ui.Animate(motion.Transition(t, "base", ui.Transition{Colors: true})),
			))
			row.Children(func() {
				badge(t, lane, status, c)
				ui.Box().Style(s.Of(s.Grow(1.2), s.MinWidth(0))).Children(func() {
					ui.Text(lane.Name).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(13.5), s.FontWeight(t.WeightMedium), s.TextColor(t.FG)))
					activityColor := t.Muted
					if live {
						activityColor = t.FG2
					}
					ui.Text(lane.Activity).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
						s.FontSize(12.5), s.TextColor(activityColor), s.MaxLines(1),
					))
				})
				ui.Box().Style(s.Of(s.Grow(1), s.MinWidth(0))).Children(func() {
					track(t, lane, status, c, steps)
				})
				ui.Box().Style(s.Of(s.Width(92), s.Align(s.End))).Children(func() {
					statusTag(t, status, c)
				})
			})
			ui.Show(isExpanded, func() {
				ui.Box().Style(s.Of(s.Padding(0, 8, 12, 54), s.Gap(0))).Children(func() {
					for _, entry := range lane.Log {
						ui.Row().Style(s.Of(s.Gap(8), s.Padding(3, 0), s.FontSize(12.5), s.TextColor(t.FG2))).Children(func() {
							ui.Box().Style(s.Of(s.Width(5), s.Height(5), s.Radius(t.RadiusPill), s.Background(c.mark)))
							ui.Text(entry.Text).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5))
							ui.Box().Style(s.Grow(1))
							if entry.Time != "" {
								ui.Text(entry.Time).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.Muted))
							}
						})
					}
				})
			})
		})
	})
}

func badge(t tokens.Theme, lane AgentLane, status LaneStatus, c toneColor) {
	st := s.Of(
		s.Width(34), s.Height(34), s.Radius(11), s.Align(s.Center), s.Justify(s.Center),
		s.Background(c.bg), s.TextColor(c.text),
	)
	if status == LaneWorking {
		st = s.Of(st, s.Background(t.Surface), s.BorderWidth(1), s.BorderColor(alpha(c.text, 0.22)))
	}
	if t.Style == tokens.Blueprint {
		st = s.Of(st, s.BorderWidth(1), s.BorderColor(alpha(c.text, 0.35)))
	}
	ui.Box().Style(st).Children(func() {
		icon := lane.Icon
		if icon == "" {
			icon = "search"
		}
		ui.Icon(lane3glyphs.Get(icon, t.Style == tokens.Studio)).Style(s.Of(s.Width(17), s.Height(17)))
	})
}

func track(t tokens.Theme, lane AgentLane, status LaneStatus, c toneColor, steps int) {
	ui.Row().Style(s.Of(s.Gap(3), s.Align(s.Center))).Children(func() {
		for i := range steps {
			height := float32(10)
			if t.Style == tokens.Blueprint {
				height = 8 // parallel-agents.css:104
			}
			base := s.Of(
				s.Grow(1), s.Height(height), s.Radius(t.RadiusTiny),
				s.Background(alpha(c.mark, 0.16)), s.Overflow(s.Clip),
			)
			if t.Style == tokens.Studio {
				base = s.Of(base, s.Background(t.Rail))
			}
			fill := float32(0)
			switch {
			case i < lane.Done:
				fill = 1
			case i == lane.Done && (status == LaneWorking || status == LanePaused):
				fill = lane.Progress
				if fill <= 0 {
					fill = 0.6
				}
			}
			ui.Box().Style(base).Children(func() {
				fillStyle := s.Of(s.Height(s.Fill), s.Width(s.Percent(fill*100)), s.Background(c.mark))
				if t.Style == tokens.Blueprint && fill > 0 && fill < 1 {
					fillStyle = s.Of(fillStyle, ui.GradientFill(ui.Stripes{Color: c.mark, Width: 4, Gap: 3, Angle: 315}))
				}
				ui.Box().Style(fillStyle)
			})
		}
	})
}

func statusTag(t tokens.Theme, status LaneStatus, c toneColor) {
	bg, fg := t.Chip, t.FG2
	text := "Queued"
	switch status {
	case LaneWorking:
		bg, fg, text = c.bg, c.text, "Working"
	case LanePaused:
		bg, fg, text = t.WarnBg, t.Warn, "Paused"
	case LaneDone:
		bg, fg, text = t.OKBg, t.OK, "Done"
	case LaneWaiting:
		text = "Waiting"
	}
	font := float32(11.5)
	if t.Style == tokens.Blueprint {
		font = 10.5 // designme.css:501
	}
	ui.Row().Style(s.Of(
		s.Gap(5), s.Height(20), s.Padding(0, 7), s.Radius(t.RadiusTag),
		s.Background(bg), s.TextColor(fg), s.FontSize(font), s.FontWeight(t.WeightMedium),
	)).Children(func() {
		switch status {
		case LaneWorking:
			ui.Spinner().Style(s.Width(9), s.Height(9)).Label("Working")
		case LaneDone:
			ui.Icon(glyphs.Get("check", true)).Style(s.Width(10), s.Height(10))
		case LaneWaiting:
			ui.Icon(glyphs.Get("clock", true)).Style(s.Width(10), s.Height(10))
		}
		ui.Text(text).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(font))
	})
}

func handoffLine(t tokens.Theme, lanes []AgentLane, hand AgentHandoff) {
	nameOf := func(key string) string {
		for _, l := range lanes {
			if l.Key == key {
				return l.Name
			}
		}
		return key
	}
	toneOf := func(key string) toneColor {
		for _, l := range lanes {
			if l.Key == key {
				return tone(t, l.Tone)
			}
		}
		return tone(t, ToneBlue)
	}
	from, to := toneOf(hand.From), toneOf(hand.To)
	ui.Row().Style(s.Of(s.Padding(6, 8, 6, 54), s.FontSize(12.5), s.TextColor(t.FG2))).Children(func() {
		ui.Text(nameOf(hand.From)).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(from.text))
		ui.Text(" handed " + hand.What + " to ").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5))
		ui.Text(nameOf(hand.To)).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(12.5), s.TextColor(to.text))
	})
}

func say(t tokens.Theme, lanesOf func() []AgentLane, pausedOf func() bool, secondsOf func() int, handoffOf func() *AgentHandoff) {
	text := func() string {
		lanes := lanesOf()
		done, total := stepsOf(lanes)
		if finishedOf(lanesOf)() {
			return "Done in " + clock(secondsOf()) + " · " + strconv.Itoa(total) + " steps"
		}
		if pausedOf() {
			return "Paused at " + clock(secondsOf())
		}
		if hand := handoffOf(); hand != nil {
			return nameOf(lanes, hand.From) + " handed " + hand.What + " to " + nameOf(lanes, hand.To)
		}
		return strconv.Itoa(done) + " of " + strconv.Itoa(total) + " steps"
	}
	ui.Row().Style(s.Of(
		s.Gap(12), s.Align(s.Center), s.MinHeight(45), s.Padding(0, 16),
		s.Background(t.Wash), s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line),
		s.FontSize(12.5), s.TextColor(t.FG2),
	)).Children(func() {
		ui.Show(finishedOf(lanesOf), func() {
			ui.Icon(glyphs.Get("check", true)).Style(s.Width(12), s.Height(12), s.TextColor(t.OK))
		})
		ui.Text(text).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.MaxLines(1))
	})
}

func nameOf(lanes []AgentLane, key string) string {
	for _, l := range lanes {
		if l.Key == key {
			return l.Name
		}
	}
	return strings.TrimSpace(key)
}
