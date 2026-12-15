// Package fileexplorer is the native port of DesignMe's FileExplorer: a
// project tree that letters the files the agent changed and dots the folders
// that hold one, with a filter and an only-changed switch.
package fileexplorer

import (
	"fmt"
	"strings"

	"github.com/czn574775237/mygo-designme/internal/lane1tokens"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Status is how the agent changed a file: modified, added or deleted.
type Status string

const (
	Modified Status = "M"
	Added    Status = "A"
	Deleted  Status = "D"
)

var words = map[Status]string{Modified: "Modified", Added: "Added", Deleted: "Deleted"}

// Node is a file, or a folder when it has Children.
type Node struct {
	Name     string
	Status   Status
	Children []Node
}

// Live holds the values that may change after the view is made.
type Live struct {
	Open        *ui.Signal[[]string]
	Selected    *ui.Signal[string]
	Query       *ui.Signal[string]
	OnlyChanged *ui.Signal[bool]
}

// Props is the static configuration of the explorer.
type Props struct {
	Tree        []Node
	Open        []string // paths of the open folders, like "src/components"
	Selected    string   // path of the selected file
	Query       string
	OnlyChanged bool
	// Summary words the footer while only changed files show; it defaults
	// to "6 files changed by the agent".
	Summary             func(changed int) string
	FileIcon            func(name string) string
	Placeholder         string
	OnOpenChange        func(paths []string)
	OnSelectedChange    func(path string)
	OnQueryChange       func(query string)
	OnOnlyChangedChange func(only bool)
	Live                *Live
}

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

func changed(n Node) bool {
	if n.Status != "" {
		return true
	}
	for _, k := range n.Children {
		if changed(k) {
			return true
		}
	}
	return false
}

func matches(n Node, q string) bool {
	if q == "" || strings.Contains(strings.ToLower(n.Name), q) {
		return true
	}
	for _, k := range n.Children {
		if matches(k, q) {
			return true
		}
	}
	return false
}

func countChanged(nodes []Node) int {
	n := 0
	for _, k := range nodes {
		if len(k.Children) > 0 {
			n += countChanged(k.Children)
		} else if k.Status != "" {
			n++
		}
	}
	return n
}

func iconFor(name string) string {
	switch {
	case strings.HasSuffix(name, ".tsx"):
		return "code"
	case strings.HasSuffix(name, ".css"):
		return "palette"
	case strings.HasSuffix(name, ".png"), strings.HasSuffix(name, ".svg"):
		return "image"
	}
	return "file-text"
}

type row struct {
	Path     string
	Name     string
	Depth    int
	Folder   bool
	Open     bool
	Status   Status
	Changed  bool
	Selected bool
}

func flatten(nodes []Node, path string, depth int, open map[string]bool, q string, only bool, sel string) []row {
	var out []row
	for _, n := range nodes {
		if !matches(n, q) || only && !changed(n) {
			continue
		}
		p := n.Name
		if path != "" {
			p = path + "/" + n.Name
		}
		folder := len(n.Children) > 0
		isOpen := folder && (open[p] || q != "" || only)
		out = append(out, row{
			Path: p, Name: n.Name, Depth: depth, Folder: folder,
			Open: isOpen, Status: n.Status, Changed: changed(n), Selected: !folder && p == sel,
		})
		if folder && isOpen {
			out = append(out, flatten(n.Children, p, depth+1, open, q, only, sel)...)
		}
	}
	return out
}

// New builds the explorer. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	openSig := ui.NewSignalFunc(append([]string(nil), p.Open...), sameStrings)
	selectedSig := ui.NewSignal(p.Selected)
	querySig := ui.NewSignal(p.Query)
	onlySig := ui.NewSignal(p.OnlyChanged)
	if p.Live != nil {
		if p.Live.Open != nil {
			openSig = p.Live.Open
		}
		if p.Live.Selected != nil {
			selectedSig = p.Live.Selected
		}
		if p.Live.Query != nil {
			querySig = p.Live.Query
		}
		if p.Live.OnlyChanged != nil {
			onlySig = p.Live.OnlyChanged
		}
	}
	openOf := func() map[string]bool {
		m := make(map[string]bool, len(openSig.Peek()))
		for _, v := range openSig.Get() {
			m[v] = true
		}
		return m
	}
	rowsOf := func() []row {
		return flatten(p.Tree, "", 0, openOf(), strings.TrimSpace(strings.ToLower(querySig.Get())), onlySig.Get(), selectedSig.Get())
	}
	summary := p.Summary
	if summary == nil {
		summary = func(n int) string {
			return fmt.Sprintf("%d files changed by the agent", n)
		}
	}

	// Query changes come from the field itself; hand them back like the
	// other three, whose editors call their callbacks directly.
	queryChanged := func() {
		if p.OnQueryChange != nil {
			p.OnQueryChange(querySig.Peek())
		}
	}

	open := func(path string) {
		cur := openSig.Peek()
		var next []string
		if openOf()[path] {
			for _, v := range cur {
				if v != path {
					next = append(next, v)
				}
			}
		} else {
			next = append(append(next, cur...), path)
		}
		openSig.Set(next)
		if p.OnOpenChange != nil {
			p.OnOpenChange(next)
		}
	}
	selectFile := func(path string) {
		selectedSig.Set(path)
		if p.OnSelectedChange != nil {
			p.OnSelectedChange(path)
		}
	}

	studio := t.Style == tokens.Studio
	card := s.Of(
		t.CardStyle(), s.Width(440), s.FontSize(13), s.Font(t.Sans),
		s.TextColor(t.FG), s.Gap(0),
	)
	if studio {
		card = s.Of(card, s.Padding(0), s.Overflow(s.Clip))
	}
	root := ui.Column().Style(card)
	body := s.Of(s.Width(s.Fill), s.Gap(t.Space2), s.Padding(t.Space4, t.Space4, t.Space2, t.Space4))
	if studio {
		body = s.Of(s.Width(s.Fill), s.Gap(t.Space2), s.Padding(t.Space4, t.Space4, 0, t.Space4))
	}
	root.Children(func() {
		ui.Column().Style(body).Children(func() {
			head := s.Of(s.Width(s.Fill), s.Align(s.Center), s.Gap(t.Space1))
			if !studio {
				head = s.Of(head, s.Padding(0, 0, t.Space4, 0),
					s.BorderWidth(0, 0, 1, 0), s.BorderColor(alpha(t.Line, 0.5)))
			}
			ui.Row().Style(head).Children(func() {
				ui.Row().Style(s.Of(
					s.Grow(1), s.Height(32), s.Align(s.Center), s.Gap(t.Space2),
					s.Padding(0, 10), s.Radius(t.RadiusField),
					s.Background(t.Surface), s.TextColor(t.Muted),
					s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.FieldLine, 0.5)}),
				)).Children(func() {
					ui.Icon(icon("search", studio)).Style(s.Width(16), s.Height(16))
					placeholder := p.Placeholder
					if placeholder == "" {
						placeholder = "Filter files"
					}
					ui.TextInputBase(querySig).Placeholder(placeholder).Label("Filter files").OnChange(queryChanged).Style(s.Of(
						s.Grow(1), s.Height(30), s.FontSize(13), s.TextColor(t.FG),
						s.Padding(0), s.Background(s.Transparent),
					))
				})
				onlyChanged(t, studio, onlySig, func(v bool) {
					if p.OnOnlyChangedChange != nil {
						p.OnOnlyChangedChange(v)
					}
				})
			})

			ui.Dynamic(func() {
				rows := rowsOf()
				if len(rows) == 0 {
					emptyState(t, studio, querySig)
					return
				}
				treeStyle := s.Of(s.Width(s.Fill), s.Gap(0), s.MaxHeight(330), s.Overflow(s.Scroll))
				ui.Column().Style(treeStyle).Role(ui.RoleTree).Label("Files").Children(func() {
					ui.For(rows, func(r row) string { return r.Path }, func(r row) {
						treeRow(t, r, studio, open, selectFile)
					})
				})
			})
		})

		foot := s.Of(
			s.Width(s.Fill), s.Padding(t.Space4, 0, t.Space4, 0),
			s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)),
		)
		if studio {
			foot = s.Of(
				s.Width(s.Fill), s.Padding(16, t.Space4),
				s.Background(lane1tokens.Strip(t)),
				s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line),
				s.Radius(0, 0, t.RadiusCard, t.RadiusCard),
			)
		}
		ui.Row().Style(foot).Children(func() {
			ui.Text(func() string {
				if onlySig.Get() {
					return summary(countChanged(p.Tree))
				}
				return selectedSig.Get()
			}).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(12), s.FixedLineHeight(18), s.TextColor(t.Muted),
				s.MaxLines(1), s.NoWrap(true), s.Grow(1),
			))
		})
	})
	return root
}

