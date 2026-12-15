// Package permissiongate is the native port of DesignMe's PermissionGate:
// the card an agent shows before it touches something new. A person ticks
// scopes, picks how long the permission lasts, then allows or declines.
package permissiongate

import (
	"strconv"
	"strings"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/lane1icons"
	"github.com/czn574775237/mygo-designme/internal/lane1tokens"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Scope is one thing the agent asks permission for.
type Scope struct {
	Key, Label, Detail, Risk, RiskDetail string
}

// Status is upstream's PermissionStatus.
type Status string

const (
	Asking   Status = "asking"
	Allowed  Status = "allowed"
	Declined Status = "declined"
)

// Live holds the values that may change after the view is made.
type Live struct {
	Value    *ui.Signal[[]string]
	Duration *ui.Signal[string]
	Status   *ui.Signal[Status]
	Waiting  *ui.Signal[bool]
	Working  *ui.Signal[bool]
}

// Props is the static configuration. New runs once.
type Props struct {
	Title, Subtitle  string
	Scopes           []Scope
	Value            []string
	DefaultValue     []string
	OnValueChange    func([]string)
	Durations        []string
	DurationDetails  map[string]string
	Duration         string
	DefaultDuration  string
	OnDurationChange func(string)
	Status           Status
	DefaultStatus    Status
	OnStatusChange   func(Status)
	OnAllow          func([]string, string)
	OnDecline        func()
	OnRevoke         func()
	OnUndo           func()
	AllowedDetail    string
	AllowedTitle     string
	Working          bool
	FollowUp         bool
	DeclineLabel     string
	DeclinedTitle    string
	DeclinedDetail   string
	DeclinedSummary  string
	Bare             bool
	Live             *Live
}

var defaultDurations = []string{"This task", "Today", "Always"}

var defaultDetails = map[string]string{
	"This task": "Until the task is done",
	"Today":     "Until midnight",
	"Always":    "Until you revoke it",
}

// SameKeys is a ui.Signal equality function for []string.
func SameKeys(a, b []string) bool {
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

func durLabel(d string) string {
	if strings.EqualFold(d, "Always") {
		return "Always"
	}
	if d == "" {
		return "For this task"
	}
	return "For " + strings.ToLower(d)
}

func durSpan(d string) string {
	if strings.EqualFold(d, "Always") {
		return "always"
	}
	return "for " + strings.ToLower(d)
}

func word(n int) string {
	if n > 1 {
		return "scopes"
	}
	return "scope"
}

// New builds the gate. Signals are the only mutable state; it stores no
// element and cancels nothing but the caller's own callbacks.
func New(t tokens.Theme, p Props) ui.Element {
	studio := t.Style == tokens.Studio
	if len(p.Durations) == 0 {
		p.Durations = defaultDurations
	}
	if p.DurationDetails == nil {
		p.DurationDetails = defaultDetails
	}
	if p.DeclineLabel == "" {
		p.DeclineLabel = "Not now"
	}
	if p.DeclinedSummary == "" {
		p.DeclinedSummary = "Nothing allowed"
	}

	statusVal := p.Status
	if statusVal == "" {
		statusVal = p.DefaultStatus
	}
	if statusVal == "" {
		statusVal = Asking
	}
	statusSig := ui.NewSignal(statusVal)
	if p.Live != nil && p.Live.Status != nil {
		statusSig = p.Live.Status
	}

	valueVal := p.Value
	if len(valueVal) == 0 {
		valueVal = p.DefaultValue
	}
	valueSig := ui.NewSignalFunc(valueVal, SameKeys)
	if p.Live != nil && p.Live.Value != nil {
		valueSig = p.Live.Value
	}
	durVal := p.Duration
	if durVal == "" {
		durVal = p.DefaultDuration
	}
	if durVal == "" {
		durVal = p.Durations[0]
	}
	durSig := ui.NewSignal(durVal)
	if p.Live != nil && p.Live.Duration != nil {
		durSig = p.Live.Duration
	}
	waitSig := ui.NewSignal(false)
	if p.Live != nil && p.Live.Waiting != nil {
		waitSig = p.Live.Waiting
	}
	granted := 0
	grantedKeys := []string{}
	grantedDur := p.Duration
	if grantedDur == "" {
		grantedDur = p.Durations[0]
	}
	workSig := ui.NewSignal(p.Working)
	if p.Live != nil && p.Live.Working != nil {
		workSig = p.Live.Working
	}
	openSig := ui.NewSignal(false)

	setStatus := func(v Status) {
		statusSig.Set(v)
		if p.OnStatusChange != nil {
			p.OnStatusChange(v)
		}
	}
	setValue := func(keys []string) {
		valueSig.Set(keys)
		if p.OnValueChange != nil {
			p.OnValueChange(keys)
		}
	}
	toggle := func(key string) {
		keys := valueSig.Peek()
		out := make([]string, 0, len(keys)+1)
		found := false
		for _, k := range keys {
			if k == key {
				found = true
			} else {
				out = append(out, k)
			}
		}
		if !found {
			for _, sc := range p.Scopes {
				if sc.Key == key {
					out = append(out, key)
				}
			}
		}
		setValue(out)
	}
	allow := func(keys []string) {
		if len(keys) == 0 || waitSig.Peek() {
			return
		}
		granted, grantedKeys, grantedDur = len(keys), append([]string{}, keys...), durSig.Peek()
		if p.OnAllow != nil {
			p.OnAllow(keys, durSig.Peek())
		}
		waitSig.Set(false)
		setStatus(Allowed)
	}
	single := p.FollowUp && len(p.Scopes) == 1
	keysOf := func() []string {
		if single {
			return []string{p.Scopes[0].Key}
		}
		return valueSig.Get()
	}

	root := ui.Box().Style(s.Of(s.Width(400), s.Gap(t.Space3), s.Font(t.Sans), s.TextColor(t.FG)))
	if !p.Bare {
		root.Style(t.CardStyle()).Style(s.Padding(t.Space4))
	}
	if studio && !p.Bare {
		root.Style(s.Of(s.Padding(t.Space4, t.Space4, 0, t.Space4), s.Overflow(s.Clip)))
	}
	root.Children(func() {
		header(t, p, studio)
		ui.Show(func() bool { return statusSig.Get() == Asking }, func() {
			scopes(t, p, studio, single, valueSig, toggle)
			footer(t, p, studio, single, keysOf, durSig, openSig, waitSig, func(keys []string) { allow(keys) }, func() {
				setStatus(Declined)
				if p.OnDecline != nil {
					p.OnDecline()
				}
			})
		})
		ui.DynamicOn(func() Status { return statusSig.Get() }, func(st Status) {
			if st == Allowed {
				answered(t, p, studio, true, workSig, granted, grantedKeys, grantedDur, func() {
					setStatus(Asking)
					if p.OnRevoke != nil {
						p.OnRevoke()
					}
				})
			} else if st == Declined {
				answered(t, p, studio, false, workSig, granted, grantedKeys, grantedDur, func() {
					setStatus(Asking)
					if p.OnUndo != nil {
						p.OnUndo()
					}
				})
			}
		})
	})
	return root
}

func header(t tokens.Theme, p Props, studio bool) {
	ui.Row().Style(s.Of(s.Gap(t.Space3), s.Align(s.Center))).Children(func() {
		// License-driven deviation: the demo passes Icon name="figma", but MIT
		// covers the code, not the trademark. A neutral 14px frame glyph keeps
		// the size and ink weight of the upstream mark without copying it.
		tile := s.Of(s.Width(32), s.Height(32), s.Radius(9*t.RK), s.Background(t.Chip), s.TextColor(t.FG2), s.Align(s.Center), s.Justify(s.Center))
		if studio {
			tile = s.Of(tile, s.Shadow(s.BoxShadow{Spread: 1, Color: lane1tokens.Hair(t)}))
		}
		ui.Box().Style(tile).Children(func() {
			ui.Icon(lane1icons.HeaderGlyph()).Style(s.Width(14), s.Height(14))
		})
		ui.Column().Style(s.Of(s.Grow(1), s.Gap(0))).Children(func() {
			// .dm-pgx-ht b: CSS line 14, 500 / 14px.
			ui.Text(p.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.FontSize(14), s.TextColor(t.FG))
			if p.Subtitle != "" {
				// .dm-pgx-ht span: CSS line 15, 13px.
				ui.Text(p.Subtitle).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.TextColor(t.Muted))
			}
		})
	})
}

func scopes(t tokens.Theme, p Props, studio, single bool, valueSig *ui.Signal[[]string], toggle func(string)) {
	col := ui.Column().Style(s.Of(s.Width(s.Fill), s.Gap(0)))
	col.Children(func() {
		ui.For(p.Scopes, func(sc Scope) string { return sc.Key }, func(sc Scope) {
			rowStyle := s.Of(s.Width(s.Fill), s.Align(s.Center), s.Gap(t.Space3), s.Padding(t.Space2), s.Radius(10*t.RK), s.FontSize(13.5))
			if studio {
				rowStyle = s.Of(rowStyle, s.BorderWidth(0, 0, 1, 0), s.BorderColor(lane1tokens.Hair(t)))
			}
			ui.Row().Style(rowStyle).Children(func() {
				if single {
					tile := s.Of(s.Width(32), s.Height(32), s.Radius(9*t.RK), s.Background(t.Chip), s.TextColor(t.FG2), s.Align(s.Center), s.Justify(s.Center))
					if studio {
						tile = s.Of(tile, s.Shadow(s.BoxShadow{Spread: 1, Color: lane1tokens.Hair(t)}))
					}
					ui.Box().Style(tile).Children(func() {
						ui.Icon(lane1icons.Get("upload", studio)).Style(s.Width(16), s.Height(16))
					})
				} else {
					checked := func() bool {
						for _, k := range valueSig.Get() {
							if k == sc.Key {
								return true
							}
						}
						return false
					}
					ui.Box().Style(s.Width(32), s.Align(s.Center)).Children(func() {
						ui.ButtonBase().Label("Toggle " + sc.Label).OnClick(func() { toggle(sc.Key) }).Expanded(checked).Style(s.Of(
							s.Width(18), s.Height(18), s.Align(s.Center), s.Justify(s.Center),
							ui.Animate(motion.Transition(t, "base", ui.Transition{Colors: true})),
							s.Shadow(s.BoxShadow{Spread: 1, Color: t.FG2}),
							s.Dynamic(func() s.Attr {
								if checked() {
									bg, ink := lane1tokens.Primary(t)
									edge := t.AccentMark
									if studio {
										edge = bg
									}
									return s.Of(s.Background(bg), s.TextColor(ink), s.Shadow(s.BoxShadow{Spread: 1, Color: edge}))
								}
								return s.Of(s.Background(s.Transparent), s.TextColor(s.Transparent))
							}), s.Radius(checkRadius(t)))).Children(func() {
							ui.Icon(glyphs.Get("check", studio)).Style(s.Of(s.Width(12), s.Height(12), s.Dynamic(func() s.Attr {
								if checked() {
									return s.Scale(1)
								}
								return s.Scale(0.4)
							})))
						})
					})

				}
				ui.Column().Style(s.Of(s.Grow(1), s.Gap(0))).Children(func() {
					// .dm-pgx-o inherits 13.5px; the label is regular weight.
					ui.Text(sc.Label).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13.5), s.TextColor(t.FG))
					if sc.Detail != "" {
						// .dm-pgx-o .dm-d: CSS line 36, 12px / muted.
						ui.Text(sc.Detail).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted))
					}
				})
				if sc.Risk != "" {
					tag := s.Of(s.Height(20), s.Padding(0, 7), s.Radius(t.RadiusTag), s.FontSize(11.5), s.Background(t.WarnBg), s.TextColor(t.Warn), s.Align(s.Center))
					ui.Text(sc.Risk).Style(tokens.Font(t, t.WeightMedium)).Style(tag).Tooltip(sc.RiskDetail)
				}
			})
		})
	})
}

