// Package websearch is the native port of DesignMe's WebSearch: the agent's
// searches as a trail, the pages it read or skipped, and the answer with
// numbered sources.
package websearch

import (
	"fmt"
	"regexp"
	"strconv"
	"strings"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/lane3glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// PageStatus is what happened to a search result, as upstream WebPage.status.
type PageStatus string

const (
	Reading PageStatus = "reading"
	Read    PageStatus = "read"
	Skimmed PageStatus = "skimmed"
	Paywall PageStatus = "paywall"
	Blocked PageStatus = "blocked"
	Timeout PageStatus = "timeout"
)

// QueryStatus is a search still running or done.
type QueryStatus string

const (
	Searching QueryStatus = "searching"
	QueryDone QueryStatus = "done"
)

// WebPage is one result the agent opened or skipped.
type WebPage struct {
	Title  string
	Domain string
	Date   string
	Status PageStatus
	Cite   int
}

// WebQuery is one search and the pages under it.
type WebQuery struct {
	Key       string
	Query     string
	Status    QueryStatus
	Results   int
	Time      string
	Rewritten bool
	Pages     []WebPage
}

// Live holds values that may change after the view is made. A nil signal
// falls back to the matching static Props field. Live.Queries should be made
// with ui.NewSignalFunc[[]WebQuery](v, nil), since a WebQuery holds a slice.
type Live struct {
	Queries  *ui.Signal[[]WebQuery]
	Done     *ui.Signal[bool]
	Answer   *ui.Signal[string]
	Open     *ui.Signal[bool]
	Expanded *ui.Signal[[]string]
}

// Props is the static configuration of the trail.
type Props struct {
	Queries          []WebQuery
	Done             bool
	Answer           string
	Open             bool
	Expanded         []string
	OnOpenChange     func(bool)
	OnExpandedChange func([]string)
	// Bare leaves off the panel, for a chat stream. Studio keeps its card.
	Bare bool
	// Settled draws a still ring in place of the searching spinner.
	Settled bool
	Live    *Live
}

func (p Props) queriesOf() []WebQuery {
	if p.Live != nil && p.Live.Queries != nil {
		return p.Live.Queries.Get()
	}
	return p.Queries
}

func (p Props) doneOf() bool {
	if p.Live != nil && p.Live.Done != nil {
		return p.Live.Done.Get()
	}
	return p.Done
}

func (p Props) answerOf() string {
	if p.Live != nil && p.Live.Answer != nil {
		return p.Live.Answer.Get()
	}
	return p.Answer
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

func contains(list []string, key string) bool {
	for _, k := range list {
		if k == key {
			return true
		}
	}
	return false
}

func hasReading(q WebQuery) bool {
	for _, p := range q.Pages {
		if p.Status == Reading {
			return true
		}
	}
	return false
}

func readCount(qs []WebQuery) int {
	n := 0
	for _, q := range qs {
		for _, p := range q.Pages {
			if p.Status == Read || p.Status == Skimmed {
				n++
			}
		}
	}
	return n
}

func sitesOf(qs []WebQuery) []string {
	var out []string
	seen := map[string]bool{}
	for _, q := range qs {
		for _, p := range q.Pages {
			if !seen[p.Domain] {
				seen[p.Domain] = true
				out = append(out, p.Domain)
			}
		}
	}
	return out
}

func pagesOf(qs []WebQuery) []WebPage {
	var out []WebPage
	for _, q := range qs {
		out = append(out, q.Pages...)
	}
	return out
}

func citedPage(qs []WebQuery, n int) (WebPage, bool) {
	for _, p := range pagesOf(qs) {
		if p.Cite == n {
			return p, true
		}
	}
	return WebPage{}, false
}

func line(qs []WebQuery, done bool) string {
	if done {
		return strconv.Itoa(len(qs)) + " searches, " + strconv.Itoa(readCount(qs)) + " pages read"
	}
	reading := 0
	for _, q := range qs {
		for _, p := range q.Pages {
			if p.Status == Reading {
				reading++
			}
		}
	}
	if reading > 0 {
		return "Reading the pages"
	}
	return "Searching the web"
}

func statusText(st PageStatus) (string, bool) {
	switch st {
	case Reading:
		return "Reading", false
	case Read:
		return "Read", false
	case Skimmed:
		return "Skimmed", false
	case Paywall:
		return "Skipped: paywall", true
	case Blocked:
		return "Skipped: blocked", true
	case Timeout:
		return "Skipped: timeout", true
	}
	return "Read", false
}

func initial(domain string) string {
	if domain == "" {
		return "•"
	}
	return strings.ToUpper(domain[:1])
}

// New builds the trail. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	open := p.Open || !p.Done
	openSig := ui.NewSignal(open)
	if p.Live != nil && p.Live.Open != nil {
		openSig = p.Live.Open
	}
	expandedList := append([]string(nil), p.Expanded...)
	for _, q := range p.Queries {
		if len(q.Pages) > 0 && hasReading(q) && !contains(expandedList, q.Key) {
			expandedList = append(expandedList, q.Key)
		}
	}
	expSig := ui.NewSignalFunc(expandedList, sameStrings)
	if p.Live != nil && p.Live.Expanded != nil {
		expSig = p.Live.Expanded
	}
	hot := ui.NewSignal(0)
	studio := t.Style == tokens.Studio

	if p.Live == nil || p.Live.Open == nil {
		wasDone := p.Done
		ui.Watch(p.doneOf, func(v, _ bool) {
			if v && !wasDone {
				openSig.Set(false)
				if p.OnOpenChange != nil {
					p.OnOpenChange(false)
				}
			}
			wasDone = v
		})
	}

	root := ui.Box().Style(s.Of(s.Width(440), s.Padding(6), tokens.Font(t, t.WeightRegular), s.FontSize(13), s.TextColor(t.FG)))
	if !p.Bare || studio {
		root.Style(t.CardStyle())
		if studio {
			root.Style(s.Padding(0), s.Overflow(s.Clip))
		}
	}

	root.Children(func() {
		ui.Dynamic(func() { header(t, p, openSig, hot) })
		ui.Dynamic(func() { trail(t, p, openSig, expSig, hot) })
		ui.Dynamic(func() { answer(t, p, hot) })
	})
	return root
}

func header(t tokens.Theme, p Props, openSig *ui.Signal[bool], hot *ui.Signal[int]) {
	qs := p.queriesOf()
	done := p.doneOf()
	lineText := line(qs, done)
	studio := t.Style == tokens.Studio

	headerStyle := s.Of(
		s.Width(s.Fill), s.Height(30), s.Align(s.Center), s.Gap(10), s.Padding(0, 10),
		s.Radius(t.RadiusIn), s.TextColor(t.FG),
		s.Hover(s.Background(t.Row)),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
	)
	if studio {
		headerStyle = s.Of(
			s.Width(s.Fill), s.MinHeight(44), s.Align(s.Center), s.Gap(t.Space3),
			s.Padding(0, 23, 0, 16), s.Radius(0), s.TextColor(t.FG),
		)
	}
	btn := ui.ButtonBase().Label(lineText).Expanded(openSig).OnClick(func() {
		v := !openSig.Peek()
		openSig.Set(v)
		if p.OnOpenChange != nil {
			p.OnOpenChange(v)
		}
	}).Style(headerStyle)
	btn.Children(func() {
		// the mark: a spinner while it runs, the globe once done
		markStyle := s.Of(s.Width(20), s.Height(20), s.NoShrink(true), s.Align(s.Center), s.Justify(s.Center), s.TextColor(t.FG2))
		if studio {
			markStyle = s.Of(markStyle, s.Width(28), s.Height(28), s.Radius(7*t.RK), s.Background(t.Chip), s.BorderWidth(1), s.BorderColor(t.Hair))
		}
		ui.Box().Style(markStyle).Children(func() {
			if done {
				ui.Icon(localSvg("globe", t.Style == tokens.Studio)).Style(s.Width(13), s.Height(13))
			} else if p.Settled {
				ui.Box().Style(s.Of(s.Width(11), s.Height(11), s.Radius(t.RadiusPill), s.BorderWidth(2), s.BorderColor(t.FG2)))
			} else {
				ui.Spinner().Style(s.Width(11), s.Height(11), s.TextColor(t.FG2))
			}
		})
		ui.Text(lineText).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.Grow(1), s.MinWidth(0), s.NoWrap(true), s.MaxLines(1), s.FontSize(13.5)))
		sites := sitesOf(qs)
		ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(2))).Children(func() {
			for i, site := range sites {
				if i == 4 {
					break
				}
				site := site
				highlight := s.Dynamic(func() s.Attr {
					hp, ok := citedPage(qs, hot.Get())
					if ok && hp.Domain == site {
						return s.Of(s.Background(t.FG2), s.TextColor(t.Surface))
					}
					return s.Of(s.Background(t.Chip), s.TextColor(t.FG2))
				})
				ui.Box().Style(s.Of(
					s.Width(20), s.Height(20), s.Radius(t.RadiusPill), s.Align(s.Center), s.Justify(s.Center),
					s.FontSize(10.5), s.NoShrink(true), highlight,
				)).Children(func() {
					ui.Text(initial(site)).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(10.5))
				})
			}
			if len(sites) > 4 {
				ui.Box().Style(s.Of(
					s.Width(20), s.Height(20), s.Radius(t.RadiusPill), s.Align(s.Center), s.Justify(s.Center),
					s.Background(t.Surface), s.TextColor(t.Muted), s.BorderWidth(1), s.BorderColor(t.Line), s.FontSize(10),
				)).Children(func() {
					ui.Text("+" + strconv.Itoa(len(sites)-4)).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(10))
				})
			}
		})
		ui.Icon(lane3glyphs.Get("chev-d", t.Style == tokens.Studio)).Style(s.Of(
			s.Width(12), s.Height(12), s.TextColor(t.Muted),
			s.Dynamic(func() s.Attr {
				if !openSig.Get() {
					return s.Rotate(-90)
				}
				return s.Attr{}
			}),
		))
	})
}

