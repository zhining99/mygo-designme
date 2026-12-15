// Package searchinput is the native port of DesignMe's SearchInput: a search
// field that opens a list of recent searches, @-source filters, matching
// results and an answer from the agent.
package searchinput

import (
	"strings"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Item is something the box can find, as SearchInputItem upstream.
type Item struct {
	Icon   string
	Label  string
	Source string
}

// Source is a @ filter, as SearchInputSource upstream.
type Source struct {
	Key   string
	Label string
	Icon  string
}

// Live holds values that change after the view is made. A nil signal falls
// back to the static Props field.
type Live struct {
	Value     *ui.Signal[string]
	Scope     *ui.Signal[string]
	Open      *ui.Signal[bool]
	Answer    *ui.Signal[string]
	Highlight *ui.Signal[int]
}

// Props mirrors the public props of the upstream React component.
type Props struct {
	Items         []Item
	Sources       []Source
	Recent        []string
	Value         string
	DefaultValue  string
	Scope         string
	Open          bool
	DefaultOpen   bool
	Answer        string
	Filter        func(item Item, search string) bool
	OnSelect      func(Item)
	OnSubmit      func(search, scope string)
	OnValueChange func(string)
	OnScopeChange func(string)
	OnOpenChange  func(bool)

	Placeholder  string
	Shortcut     string
	ResultsLabel string
	EmptyLabel   string
	Live         *Live
}

type rowKind uint8

const (
	recentRow rowKind = iota
	sourceRow
	itemRow
)

type row struct {
	kind   rowKind
	search string
	source Source
	item   Item
}

type mode uint8

const (
	recentMode mode = iota
	sourceMode
	resultsMode
)

var stop = map[string]bool{"why": true, "did": true, "the": true, "how": true, "what": true, "does": true}

// wordsOf is upstream's /[^a-z0-9.]+/ split with its stop-word filter.
func wordsOf(v string) []string {
	var out []string
	var b strings.Builder
	flush := func() {
		w := b.String()
		if len(w) > 2 && !stop[w] {
			out = append(out, w)
		}
		b.Reset()
	}
	for _, r := range strings.ToLower(v) {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') || r == '.' {
			b.WriteRune(r)
		} else {
			flush()
		}
	}
	flush()
	return out
}

func matchAny(it Item, search string) bool {
	l := strings.ToLower(it.Label)
	if search == "" || strings.Contains(l, strings.ToLower(search)) {
		return true
	}
	for _, w := range wordsOf(search) {
		if strings.Contains(l, w) {
			return true
		}
	}
	return false
}

// rows returns the rows to show, the word to mark, the mode, and the list's
// head label.
func (p Props) rows(value, scope string) ([]row, string, mode, string) {
	v := strings.TrimSpace(value)
	at, atMode := "", false
	if len(p.Sources) > 0 {
		if i := strings.LastIndex(v, "@"); i >= 0 {
			tail := v[i+1:]
			word := true
			for _, r := range tail {
				if (r < 'a' || r > 'z') && (r < 'A' || r > 'Z') && (r < '0' || r > '9') && r != '_' {
					word = false
					break
				}
			}
			at, atMode = strings.ToLower(tail), word
		}
	}
	if atMode {
		var out []row
		for _, src := range p.Sources {
			if strings.HasPrefix(strings.ToLower(src.Key), at) {
				out = append(out, row{kind: sourceRow, source: src})
			}
		}
		return out, "", sourceMode, "Filter by source"
	}
	if v == "" && scope == "" {
		var out []row
		for _, q := range p.Recent {
			out = append(out, row{kind: recentRow, search: q})
		}
		return out, "", recentMode, "Recent"
	}

	match := p.Filter
	if match == nil {
		match = matchAny
	}
	var found []Item
	for _, it := range p.Items {
		if (scope == "" || it.Source == scope) && match(it, v) {
			found = append(found, it)
		}
	}
	word := v
	for _, w := range wordsOf(v) {
		for _, it := range found {
			if strings.Contains(strings.ToLower(it.Label), w) {
				word = w
				break
			}
		}
		if word == w {
			break
		}
	}
	var out []row
	for _, it := range found {
		out = append(out, row{kind: itemRow, item: it})
	}
	head := p.ResultsLabel
	if len(out) == 0 {
		head = p.EmptyLabel
	}
	return out, word, resultsMode, head
}