func footer(t tokens.Theme, p Props, studio, single bool, keysOf func() []string, durSig *ui.Signal[string], openSig *ui.Signal[bool], waitSig *ui.Signal[bool], allow func([]string), decline func()) {
	foot := ui.Column().Style(s.Of(s.Width(s.Fill), s.Gap(0)))
	if studio && !p.Bare {
		foot.Style(s.Of(s.Margin(0, -t.Space4, 0, -t.Space4), s.Padding(16, t.Space4), s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line), s.Background(lane1tokens.Strip(t))))
	} else {
		foot.Style(s.Of(s.PaddingTop(t.Space4), s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5))))
	}
	foot.Children(func() {
		ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(6))).Children(func() {
			ui.ButtonBase().Label("How long").OnClick(func() { openSig.Set(!openSig.Peek()) }).Style(s.Of(
				s.Height(28), s.Padding(0, t.Space2, 0, 10), s.Radius(t.RadiusPill), s.Align(s.Center), s.Gap(6),
				s.FontSize(13), s.TextColor(t.FG2), s.Background(s.Transparent), s.Hover(s.Background(t.Row)),
			)).Children(func() {
				ui.Text(func() string { return durLabel(durSig.Get()) }).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.TextColor(t.FG2))
				ui.Icon(glyphs.Get("chevron", studio)).Style(s.Of(s.Width(12), s.Height(12), s.TextColor(t.Muted), s.Dynamic(func() s.Attr {
					if openSig.Get() {
						return s.Rotate(180)
					}
					return s.Rotate(0)
				})))
			})
			ui.Box().Style(s.Grow(1))
			ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(p.DeclineLabel).OnClick(decline).Style(s.Of(
				s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.FontSize(12.5), s.TextColor(t.FG2), s.Background(s.Transparent), s.Hover(s.Background(t.Row)),
			)).Children(func() {
				ui.Text(p.DeclineLabel).Style(tokens.Font(t, t.WeightRegular))
			})
			label := func() string {
				n := len(keysOf())
				if n == 0 {
					return "Pick a scope"
				}
				if single {
					return "Allow"
				}
				return "Allow " + strconv.Itoa(n) + " " + word(n)
			}
			bg, fg := lane1tokens.Primary(t)
			ok := ui.ButtonBase().Style(tokens.Font(t, t.WeightMedium)).Label(label).OnClick(func() { allow(keysOf()) }).Style(s.Of(
				s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.FontSize(12.5), s.Background(bg), s.TextColor(fg),
				s.Hover(s.Background(bg), s.TextColor(fg)), s.Pressed(s.Background(bg)),
			)).Children(func() {
				ui.Text(label).Style(tokens.Font(t, t.WeightMedium))
			})
			ok.Disabled(func() bool { return len(keysOf()) == 0 })
		})
		ui.Show(openSig, func() {
			ui.Column().Style(s.Of(s.Width(230), s.Padding(4), s.Radius(t.RadiusLg), s.Background(t.Surface), t.ShadowAttr())).Children(func() {
				ui.For(p.Durations, func(d string) string { return d }, func(d string) {
					ui.ButtonBase().Label("How long " + d).OnClick(func() {
						durSig.Set(d)
						openSig.Set(false)
						if p.OnDurationChange != nil {
							p.OnDurationChange(d)
						}
					}).Style(s.Of(
						s.Width(s.Fill), s.Padding(8, t.Space2), s.Radius(t.RadiusSm), s.Align(s.Start), s.TextColor(t.FG),
						s.Dynamic(func() s.Attr {
							if durSig.Get() == d {
								return s.Background(t.Row)
							}
							return s.Background(s.Transparent)
						}),
					)).Children(func() {
						ui.Column().Style(s.Of(s.Gap(0), s.Grow(1))).Children(func() {
							ui.Text(durLabel(d)).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13), s.TextColor(t.FG))
							if detail := p.DurationDetails[d]; detail != "" {
								ui.Text(detail).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.Muted))
							}
						})
						ui.Show(func() bool { return durSig.Get() == d }, func() {
							ui.Icon(glyphs.Get("check", studio)).Style(s.Width(12), s.Height(12))
						})
					})
				})
			})
		})
	})
}