func trail(t tokens.Theme, p Props, openSig *ui.Signal[bool], expSig *ui.Signal[[]string], hot *ui.Signal[int]) {
	if !openSig.Get() {
		return
	}
	qs := p.queriesOf()
	studio := t.Style == tokens.Studio
	listStyle := s.Of(s.Width(s.Fill), s.Padding(0, 0, t.Space1, 0))
	if studio {
		listStyle = s.Of(s.Width(s.Fill), s.Padding(10, t.Space4), s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line))
	}
	ui.Column().Style(listStyle).Children(func() {
		for _, q := range qs {
			q := q
			ui.Dynamic(func() {
				hasPages := len(q.Pages) > 0
				openQ := hasPages && contains(expSig.Get(), q.Key)
				qhStyle := s.Of(
					s.Width(s.Fill), s.MinHeight(32), s.Align(s.Center), s.Gap(10),
					s.Padding(6, 10), s.Radius(10*t.RK), s.Hover(s.Background(t.Row)),
					s.Dynamic(func() s.Attr {
						if !openQ && q.Key == litQuery(qs, hot.Get()) {
							return s.Background(t.Row)
						}
						return s.Attr{}
					}),
					ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
				)
				if studio {
					qhStyle = s.Of(qhStyle, s.Padding(6, 0), s.Radius(7*t.RK), s.Gap(t.Space3))
				}
				label := q.Query
				if q.Status == QueryDone {
					label += ": " + resultText(q) + ", " + q.Time
				}
				qbtn := ui.ButtonBase().Label(label).Expanded(openQ).OnClick(func() {
					if !hasPages {
						return
					}
					next := append([]string(nil), expSig.Peek()...)
					if contains(next, q.Key) {
						kept := next[:0]
						for _, k := range next {
							if k != q.Key {
								kept = append(kept, k)
							}
						}
						next = kept
					} else {
						next = append(next, q.Key)
					}
					expSig.Set(next)
					if p.OnExpandedChange != nil {
						p.OnExpandedChange(next)
					}
				}).Style(qhStyle)
				qbtn.Children(func() {
					ui.Icon(lane3glyphs.Get("search", t.Style == tokens.Studio)).Style(s.Width(13), s.Height(13), s.TextColor(t.Muted))
					ui.Text(q.Query).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.Grow(1), s.MinWidth(0), s.NoWrap(true), s.MaxLines(1)))
					text, warn := resultText(q), false
					if q.Status == QueryDone && q.Results == 0 {
						warn = true
					}
					col := t.Muted
					if warn {
						col = t.Warn
					}
					ui.Text(text).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(col), s.NoShrink(true))
					if q.Status == QueryDone && q.Time != "" {
						ui.Text(q.Time).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted), s.NoShrink(true))
					}
					if hasPages {
						ui.Icon(lane3glyphs.Get("chev-r", t.Style == tokens.Studio)).Style(s.Of(
							s.Width(12), s.Height(12), s.TextColor(t.Muted),
							s.Dynamic(func() s.Attr {
								if openQ {
									return s.Rotate(90)
								}
								return s.Attr{}
							}),
						))
					}
				})
				if q.Rewritten {
					ui.Row().Style(s.Of(s.MinHeight(32), s.Align(s.Center), s.Gap(10), s.Padding(0, 10), s.FontSize(12), s.TextColor(t.Muted))).Children(func() {
						ui.Icon(glyphs.Get("refresh", t.Style == tokens.Studio)).Style(s.Width(12), s.Height(12)).Style(s.Margin(0, 4))
						ui.Text("Asked again in other words").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted))
					})
				}
				if openQ {
					ui.Column().Style(s.Of(s.Width(s.Fill), s.Padding(2, 0, t.Space1, 0))).Role(ui.RoleList).Label(q.Query + " results").Children(func() {
						for _, page := range q.Pages {
							pageView(t, page, hot)
						}
					})
				}
			})
		}
	})
}

