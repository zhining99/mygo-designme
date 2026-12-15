// Package delegationtree is the native port of DesignMe's DelegationTree: one
// orchestrator and the agents and steps it hands work to, with a rolled-up
// cost and token total for every branch.
package delegationtree

import (
	"fmt"
	"strconv"
	"strings"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/lane1tokens"
	"github.com/czn574775237/mygo-designme/internal/lane3glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Status is an agent's or a step's state, as upstream AgentNodeStatus.
type Status string

const (
	Queued  Status = "queued"
	Running Status = "running"
	Waiting Status = "waiting"
	Done    Status = "done"
	Failed  Status = "failed"
)

// Fix is the small button under a failed step, like "Use accent.500".
type Fix struct {
	Label   string
	OnClick func()
}

// Approval is the pair of buttons under a step that waits for a person.
type Approval struct {
	ApproveLabel string
	HoldLabel    string
	OnApprove    func()
	OnHold       func()
}

// Node is the orchestrator or one agent or step in the run. Cost and Tokens
// are what the node spent on its own; a branch adds everything under it.
type Node struct {
	ID       string
	Name     string
	Task     string
	Status   Status
	Color    string // "l", "m", "t", "p", "b" or a --dm-av-* suffix
	Icon     string // "spark", "globe", "palette", "edit", "cpu", "file"
	App      string // a step that works in an app, e.g. "figma" or "slack"
	Cost     float64
	Tokens   int
	Seconds  int
	Rerouted bool
	Fix      *Fix
	Approval *Approval
	Children []Node
}

// Live holds values that may change after the view is made. A nil signal
// falls back to the matching static Props field. Live.Root should be made
// with ui.NewSignalFunc[Node](v, nil), since a Node holds callbacks and a
// slice.
type Live struct {
	Root      *ui.Signal[Node]
	Seconds   *ui.Signal[int]
	Selected  *ui.Signal[string]
	Collapsed *ui.Signal[[]string]
}

// Props is the static configuration of the tree.
type Props struct {
	Root              Node
	Title             string
	Status            string
	Seconds           int
	Collapsed         []string
	Selected          string
	OnCollapsedChange func([]string)
	OnSelectedChange  func(string)
	FormatCost        func(float64) string
	Variant           string // "panel" (default) or "bare"
	Slim              bool
	// Settled draws the running marks as still rings, for static captures.
	Settled bool
	Live    *Live
}

func (p Props) rootOf() Node {
	if p.Live != nil && p.Live.Root != nil {
		return p.Live.Root.Get()
	}
	return p.Root
}

func (p Props) secondsOf() int {
	if p.Live != nil && p.Live.Seconds != nil {
		return p.Live.Seconds.Get()
	}
	return p.Seconds
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func sameStrings(a, b []string) bool {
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

func contains(list []string, key string) bool {
	for _, k := range list {
		if k == key {
			return true
		}
	}
	return false
}

func sum(n Node) float64 {
	v := n.Cost
	for _, k := range n.Children {
		v += sum(k)
	}
	return v
}

func sumTokens(n Node) int {
	v := n.Tokens
	for _, k := range n.Children {
		v += sumTokens(k)
	}
	return v
}

func find(n Node, id string) (Node, bool) {
	if n.ID == id {
		return n, true
	}
	for _, k := range n.Children {
		if got, ok := find(k, id); ok {
			return got, true
		}
	}
	return Node{}, false
}

func fmtCost(v float64) string {
	return "$" + strconv.FormatFloat(v, 'f', 2, 64)
}

func tokensShort(v int) string {
	if v < 1000 {
		return strconv.Itoa(v)
	}
	d := float64(v) / 1000
	text := strconv.FormatFloat(d, 'f', 1, 64)
	text = strings.TrimSuffix(text, ".0")
	return text + "k"
}

func clock(secs int) string {
	if secs < 0 {
		secs = 0
	}
	return fmt.Sprintf("%d:%02d", secs/60, secs%60)
}

var word = map[Status]string{
	Queued: "queued", Running: "running", Waiting: "needs you", Done: "done", Failed: "failed",
}

func kinds(k, lv int) string {
	if k == 1 {
		if lv > 0 {
			return "1 step"
		}
		return "1 agent"
	}
	if lv > 0 {
		return strconv.Itoa(k) + " steps"
	}
	return strconv.Itoa(k) + " agents"
}

func statusLine(root Node, given string) string {
	if given != "" {
		return given
	}
	running, failed := 0, 0
	if root.Status == Running {
		running++
	}
	waiting, finished, anyDone := false, root.Status == Done, false
	var walk func(Node, bool)
	walk = func(n Node, rootNode bool) {
		if !rootNode {
			if n.Status == Running {
				running++
			}
			if n.Status == Failed && !n.Rerouted {
				failed++
			}
			if n.Status == Waiting {
				waiting = true
			}
			if n.Status == Done {
				anyDone = true
			}
		}
		for _, k := range n.Children {
			walk(k, false)
		}
	}
	walk(root, true)
	switch {
	case finished:
		return "Done"
	case waiting:
		return "Needs you"
	case failed > 0 && running == 0:
		if failed == 1 {
			return "1 failed"
		}
		return strconv.Itoa(failed) + " failed"
	case running > 0:
		return strconv.Itoa(running) + " running"
	case anyDone:
		return "Wrapping up"
	}
	return "Starting"
}

func runState(root Node) Status {
	running, failed, waiting := false, false, false
	for _, k := range root.Children {
		var walk func(Node)
		walk = func(n Node) {
			if n.Status == Running {
				running = true
			}
			if n.Status == Failed && !n.Rerouted {
				failed = true
			}
			if n.Status == Waiting {
				waiting = true
			}
			for _, c := range n.Children {
				walk(c)
			}
		}
		walk(k)
	}
	switch {
	case root.Status == Done:
		return Done
	case waiting:
		return Waiting
	case failed && !running:
		return Failed
	}
	return Running
}

func (p Props) selectedValue(fallback *ui.Signal[string]) *ui.Signal[string] {
	if p.Live != nil && p.Live.Selected != nil {
		return p.Live.Selected
	}
	return fallback
}

func (p Props) collapsedValue(fallback *ui.Signal[[]string]) *ui.Signal[[]string] {
	if p.Live != nil && p.Live.Collapsed != nil {
		return p.Live.Collapsed
	}
	return fallback
}

// New builds the tree. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Variant == "" {
		p.Variant = "panel"
	}
	selected := ui.NewSignal(p.Selected)
	collapsed := ui.NewSignalFunc(append([]string(nil), p.Collapsed...), sameStrings)
	sel := p.selectedValue(selected)
	col := p.collapsedValue(collapsed)
	money := p.FormatCost
	if money == nil {
		money = fmtCost
	}
	studio := t.Style == tokens.Studio

	root := ui.Box().Style(s.Of(
		s.Width(440), tokens.Font(t, t.WeightRegular),
		s.FontSize(13), s.LineHeight(1.4), s.TextColor(t.FG),
	))
	if p.Variant == "panel" {
		root.Style(t.CardStyle())
		if studio {
			root.Style(s.Padding(t.Space4, t.Space4, t.Space2, t.Space4))
		} else {
			root.Style(s.Padding(11, t.Space4, t.Space1, t.Space4))
		}
	}

	root.Children(func() {
		if !p.Slim {
			header(t, p, money)
		}
		ui.Dynamic(func() {
			tree(t, p, sel, col, money)
		})
		footer(t, p, sel, money)
	})
	return root
}

func header(t tokens.Theme, p Props, money func(float64) string) {
	dot := s.Dynamic(func() s.Attr {
		c := t.AccentMark
		switch runState(p.rootOf()) {
		case Done:
			c = t.OKMark
		case Failed:
			c = t.BadMark
		}
		return s.Background(c)
	})
	ui.Row().Style(s.Of(
		s.Width(s.Fill), s.Align(s.Start), s.Gap(t.Space3),
		s.Padding(6, 0, 11, 0),
	)).Children(func() {
		ui.Column().Style(s.Of(s.Grow(1), s.MinWidth(0), s.Gap(2))).Children(func() {
			ui.Text(p.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(14), s.NoWrap(true), s.MaxLines(1)))
			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(6), s.FontSize(12.5), s.TextColor(t.Muted), s.NoWrap(true))).Children(func() {
				ui.Box().Style(s.Of(s.Width(6), s.Height(6), s.Radius(t.RadiusPill), dot))
				ui.Text(func() string { return statusLine(p.rootOf(), p.Status) }).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.Muted))
				ui.Text("·").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.Muted))
				ui.Text(func() string { return clock(p.secondsOf()) }).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.Muted))
			})
		})
		ui.Text(func() string { return money(sum(p.rootOf())) }).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(14), s.TextColor(t.FG), s.NoShrink(true))
	})
}

