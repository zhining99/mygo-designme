// Package commandpalette is the native port of DesignMe's CommandPalette: one
// box that filters grouped commands as you type, moves the highlight with the
// arrows, runs a command with Enter and hands unmatched text to the agent.
package commandpalette

import (
	"fmt"
	"strings"
	"time"

	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Tone is CommandTone upstream. Studio ignores it and draws every tile grey.
type Tone string

const (
	Blue   Tone = "blue"
	Purple Tone = "purple"
	Green  Tone = "green"
	Orange Tone = "orange"
	Red    Tone = "red"
	Yellow Tone = "yellow"
	Pink   Tone = "pink"
	Teal   Tone = "teal"
)

// Item is one CommandPaletteItem upstream.
type Item struct {
	Group string
	Icon  string
	Label string
	Keys  []string
	Hint  string
	Tone  Tone
}

// Live holds the values that may change after the view is made. Every field
// is optional; a nil signal means the static Props field.
type Live struct {
	Query  *ui.Signal[string]
	Status *ui.Signal[string]
}

// Props is the static configuration of one command palette.
type Props struct {
	Items []Item
	// Query is the text the box starts with.
	Query       string
	Placeholder string
	// Status is the quiet text at the end of the footer, over what ran last.
	Status    string
	AutoFocus bool
	// NoMotion keeps the tile spin and key dips still for static captures.
	NoMotion      bool
	OnQueryChange func(string)
	OnRun         func(Item)
	OnAsk         func(string)
	OnClose       func()
	Live          *Live
}

type highlight struct {
	At  int
	For string
}

// Segment is a run of a label, marked for the current query.
type Segment struct {
	Text string
	Mark bool
}

// row is one rendered row; Header is emitted before the row when the group
// changes.
type row struct {
	Header string
	Item   *Item
	Ask    bool
	Index  int
	Key    string
}

// matches reports whether each letter of q comes in label, in order.
func matches(label, q string) bool {
	l := []rune(strings.ToLower(label))
	at := 0
	for _, ch := range strings.ToLower(q) {
		found := false
		for ; at < len(l); at++ {
			if l[at] == ch {
				at++
				found = true
				break
			}
		}
		if !found {
			return false
		}
	}
	return true
}

// marked follows upstream: the query as one run where the label has it
// together, else the letters it matched in order.
func marked(label, q string) []Segment {
	if q == "" {
		return []Segment{{Text: label}}
	}
	l, lq := []rune(strings.ToLower(label)), []rune(strings.ToLower(q))
	on := make([]bool, len(l))
	at := -1
	for i := 0; i+len(lq) <= len(l); i++ {
		same := true
		for j, ch := range lq {
			if l[i+j] != ch {
				same = false
				break
			}
		}
		if same {
			at = i
			break
		}
	}
	if at >= 0 {
		for i := at; i < at+len(lq); i++ {
			on[i] = true
		}
	} else {
		j := 0
		for _, ch := range lq {
			for ; j < len(l); j++ {
				if l[j] == ch {
					on[j] = true
					j++
					break
				}
			}
		}
	}
	runes := []rune(label)
	out := []Segment{}
	for i, r := range runes {
		if len(out) > 0 && out[len(out)-1].Mark == on[i] {
			out[len(out)-1].Text += string(r)
		} else {
			out = append(out, Segment{Text: string(r), Mark: on[i]})
		}
	}
	return out
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

// tone is the tile's ink and fill of one hue (designme.css:38-39, :83-84).
// Studio draws every tile grey, as upstream does.
func tone(t tokens.Theme, k Tone) (fg, bg s.Color) {
	if t.Style == tokens.Studio {
		return t.FG2, t.Chip
	}
	dark := t.Mode == tokens.Dark
	switch k {
	case Blue:
		if dark {
			return s.Hex("#9ac1fd"), s.Hex("#1b3051")
		}
		return s.Hex("#0963da"), s.Hex("#e0ecfe")
	case Purple:
		if dark {
			return s.Hex("#c0b6fd"), s.Hex("#302a4f")
		}
		return s.Hex("#7314fa"), s.Hex("#eae8fe")
	case Green:
		if dark {
			return s.Hex("#6ad485"), s.Hex("#14391e")
		}
		return s.Hex("#0c7a38"), s.Hex("#d5f5da")
	case Orange:
		if dark {
			return s.Hex("#fdab81"), s.Hex("#472806")
		}
		return s.Hex("#ab4d0a"), s.Hex("#fee6d3")
	case Red:
		if dark {
			return s.Hex("#fda8ab"), s.Hex("#4c2124")
		}
		return s.Hex("#ce1141"), s.Hex("#fee4e4")
	case Yellow:
		if dark {
			return s.Hex("#f5b23a"), s.Hex("#3b2f04")
		}
		return s.Hex("#8c610a"), s.Hex("#f7ebc6")
	case Pink:
		if dark {
			return s.Hex("#fda4cb"), s.Hex("#492134")
		}
		return s.Hex("#c6107e"), s.Hex("#fee3ed")
	case Teal:
		if dark {
			return s.Hex("#21dce2"), s.Hex("#05373c")
		}
		return s.Hex("#0c7679"), s.Hex("#c5f6fb")
	}
	return t.FG2, t.Chip
}

func kbdRadius(t tokens.Theme) float32 {
	if t.Style == tokens.Studio {
		return 4
	}
	return t.RadiusTiny
}

func rootRadius(t tokens.Theme) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	return t.RadiusCard
}

func kbd(t tokens.Theme, text string, fill s.Color) ui.Element {
	return ui.Text(text).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
		s.FontSize(11), s.Padding(1, 5), s.Radius(kbdRadius(t)), s.Background(fill), s.TextColor(t.FG2), s.NoWrap(true),
	))
}

