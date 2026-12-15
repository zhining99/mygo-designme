package responseversions

import (
	"strings"
	"time"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

var pool = []string{
	"Pricing that grows with your team. Start free, upgrade when the work gets serious.",
	"One plan per stage of your team. No seat math, no surprises on the invoice.",
	"Design faster with an agent on every plan. Pay for what you ship, not for seats.",
	"Simple pricing for teams who ship. Free to start, fair as you grow.",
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

// StageProps is the accepted settled frame shared by the gallery and shots:
// two versions, pager at 2 / 2.
func StageProps(t tokens.Theme) Props {
	versions := ui.NewSignalFunc([]string{pool[0], pool[1]}, sameStrings)
	version := ui.NewSignal(1)
	streaming := ui.NewSignal(false)
	status := ui.NewSignal("")
	var cancels []func()
	ui.OnCleanup(func() {
		for _, c := range cancels {
			c()
		}
	})

	regenerate := func() {
		if streaming.Get() {
			return
		}
		c := ui.Current()
		i := len(versions.Get())
		text := pool[i%len(pool)]
		versions.Set(append(append([]string(nil), versions.Get()...), ""))
		version.Set(i)
		streaming.Set(true)
		status.Set("Writing a new version")
		words := strings.Fields(text)
		k := 0
		var tick func()
		tick = func() {
			k++
			all := append([]string(nil), versions.Get()...)
			all[i] = strings.Join(words[:min(k, len(words))], " ")
			versions.Set(all)
			if k < len(words) {
				cancels = append(cancels, c.After(45*time.Millisecond, tick))
				return
			}
			streaming.Set(false)
			status.Set("")
		}
		cancels = append(cancels, c.After(260*time.Millisecond, tick))
	}

	return Props{
		Prompt:       "Write a headline for the pricing page",
		Versions:     versions.Peek(),
		Version:      version.Peek(),
		OnRegenerate: regenerate,
		Live: &Live{
			Version: version, Versions: versions,
			Streaming: streaming, Status: status,
		},
	}
}

// GalleryDemo builds the accepted settled state through the shared props.
func GalleryDemo(t tokens.Theme) { New(t, StageProps(t)) }