func tree(t tokens.Theme, p Props, sel *ui.Signal[string], col *ui.Signal[[]string], money func(float64) string) {
	root := p.rootOf()
	if root.ID == "" {
		return
	}
	ui.Box().Style(s.Of(s.Width(s.Fill), s.Padding(t.Space1, 0, 38, 0))).Role(ui.RoleTree).Label("Agents").Children(func() {
		nodeView(t, p, root, 0, sel, col, money)
	})
}

// nodeView draws one row and, when its branch is open, the rows under it.
func nodeView(t tokens.Theme, p Props, n Node, lv int, sel *ui.Signal[string], col *ui.Signal[[]string], money func(float64) string) {
	ui.Dynamic(func() {
		open := !contains(col.Get(), n.ID)
		selected := sel.Get() == n.ID
		hasKids := len(n.Children) > 0
		branchCost := n.Cost
		if hasKids {
			branchCost = sum(n)
		}

		rowStyle := s.Of(
			s.Width(s.Fill), s.Height(32), s.Align(s.Center), s.Justify(s.Start), s.Gap(10),
			s.Padding(0), s.Radius(8*t.RK), s.Position(s.Relative),
			s.Hover(s.Background(t.Row)),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		)
		if selected {
			rowStyle = s.Of(rowStyle, s.Background(t.Row))
		}
		if n.Rerouted {
			rowStyle = s.Of(rowStyle, s.Opacity(0.62))
		}

		ui.Column().Style(s.Of(s.Width(s.Fill))).Children(func() {
			row := ui.Row().Style(rowStyle).Focusable().Role(ui.RoleTreeItem).
				Label(n.Name + ", " + word[n.Status] + ", " + n.Task)
			if hasKids {
				row.Expanded(open)
			}
			row.OnClick(func() {
				sel.Set(n.ID)
				if p.OnSelectedChange != nil {
					p.OnSelectedChange(n.ID)
				}
			})
			row.Children(func() {
				if lv > 0 {
					ui.Box().Style(s.Of(
						s.Position(s.Absolute), s.Left(-6), s.Top(18), s.Width(6), s.Height(1),
						s.Background(alpha(t.AccentMark, 0.55)),
					))
				}
				mark(t, n, lv == 0, p.Settled)
				avatar(t, n, lv)
				ui.Column().Style(s.Of(s.Grow(1), s.MinWidth(0), s.Gap(1))).Children(func() {
					ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(4), s.MinWidth(0))).Children(func() {
						ui.Text(n.Name).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(13), s.NoWrap(true), s.MaxLines(1))
						if hasKids {
							ui.ButtonBase().Label("Toggle " + n.Name).Expanded(open).OnClick(func() {
								next := append([]string(nil), col.Peek()...)
								if contains(next, n.ID) {
									kept := next[:0]
									for _, k := range next {
										if k != n.ID {
											kept = append(kept, k)
										}
									}
									next = kept
								} else {
									next = append(next, n.ID)
								}
								col.Set(next)
								if p.OnCollapsedChange != nil {
									p.OnCollapsedChange(next)
								}
							}).Style(s.Of(
								s.Width(16), s.Height(16), s.Padding(0), s.Background(s.Transparent),
								s.BorderWidth(0), s.Radius(t.RadiusTiny), s.TextColor(t.Muted),
								s.Hover(s.Background(t.Hover)),
							)).Children(func() {
								rot := s.Attr{}
								if !open {
									rot = s.Rotate(-90)
								}
								ui.Icon(lane3glyphs.Get("chev-d", t.Style == tokens.Studio)).Style(s.Of(s.Width(12), s.Height(12), rot))
							})
						}
						ui.Text(n.Task).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.Grow(1), s.MinWidth(0), s.Margin(0, 0, 0, 8),
							s.FontSize(12.5), s.TextColor(statusTaskColor(t, n)), s.NoWrap(true), s.MaxLines(1),
						))
					})
				})
				if lv > 0 {
					if n.Seconds >= 1 {
						ui.Text(strconv.Itoa(n.Seconds)+"s ·").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted), s.NoShrink(true))
					}
					if !(n.Status == Queued && branchCost == 0) {
						ui.Text(money(branchCost)).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted), s.NoShrink(true))
					}
				}
			})

			if n.Status == Failed && n.Fix != nil && !n.Rerouted && n.Fix.Label != "" {
				ui.Box().Style(s.Of(s.Padding(0, 6, 4, 40))).Children(func() {
					ui.ButtonBase().Label(n.Fix.Label).OnClick(n.Fix.OnClick).Style(s.Of(
						s.Height(24), s.Padding(0, 10), s.Radius(t.RadiusPill),
						s.Background(t.Surface), s.BorderWidth(1), s.BorderColor(t.Line),
						s.TextColor(t.FG2), tokens.Font(t, t.WeightMedium), s.FontSize(11.5),
						s.Hover(s.Background(t.Hover)),
					)).Children(func() { ui.Text(n.Fix.Label).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(11.5)) })
				})
			}
			if n.Status == Waiting && n.Approval != nil {
				ui.Row().Style(s.Of(s.Gap(6), s.Padding(0, 6, 4, 40))).Children(func() {
					approve := n.Approval.ApproveLabel
					if approve == "" {
						approve = "Approve"
					}
					ui.ButtonBase().Label(approve).OnClick(n.Approval.OnApprove).Style(s.Of(
						s.Height(24), s.Padding(0, 10), s.Radius(t.RadiusPill),
						s.Background(t.Accent), s.TextColor(t.OnAccent), s.BorderWidth(0),
						s.Hover(s.Background(t.Accent2)), tokens.Font(t, t.WeightMedium), s.FontSize(11.5),
					)).Children(func() { ui.Text(approve).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(11.5)) })
					if n.Approval.OnHold != nil {
						hold := n.Approval.HoldLabel
						if hold == "" {
							hold = "Hold"
						}
						ui.ButtonBase().Label(hold).OnClick(n.Approval.OnHold).Style(s.Of(
							s.Height(24), s.Padding(0, 10), s.Radius(t.RadiusPill),
							s.Background(t.Surface), s.BorderWidth(1), s.BorderColor(t.Line),
							s.TextColor(t.FG2), tokens.Font(t, t.WeightMedium), s.FontSize(11.5),
							s.Hover(s.Background(t.Hover)),
						)).Children(func() { ui.Text(hold).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(11.5)) })
					}
				})
			}

			if hasKids && open {
				ui.Box().Style(s.Of(
					s.Width(s.Fill), s.Padding(0, 0, 0, 20), s.Position(s.Relative),
				)).Children(func() {
					ui.Box().Style(s.Of(
						s.Position(s.Absolute), s.Left(14), s.Top(0), s.Bottom(0), s.Width(1),
						s.Background(alpha(t.AccentMark, 0.55)),
					))
					for _, child := range n.Children {
						nodeView(t, p, child, lv+1, sel, col, money)
					}
				})
			}
		})
	})
}

