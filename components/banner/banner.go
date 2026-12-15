// Package banner is the native port of DesignMe's Banner: an announcement on
// a tint of its tone, with an eyebrow, a title, a line of text, two actions
// and one of four line drawings.
package banner

import (
	"fmt"
	"strings"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Tone is the tint, and the colour the eyebrow and the drawing take.
type Tone string

const (
	Accent  Tone = "accent"
	Neutral Tone = "neutral"
	Blue    Tone = "blue"
	Violet  Tone = "violet"
	Green   Tone = "green"
	Amber   Tone = "amber"
	Warning Tone = "warning"
)

// Art names one of the four drawings.
type Art string

const (
	Layers Art = "layers"
	Steps  Art = "steps"
	Tools  Art = "tools"
	Path   Art = "path"
)

// Action is the primary button or the quieter link beside it.
type Action struct {
	Label   string
	OnClick func()
}

// Live holds the values that may change after the view is made.
type Live struct {
	Open *ui.Signal[bool]
}

// Props is the static configuration of the announcement.
type Props struct {
	Tone        Tone
	Art         Art
	Eyebrow     string
	Title       string
	Description string
	Action      *Action
	Secondary   *Action
	// Dismissible shows the close button. Upstream defaults it to true; the
	// gallery demo leaves it out, as the settled upstream card does.
	Dismissible bool
	// Dismissed starts the banner closed. A Live.Open signal wins.
	Dismissed bool
	// NoUndo hides the quiet line with Undo after a dismiss.
	NoUndo    bool
	OnDismiss func()
	// Width fixes the card's width in DIPs; 0 fills the column.
	Width float32
	// Stacked puts the drawing above the words, as upstream's narrow
	// container layout. The wide layout keeps it on the right.
	Stacked bool
	// Label names the region. Announcement by default.
	Label string
	Live  *Live
}

var artCache = map[Art]*ui.SVG{}

func artSVG(name Art) *ui.SVG {
	if v, ok := artCache[name]; ok {
		return v
	}
	body := artPaths[name]
	if body == "" {
		body = artPaths[Layers]
	}
	v := ui.MustParseSVG([]byte(fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" width="240" height="160" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">%s</svg>`, body)))
	artCache[name] = v
	return v
}

// The four drawings are local, simplified isometric sketches: a stack of
// plates, a staircase to a flag, five tool tiles and a dotted route to a
// raised tile. They keep upstream's composition and hairline weight.
var artPaths = map[Art]string{
	Layers: `<g stroke-dasharray="2 3" opacity=".45"><path d="M120 51 36.9 99M120 51 203.1 99M120 75 203.1 123M36.9 75 120 123M78 64V100M162 64V100"/></g>
		<path d="M120 32 186 70 120 108 54 70Z"/><path d="M120 46 186 84 120 122 54 84Z"/><path d="M120 60 186 98 120 136 54 98Z"/>
		<path d="M54 70v14M186 70v14M54 84v14M186 84v14"/><circle cx="120" cy="32" r="1.6"/>`,
	Steps: `<g stroke-dasharray="2 3" opacity=".45"><path d="M120 34 36.9 82M120 34 203.1 82M120 134 36.9 86M120 134 203.1 86M60 69V105M180 69V105"/></g>
		<path d="M54 110v-14h26V82h26V68h26v14h26v14h26v14"/><path d="M54 110 120 148 186 110M158 82V44"/>
		<path d="M158 44l20 6-20 6Z" fill="currentColor" stroke="none"/>`,
	Tools: `<g stroke-dasharray="2 3" opacity=".45"><path d="M120 28 26.5 82M120 28 213.5 82M120 132 26.5 78M120 132 213.5 78M60 63V99M180 63V99"/></g>
		<path d="M120 40 148 56 120 72 92 56Z"/><path d="M76 66 104 82 76 98 48 82Z"/><path d="M164 66 192 82 164 98 136 82Z"/>
		<path d="M76 104 104 120 76 136 48 120Z"/><path d="M164 104 192 120 164 136 136 120Z"/>
		<path d="M96 52h12M100 48v8M158 78h12M164 78l6 6M64 114h12M70 110v8"/>`,
	Path: `<g stroke-dasharray="2 3" opacity=".45"><path d="M120 26 26.5 80M120 26 213.5 80M120 134 26.5 80M120 134 213.5 80M60 61V97M180 61V97"/></g>
		<path d="M49.9 96 73.2 109.5 120 82.5 166.8 109.5 190.1 96" stroke-dasharray="0 5" stroke-width="2"/>
		<path d="M190.1 51 205.7 60 205.7 80 190.1 89 174.6 80 174.6 60Z"/>
		<path d="M190.1 51 205.7 60 190.1 69 174.6 60Z" stroke-width="1.6"/>
		<circle cx="49.9" cy="90" r="4"/>`,
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

// tagColor is the upstream tag palette (designme.css:38-39, 83-84), used for
// the blue, violet, green and amber tones that tokens.Theme does not expose.
func tagColor(t tokens.Theme, tone Tone) s.Color {
	dark := t.Mode == tokens.Dark
	switch tone {
	case Blue:
		if dark {
			return s.Hex("#9ac1fd")
		}
		return s.Hex("#0963da")
	case Violet:
		if dark {
			return s.Hex("#c0b6fd")
		}
		return s.Hex("#7314fa")
	case Green:
		if dark {
			return s.Hex("#6ad485")
		}
		return s.Hex("#0c7a38")
	case Amber:
		if dark {
			return s.Hex("#f5b23a")
		}
		return s.Hex("#8c610a")
	}
	return t.Accent
}

type colors struct {
	fill, eyebrow, art s.Color
	warning            bool
}

func colorsOf(t tokens.Theme, tone Tone) colors {
	k := float32(0.10)
	if t.Mode == tokens.Dark {
		k = 0.14
	}
	if t.Style == tokens.Blueprint && (tone == Accent || tone == "") {
		if t.Mode == tokens.Dark {
			k = 0.09
		} else {
			k = 0.20
		}
	}
	switch tone {
	case Neutral:
		return colors{fill: t.Chip, eyebrow: t.FG2, art: t.Muted}
	case Warning:
		fill := tokens.Mix(t.WarnBg, t.Surface, 0.45)
		art := tokens.Mix(t.WarnMark, t.Warn, 0.2)
		if t.Mode == tokens.Dark {
			fill = tokens.Mix(s.RGBA(255, 184, 40, 255), t.Surface, 0.09)
			art = t.WarnMark
		}
		return colors{fill: fill, eyebrow: t.FG, art: art, warning: true}
	case Blue, Violet, Green, Amber:
		c := tagColor(t, tone)
		return colors{fill: tokens.Mix(c, t.Surface, k), eyebrow: c, art: c}
	}
	return colors{
		fill:    tokens.Mix(t.Accent, t.Surface, k),
		eyebrow: t.AccentFG,
		art:     t.AccentMark,
	}
}

// New builds the announcement. It runs once; changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Tone == "" {
		p.Tone = Accent
	}
	if p.Art == "" {
		p.Art = Layers
	}
	if p.Label == "" {
		p.Label = "Announcement"
	}
	openSig := ui.NewSignal(!p.Dismissed)
	openOf := func() bool {
		if p.Live != nil && p.Live.Open != nil {
			return p.Live.Open.Get()
		}
		return openSig.Get()
	}
	setOpen := func(v bool) {
		if p.Live != nil && p.Live.Open != nil {
			p.Live.Open.Set(v)
			return
		}
		openSig.Set(v)
	}
	c := colorsOf(t, p.Tone)
	studio := t.Style == tokens.Studio
	radius := t.RadiusCard
	if t.Style == tokens.Blueprint {
		radius = 0
	}

	root := ui.Box().Style(s.Of(s.Width(func() s.Length {
		if p.Width > 0 {
			return s.Px(p.Width)
		}
		return s.Fill
	}), tokens.Font(t, t.WeightRegular), s.Position(s.Relative)))
	root.Children(func() {
		ui.Show(openOf, func() {
			card := ui.Box().Style(s.Of(
				s.Position(s.Relative), s.Width(s.Fill), s.MinHeight(176), s.Overflow(s.Clip),
				s.Background(c.fill), s.Radius(radius),
				ui.Animate(motion.Transition(t, "slow", ui.Transition{Colors: true})),
				s.FontSize(13), s.TextColor(t.FG), s.Justify(s.Center),
			)).Role(ui.RoleRegion).Label(p.Label)
			if t.Style == tokens.Blueprint {
				edgeBase := c.art
				switch p.Tone {
				case Accent, "":
					edgeBase = t.Accent
				case Warning:
					edgeBase = t.WarnMark
				}
				edge := tokens.Mix(edgeBase, t.FG, 0.7)
				card.Style(s.Shadow(s.BoxShadow{Inset: true, Spread: 1, Color: alpha(edge, 0.2)}))
			}
			card.Children(func() {
				if p.Stacked {
					// Narrow container layout: a 128px-tall art strip across the
					// top (240×160 drawing at .72 anchored at the text's inset),
					// fading out over its last 24px, then the text below.
					artBox := ui.Box().Style(s.Of(
						s.Position(s.Absolute), s.Left(0), s.Right(0), s.Top(0), s.Height(128),
						s.Overflow(s.Clip), s.TextColor(c.art),
					))
					black := s.RGB(0, 0, 0)
					fade := ui.LinearGradient{Angle: 180, Stops: []ui.GradientStop{
						{Color: black, At: 0},
						{Color: black, At: 104.0 / 128.0},
						{Color: s.Transparent, At: 1},
					}}
					artBox.Mask(ui.Mask{Image: fade})
					artBox.Children(func() {
						ui.Icon(artSVG(p.Art)).Style(s.Of(
							s.Position(s.Absolute), s.Left(-36.6), s.Top(-12),
							s.Width(240), s.Height(160), s.Scale(0.72),
						))
					})
					ui.Column().Style(s.Of(
						s.Position(s.Relative), s.Padding(124, 24, 24, 24), s.Gap(0), s.Align(s.Start),
					)).Children(func() {
						announcementText(t, p, c, studio)
					})
				} else {
					// Wide layout: the 240×160 drawing sits on the right,
					// cropped by the card and fading in from the text's side.
					artBox := ui.Box().Style(s.Of(
						s.Position(s.Absolute), s.Right(0), s.Top(0), s.Bottom(0), s.Width(260),
						s.Overflow(s.Clip), s.TextColor(c.art),
					))
					black := s.RGB(0, 0, 0)
					fade := ui.LinearGradient{Angle: 90, Stops: []ui.GradientStop{
						{Color: s.Transparent, At: 0},
						{Color: black, At: 32.0 / 260.0},
						{Color: black, At: 1},
					}}
					artBox.Mask(ui.Mask{Image: fade})
					artBox.Children(func() {
						ui.Icon(artSVG(p.Art)).Style(s.Of(
							s.Position(s.Absolute), s.Left(10), s.Top(20),
							s.Width(240), s.Height(160),
						))
					})

					ui.Column().Style(s.Of(
						s.Position(s.Relative), s.Padding(t.Space6, 264, t.Space6, t.Space6), s.Gap(0), s.Align(s.Start),
					)).Children(func() {
						announcementText(t, p, c, studio)
					})
				}

				if p.Dismissible {
					ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Dismiss").OnClick(func() {
						if p.OnDismiss != nil {
							p.OnDismiss()
						}
						setOpen(false)
					}).Style(s.Of(
						s.Position(s.Absolute), s.Top(t.Space4), s.Right(t.Space2), s.Width(28), s.Height(28),
						s.Radius(t.RadiusPill), s.Align(s.Center), s.Justify(s.Center),
						s.Background(c.fill), s.TextColor(t.FG2), s.Hover(s.Background(t.Hover)),
					)).Children(func() {
						ui.Icon(glyphs.Get("x", studio)).Style(s.Width(14), s.Height(14))
					})
				}
			})
		}, func() {
			if p.NoUndo {
				return
			}
			ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space3), s.MinHeight(40), s.Padding(0, t.Space2))).Children(func() {
				ui.Text("Banner dismissed").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13), s.TextColor(t.Muted)))
				ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label("Undo").OnClick(func() { setOpen(true) }).Style(s.Of(
					s.FontSize(13), s.TextColor(t.FG), s.Underline(true), s.Hover(s.TextColor(t.AccentFG)),
				)).Children(func() {
					ui.Text("Undo").Style(tokens.Font(t, t.WeightRegular)).Style(s.FontSize(13))
				})
			})
		})
	})
	return root
}

func announcementText(t tokens.Theme, p Props, c colors, studio bool) {
	if p.Eyebrow != "" {
		ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(6), s.Height(16))).Children(func() {
			if c.warning {
				ui.Icon(glyphs.Get("alert", studio)).Style(s.Width(16), s.Height(16), s.TextColor(c.eyebrow))
			}
			eyebrow := p.Eyebrow
			if t.Style == tokens.Blueprint {
				eyebrow = strings.ToUpper(eyebrow)
			}
			label := ui.Text(eyebrow).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
				s.FontSize(12), s.FixedLineHeight(16), s.TextColor(c.eyebrow),
			))
			if t.Style == tokens.Blueprint {
				label.Style(s.Of(s.FontSize(11), s.LetterSpacing(0.66)))
			}
		})
	}
	ui.Text(p.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
		s.FontSize(14), s.FontWeight(t.WeightMedium), s.FixedLineHeight(20), s.TextColor(t.FG),
		s.PaddingTop(t.Space2),
	))
	if p.Description != "" {
		ui.Text(p.Description).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.Width(s.Fill), s.FontSize(13), s.FixedLineHeight(20), s.TextColor(t.FG2), s.PaddingTop(t.Space1),
		))
	}
	if p.Action != nil || p.Secondary != nil {
		ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space4), s.Wrap(true), s.PaddingTop(t.Space4))).Children(func() {
			if p.Action != nil {
				primary(t, *p.Action, p.Tone, true)
			}
			if p.Secondary != nil {
				secondary(t, *p.Secondary)
			}
		})
	}
}

func primary(t tokens.Theme, a Action, tone Tone, onTint bool) {
	studio := t.Style == tokens.Studio
	blueprint := t.Style == tokens.Blueprint
	radius := t.RadiusPill
	if blueprint {
		radius = 0
	}
	base := s.Of(
		ui.Animate(motion.Transition(t, "fast", ui.Transition{Colors: true, Pose: true, Shadow: true})),
		tokens.Font(t, t.WeightMedium),
		s.Height(28), s.Padding(0, 11), s.Radius(radius),
		s.Align(s.Center), s.Justify(s.Center), s.FontSize(12.5), s.NoWrap(true),
	)
	inkGradient := func() s.Attr {
		hoverMix := tokens.Mix(t.Btn1, s.Hex("#808080"), 0.88)
		return s.Of(
			s.TextColor(t.OnButton),
			ui.GradientFill(ui.LinearGradient{From: t.Btn1, To: t.Btn2, Angle: 180}),
			s.Shadow(t.BtnDepthShadows),
			s.Hover(
				ui.GradientFill(ui.LinearGradient{From: hoverMix, To: t.Btn2, Angle: 180}),
				s.Shadow(t.BtnDepthShadows),
			),
			s.Pressed(s.Scale(0.97), s.Shadow(t.BtnPressShadows)),
		)
	}
	switch {
	case tone == Warning:
		tintH := alpha(t.Warn, 0.06)
		if t.Mode == tokens.Dark {
			tintH = s.RGBA(0, 0, 0, 0.1)
		}
		base = s.Of(base,
			s.Background(t.WarnBg), s.TextColor(t.Warn),
			s.Hover(s.Background(t.WarnBg), s.Shadow(s.BoxShadow{Inset: true, Spread: 99, Color: tintH})),
			s.Pressed(s.Scale(1), s.Shadow(s.BoxShadow{Inset: true, Spread: 99, Color: tintH})),
		)
	case studio:
		if tone == Neutral || t.Mode == tokens.Dark {
			base = s.Of(base, inkGradient())
		} else {
			base = s.Of(base,
				s.Background(t.Surface), s.TextColor(t.FG),
				s.Shadow(t.Btn2DepthShadows),
				s.Hover(s.Background(t.Surface), s.Shadow(t.Btn2HoverShadows)),
				s.Pressed(s.Scale(1), s.Shadow(t.Btn2PressShadows)),
			)
		}
	case tone == Neutral || t.Mode == tokens.Dark:
		base = s.Of(base,
			s.Background(t.Accent), s.TextColor(t.OnAccent),
			s.Hover(s.Background(t.Accent2)),
			s.Pressed(s.Scale(1)),
		)
	default:
		mixH := tokens.Mix(t.FG, t.Surface, 0.04)
		var shadow, hoverShadow []s.BoxShadow
		if blueprint {
			shadow = t.CardShadows
			hoverShadow = t.PopShadows
		} else {
			shadow = []s.BoxShadow{{Inset: true, Spread: 1, Color: s.RGBA(0, 0, 0, 0.08)}}
			hoverShadow = []s.BoxShadow{{Inset: true, Spread: 1, Color: s.RGBA(0, 0, 0, 0.14)}}
		}
		base = s.Of(base,
			s.Background(t.Surface), s.TextColor(t.FG),
			s.Shadow(shadow),
			s.Hover(s.Background(mixH), s.Shadow(hoverShadow)),
			s.Pressed(s.Scale(1), s.Shadow(hoverShadow)),
		)
	}
	btn := ui.ButtonBase().Style(tokens.Font(t, t.WeightMedium)).Label(a.Label).OnClick(func() {
		if a.OnClick != nil {
			a.OnClick()
		}
	}).Style(base)
	btn.Children(func() {
		ui.Text(a.Label).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(
			s.FontWeight(t.WeightMedium), s.FontSize(12.5), s.LineHeight(1.5),
		))
	})
	_ = onTint
}

func secondary(t tokens.Theme, a Action) {
	deco := alpha(t.FG, 0.35)
	ui.ButtonBase().Style(tokens.Font(t, t.WeightRegular)).Label(a.Label).OnClick(func() {
		if a.OnClick != nil {
			a.OnClick()
		}
	}).Style(s.Of(
		tokens.Font(t, t.WeightRegular),
		s.Height(28), s.Align(s.Center), s.Background(s.Transparent), s.TextColor(t.FG),
		s.FontSize(13), s.Underline(true), s.UnderlineOffset(3), s.DecorationColor(deco),
		s.Hover(s.TextColor(t.FG), s.DecorationColor(t.FG)),
	)).Children(func() {
		ui.Text(a.Label).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(13), s.TextColor(t.FG), s.Underline(true), s.UnderlineOffset(3), s.DecorationColor(deco),
		))
	})
}

func actionRadius(t tokens.Theme) float32 {
	if t.Style == tokens.Blueprint {
		return 0
	}
	return t.RadiusPill
}