func rowKey(r row) string {
	switch r.kind {
	case itemRow:
		return "i:" + r.item.Label + "|" + r.item.Source
	case recentRow:
		return "r:" + r.search
	default:
		return "s:" + r.source.Key
	}
}

var (
	searchSVG = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="6.8" cy="6.8" r="4.3"/><path d="M10 10 13.5 13.5"/></svg>`))
	sparkSVG  = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M8 1.5 9.35 6.65 14.5 8 9.35 9.35 8 14.5 6.65 9.35 1.5 8 6.65 6.65Z"/></svg>`))
	codeSVG   = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="5.5 4 2.5 8 5.5 12"/><polyline points="10.5 4 13.5 8 10.5 12"/></svg>`))
)

func iconFor(name string, thin bool) *ui.SVG {
	switch name {
	case "search":
		return searchSVG
	case "spark":
		return sparkSVG
	case "code":
		return codeSVG
	case "figma":
		return glyphs.Get("frame", thin)
	case "file-text":
		return glyphs.Get("file", thin)
	case "history":
		return glyphs.Get("clock", thin)
	case "x":
		return glyphs.Get("x", thin)
	default:
		return glyphs.Get("file", thin)
	}
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func fieldRadius(t tokens.Theme) float32 { return t.RadiusField }

func rowRadius(t tokens.Theme) float32 {
	if t.Style == tokens.Studio {
		return fieldRadius(t) - 6
	}
	return fieldRadius(t) - 4
}

func chipRadius(t tokens.Theme) float32 {
	if t.Style == tokens.Studio {
		return 8
	}
	return t.RadiusTag
}

func stripColor(t tokens.Theme) s.Color {
	if t.Mode == tokens.Dark {
		return s.Hex("#181818")
	}
	return s.Hex("#fafafa")
}

func accentMark(t tokens.Theme) s.Color {
	if t.Style == tokens.Studio {
		return t.Muted
	}
	return t.AccentMark
}

// New builds the field and its list. It runs once; later changes arrive
// through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Placeholder == "" {
		p.Placeholder = "Search frames, files and docs"
	}
	if p.Shortcut == "" {
		p.Shortcut = "⌘K"
	}
	if p.ResultsLabel == "" {
		p.ResultsLabel = "Results"
	}
	if p.EmptyLabel == "" {
		p.EmptyLabel = "No matches. Press Enter to ask the agent"
	}
	initial := p.Value
	if initial == "" {
		initial = p.DefaultValue
	}
	valueSig := ui.NewSignal(initial)
	if p.Live != nil && p.Live.Value != nil {
		valueSig = p.Live.Value
	}
	scopeSig := ui.NewSignal(p.Scope)
	if p.Live != nil && p.Live.Scope != nil {
		scopeSig = p.Live.Scope
	}
	openSig := ui.NewSignal(p.Open || p.DefaultOpen)
	if p.Live != nil && p.Live.Open != nil {
		openSig = p.Live.Open
	}
	answerSig := ui.NewSignal(p.Answer)
	if p.Live != nil && p.Live.Answer != nil {
		answerSig = p.Live.Answer
	}
	hiSig := ui.NewSignal(-1)
	if p.Live != nil && p.Live.Highlight != nil {
		hiSig = p.Live.Highlight
	}
	focused := ui.NewSignal(false)

	valueOf, scopeOf, openOf := valueSig.Get, scopeSig.Get, openSig.Get
	answerOf, hiOf := answerSig.Get, hiSig.Get

	rowsOf := func() []row {
		r, _, _, _ := p.rows(valueOf(), scopeOf())
		return r
	}
	setOpen := func(v bool) {
		if openSig.Peek() != v {
			openSig.Set(v)
			if p.OnOpenChange != nil {
				p.OnOpenChange(v)
			}
		}
	}
	setScope := func(v string) {
		if scopeSig.Peek() != v {
			scopeSig.Set(v)
			if p.OnScopeChange != nil {
				p.OnScopeChange(v)
			}
		}
	}
	setValue := func(v string) {
		if valueSig.Peek() != v {
			valueSig.Set(v)
			hiSig.Set(-1)
			if p.OnValueChange != nil {
				p.OnValueChange(v)
			}
		}
	}
	selectRow := func(r row) {
		switch r.kind {
		case itemRow:
			if p.OnSelect != nil {
				p.OnSelect(r.item)
			}
		case recentRow:
			setValue(r.search)
			setOpen(true)
		case sourceRow:
			v := valueOf()
			if i := strings.LastIndex(v, "@"); i >= 0 {
				v = strings.TrimSpace(v[:i])
			}
			setValue(v)
			setScope(r.source.Label)
			setOpen(true)
		}
		hiSig.Set(-1)
	}
	submit := func() {
		if p.OnSubmit != nil {
			p.OnSubmit(strings.TrimSpace(valueOf()), scopeOf())
		}
	}
	keyAt := func() string {
		r := rowsOf()
		h := hiOf()
		if h < 0 || h >= len(r) {
			return ""
		}
		return rowKey(r[h])
	}

	root := ui.Box().Style(s.Of(
		s.Position(s.Relative), s.Width(320),
		tokens.Font(t, t.WeightRegular), s.FontSize(14), s.TextColor(t.FG),
	)).Label("Search input")

	shown := func() bool {
		if !openOf() {
			return false
		}
		_, _, m, _ := p.rows(valueOf(), scopeOf())
		return !(m == recentMode && len(rowsOf()) == 0)
	}

	root.Children(func() {
		field := ui.Box().Style(s.Of(
			s.Height(t.FieldH), s.Background(t.Surface), s.Radius(fieldRadius(t)),
			s.BorderWidth(1), ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
			s.Dynamic(func() s.Attr {
				if focused.Get() {
					return s.BorderColor(alpha(t.FieldLineStrong, 0.5))
				}
				return s.BorderColor(alpha(t.FieldLine, 0.5))
			}),
		))
		field.Children(func() {
			ui.Row().Style(s.Of(
				s.Width(s.Fill), s.Height(s.Fill), s.PaddingX(t.Space3), s.Gap(t.Space2),
				s.Align(s.Center),
			)).Children(func() {
				ui.Icon(iconFor("search", t.Style == tokens.Studio)).Style(s.Of(
					s.Width(12), s.Height(12), s.TextColor(t.Muted),
				))
				ui.Show(func() bool { return scopeOf() != "" }, func() {
					ui.Row().Style(s.Of(
						s.Height(24), s.Gap(2), s.Padding(0, 2, 0, t.Space2),
						s.Radius(chipRadius(t)), s.Background(t.AccentBG),
						s.TextColor(t.AccentFG), s.Align(s.Center),
						tokens.Font(t, t.WeightMedium), s.FontSize(12),
					)).Children(func() {
						ui.Text(scopeOf).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(12), s.TextColor(t.AccentFG), s.NoWrap(true)))
						ui.ButtonBase().Label("Remove filter").KeepFocus().OnClick(func() { setScope("") }).Style(s.Of(
							s.Width(20), s.Height(20), s.Radius(t.RadiusPill),
							s.Align(s.Center), s.Justify(s.Center), s.Background(s.Transparent),
							s.Hover(s.Background(alpha(t.AccentFG, 0.12))),
						)).Children(func() {
							ui.Icon(iconFor("x", t.Style == tokens.Studio)).Style(s.Of(s.Width(10), s.Height(10), s.TextColor(t.AccentFG)))
						})
					})
				})
				ui.Box().Style(s.Of(s.Grow(1), s.MinWidth(0))).Children(func() {
					input := ui.TextInput(valueSig)
					input.Placeholder(p.Placeholder)
					input.Label("Search")
					input.Role(ui.RoleComboBox).Expanded(openOf)
					input.Style(s.Of(
						s.Width(s.Fill), s.Height(s.Fill), s.MinWidth(0), s.MinHeight(0),
						s.Padding(0), s.BorderWidth(0), s.Background(s.Transparent),
						s.FontSize(13.5), s.TextColor(t.FG), s.PlaceholderColor(t.Muted),
					))
					input.OnFocus(func(in bool) {
						focused.Set(in)
						setOpen(in)
					})
					input.OnChange(func() {
						hiSig.Set(-1)
						setOpen(true)
						if p.OnValueChange != nil {
							p.OnValueChange(valueSig.Peek())
						}
					})
					input.OnTextKey(func(k ui.TextKey) bool {
						switch k.Key {
						case ui.KeyDown, ui.KeyUp:
							setOpen(true)
							r := rowsOf()
							if len(r) == 0 {
								return true
							}
							h := hiOf()
							if h < 0 {
								if k.Key == ui.KeyUp {
									h = len(r) - 1
								} else {
									h = 0
								}
							} else if k.Key == ui.KeyUp {
								h = (h - 1 + len(r)) % len(r)
							} else {
								h = (h + 1) % len(r)
							}
							hiSig.Set(h)
							return true
						case ui.KeyEscape:
							if openOf() {
								setOpen(false)
							} else {
								setValue("")
								setScope("")
							}
							return true
						case ui.KeyBackspace:
							if k.Mods == 0 && valueOf() == "" && scopeOf() != "" {
								setScope("")
								return true
							}
						}
						return false
					})
					input.OnSubmit(func() {
						r := rowsOf()
						if h := hiOf(); openOf() && h >= 0 && h < len(r) {
							selectRow(r[h])
							return
						}
						submit()
					})
				})
				ui.Show(func() bool { return valueOf() == "" && scopeOf() == "" }, func() {
					ui.Text(p.Shortcut).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
						s.Padding(1, 5), s.Radius(t.RadiusTiny), s.Background(t.Chip),
						s.FontSize(11), s.TextColor(t.FG2), s.NoWrap(true),
					))
				})
				ui.Show(func() bool { return valueOf() != "" || scopeOf() != "" }, func() {
					ui.ButtonBase().Label("Clear").KeepFocus().OnClick(func() {
						setValue("")
						setScope("")
						hiSig.Set(-1)
					}).Style(s.Of(
						s.Width(24), s.Height(24), s.Radius(t.RadiusPill),
						s.Align(s.Center), s.Justify(s.Center), s.Background(s.Transparent),
						s.Hover(s.Background(t.Row)),
					)).Children(func() {
						ui.Icon(iconFor("x", t.Style == tokens.Studio)).Style(s.Of(s.Width(12), s.Height(12), s.TextColor(t.Muted)))
					})
				})
			})
		})

		ui.Show(shown, func() {
			ui.Column().Role(ui.RoleListBox).Label("Results").Style(s.Of(
				s.Position(s.Absolute), s.Top(t.FieldH+8), s.Left(0), s.Right(0),
				s.Padding(6), s.Gap(2), s.Background(t.Raised), s.Radius(fieldRadius(t)),
				t.ShadowAttr(), s.Overflow(s.Clip),
			)).Children(func() {
				ui.Show(func() bool { return strings.TrimSpace(answerOf()) != "" }, func() {
					ui.Row().Style(s.Of(
						s.Margin(-6, -6, 6, -6),
						s.Gap(t.Space2), s.Padding(10, 14, 10, 12), s.Align(s.Start),
						s.BorderWidth(0, 0, 1, 0), s.BorderColor(alpha(t.Line, 0.5)),
						s.FontSize(13), s.LineHeight(1.5), s.TextColor(t.FG),
						s.Dynamic(func() s.Attr {
							if t.Style == tokens.Studio {
								return s.Of(s.Background(stripColor(t)), s.BorderColor(t.Line), s.Radius(fieldRadius(t), fieldRadius(t), 0, 0))
							}
							return s.Attr{}
						}),
					)).Children(func() {
						ui.Icon(iconFor("spark", t.Style == tokens.Studio)).Style(s.Of(
							s.Width(12), s.Height(12), s.MarginTop(3), s.TextColor(accentMark(t)),
						))
						ui.Text(answerOf).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
							s.Width(s.Fill), s.FontSize(13), s.LineHeight(1.5), s.TextColor(t.FG),
						))
					})
				})
				ui.Text(func() string {
					_, _, _, head := p.rows(valueOf(), scopeOf())
					return head
				}).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(11.5), s.TextColor(t.Muted),
					s.Padding(8, 8, 4, 10),
				))
				ui.For(rowsOf, rowKey, func(r row) {
					row := r
					name := ""
					switch row.kind {
					case itemRow:
						name = row.item.Label
					case sourceRow:
						name = row.source.Label
					case recentRow:
						name = row.search
					}
					ui.ButtonBase().Label(name).KeepFocus().Role(ui.RoleOption).Selected(func() bool {
						return rowKey(row) == keyAt()
					}).OnClick(func() { selectRow(row) }).Style(s.Of(
						s.Width(s.Fill), s.Gap(t.Space2), s.Align(s.Center), s.Justify(s.Start),
						s.Padding(5.3, t.Space2, 5.3, 10), s.Radius(rowRadius(t)),
						s.Background(s.Transparent), s.Hover(s.Background(t.Row)),
						s.FontSize(13), s.TextColor(t.FG),
						ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
						s.Dynamic(func() s.Attr {
							if rowKey(row) == keyAt() {
								return s.Background(t.Row)
							}
							return s.Attr{}
						}),
					)).Children(func() {
						ic := "file"
						switch row.kind {
						case sourceRow:
							ic = row.source.Icon
						case recentRow:
							ic = "history"
						default:
							ic = row.item.Icon
						}
						ui.Icon(iconFor(ic, t.Style == tokens.Studio)).Style(s.Of(
							s.Width(12), s.Height(12), s.TextColor(t.Muted),
						))
						if row.kind == itemRow {
							ui.Dynamic(func() {
								_, word, _, _ := p.rows(valueOf(), scopeOf())
								marked(row.item.Label, word, t)
							})
							ui.Box().Style(s.Of(s.Grow(1)))
							ui.Text(row.item.Source).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
								s.FontSize(12), s.TextColor(t.Muted), s.NoWrap(true),
							))
						} else {
							ui.Text(name).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
								s.FontSize(13), s.TextColor(t.FG), s.MaxLines(1),
							))
						}
					})
				})
			})
		})
	})
	return root
}

// marked draws the matched part of a result's label in the accent.
func marked(label, word string, t tokens.Theme) {
	at := -1
	if word != "" {
		at = strings.Index(strings.ToLower(label), strings.ToLower(word))
	}
	if at < 0 {
		ui.Text(label).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13), s.TextColor(t.FG), s.MaxLines(1)))
		return
	}
	end := at + len(word)
	ui.RichText(func() {
		if at > 0 {
			ui.Text(label[:at])
		}
		ui.Text(label[at:end]).Style(s.Of(s.FontWeight(t.WeightMedium), s.TextColor(t.AccentFG)))
		if end < len(label) {
			ui.Text(label[end:])
		}
	}).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13), s.TextColor(t.FG), s.MaxLines(1)))
}