func resultText(q WebQuery) string {
	if q.Status == Searching {
		return "Searching"
	}
	if q.Results <= 0 {
		return "No results"
	}
	return strconv.Itoa(q.Results) + " results"
}

func litQuery(qs []WebQuery, n int) string {
	if n <= 0 {
		return ""
	}
	for _, q := range qs {
		for _, p := range q.Pages {
			if p.Cite == n {
				return q.Key
			}
		}
	}
	return ""
}

func pageView(t tokens.Theme, p WebPage, hot *ui.Signal[int]) {
	text, warn := statusText(p.Status)
	label := p.Title + ", " + p.Domain
	if p.Date != "" {
		label += ", " + p.Date
	}
	label += ": " + text
	st := s.Of(
		s.Width(s.Fill), s.MinHeight(31), s.Align(s.Center), s.Gap(10),
		s.Padding(5, 10), s.Radius(9*t.RK), s.Hover(s.Background(t.Row)),
		s.Dynamic(func() s.Attr {
			if hot.Get() > 0 && p.Cite == hot.Get() {
				return s.Background(t.Row)
			}
			return s.Attr{}
		}),
	)
	row := ui.Row().Style(st).Role(ui.RoleListItem).Label(label).Focusable()
	row.Children(func() {
		ui.Box().Style(s.Of(
			s.Width(20), s.Height(20), s.NoShrink(true), s.Radius(6*t.RK), s.Align(s.Center), s.Justify(s.Center),
			s.Background(t.Chip), s.TextColor(t.FG2),
		)).Children(func() {
			ui.Text(initial(p.Domain)).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(10.5))
		})
		ui.Column().Style(s.Of(s.Grow(1), s.MinWidth(0), s.Gap(0))).Children(func() {
			titleColor := t.FG
			if p.Status == Paywall || p.Status == Blocked || p.Status == Timeout {
				titleColor = t.Muted
			}
			ui.Text(p.Title).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12.5), s.TextColor(titleColor), s.NoWrap(true), s.MaxLines(1)))
			detail := p.Domain
			if p.Date != "" {
				detail += " · " + p.Date
			}
			ui.Text(detail).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(11.5), s.TextColor(t.Muted), s.NoWrap(true), s.MaxLines(1)))
		})
		tagBg, tagFG := t.Chip, t.FG2
		if warn {
			tagBg, tagFG = t.WarnBg, t.Warn
		}
		ui.Row().Style(s.Of(
			s.Height(20), s.Align(s.Center), s.Gap(5), s.Padding(0, 7), s.Radius(t.RadiusTag),
			s.Background(tagBg), s.TextColor(tagFG), s.FontSize(11.5), s.NoShrink(true),
		)).Children(func() {
			if p.Status == Reading {
				ui.Spinner().Style(s.Width(9), s.Height(9), s.TextColor(tagFG))
			}
			ui.Text(text).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(11.5))
		})
	})
}

