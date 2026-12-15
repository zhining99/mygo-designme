package answeractionbar

import (
	"strings"
	"time"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

var pool = []Version{
	{
		Text: "Pro is $24 a month, or $19 a month when billed yearly. That saves 15%, and yearly is the option the new pricing page shows first.",
		Meta: "Sonnet 5.5 · 6.2s",
	},
	{
		Text:    "Pro is $24 a month, or $19 a month billed yearly, which saves 21%, or $60 a year. The new pricing page shows the yearly price first.",
		Changed: "21%, or $60 a year.",
		Meta:    "Sonnet 5.5 · 4.8s",
	},
	{
		Text:    "Billed yearly, Pro drops from $24 to $19 a month: $60 back each year, about 21%. That is why the pricing page leads with yearly.",
		Changed: "$60 back each year,",
		Meta:    "Sonnet 5.5 · 5.1s",
	},
}

func sameVersions(a, b []Version) bool {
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

func sameAsked(a, b map[int]string) bool {
	if len(a) != len(b) {
		return false
	}
	for k, v := range a {
		if b[k] != v {
			return false
		}
	}
	return true
}

// StageProps is the accepted settled frame shared by the gallery and shots:
// the wrong saving rated down, a reason produced a corrected version.
func StageProps(t tokens.Theme) Props {
	first := pool[0]
	first.Rating = RatingDown
	versions := ui.NewSignalFunc([]Version{first, pool[1]}, sameVersions)
	version := ui.NewSignal(1)
	rating := ui.NewSignal(RatingNone)
	asked := ui.NewSignalFunc(map[int]string{}, sameAsked)
	reading := ui.NewSignal(ReadingIdle)
	position := ui.NewSignal(float32(0))
	streaming := ui.NewSignal(false)
	status := ui.NewSignal("Fixes the saving: 21%, not 15%")
	tone := ui.NewSignal("ok")
	var cancels []func()
	ui.OnCleanup(func() {
		for _, c := range cancels {
			c()
		}
	})

	regenerate := func(withNote bool) {
		if streaming.Get() {
			return
		}
		c := ui.Current()
		i := len(versions.Get())
		v := pool[min(i, len(pool)-1)]
		versions.Set(append(append([]Version(nil), versions.Get()...), v))
		version.Set(i)
		rating.Set(RatingNone)
		reading.Set(ReadingIdle)
		position.Set(0)
		streaming.Set(true)
		tone.Set("")
		status.Set("Writing a new version")
		words := strings.Fields(v.Text)
		k := 0
		var tick func()
		tick = func() {
			k++
			all := append([]Version(nil), versions.Get()...)
			all[i].Text = strings.Join(words[:min(k, len(words))], " ")
			versions.Set(all)
			if k < len(words) {
				cancels = append(cancels, c.After(38*time.Millisecond, tick))
				return
			}
			streaming.Set(false)
			if withNote {
				status.Set("Fixes the saving: 21%, not 15%")
				tone.Set("ok")
			} else {
				status.Set("")
			}
		}
		cancels = append(cancels, c.After(260*time.Millisecond, tick))
	}

	return Props{
		Prompt:          "How much do people save on the yearly Pro plan?",
		Versions:        versions.Peek(),
		Version:         version.Peek(),
		Status:          status.Peek(),
		StatusTone:      tone.Peek(),
		OnRegenerate:    func() { regenerate(false) },
		OnCopy:          func(string) {},
		OnRate:          func(_ int, r Rating) { rating.Set(r) },
		OnReason:        func(_ int, _ string) { regenerate(true) },
		OnReadingChange: func(r ReadingState) { reading.Set(r) },
		Live: &Live{
			Version: version, Versions: versions, Rating: rating, Asked: asked,
			Reading: reading, Position: position, Streaming: streaming,
			Status: status, StatusTone: tone,
		},
	}
}

// GalleryDemo builds the accepted settled state through the shared props.
func GalleryDemo(t tokens.Theme) { New(t, StageProps(t)) }
