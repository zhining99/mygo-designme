package toolrail

import (
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// StageProps is the settled upstream demo: Select picked, ready to change.
func StageProps(t tokens.Theme) Props {
	return Props{Value: Select}
}

// Demo is the settled upstream preview, centered on the stage.
func Demo(t tokens.Theme) {
	ui.Box().Style(s.Of(s.Width(s.Fill), s.Height(s.Fill), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
		New(t, StageProps(t))
	})
}