func onlyChanged(t tokens.Theme, studio bool, on *ui.Signal[bool], change func(bool)) {
	el := ui.ToggleBase(on).Label("Only changed")
	first := true
	ui.Watch(on.Get, func(v, _ bool) {
		if first {
			first = false
			return
		}
		change(v)
	})
	el.Style(s.Of(
		s.Width(28), s.Height(28), s.Align(s.Center), s.Justify(s.Center),
		s.Radius(t.RadiusSm), s.NoShrink(true), s.Cursor(s.CursorPointer),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		s.Hover(s.Background(t.Row), s.TextColor(t.FG)),
	)).Style(s.Dynamic(func() s.Attr {
		if on.Get() {
			if studio {
				return s.Of(s.Background(t.Hover), s.TextColor(t.FG))
			}
			return s.Of(s.Background(t.AccentBG), s.TextColor(t.AccentFG))
		}
		return s.Of(s.Background(s.Transparent), s.TextColor(t.FG2))
	})).Children(func() {
		ui.Icon(icon("filter", studio)).Style(s.Width(16), s.Height(16))
	})
}

func treeRow(t tokens.Theme, r row, studio bool, open func(string), selectFile func(string)) {
	st := s.Of(
		s.Width(s.Fill), s.Height(30), s.Align(s.Center), s.Gap(6),
		s.Padding(0, t.Space2, 0, 9+float32(r.Depth)*14),
		s.Radius(t.RadiusSm), s.FontSize(13), s.TextColor(t.FG2),
		s.Cursor(s.CursorPointer),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		s.Hover(s.Background(t.Row), s.TextColor(t.FG)),
	)
	if studio {
		st = s.Of(st, s.Radius(10), s.Checked(s.Background(t.Hover), s.TextColor(t.FG)))
	} else {
		st = s.Of(st, s.Checked(s.Background(t.AccentBG), s.TextColor(t.FG)))
	}
	if r.Selected {
		if studio {
			st = s.Of(st, s.Background(t.Hover), s.TextColor(t.FG))
		} else {
			st = s.Of(st, s.Background(t.AccentBG), s.TextColor(t.FG))
		}
	}
	el := ui.ButtonBase()
	el.Label(r.Name)
	el.Style(st)
	el.Role(ui.RoleTreeItem).Level(r.Depth + 1)
	el.OnClick(func() {
		if r.Folder {
			open(r.Path)
			return
		}
		selectFile(r.Path)
	})
	if r.Folder {
		el.Expanded(r.Open)
	} else {
		el.Selected(r.Selected)
	}
	el.Children(func() {
		ui.Box().Style(s.Of(s.Width(14), s.Align(s.Center), s.Justify(s.Center), s.TextColor(t.Muted))).Children(func() {
			if r.Folder {
				ui.Icon(icon("chevron", studio)).Style(s.Of(
					s.Width(14), s.Height(14),
					s.Dynamic(func() s.Attr {
						if r.Open {
							return s.Rotate(90)
						}
						return s.Attr{}
					}),
				))
			}
		})
		ui.Box().Style(s.Of(s.Width(16), s.Height(16), s.Align(s.Center), s.Justify(s.Center), s.TextColor(t.Muted))).Children(func() {
			name := "file"
			if r.Folder {
				name = "folder"
			} else {
				name = iconFor(r.Name)
			}
			ui.Icon(icon(name, studio)).Style(s.Width(16), s.Height(16))
		})
		nameColor := t.FG2
		strike := false
		if r.Status == Deleted {
			nameColor = t.Muted
			strike = true
		}
		if r.Selected {
			nameColor = t.FG
		}
		ui.Text(r.Name).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.Grow(1), s.FontSize(13), s.MaxLines(1), s.NoWrap(true),
			s.TextColor(nameColor), s.Strikethrough(strike),
		))
		if r.Status != "" {
			color := t.Warn
			switch r.Status {
			case Added:
				color = t.OK
			case Deleted:
				color = t.Bad
			}
			ui.Text(string(r.Status)).Label(words[r.Status]).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
				s.Width(14), s.FontSize(11), s.FontWeight(t.WeightMedium),
				s.TextColor(color), s.MaxLines(1),
			))
		} else if r.Folder && r.Changed {
			ui.Row().Style(s.Of(s.Width(14), s.Justify(s.End))).Children(func() {
				ui.Box().Style(s.Of(s.Width(6), s.Height(6), s.Radius(t.RadiusPill), s.Background(t.AccentMark)))
			})
		} else {
			ui.Box().Style(s.Of(s.Width(14)))
		}
	})
}