func answered(t tokens.Theme, p Props, studio, ok bool, workSig *ui.Signal[bool], granted int, grantedKeys []string, grantedDur string, action func()) {
	row := ui.Row().Style(s.Of(s.Width(s.Fill), s.Align(s.Center), s.Gap(t.Space3), s.Padding(10, 7, 10, 0), s.Radius(t.RadiusIn), s.Background(t.Chip), s.FontSize(13.5)))
	if studio && !p.Bare {
		row = ui.Row().Style(s.Of(s.Width(s.Fill), s.Align(s.Center), s.Gap(t.Space3), s.Padding(0, 0, 16, 0)))
	}
	row.Children(func() {
		mark := t.OK
		if ok && studio {
			mark = t.OKMark
		}
		ui.Box().Style(s.Of(s.Width(32), s.Height(18), s.Align(s.Center), s.Justify(s.Center), s.TextColor(mark))).Children(func() {
			if ok {
				ui.Show(workSig, func() {
					ui.Spinner().Style(s.Width(14), s.Height(14))
				}, func() {
					ui.Icon(glyphs.Get("check", studio)).Style(s.Width(16), s.Height(16))
				})
			} else {
				ui.Icon(lane1icons.Get("info", studio)).Style(s.Width(18), s.Height(18))
			}
		})
		title := p.AllowedTitle
		if ok && title == "" {
			title = "Allowed " + strconv.Itoa(granted) + " " + word(granted) + " " + durSpan(grantedDur)
		}
		if !ok {
			title = p.DeclinedTitle
		}
		ui.Column().Style(s.Of(s.Grow(1), s.Gap(0))).Children(func() {
			w := t.WeightRegular
			if ok && studio {
				w = t.WeightMedium // CSS line 131
			}
			// .dm-pgx-done .dm-t b: CSS line 65 and 13.5px on the row.
			ui.Text(title).Style(tokens.Font(t, w)).Style(s.FontSize(13.5), s.TextColor(t.FG))
			detail := p.AllowedDetail
			if !ok {
				detail = p.DeclinedDetail
			}
			if detail != "" {
				// .dm-pgx-done .dm-t span: CSS line 59, 12px / FG2.
				ui.Text(detail).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12), s.TextColor(t.FG2))
			}
		})
		label := "Revoke"
		if !ok {
			label = "Undo"
		}
		ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(label).OnClick(action).Style(s.Of(
			s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.FontSize(12.5), s.TextColor(t.FG), s.Background(t.Surface), lane1tokens.OnTint(t),
			s.Hover(s.Background(t.Surface), s.TextColor(t.FG)),
		)).Children(func() {
			ui.Text(label).Style(tokens.Font(t, t.WeightRegular))
		})
	})
	if studio && !p.Bare {
		summary := p.DeclinedSummary
		if ok {
			names := []string{}
			for _, sc := range p.Scopes {
				for _, k := range grantedKeys {
					if sc.Key == k {
						names = append(names, sc.Label)
					}
				}
			}
			if len(names) > 0 {
				summary = strings.Join(names, ", ")
			}
		}
		ui.Box().Style(s.Of(s.Margin(0, -t.Space4, 0, -t.Space4), s.Padding(16, t.Space4), s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line), s.Background(lane1tokens.Strip(t)))).Children(func() {
			// .dm-pgx-sum: CSS line 139, 12.5px / muted.
			ui.Text(summary).Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(12.5), s.TextColor(t.Muted), s.MaxLines(1))
		})
	}
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

// checkRadius is the 18px checkbox's corner radius. The shared RK scale is
// 1.7 in Soft, which would round the box into a circle; upstream's small-widget
// shape is a rounded square. Blueprint forces square corners (designme.css:490).
func checkRadius(t tokens.Theme) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	return 4
}
