// Package meetingcard is the native port of DesignMe's MeetingCard: one
// meeting from countdown to wrap-up, with the elapsed time hatched out.
package meetingcard

import (
	"fmt"
	"strconv"
	"strings"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Person is someone invited, with a monogram, an avatar key and a name.
type Person struct {
	Initials string
	Color    string
	Name     string
}

// Action is one row under Join's chevron.
type Action struct {
	Key, Label, Done string
}

// Live holds the values that may change after the view is made.
type Live struct {
	Now    *ui.Signal[string]
	Status *ui.Signal[string]
}

// Props mirrors MeetingCardProps.
type Props struct {
	Title    string
	Subtitle string
	Start    string
	End      string
	Now      string
	From     string
	To       string

	People []Person
	Max    int

	Status   string
	Provider string
	Link     string
	Href     string

	OnJoin func()
	OnCopy func(string)

	JoinLabel   string
	CopyLabel   string
	CopiedLabel string

	Actions  []Action
	OnAction func(string)

	// NoMotion keeps the hatch and now line still for static capture.
	NoMotion bool
	Live     *Live
}

type phase uint8

const (
	before phase = iota
	starting
	live
	ended
)

var defaultActions = []Action{
	{Key: "invite", Label: "Send invite", Done: "Invite sent"},
	{Key: "calendar", Label: "Add to calendar", Done: "Added to calendar"},
	{Key: "copy", Label: "Copy invitation", Done: "Invitation copied"},
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func clock(v string) int {
	parts := strings.Split(v, ":")
	if len(parts) != 2 {
		return 0
	}
	h, _ := strconv.Atoi(parts[0])
	m, _ := strconv.Atoi(parts[1])
	return h*60 + m
}

func phaseOf(now, start, end int) phase {
	switch {
	case now < start:
		return before
	case now == start:
		return starting
	case now < end:
		return live
	default:
		return ended
	}
}

func statusOf(now, start, end int, custom string) string {
	if custom != "" {
		return custom
	}
	switch phaseOf(now, start, end) {
	case before:
		return "In " + strconv.Itoa(start-now) + " min"
	case starting:
		return "Starting now"
	case live:
		return "Live, " + strconv.Itoa(end-now) + " min left"
	default:
		return "Ended"
	}
}

func pct(v, from, to int) float32 {
	if to <= from {
		return 0
	}
	return float32(v-from) / float32(to-from) * 100
}

func clamp(v, lo, hi float32) float32 {
	if v < lo {
		return lo
	}
	if v > hi {
		return hi
	}
	return v
}

var linkIcon = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 4.5 5.8 8.2a2 2 0 0 0 2.8 2.8l1-1"/><path d="M6.5 11.5l3.7-3.7a2 2 0 0 0-2.8-2.8l-1 1"/></svg>`))
var videoIcon = ui.MustParseSVG([]byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="1.8" y="4" width="8.4" height="8" rx="1.5"/><path d="M10.2 7.2 14.2 5v6l-4-2.2z"/></svg>`))

// New builds the card. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.JoinLabel == "" {
		p.JoinLabel = "Join"
	}
	if p.Provider == "" {
		p.Provider = "Google Meet"
	}
	if p.CopyLabel == "" {
		p.CopyLabel = "Copy"
	}
	if p.CopiedLabel == "" {
		p.CopiedLabel = "Copied"
	}
	if p.Max == 0 {
		p.Max = 4
	}
	if p.Actions == nil {
		p.Actions = defaultActions
	}
	start, end := clock(p.Start), clock(p.End)
	from := clock(p.From)
	if p.From == "" {
		from = start - 30
	}
	to := clock(p.To)
	if p.To == "" {
		to = end + 30
	}
	if to <= from {
		to = from + 1
	}
	nowSig := ui.NewSignal(p.Now)
	if p.Live != nil && p.Live.Now != nil {
		nowSig = p.Live.Now
	}
	statusSig := ui.NewSignal(p.Status)
	if p.Live != nil && p.Live.Status != nil {
		statusSig = p.Live.Status
	}
	copied := ui.NewSignal(false)
	menuOpen := ui.NewSignal(false)
	actionDone := ui.NewSignal("")

	nowOf := func() int { return clock(nowSig.Get()) }
	markerOf := func() int {
		m := nowOf()
		if m < start {
			return start
		}
		return m
	}
	phaseNow := func() phase { return phaseOf(nowOf(), start, end) }
	href := p.Href
	if href == "" {
		href = "https://" + p.Link
	}
	join := func() {
		if p.OnJoin != nil {
			p.OnJoin()
			return
		}
		ui.Current().OpenURL(href)
	}

	studio := t.Style == tokens.Studio
	shell := ui.Box().Style(s.Of(
		s.Width(400), s.MinWidth(400), s.NoShrink(true), s.Height(152),
		s.Background(t.Surface), s.Radius(t.RadiusCard), t.ShadowAttr(), s.Overflow(s.Clip),
	))
	shell.Role(ui.RoleGroup).Label("Meeting card")

	shell.Children(func() {
		card := ui.Column().Style(s.Of(
			s.Width(s.Fill), s.Height(s.Fill), s.Padding(14), s.Gap(12),
			s.Font(t.Sans), s.FontSize(13), s.TextColor(t.FG),
		))
		if studio {
			card.Style(s.Padding(0), s.Gap(0))
		}

		card.Children(func() {
			head := ui.Row().Style(s.Of(s.Width(s.Fill), s.Gap(12), s.Align(s.Start), s.Justify(s.SpaceBetween)))
			if studio {
				head.Style(s.Padding(14, 16, 0, 16))
			}
			head.Children(func() {
				titles := ui.Column().Style(s.Of(s.Grow(1), s.Gap(2)))
				titles.Children(func() {
					ui.Text(p.Title).Style(s.Of(tokens.Font(t, t.WeightMedium), s.FontSize(14), s.NoWrap(true)))
					sub := p.Subtitle
					if sub == "" {
						sub = "Today, " + p.Start + " to " + p.End
					}
					ui.Text(sub).Style(s.Of(tokens.Font(t, t.WeightRegular), s.FontSize(12.5), s.TextColor(t.Muted)))
				})
				chip := ui.Row().Style(s.Of(
					s.Height(20), s.Padding(0, 7), s.Gap(5), s.Align(s.Center),
					s.Radius(t.RadiusTag), s.FontSize(11.5), s.NoShrink(true),
					s.Dynamic(func() s.Attr {
						switch phaseNow() {
						case live:
							return s.Of(s.Background(t.OKBg), s.TextColor(t.OK))
						case ended:
							return s.Of(s.Background(t.Soft), s.TextColor(t.FG2))
						default:
							return s.Of(s.Background(t.Soft), s.TextColor(t.FG2))
						}
					}),
				))
				chip.Children(func() {
					icon := glyphs.Get("clock", studio)
					ui.Show(func() bool { return phaseNow() == ended }, func() {
						ui.Icon(glyphs.Get("check", studio)).Style(s.Of(s.Width(12), s.Height(12)))
					})
					ui.Show(func() bool { return phaseNow() != ended }, func() {
						ui.Icon(icon).Style(s.Of(s.Width(12), s.Height(12)))
					})
					ui.Text(func() string { return statusOf(nowOf(), start, end, statusSig.Get()) }).Style(tokens.Font(t, t.WeightMedium))
				})
			})

			// The track, from half an hour before to half an hour after unless
			// from and to say otherwise.
			track := ui.Box().Style(s.Of(
				s.Width(s.Fill), s.Height(32), s.Position(s.Relative), s.Overflow(s.Clip),
				s.Background(t.Row), s.Radius(8*t.RK),
				s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.Line, 0.5), Inset: true}),
			))
			if studio {
				track.Style(s.Margin(0, 16), s.Width(s.Auto), s.AlignSelf(s.Stretch), s.Background(t.Surface), s.BorderWidth(1), s.BorderColor(t.Line), s.Radius(t.RadiusIn))
			}
			track.Role(ui.RoleImage).Label(func() string {
				if phaseNow() == ended {
					return fmt.Sprintf("The meeting ran %s to %s and has ended", p.Start, p.End)
				}
				return fmt.Sprintf("Now %s. The meeting runs %s to %s", tm(nowOf()), p.Start, p.End)
			})
			track.Children(func() {
				// The time already gone, left of the now line.
				ui.Box().Style(s.Of(
					s.Position(s.Absolute), s.Left(0), s.Top(0), s.Bottom(0),
					s.Width(func() s.Length { return s.Percent(clamp(pct(markerOf(), from, to), 0, 100)) }),
					ui.GradientFill(ui.Stripes{Color: alpha(t.AccentMark, 0.28), Width: 1, Gap: 3, Angle: 45}),
					s.ZIndex(1),
				)).AccessHidden(true)
				left, width := pct(start, from, to), pct(end, from, to)-pct(start, from, to)
				blk := ui.Row().Style(s.Of(
					s.Position(s.Absolute), s.Top(5), s.Bottom(5), s.Left(s.Percent(left)), s.Width(s.Percent(width)),
					s.Background(t.AccentBG), s.Radius(5*t.RK),
					s.BorderWidth(1), s.BorderColor(alpha(t.AccentMark, 0.35)),
					s.Justify(s.SpaceBetween), s.Align(s.Center), s.Padding(0, 6),
				))
				blk.AccessHidden(true)
				blk.Children(func() {
					cut := func() s.Length {
						c := clamp(float32(nowOf()-start)/float32(maxInt(1, end-start))*100, 0, 100)
						if phaseNow() == ended {
							c = 100
						}
						return s.Percent(c)
					}
					hatch := ui.Box().Style(s.Of(
						s.Position(s.Absolute), s.Left(0), s.Top(0), s.Bottom(0),
						s.Width(cut),
						ui.GradientFill(ui.Stripes{Color: alpha(t.AccentMark, 0.55), Width: 1, Gap: 2, Angle: 45}),
					))
					if !p.NoMotion {
						hatch.Style(ui.Animate(motion.Transition(t, "base", ui.Transition{Size: true})))
					}
					hatch.AccessHidden(true)
					chipTime := func(v string) ui.Element {
						b := ui.Text(v)
						b.Style(s.Of(
							s.Font(t.Mono), s.FontSize(11), s.FontWeight(s.Weight(t.WeightMedium)),
							s.TextColor(t.FG2), s.ZIndex(3),
						))
						return b
					}
					chipTime(p.Start)
					ui.Box().Style(s.Grow(1))
					chipTime(p.End)
				})
				line := ui.Box().Style(s.Of(
					s.Position(s.Absolute), s.Top(0), s.Bottom(0),
					s.Left(func() s.Length { return s.Percent(pct(markerOf(), from, to)) }),
					s.Width(2), s.Background(t.AccentMark), s.ZIndex(2),
					s.Opacity(func() float32 {
						if phaseNow() == ended {
							return 0
						}
						return 1
					}),
				))
				if !p.NoMotion {
					line.Style(ui.Animate(motion.Transition(t, "base", ui.Transition{Position: true})))
				}
				line.Children(func() {
					ui.Box().Style(s.Of(
						s.Position(s.Absolute), s.Top(3), s.Left(-2), s.Width(6), s.Height(6),
						s.Radius(t.RadiusPill), s.Background(t.AccentMark),
					))
				})
			})

			foot := ui.Row().Style(s.Of(s.Width(s.Fill), s.Gap(8), s.Align(s.Center), s.Padding(6, 0, 0, 0),
				s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5))))
			if studio {
				foot.Style(s.Padding(12, 16), s.Background(t.Wash), s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line))
			}
			foot.Children(func() {
				who := ui.Row().Style(s.Of(s.Gap(4), s.Align(s.Center)))
				who.Children(func() {
					shown := len(p.People)
					if shown > p.Max {
						shown = p.Max
					}
					for i := range shown {
						avatar(t, p.People[i])
					}
					if len(p.People) > shown {
						rest := p.People[shown:]
						more := ui.Box().Style(s.Of(
							s.Width(26), s.Height(26), s.Radius(t.RadiusPill), s.Background(t.Chip),
							s.TextColor(t.FG2), s.Align(s.Center), s.Justify(s.Center), s.FontSize(9),
						)).Role(ui.RoleImage).Label(personNames(rest))
						more.Children(func() {
							ui.Text("+" + strconv.Itoa(len(rest))).Style(s.Of(tokens.Font(t, t.WeightMedium), s.FontSize(9)))
						})
					}
				})
				ui.Box().Style(s.Grow(1))
				copyBtn := ui.ButtonBase().Label("Copy " + p.Provider + " link")
				copyBtn.Style(s.Of(
					s.Width(28), s.Height(28), s.Radius(t.RadiusPill), s.TextColor(t.Muted),
					s.Hover(s.Background(t.Row)),
				))
				copyBtn.OnClick(func() {
					ui.Current().Clipboard().SetText(href)
					copied.Set(true)
					if p.OnCopy != nil {
						p.OnCopy(href)
					}
				})
				copyBtn.Children(func() {
					ui.Show(func() bool { return copied.Get() }, func() {
						ui.Icon(glyphs.Get("check", studio)).Style(s.Of(s.Width(14), s.Height(14), s.TextColor(t.OKMark)))
					})
					ui.Show(func() bool { return !copied.Get() }, func() {
						ui.Icon(linkIcon).Style(s.Of(s.Width(16), s.Height(16), s.TextColor(t.FG2)))
					})
				})

				pillBg, pillInk := t.Accent, t.OnAccent
				if studio {
					pillBg, pillInk = t.Ink, t.OnInk
				}
				pill := ui.Row().Style(s.Of(
					s.Width(93), s.Height(28), s.Background(pillBg), s.Radius(t.RadiusPill), s.NoShrink(true),
				))
				pill.Children(func() {
					joinBtn := ui.ButtonBase().Label(p.JoinLabel)
					joinBtn.Style(s.Of(
						s.Grow(1), s.Height(28), s.Padding(0, 10, 0, 5), s.Gap(6), s.Background(s.Transparent),
						s.TextColor(pillInk), s.FontSize(13), s.Disabled(s.Opacity(0.55)),
					))
					joinBtn.Disabled(func() bool { return phaseNow() == ended })
					joinBtn.OnClick(join)
					joinBtn.Children(func() {
						ui.Icon(videoIcon).Style(s.Of(s.Width(14), s.Height(14), s.TextColor(pillInk)))
						ui.Text(p.JoinLabel).Style(tokens.Font(t, t.WeightMedium))
					})

					if len(p.Actions) > 0 {
						ui.Box().Style(s.Of(s.Width(1), s.Height(14), s.Background(alpha(pillInk, 0.3))))

						more := ui.ButtonBase().Label("More for this meeting")
						more.Style(s.Of(
							s.Width(28), s.Height(28), s.Background(s.Transparent), s.TextColor(pillInk),
							s.Disabled(s.Opacity(0.55)),
						))
						more.Disabled(func() bool { return phaseNow() == ended })
						more.OnClick(func() { menuOpen.Set(!menuOpen.Peek()) })
						more.Children(func() {
							ui.Show(func() bool { return actionDone.Get() != "" }, func() {
								ui.Icon(glyphs.Get("check", studio)).Style(s.Of(s.Width(12), s.Height(12)))
							})
							ui.Show(func() bool { return actionDone.Get() == "" && !menuOpen.Get() }, func() {
								ui.Icon(glyphs.Get("chevron", studio)).Style(s.Of(s.Width(11), s.Height(11)))
							})
							ui.Show(func() bool { return menuOpen.Get() }, func() {
								ui.Icon(glyphs.Get("chevron", studio)).Style(s.Of(s.Width(11), s.Height(11), s.Pose(s.Transform{Rotate: 180})))
							})
						})
						ui.Popover(more, menuOpen, func(panel ui.Element) {
							panel.Style(s.Of(
								s.Width(190), s.Padding(6), s.Background(t.Raised),
								s.Radius(t.RadiusLg), t.ShadowAttr(),
							))
							panel.Role(ui.RoleMenu)
							for _, action := range p.Actions {
								a := action
								item := ui.ButtonBase().Label(a.Label)
								item.Style(s.Of(
									s.Width(s.Fill), s.Height(30), s.Padding(0, 8), s.Gap(8), s.Radius(t.RadiusSm),
									s.FontSize(12.5), s.TextColor(t.FG), s.Justify(s.Start),
									s.Hover(s.Background(t.Row)),
								))
								item.OnClick(func() {
									menuOpen.Set(false)
									actionDone.Set(a.Key)
									if a.Key == "copy" {
										ui.Current().Clipboard().SetText(p.Title + "\nToday, " + p.Start + " to " + p.End + "\n" + href)
									}
									if p.OnAction != nil {
										p.OnAction(a.Key)
									}
								})
								item.Children(func() {
									if a.Key == "copy" {
										ui.Icon(linkIcon).Style(s.Of(s.Width(13), s.Height(13), s.TextColor(t.Muted)))
									} else if a.Key == "calendar" {
										ui.Icon(glyphs.Get("frame", studio)).Style(s.Of(s.Width(13), s.Height(13), s.TextColor(t.Muted)))
									} else {
										ui.Icon(glyphs.Get("file", studio)).Style(s.Of(s.Width(13), s.Height(13), s.TextColor(t.Muted)))
									}
									ui.Text(a.Label).Style(tokens.Font(t, t.WeightRegular))
								})
							}
						})
					}
				})
			})
		})
	})
	return shell
}

func maxInt(a, b int) int {
	if a > b {
		return a
	}
	return b
}

// tm writes minutes as upstream's 24-hour time.
func tm(mins int) string {
	if mins < 0 {
		mins = 0
	}
	return strconv.Itoa(mins/60) + ":" + fmt.Sprintf("%02d", mins%60)
}

func personNames(list []Person) string {
	names := make([]string, len(list))
	for i, p := range list {
		names[i] = p.Name
	}
	return strings.Join(names, ", ")
}

func avatarColor(t tokens.Theme, key string) (s.Color, s.Color) {
	switch key {
	case "l":
		return s.Hex("#834ff5"), s.Hex("#ffffff")
	case "r":
		return s.Hex("#d73341"), s.Hex("#ffffff")
	case "k":
		return s.Hex("#cf3288"), s.Hex("#ffffff")
	case "m":
		return s.Hex("#27cf86"), s.Hex("#052616")
	case "t":
		return s.Hex("#28c9d8"), s.Hex("#042428")
	case "y":
		return s.Hex("#e9ac1a"), s.Hex("#2a1d03")
	case "p":
		return s.Hex("#fda154"), s.Hex("#301804")
	}
	return s.Hex("#126fe6"), s.Hex("#ffffff")
}

func avatar(t tokens.Theme, person Person) {
	bg, ink := avatarColor(t, person.Color)
	el := ui.Box().Style(s.Of(
		s.Width(26), s.Height(26), s.Radius(t.RadiusPill), s.Background(bg), s.TextColor(ink),
		s.Align(s.Center), s.Justify(s.Center), s.FontSize(10),
	)).Role(ui.RoleImage).Label(person.Name)
	el.Children(func() {
		ui.Text(person.Initials).Style(s.Of(tokens.Font(t, t.WeightMedium), s.FontSize(10), s.TextColor(ink)))
	})
}