func emptyState(t tokens.Theme, studio bool, query *ui.Signal[string]) {
	ui.Column().Style(s.Of(s.Width(s.Fill), s.Align(s.Center), s.Justify(s.Center), s.Gap(4), s.Padding(16, 16, 12, 16))).Children(func() {
		art := s.Of(
			s.Width(136), s.Height(70), s.Position(s.Relative),
			s.Radius(10*t.RK), s.Background(t.Surface),
			t.ShadowAttr(),
		)
		ui.Box().Style(art).Children(func() {
			for i := range 3 {
				ui.Box().Style(s.Of(
					s.Position(s.Absolute), s.Left(14), s.Top(14+float32(i)*16),
					s.Width(10), s.Height(10), s.Radius(3),
					s.Background(t.Chip),
				))
				ui.Box().Style(s.Of(
					s.Position(s.Absolute), s.Left(32), s.Top(16+float32(i)*16),
					s.Width(58), s.Height(6), s.Radius(3),
					s.Background(t.Chip),
				))
			}
		})
		ui.Text("No matching files").Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
			s.FontSize(13.5), s.FixedLineHeight(18), s.TextColor(t.FG),
		))
		ui.Text(func() string {
			return fmt.Sprintf("Nothing in the project is called “%s”.", strings.TrimSpace(query.Get()))
		}).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(12.5), s.TextColor(t.Muted), s.MaxWidth(290), s.MaxLines(2),
		))
		clear := s.Of(
			s.Height(28), s.Padding(0, 14), s.Align(s.Center), s.Justify(s.Center),
			s.Radius(t.RadiusPill), s.FontSize(12.5), s.TextColor(t.FG2),
			s.Background(s.Transparent), s.BorderWidth(1), s.BorderColor(t.Line),
			s.Cursor(s.CursorPointer), s.Hover(s.Background(t.Row)),
		)
		if t.Style == tokens.Blueprint {
			clear = s.Of(clear, s.Radius(0))
		}
		ui.Row().Style(s.Of(s.Padding(12, 0, 0, 0))).Children(func() {
			ui.ButtonBase().Label("Clear filter").OnClick(func() {
				query.Set("")
			}).Style(clear).Children(func() {
				ui.Text("Clear filter").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5))
			})
		})
	})
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }
