package fileexplorer

import (
	"fmt"

	"github.com/egoist/mygo/ui"
)

// The tree's icons, drawn locally at 24px and scaled down: none is
// DesignMe artwork.
var iconPaths = map[string]string{
	"search":    `<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/>`,
	"filter":    `<path d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/>`,
	"chevron":   `<path d="m9 6 6 6-6 6"/>`,
	"folder":    `<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>`,
	"file":      `<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>`,
	"file-text": `<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 16.5h6"/>`,
	"image":     `<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4.5 3.5"/>`,
	"code":      `<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>`,
	"palette":   `<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.4 0 1.8-1 1.4-2-.5-1.2.3-2.5 1.6-2.5h2a3.5 3.5 0 0 0 3.5-3.5c0-5-3.8-9-8.5-9z"/><circle cx="7.8" cy="11" r="1"/><circle cx="10.5" cy="7.3" r="1"/><circle cx="15" cy="7.5" r="1"/>`,
}

var iconCache = map[string]*ui.SVG{}

func icon(name string, thin bool) *ui.SVG {
	path, ok := iconPaths[name]
	if !ok {
		path = iconPaths["file"]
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
