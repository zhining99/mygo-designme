package setlimit

import (
	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

// StageProps is the settled state shared by the gallery and the shot
// exporters: the cap at 200 on track, as upstream's static demo.
func StageProps(t tokens.Theme) Props {
	pause := true
	editable := true
	return Props{
		Value:              200,
		PauseAtCap:         &pause,
		Editable:           &editable,
		OnValueChange:      func(float64) {},
		OnPauseAtCapChange: func(bool) {},
	}
}

// Demo is the settled upstream demo state used by the gallery and shots. The
// bar, the typed cap and the switch work at once; nothing is left animating.
func Demo(t tokens.Theme) {
	cap := ui.NewSignal(float64(200))
	pause := ui.NewSignal(true)
	New(t, Props{
		Value:              200,
		Live:               &Live{Value: cap, PauseAtCap: pause},
		OnValueChange:      func(v float64) { cap.Set(v) },
		OnPauseAtCapChange: func(v bool) { pause.Set(v) },
	})
}
