package commandpalette

import (
	"fmt"

	"github.com/egoist/mygo/ui"
)

// iconPaths are the palette's local 16px icons. "frame" stands in for the
// demo's Figma brand mark, as in the other ports; no brand artwork is copied.
var iconPaths = map[string]string{
	"search":  `<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/>`,
	"spark":   `<path d="M8 1.8 9.5 6.5 14.2 8 9.5 9.5 8 14.2 6.5 9.5 1.8 8 6.5 6.5z" fill="currentColor" stroke="none"/>`,
	"wand":    `<path d="M3 13 11 5"/><path d="M9.5 3.5 12.5 6.5"/><path d="M12 2v2M14 4h-2M13.5 9.5v1.5M14.5 10.5H13"/>`,
	"code":    `<polyline points="6 5 3 8 6 11"/><polyline points="10 5 13 8 10 11"/>`,
	"layers":  `<path d="M8 2 14 5 8 8 2 5z"/><polyline points="2 8.5 8 11.5 14 8.5"/><polyline points="2 11.5 8 14.5 14 11.5"/>`,
	"frame":   `<rect x="2.5" y="2.5" width="11" height="11"/><path d="M8 2.5v11M2.5 8h11"/>`,
	"book":    `<path d="M2.5 3.5h4a1.5 1.5 0 0 1 1.5 1.5v7.5H4a1.5 1.5 0 0 0-1.5 1.5z"/><path d="M13.5 3.5h-4A1.5 1.5 0 0 0 8 5v7.5h4a1.5 1.5 0 0 1 1.5 1.5z"/>`,
	"users":   `<circle cx="6" cy="5.5" r="2.3"/><path d="M2 13.5c0-2.2 1.8-3.6 4-3.6s4 1.4 4 3.6"/><path d="M10 3.5a2.3 2.3 0 0 1 0 4.4M11.5 10.2c1.5.4 2.5 1.6 2.5 3.3"/>`,
	"gear":    `<circle cx="8" cy="8" r="2.1"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1"/>`,
	"palette": `<path d="M8 1.8a6.2 6.2 0 1 0 1.6 12.2c.9-.3.9-1.4.3-2.1-.7-.8-.1-1.9 1-1.9h1.3c1.2 0 2-1 1.7-2.2A6.2 6.2 0 0 0 8 1.8z"/><circle cx="5.5" cy="6" r=".9" fill="currentColor" stroke="none"/><circle cx="9.5" cy="5" r=".9" fill="currentColor" stroke="none"/><circle cx="4.8" cy="9.5" r=".9" fill="currentColor" stroke="none"/>`,
	"dot":     `<circle cx="8" cy="8" r="4" fill="currentColor" stroke="none"/>`,
}

var iconCache = map[string]*ui.SVG{}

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
