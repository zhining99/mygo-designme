package rundrawer

import (
	"fmt"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/egoist/mygo/ui"
)

// iconPaths are the drawer's local 16px icons. The shared glyphs cover
// check, stop, refresh, file, edit and chevron; these are the run's own
// step marks.
var iconPaths = map[string]string{
	"spark":  `<path d="M8 1.8 9.5 6.5 14.2 8 9.5 9.5 8 14.2 6.5 9.5 1.8 8 6.5 6.5z" fill="currentColor" stroke="none"/>`,
	"branch": `<circle cx="4.5" cy="4" r="1.8"/><circle cx="11.5" cy="3.5" r="1.8"/><circle cx="11.5" cy="12.5" r="1.8"/><path d="M4.5 5.8v4.4a2.3 2.3 0 0 0 2.3 2.3h3"/>`,
	"user":   `<circle cx="8" cy="5" r="2.6"/><path d="M2.8 14c0-2.7 2.3-4.4 5.2-4.4s5.2 1.7 5.2 4.4"/>`,
	"mail":   `<rect x="2" y="3.5" width="12" height="9" rx="1"/><polyline points="2.5 4.5 8 9 13.5 4.5"/>`,
	"hash":   `<path d="M6.2 2.5 5 13.5M11 2.5 9.8 13.5M2.5 6h11M2 10h11"/>`,
	"globe":  `<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c1.7 1.6 2.6 3.7 2.6 6s-.9 4.4-2.6 6c-1.7-1.6-2.6-3.7-2.6-6S6.3 3.6 8 2z"/>`,
	"bolt":   `<path d="M8.8 1.5 3.5 9h3.4l-.7 5.5L12.5 7H9z"/>`,
	"send":   `<path d="M2 8 14 2.5 10.5 14 8 9z"/><path d="M8 9 14 2.5"/>`,
	"target": `<circle cx="8" cy="8" r="5.2"/><circle cx="8" cy="8" r="1.6" fill="currentColor" stroke="none"/>`,
	"clock":  `<circle cx="8" cy="8" r="5.5"/><polyline points="8 4.5 8 8 10.3 9.5"/>`,
	"alert":  `<path d="M8 2 15 14H1z"/><path d="M8 6v4M8 11.6v.6"/>`,
}

var iconCache = map[string]*ui.SVG{}

// stepIcon resolves a step's icon: the shared glyphs for the marks they
// already cover, the drawer's own paths for the rest.
func stepIcon(name string, thin bool) *ui.SVG {
	switch name {
	case "file", "edit", "check", "stop", "refresh", "chevron", "clock", "alert":
		return glyphs.Get(name, thin)
	}
	return icon(name, thin)
}

func icon(name string, thin bool) *ui.SVG {
	stroke := 1.7
	if thin {
		stroke = 1.5
	}
	key := fmt.Sprintf("%s/%g", name, stroke)
	if v, ok := iconCache[key]; ok {
		return v
	}
	path, ok := iconPaths[name]
	if !ok {
		path = iconPaths["spark"]
	}
	v := ui.MustParseSVG([]byte(fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="%g" stroke-linecap="round" stroke-linejoin="round">%s</svg>`, stroke, path)))
	iconCache[key] = v
	return v
}