// New builds one palette. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Placeholder == "" {
		p.Placeholder = "Search or ask the agent"
	}
	query := ui.NewSignal(p.Query)
	if p.Live != nil && p.Live.Query != nil {
		query = p.Live.Query
	}
	hi := ui.NewSignal(highlight{})
	ran := ui.NewSignal("")
	busy := ui.NewSignal("")
	pressed := ui.NewSignal("")
	c := ui.Current()

	statusOf := func() string {
		if p.Live != nil && p.Live.Status != nil {
			if v := p.Live.Status.Get(); v != "" {
				return v
			}
		}
		if p.Status != "" {
			return p.Status
		}
		return ran.Get()
	}

	rowsFrom := func(q string, items []Item) []row {
		v := strings.TrimSpace(q)
		out := []row{}
		group := ""
		i := 0
		for _, it := range items {
			if !matches(it.Label, v) {
				continue
			}
			if it.Group != group {
				out = append(out, row{Header: it.Group, Key: "h:" + it.Group})
				group = it.Group
			}
			it := it
			out = append(out, row{Item: &it, Index: i, Key: fmt.Sprintf("r:%d:%s", i, it.Label)})
			i++
		}
		if v != "" {
			if group != "Ask" {
				out = append(out, row{Header: "Ask", Key: "h:Ask"})
			}
			out = append(out, row{Ask: true, Index: i, Key: "r:ask"})
		}
		return out
	}
	rowsOf := func() []row { return rowsFrom(query.Get(), p.Items) }
	rowsPeek := func() []row { return rowsFrom(query.Peek(), p.Items) }
	// active are the rows the arrows move among: the commands and the ask
	// row, not the group headings.
	active := func(rows []row) []row {
		out := make([]row, 0, len(rows))
		for _, r := range rows {
			if r.Header == "" {
				out = append(out, r)
			}
		}
		return out
	}
	atOf := func(rows []row) int {
		h := hi.Peek()
		v := strings.TrimSpace(query.Peek())
		if h.For != v {
			return 0
		}
		if h.At >= len(active(rows)) {
			return max(0, len(active(rows))-1)
		}
		return h.At
	}

	press := func(k string) {
		if p.NoMotion {
			return
		}
		pressed.Set(k)
		c.After(140*time.Millisecond, func() { pressed.Set("") })
	}
	runAt := func(i int) {
		var r row
		found := false
		for _, x := range rowsPeek() {
			if x.Header == "" && x.Index == i {
				r, found = x, true
				break
			}
		}
		if !found {
			return
		}
		said := "Sent to the agent"
		if r.Ask {
			if p.OnAsk != nil {
				p.OnAsk(strings.TrimSpace(query.Peek()))
			}
		} else if r.Item != nil {
			said = "Ran: " + r.Item.Label
			if p.OnRun != nil {
				p.OnRun(*r.Item)
			}
		}
		press("Enter")
		if p.NoMotion {
			ran.Set(said)
			return
		}
		busy.Set(r.Key)
		c.After(650*time.Millisecond, func() {
			busy.Set("")
			ran.Set(said)
		})
	}
	move := func(d int) {
		rows := active(rowsPeek())
		if len(rows) == 0 {
			return
		}
		at := (atOf(rowsPeek()) + d + len(rows)) % len(rows)
		hi.Set(highlight{At: at, For: strings.TrimSpace(query.Peek())})
	}

	studio := t.Style == tokens.Studio
	hairline := alpha(t.Line, 0.5)
	rowRadius := 17 * t.RK
	if studio {
		rowRadius = t.RadiusCard - 8
	}
	tileRadius := 7 * t.RK
	if studio {
		tileRadius = 8
	}
	kbdFill := t.Chip
	if studio {
		kbdFill = t.Surface
	}
	markColor := t.AccentFG
	if studio {
		markColor = t.FG
	}

	buildInput := func() *ui.TextInputElement {
		input := ui.TextInput(query)
		input.Placeholder(p.Placeholder).Label("Command")
		input.Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.Grow(1), s.FontSize(14), s.TextColor(t.FG),
			s.Background(s.Transparent), s.BorderWidth(0), s.Padding(0), s.Height(24),
		))
		input.OnChange(func() {
			if p.OnQueryChange != nil {
				p.OnQueryChange(query.Get())
			}
		})
		input.OnTextKey(func(k ui.TextKey) bool {
			switch k.Key {
			case ui.KeyDown:
				press("ArrowDown")
				move(1)
				return true
			case ui.KeyUp:
				press("ArrowUp")
				move(-1)
				return true
			case ui.KeyEnter:
				runAt(atOf(rowsPeek()))
				return true
			case ui.KeyEscape:
				press("Escape")
				if strings.TrimSpace(query.Peek()) != "" {
					k.SetText("")
					if p.OnQueryChange != nil {
						p.OnQueryChange("")
					}
				} else if p.OnClose != nil {
					p.OnClose()
				}
				return true
			}
			return false
		})
		if p.AutoFocus {
			input.AutoFocus()
		}
		return input
	}

	root := ui.Column().Style(t.CardStyle()).Style(s.Of(
		s.Width(440), s.Font(t.Sans), s.FontSize(13.5), s.TextColor(t.FG),
		s.Overflow(s.Clip), s.Radius(rootRadius(t)),
	)).Role(ui.RoleRegion).Label("Command palette")
	root.Children(func() {
		ui.Row().Style(s.Of(
			s.Align(s.Center), s.Gap(10), s.Padding(9, t.Space4, 9, t.Space4),
			s.BorderWidth(s.Pad(0, 0, 1, 0)), s.BorderColor(hairline),
		)).Children(func() {
			ui.Icon(icon("search", studio)).Style(s.Width(14), s.Height(14), s.Margin(0, 5, 0, 5), s.TextColor(t.Muted))
			buildInput()
			ui.Dynamic(func() {
				fill := kbdFill
				if pressed.Get() == "Escape" {
					fill = t.Press
				}
				kbd(t, "esc", fill)
			})
		})

		ui.Box().Style(s.Of(s.Padding(t.Space2), s.Overflow(s.Scroll), s.Position(s.Relative), s.Dynamic(func() s.Attr {
			rows := rowsOf()
			h := float32(0)
			for _, r := range rows {
				if r.Header != "" {
					h += 29
				} else {
					h += 38
				}
			}
			h += 2 * t.Space2
			limit := float32(236)
			if studio {
				limit = 226
			}
			return s.Of(s.Height(min(h, limit)))
		}))).Children(func() {
			ui.Column().Style(s.Of(s.Width(s.Fill))).Children(func() {
				ui.Dynamic(func() {
					rows := rowsOf()
					at := atOf(rows)
					for _, r := range rows {
						if r.Header != "" {
							ui.Text(r.Header).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
								s.FontSize(11.5), s.Padding(t.Space2, t.Space2, t.Space1, t.Space2), s.TextColor(t.Muted),
							))
							continue
						}
						rowAt := r.Index
						row := r
						selected := rowAt == at
						bg := s.Transparent
						if selected {
							bg = t.Row
						}
						btn := ui.ButtonBase().Label(rowLabel(row)).Style(s.Of(
							s.Width(s.Fill), s.Height(36), s.Margin(1, 0, 1, 0), s.Align(s.Center), s.Gap(10),
							s.Padding(0, t.Space2), s.Radius(rowRadius), s.Background(bg),
							ui.Animate(motion.Transition(t, "glide", ui.Transition{Colors: true})),
						)).OnClick(func() { runAt(rowAt) })
						btn.Children(func() {
							label, bgc := "", t.FG2
							if row.Ask {
								label = "spark"
								bgc = t.Accent
								tfg := t.OnAccent
								if studio {
									bgc = t.Ink
									tfg = t.OnInk
								}
								ui.Box().Style(s.Of(
									s.Width(24), s.Height(24), s.Radius(tileRadius), s.Align(s.Center), s.Justify(s.Center),
									s.Background(bgc), s.TextColor(tfg),
								)).Children(func() {
									ui.Dynamic(func() {
										if busy.Get() == row.Key {
											ui.Spinner().Style(s.Width(11), s.Height(11), s.TextColor(tfg))
											return
										}
										ui.Icon(icon("spark", studio)).Style(s.Width(12), s.Height(12))
									})
								})
							} else {
								label = row.Item.Icon
								var tileBG s.Color
								bgc, tileBG = tone(t, row.Item.Tone)
								ink := bgc
								fill := tileBG
								if studio && selected {
									fill = t.Surface
								}
								ui.Box().Style(s.Of(
									s.Width(24), s.Height(24), s.Radius(tileRadius), s.Align(s.Center), s.Justify(s.Center),
									s.Background(fill), s.TextColor(ink),
								)).Children(func() {
									ui.Dynamic(func() {
										if busy.Get() == row.Key {
											ui.Spinner().Style(s.Width(11), s.Height(11), s.TextColor(ink))
											return
										}
										ui.Icon(icon(label, studio)).Style(s.Width(12), s.Height(12))
									})
								})
							}

							if row.Ask {
								ui.Dynamic(func() {
									q := strings.TrimSpace(query.Get())
									ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(4), s.NoWrap(true), s.MinWidth(0))).Children(func() {
										ui.Text("Ask the agent").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13.5), s.TextColor(t.FG), s.NoWrap(true))
										ui.Text("“"+q+"”").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13.5), s.TextColor(t.FG2), s.NoWrap(true))
									})
								})
								ui.Box().Style(s.Grow(1))
								if selected {
									kbd(t, "↵", kbdFill)
								}
							} else {
								ui.Row().Style(s.Of(s.MinWidth(0), s.NoWrap(true))).Children(func() {
									ui.Dynamic(func() {
										for _, seg := range marked(row.Item.Label, strings.TrimSpace(query.Get())) {
											if seg.Mark {
												ui.Text(seg.Text).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(13.5), s.TextColor(markColor))
											} else {
												ui.Text(seg.Text).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13.5), s.TextColor(t.FG))
											}
										}
									})
								})
								if row.Item.Hint != "" {
									hintColor := t.Muted
									if selected {
										hintColor = t.FG2
									}
									ui.Box().Style(s.Grow(1)).Children(func() {
										ui.Text(row.Item.Hint).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(hintColor), s.NoWrap(true), s.MaxLines(1))
									})
								} else {
									ui.Box().Style(s.Grow(1))
								}
								if len(row.Item.Keys) > 0 {
									ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space1))).Children(func() {
										for _, k := range row.Item.Keys {
											fill := kbdFill
											if selected {
												fill = t.Surface
											}
											kbd(t, k, fill)
										}
									})
								}
							}
						})
					}
				})
			})
			// The list fades its last row at the edge while more rows wait below.
			ui.Show(func() bool {
				h := float32(0)
				for _, r := range rowsOf() {
					if r.Header != "" {
						h += 29
					} else {
						h += 38
					}
				}
				limit := float32(236)
				if studio {
					limit = 226
				}
				return h+2*t.Space2 > limit
			}, func() {
				ui.Box().Style(s.Of(
					s.Position(s.Absolute), s.Left(0), s.Right(0), s.Bottom(0), s.Height(32),
					ui.GradientFill(ui.LinearGradient{Stops: []ui.GradientStop{
						{Color: s.Transparent, At: 0},
						{Color: t.Surface, At: 1},
					}, Angle: 180}),
				)).Role(ui.RoleNone)
			})
		})

		footBG := s.Transparent
		if studio {
			footBG = t.Wash
		}
		ui.Row().Style(s.Of(
			s.Align(s.Center), s.Gap(14), s.Padding(t.Space4), s.MinHeight(51),
			s.BorderWidth(s.Pad(1, 0, 0, 0)), s.BorderColor(hairline), s.Background(footBG),
		)).Children(func() {
			ui.Box().Style(s.Of(s.Grow(1), s.MinWidth(0))).Children(func() {
				ui.Show(func() bool { return statusOf() != "" }, func() {
					ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(6), s.MinWidth(0))).Children(func() {
						ui.Icon(icon("dot", studio)).Style(s.Width(5), s.Height(5), s.TextColor(t.OKMark))
						ui.Text(statusOf).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(11.5), s.TextColor(t.FG2), s.NoWrap(true), s.MaxLines(1))
					})
				})
			})
			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(6))).Children(func() {
				ui.Dynamic(func() {
					up := kbdFill
					if pressed.Get() == "ArrowUp" {
						up = t.Press
					}
					kbd(t, "↑", up)
				})
				ui.Dynamic(func() {
					down := kbdFill
					if pressed.Get() == "ArrowDown" {
						down = t.Press
					}
					kbd(t, "↓", down)
				})
				ui.Text("move").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(11.5), s.TextColor(t.Muted))
			})
			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space1))).Children(func() {
				ui.Dynamic(func() {
					fill := kbdFill
					if pressed.Get() == "Enter" {
						fill = t.Press
					}
					kbd(t, "↵", fill)
				})
				ui.Text("run").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(11.5), s.TextColor(t.Muted))
			})
		})
	})
	return root
}

// rowLabel is the accessible name of a row, as upstream's button text.
func rowLabel(r row) string {
	if r.Ask {
		return "Ask the agent"
	}
	if r.Item != nil {
		return r.Item.Label
	}
	return ""
}