var citePattern = regexp.MustCompile(`\[(\d+)\]`)

func answer(t tokens.Theme, p Props, hot *ui.Signal[int]) {
	text := p.answerOf()
	if text == "" {
		return
	}
	qs := p.queriesOf()
	style := s.Of(
		s.Width(s.Fill), s.Padding(t.Space2, 10, 6, 10),
		tokens.Font(t, t.WeightRegular), s.FontSize(13.5), s.LineHeight(1.6), s.TextColor(t.FG),
	)
	if t.Style == tokens.Studio {
		style = s.Of(style, s.Padding(t.Space4), s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line))
	}
	ui.Box().Style(style).Children(func() {
		ui.RichText(func() {
			last := 0
			for _, m := range citePattern.FindAllStringSubmatchIndex(text, -1) {
				if m[0] > last {
					ui.Text(text[last:m[0]]).Style(tokens.Font(t, t.WeightRegular))
				}
				n, _ := strconv.Atoi(text[m[2]:m[3]])
				citation(t, qs, n, hot)
				last = m[1]
			}
			if last < len(text) {
				ui.Text(text[last:]).Style(tokens.Font(t, t.WeightRegular))
			}
		}).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13.5), s.LineHeight(1.6), s.TextColor(t.FG))
	})
}

func citation(t tokens.Theme, qs []WebQuery, n int, hot *ui.Signal[int]) {
	label := fmt.Sprintf("Source %d", n)
	if p, ok := citedPage(qs, n); ok {
		label = fmt.Sprintf("Source %d: %s, %s", n, p.Title, p.Domain)
	}
	btn := ui.ButtonBase().Label(label).OnHover(func(in bool) {
		if in {
			hot.Set(n)
			return
		}
		if hot.Peek() == n {
			hot.Set(0)
		}
	}).Style(s.Of(
		s.Width(18), s.Height(18), s.Padding(0), s.Radius(t.RadiusPill),
		s.FontSize(11), s.NoShrink(true), s.Align(s.Center), s.Justify(s.Center),
		s.Dynamic(func() s.Attr {
			if hot.Get() == n {
				return s.Of(s.Background(t.FG2), s.TextColor(t.Surface))
			}
			return s.Of(s.Background(t.Chip), s.TextColor(t.FG2))
		}),
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
	))
	btn.Children(func() {
		ui.Text(strconv.Itoa(n)).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(11))
	})
}