func footer(t tokens.Theme, p Props, sel *ui.Signal[string], money func(float64) string) {
	ui.Dynamic(func() {
		root := p.rootOf()
		picked := root
		level := 0
		if id := sel.Get(); id != "" {
			if n, ok, lv := findLevel(root, id, 0); ok {
				picked, level = n, lv
			}
		}
		pk := len(picked.Children)
		split := " · " + money(picked.Cost)
		if pk > 0 {
			count, amount := pk, sum(picked)-picked.Cost
			if level == 0 {
				count, amount = pk+1, sum(picked)
			}
			split = " · its own " + money(picked.Cost) + " · " + kinds(count, level) + " " + money(amount)
		}
		ui.Box().Style(s.Of(
			s.Width(s.Fill), s.Height(46), s.Justify(s.Center),
			s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line),
			s.FontSize(12.5), s.TextColor(t.Muted),
		)).Children(func() {
			ui.RichText(func() {
				ui.Text(picked.Name).Style(tokens.Font(t, t.WeightMedium)).Style(s.TextColor(t.FG))
				ui.Text(split).Style(tokens.Font(t, t.WeightRegular))
				ui.Text(" · " + tokensShort(sumTokens(picked)) + " tokens").Style(tokens.Font(t, t.WeightRegular))
			}).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.Muted))
		})
	})
}

