package toaststack

import (
	"github.com/czn574775237/mygo-designme/components/toast"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// StageProps is the accepted fanned stack shared by the gallery and shots.
func StageProps(t tokens.Theme) Props {
	return Props{
		Expanded: ui.NewSignal(true),
		NoMotion: true,
		Toasts: []*toast.Data{
			{
				ID:          "slides",
				Status:      toast.Success,
				Title:       "12 slides ready",
				Description: "Q3 planning deck",
				Document:    true,
				CloseRing:   true,
				Steps: []toast.Step{
					{Label: "Read the notes", Status: toast.Done},
					{Label: "Outline 12 slides", Status: toast.Done},
					{Label: "Draft the slides", Status: toast.Done},
					{Label: "Check the numbers", Status: toast.Done},
				},
				Actions: []toast.Action{
					{Label: "Undo", Variant: toast.Secondary},
					{Label: "Open", Variant: toast.Primary},
				},
				Announce: "12 slides ready. Open the deck or undo it.",
			},
			{
				ID:          "frames",
				Status:      toast.Success,
				Title:       "Frames synced",
				Description: "6 frames from Pricing.fig",
				Announce:    "Frames synced",
				CloseRing:   true,
				Ring:        true,
			},
			{
				ID:          "tests",
				Status:      toast.Success,
				Title:       "42 tests passed",
				Description: "Fixed in cart.ts · 1 line",
				Ring:        true,
				CloseRing:   true,
				Steps: []toast.Step{
					{Label: "Run checkout.spec", Status: toast.Done},
					{Label: "Fix rounding in cart.ts", Status: toast.Done},
				},
				Actions: []toast.Action{
					{Label: "View diff", Variant: toast.Secondary},
				},
				Announce: "42 tests passed. Fixed in cart.ts.",
			},
		},
	}
}

// GalleryDemo builds the accepted settled state through the shared props.
func GalleryDemo(t tokens.Theme) { New(t, StageProps(t)) }

// StageDemo is the 440px centred stage used by the native shot exporter.
func StageDemo(t tokens.Theme) func() {
	return func() {
		ui.Box().Style(s.Of(
			s.Width(s.Fill), s.Height(s.Fill), s.Background(t.Page),
			s.Font(t.Sans), s.FontSize(14), s.TextColor(t.FG),
			s.Align(s.Center), s.Justify(s.Center),
		)).Children(func() {
			ui.Box().Style(s.Of(s.Width(440), s.Align(s.Center))).Children(func() {
				GalleryDemo(t)
			})
		})
	}
}
