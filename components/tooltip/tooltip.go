// Package tooltip is the native port of DesignMe's Tooltip: a toolbar whose
// icon buttons show a label and shortcut on hover, with avatars at the end
// that open a richer card about a person or the agent.
package tooltip

import (
	"fmt"

	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Tool mirrors TooltipTool upstream. Label is the button's accessible name;
// Tip is the visible text and falls back to Label.
type Tool struct {
	Key     string
	Icon    string
	Label   string
	Tip     string
	Kbd     string
	OnClick func()
}

// Person mirrors TooltipPerson upstream. Color is an avatar key ("l", "b", …)
// or its upstream CSS value ("var(--dm-av-l)").
type Person struct {
	Key      string
	Initials string
	Color    string
	Name     string
	Role     string
	Status   string
	Working  bool
}

// Live holds values that change after the view is made. A nil signal falls
// back to the static Props field.
type Live struct {
	OpenTip  *ui.Signal[string]
	OpenCard *ui.Signal[string]
}

// Props is the static configuration. CardDelay is kept for API parity; the
// native card opens at once on hover and focus.
type Props struct {
	Groups    [][]Tool
	People    []Person
	CardDelay int
	OpenTip   string
	OpenCard  string
	Live      *Live
}

// DefaultGroups is upstream's DEFAULT_GROUPS (Tooltip.tsx).
func DefaultGroups() [][]Tool {
	return [][]Tool{
		{
			{Key: "undo", Icon: "undo", Label: "Undo", Kbd: "⌘Z"},
			{Key: "comment", Icon: "edit", Label: "Comment", Kbd: "C"},
			{Key: "ask", Icon: "spark", Label: "Ask agent", Tip: "Ask the agent", Kbd: "⌘J"},
		},
		{
			{Key: "share", Icon: "users", Label: "Share", Tip: "Share with your team"},
		},
	}
}

// DefaultPeople is the pair from the upstream demo.
func DefaultPeople() []Person {
	return []Person{
		{Key: "mk", Initials: "MK", Color: "var(--dm-av-l)", Name: "Maya Kim", Role: "Design lead", Status: "Editing Pricing, frame 2"},
		{Key: "da", Initials: "DA", Color: "var(--dm-av-b)", Name: "Design agent", Role: "Working for Maya", Status: "Auditing contrast, 2 of 6 checks", Working: true},
	}
}

// Package-local line icons for the four upstream names that the shared glyph
// set does not carry. They are drawn locally, not copied from an icon set.
var iconPaths = map[string]string{
	"undo":  `<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>`,
	"edit":  `<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>`,
	"spark": `<path d="M12 3.5c.6 4.3 2.2 5.9 6.5 6.5-4.3.6-5.9 2.2-6.5 6.5-.6-4.3-2.2-5.9-6.5-6.5 4.3-.6 5.9-2.2 6.5-6.5zM18.5 15c.3 2 1 2.7 3 3-2 .3-2.7 1-3 3-.3-2-1-2.7-3-3 2-.3 2.7-1 3-3z"/>`,
	"users": `<circle cx="9" cy="8.5" r="3.5"/><path d="M2.8 19.5c1-3.3 3.4-5 6.2-5s5.2 1.7 6.2 5M16 5.2a3.4 3.4 0 0 1 0 6.6M17.6 14.6c1.8.6 3 2.2 3.6 4.9"/>`,
}

var iconCache = map[string]*ui.SVG{}

func icon(name string, studio bool) *ui.SVG {
	key := fmt.Sprintf("%s/%v", name, studio)
	if v, ok := iconCache[key]; ok {
		return v
	}
	stroke := float32(1.7)
	if studio {
		stroke = 1.5
	}
	body, ok := iconPaths[name]
	if !ok {
		body = iconPaths["edit"]
	}
	v := ui.MustParseSVG([]byte(fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="%g" stroke-linecap="round" stroke-linejoin="round">%s</svg>`, stroke, body)))
	iconCache[key] = v
	return v
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

// New builds the toolbar and its hover overlays. It runs once; later changes
// arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Groups == nil {
		p.Groups = DefaultGroups()
	}
	studio := t.Style == tokens.Studio

	tipSig := ui.NewSignal(p.OpenTip)
	if p.Live != nil && p.Live.OpenTip != nil {
		tipSig = p.Live.OpenTip
	}
	cardSig := ui.NewSignal(p.OpenCard)
	if p.Live != nil && p.Live.OpenCard != nil {
		cardSig = p.Live.OpenCard
	}
	hoverTip := ui.NewSignal("")
	hoverCard := ui.NewSignal("")

	tipOf := func() string {
		if k := tipSig.Get(); k != "" {
			return k
		}
		return hoverTip.Get()
	}
	cardOf := func() string {
		if k := cardSig.Get(); k != "" {
			return k
		}
		return hoverCard.Get()
	}

	root := ui.Box().Style(s.Of(
		s.Position(s.Relative), s.Width(s.Fill), s.Align(s.Center),
	)).Role(ui.RoleToolbar).Label("Tooltip toolbar")

	root.Children(func() {
		ui.Row().Style(barStyle(t)).Children(func() {
			for gi, group := range p.Groups {
				if gi > 0 {
					separator(t, studio)
				}
				for _, tool := range group {
					toolSlot(t, studio, tool, tipOf, hoverTip)
				}
			}
			if len(p.People) > 0 {
				separator(t, studio)
				ui.Row().Style(s.Of(s.Gap(2))).Children(func() {
					for _, person := range p.People {
						avatarSlot(t, studio, person, cardOf, hoverCard)
					}
				})
			}
		})
	})
	return root
}

func barStyle(t tokens.Theme) s.Attr {
	st := s.Of(
		s.Height(40), s.Padding(5), s.Gap(2), s.Align(s.Center),
		s.Background(t.Surface), s.Radius(t.RadiusPill),
	)
	if t.Style == tokens.Blueprint {
		st = s.Of(st, s.Radius(0), s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.Line, 0.5)}))
	} else if t.Style == tokens.Studio {
		st = s.Of(st, s.Shadow(
			s.BoxShadow{Spread: 1, Color: t.Hair},
			s.BoxShadow{Y: 1, Blur: 2, Color: s.RGBA(0, 0, 0, 0.06)},
		))
	} else {
		st = s.Of(st, t.ShadowAttr())
	}
	return st
}

func separator(t tokens.Theme, studio bool) {
	col := t.Line
	if studio {
		col = alpha(t.Line, 0.5)
	}
	ui.Box().Style(s.Of(
		s.Width(1), s.Height(18), s.MarginX(t.Space1), s.Background(col),
	))
}

func toolSlot(t tokens.Theme, studio bool, tool Tool, tipOf func() string, hoverTip *ui.Signal[string]) {
	ui.Box().Style(s.Of(s.Position(s.Relative), s.Width(30), s.Height(30))).Children(func() {
		ui.ButtonBase().Label(tool.Label).OnHover(func(in bool) {
			if in {
				hoverTip.Set(tool.Key)
			} else if hoverTip.Peek() == tool.Key {
				hoverTip.Set("")
			}
		}).OnFocus(func(in bool) {
			if in {
				hoverTip.Set(tool.Key)
			} else if hoverTip.Peek() == tool.Key {
				hoverTip.Set("")
			}
		}).OnClick(func() {
			if tool.OnClick != nil {
				tool.OnClick()
			}
		}).Style(s.Of(
			s.Width(30), s.Height(30), s.Radius(t.RadiusPill),
			s.Align(s.Center), s.Justify(s.Center), s.Background(s.Transparent),
			s.TextColor(t.FG2), s.Hover(s.Background(t.Row), s.TextColor(t.FG)),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true})),
		)).Children(func() {
			ui.Icon(icon(tool.Icon, studio)).Style(s.Of(s.Width(14), s.Height(14)))
		})

		ui.Show(func() bool { return tipOf() == tool.Key }, func() {
			label := tool.Tip
			if label == "" {
				label = tool.Label
			}
			tipOverlay(t, studio, label, tool.Kbd)
		})
	})
}

func tipOverlay(t tokens.Theme, studio bool, text, key string) {
	w := float32(len([]rune(text)))*6.3 + 18
	if key != "" {
		w += float32(len([]rune(key)))*6.2 + 16
	}
	bg, fg, shadow := tipColors(t, studio)
	ui.Row().Style(s.Of(
		s.Position(s.Absolute), s.Top(38), s.Left(15-w/2), s.Width(w),
		s.Padding(6, 9), s.Radius(t.RadiusSm), s.Gap(6), s.Align(s.Center),
		s.Background(bg), s.TextColor(fg), s.Shadow(shadow),
		tokens.Font(t, t.WeightRegular), s.FontSize(12), s.LineHeight(1.35),
		motion.Reveal(t),
	)).Role(ui.RoleTooltip).Children(func() {
		ui.Text(text).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(fg), s.NoWrap(true)))
		if key != "" {
			ui.Text(key).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.Padding(1, 5), s.Radius(5), s.Background(alpha(fg, 0.14)),
				s.FontSize(11), s.TextColor(fg), s.NoWrap(true),
			))
		}
	})
}

func tipColors(t tokens.Theme, studio bool) (s.Color, s.Color, []s.BoxShadow) {
	switch {
	case studio && t.Mode == tokens.Dark:
		return s.Hex("#1f1f1f"), s.Hex("#f5f5f5"), []s.BoxShadow{
			{Spread: 1, Color: s.RGBA(255, 255, 255, 0.1)},
			{Y: 6, Blur: 16, Spread: -6, Color: s.RGBA(0, 0, 0, 0.7)},
		}
	case studio:
		return s.Hex("#ffffff"), s.Hex("#0a0a0a"), []s.BoxShadow{
			{Spread: 1, Color: s.RGBA(0, 0, 0, 0.08)},
			{Y: 1, Blur: 1, Color: s.RGBA(0, 0, 0, 0.04)},
			{Y: 6, Blur: 16, Spread: -6, Color: s.RGBA(0, 0, 0, 0.18)},
		}
	case t.Mode == tokens.Dark:
		return s.Hex("#3d3d3b"), t.FG, []s.BoxShadow{{Spread: 1, Color: s.RGBA(255, 255, 255, 0.12)}}
	default:
		return s.Hex("#ffffff"), s.Hex("#0a0a0a"), []s.BoxShadow{
			{Spread: 1, Color: s.RGBA(0, 0, 0, 0.08)},
			{Y: 1, Blur: 1, Color: s.RGBA(0, 0, 0, 0.04)},
			{Y: 6, Blur: 16, Spread: -6, Color: s.RGBA(0, 0, 0, 0.18)},
		}
	}
}

func avatarSlot(t tokens.Theme, studio bool, person Person, cardOf func() string, hoverCard *ui.Signal[string]) {
	ui.Box().Style(s.Of(s.Position(s.Relative), s.Width(30), s.Height(30))).Children(func() {
		ui.ButtonBase().Label(person.Name).OnHover(func(in bool) {
			if in {
				hoverCard.Set(person.Key)
			} else if hoverCard.Peek() == person.Key {
				hoverCard.Set("")
			}
		}).OnFocus(func(in bool) {
			if in {
				hoverCard.Set(person.Key)
			} else if hoverCard.Peek() == person.Key {
				hoverCard.Set("")
			}
		}).Style(s.Of(
			s.Width(30), s.Height(30), s.Radius(t.RadiusPill),
			s.Align(s.Center), s.Justify(s.Center), s.Background(s.Transparent),
			s.Hover(s.Background(t.Row), s.Shadow(s.BoxShadow{Spread: 2, Color: t.Row})),
			ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true, Pose: true})),
		)).Children(func() {
			bg, ink := avatarColors(person.Color)
			ui.Box().Style(s.Of(
				s.Width(28), s.Height(28), s.Radius(t.RadiusPill),
				s.Align(s.Center), s.Justify(s.Center),
				s.Background(bg), s.TextColor(ink),
				tokens.Font(t, t.WeightMedium), s.FontSize(11),
			)).Children(func() {
				ui.Text(person.Initials).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(11), s.TextColor(ink)))
			})
		})
		ui.Show(func() bool { return cardOf() == person.Key }, func() {
			cardOverlay(t, studio, person)
		})
	})
}

func cardOverlay(t tokens.Theme, studio bool, person Person) {
	w, pad := float32(230), t.Space3
	if studio {
		w, pad = 246, 16
	}
	left := -(w - 30) / 2
	bg, ink := avatarColors(person.Color)
	ui.Column().Style(s.Of(
		s.Position(s.Absolute), s.Top(40), s.Left(left), s.Width(w), s.Padding(pad),
		s.Background(t.Surface), s.Radius(t.RadiusCard), t.ShadowAttr(),
		tokens.Font(t, t.WeightRegular), s.FontSize(13), s.TextColor(t.FG),
		motion.Reveal(t),
	)).Children(func() {
		ui.Row().Style(s.Of(s.Gap(10), s.Align(s.Center))).Children(func() {
			ui.Box().Style(s.Of(
				s.Width(34), s.Height(34), s.Radius(t.RadiusPill),
				s.Align(s.Center), s.Justify(s.Center), s.Background(bg), s.TextColor(ink),
			)).Children(func() {
				ui.Text(person.Initials).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(12), s.TextColor(ink)))
			})
			ui.Column().Style(s.Of(s.MinWidth(0))).Children(func() {
				ui.Text(person.Name).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(13), s.TextColor(t.FG)))
				ui.Text(person.Role).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.Muted)))
			})
		})
		if studio {
			ui.Row().Style(s.Of(
				s.Margin(16, -pad, -pad, -pad), s.Padding(12, pad), s.MinHeight(61),
				s.Background(stripColor(t)), s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line),
				s.Align(s.Center), s.Gap(6), s.FontSize(12), s.TextColor(t.FG2),
			)).Children(func() {
				statusMark(t, person)
				ui.Text(person.Status).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.FG2)))
			})
		} else {
			ui.Row().Style(s.Of(
				s.MarginTop(t.Space2), s.Align(s.Center), s.Gap(6),
				s.FontSize(12), s.TextColor(t.FG2),
			)).Children(func() {
				statusMark(t, person)
				ui.Text(person.Status).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.FG2)))
			})
		}
	})
}

func statusMark(t tokens.Theme, person Person) {
	if person.Working {
		ui.Row().Style(s.Of(s.Gap(2), s.Align(s.Center), s.TextColor(t.AccentMark))).Children(func() {
			for range 4 {
				ui.Box().Style(s.Of(s.Width(4), s.Height(4), s.Radius(t.RadiusPill), s.Background(t.AccentMark)))
			}
		})
		return
	}
	ui.Box().Style(s.Of(s.Width(6), s.Height(6), s.Radius(t.RadiusPill), s.Background(t.OKMark)))
}

func stripColor(t tokens.Theme) s.Color {
	if t.Mode == tokens.Dark {
		return s.Hex("#181818")
	}
	return s.Hex("#fafafa")
}

// avatarColors reads designme.css's --dm-av-* fills and inks.
func avatarColors(color string) (s.Color, s.Color) {
	if len(color) > len("var(--dm-av-") && color[:len("var(--dm-av-")] == "var(--dm-av-" {
		color = color[len("var(--dm-av-") : len(color)-1]
	}
	switch color {
	case "b":
		return s.Hex("#126fe6"), s.Hex("#ffffff")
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
	return s.Hex("#834ff5"), s.Hex("#ffffff")
}