func findLevel(n Node, id string, lv int) (Node, bool, int) {
	if n.ID == id {
		return n, true, lv
	}
	for _, k := range n.Children {
		if got, ok, at := findLevel(k, id, lv+1); ok {
			return got, true, at
		}
	}
	return Node{}, false, 0
}

func statusTaskColor(t tokens.Theme, n Node) s.Color {
	switch n.Status {
	case Waiting:
		return t.AccentFG
	case Failed:
		return t.Bad
	}
	return t.FG2
}

func mark(t tokens.Theme, n Node, root bool, settled bool) {
	box := ui.Box().Style(s.Of(
		s.Width(14), s.Height(14), s.NoShrink(true),
		s.Align(s.Center), s.Justify(s.Center), s.Radius(t.RadiusPill),
	))
	switch {
	case root:
		box.Style(s.Width(14), s.Height(14), s.Background(t.AccentMark))
	case n.Status == Running:
		box.Style(s.TextColor(t.AccentMark))
		if settled {
			box.Style(s.BorderWidth(2), s.BorderColor(t.AccentMark))
		} else {
			box.Children(func() { ui.Spinner().Style(s.Width(11), s.Height(11), s.TextColor(t.AccentMark)) })
		}
	case n.Status == Waiting:
		box.Style(s.BorderWidth(1.5), s.BorderColor(t.AccentMark)).Children(func() {
			ui.Box().Style(s.Of(s.Width(4), s.Height(4), s.Radius(t.RadiusPill), s.Background(t.AccentMark)))
		})
	case n.Status == Done:
		box.Style(s.Background(t.OKMark)).Children(func() {
			ui.Icon(glyphs.Get("check", true)).Style(s.Width(9), s.Height(9), s.TextColor(t.Surface))
		})
	case n.Status == Failed:
		box.Style(s.Background(t.BadMark)).Children(func() {
			ui.Icon(glyphs.Get("x", true)).Style(s.Width(8), s.Height(8), s.TextColor(t.Surface))
		})
	default:
		box.Style(s.BorderWidth(1.5), s.BorderColor(t.Rail))
	}
}

