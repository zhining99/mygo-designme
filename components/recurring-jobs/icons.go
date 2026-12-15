package recurringjobs

import (
	"fmt"

	"github.com/egoist/mygo/ui"
)

// The few icons this card needs, drawn locally at 24px and scaled down, as
// upstream's: none is DesignMe artwork or a service's logo. A brand mark is
// replaced by the neutral layers glyph.
var iconPaths = map[string]string{
	"clock":   `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,
	"plus":    `<path d="M12 5v14M5 12h14"/>`,
	"palette": `<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.4 0 1.8-1 1.4-2-.5-1.2.3-2.5 1.6-2.5h2a3.5 3.5 0 0 0 3.5-3.5c0-5-3.8-9-8.5-9z"/><circle cx="7.8" cy="11" r="1"/><circle cx="10.5" cy="7.3" r="1"/><circle cx="15" cy="7.5" r="1"/>`,
	"chart":   `<path d="M4 4v16h16"/><path d="m7.5 14 3.5-4 3 2.5 5-6"/>`,
	"layers":  `<path d="m12 3.5 9 4.8-9 4.8-9-4.8z"/><path d="m3 12.3 9 4.8 9-4.8M3 16.3l9 4.8 9-4.8"/>`,
	"ok":      `<circle cx="12" cy="12" r="9"/><path d="m8.2 12.3 2.6 2.6 5-5.2"/>`,
	"alert":   `<circle cx="12" cy="12" r="9"/><path d="M12 7.5V13M12 16.5v.01"/>`,
}

var iconCache = map[string]*ui.SVG{}

func localIcon(name string, thin bool) *ui.SVG {
	path, ok := iconPaths[name]
	if !ok {
		path = iconPaths["clock"]
	}
	stroke := 1.7
	if thin {
		stroke = 1.5
	}
	key := fmt.Sprintf("%s/%g", name, stroke)
	if v, ok := iconCache[key]; ok {
		return v
	}
	data := fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="%g" stroke-linecap="round" stroke-linejoin="round">%s</svg>`, stroke, path)
	v := ui.MustParseSVG([]byte(data))
	iconCache[key] = v
	return v
}
