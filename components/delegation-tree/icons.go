package delegationtree

import (
	"fmt"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/lane3glyphs"
	"github.com/egoist/mygo/ui"
)

// Package-local stand-ins for the agent and step icons. No brand artwork is
// embedded: an app is drawn as its initial.
var localPaths = map[string]string{
	"spark": `<path d="M8 1.5 9.4 6.6 14.5 8 9.4 9.4 8 14.5 6.6 9.4 1.5 8 6.6 6.6z"/>`,
	"globe": `<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c1.8 1.8 2.7 3.8 2.7 6S9.8 12.2 8 14C6.2 12.2 5.3 10.2 5.3 8S6.2 3.8 8 2z"/>`,
	"cpu":   `<rect x="4" y="4" width="8" height="8" rx="1"/><path d="M6.5 1.5v2M9.5 1.5v2M6.5 12.5v2M9.5 12.5v2M1.5 6.5h2M1.5 9.5h2M12.5 6.5h2M12.5 9.5h2"/>`,
}

var localCache = map[string]*ui.SVG{}

func localSvg(name string, thin bool) *ui.SVG {
	stroke := 1.7
	if thin {
		stroke = 1.5
	}
	key := fmt.Sprintf("%s/%g", name, stroke)
	if v, ok := localCache[key]; ok {
		return v
	}
	data := []byte(fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="%g" stroke-linecap="round" stroke-linejoin="round">%s</svg>`, stroke, localPaths[name]))
	v := ui.MustParseSVG(data)
	localCache[key] = v
	return v
}

func iconFor(name string, thin bool) *ui.SVG {
	switch name {
	case "palette":
		return lane3glyphs.Get("palette", thin)
	case "edit":
		return glyphs.Get("edit", thin)
	case "file":
		return glyphs.Get("file", thin)
	case "globe", "cpu", "spark":
		return localSvg(name, thin)
	}
	return localSvg("spark", thin)
}