func avatar(t tokens.Theme, n Node, lv int) {
	bg, ink := t.Chip, t.FG2
	if lv == 0 {
		bg, ink = t.Ink, t.OnInk
	} else if n.Color != "" {
		bg, ink = lane1tokens.AvatarInk(colorKey(n.Color))
	}
	box := ui.Box().Style(s.Of(
		s.Width(22), s.Height(22), s.NoShrink(true), s.Align(s.Center), s.Justify(s.Center),
		s.Radius(t.RadiusSm), s.Background(bg), s.TextColor(ink),
	))
	box.Children(func() {
		if n.App != "" {
			ui.Text(appInitial(n.App)).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(10), s.TextColor(ink))
			return
		}
		name := n.Icon
		if name == "" {
			name = "spark"
			if lv > 0 {
				name = "cpu"
			}
		}
		ui.Icon(iconFor(name, t.Style == tokens.Studio)).Style(s.Width(13), s.Height(13))
	})
}

func colorKey(v string) string {
	if i := strings.LastIndex(v, "--dm-av-"); i >= 0 {
		v = v[i+len("--dm-av-"):]
	}
	v = strings.Trim(v, " )")
	if v == "" {
		return "b"
	}
	return v[:1]
}

func appInitial(app string) string {
	if app == "" {
		return "•"
	}
	return strings.ToUpper(app[:1])
}
