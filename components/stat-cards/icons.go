package statcards

import (
	"fmt"

	"github.com/egoist/mygo/ui"
)

var iconBodies = map[string]string{
	"spark": `<path d="M8 2.2 9.4 6.6 13.8 8 9.4 9.4 8 13.8 6.6 9.4 2.2 8 6.6 6.6Z"/>`,
	"users": `<circle cx="6" cy="5.5" r="2.2"/><path d="M2 13.2c.4-2.3 1.9-3.6 4-3.6s3.6 1.3 4 3.6"/><circle cx="11.3" cy="6" r="1.7"/><path d="M10.6 9.8c1.7.1 2.8 1.2 3.2 3"/>`,
	"clock": `<circle cx="8" cy="8" r="6"/><polyline points="8 4.5 8 8 10.5 9.5"/>`,
	"coins": `<ellipse cx="8" cy="4.6" rx="4.6" ry="2.1"/><path d="M3.4 4.6v3.1c0 1.2 2.1 2.1 4.6 2.1s4.6-.9 4.6-2.1V4.6"/><path d="M3.4 7.7v3.1c0 1.2 2.1 2.1 4.6 2.1s4.6-.9 4.6-2.1V7.7"/>`,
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
	doc := fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="%g" stroke-linecap="round" stroke-linejoin="round">%s</svg>`, stroke, iconBodies[name])
	v := ui.MustParseSVG([]byte(doc))
	iconCache[key] = v
	return v
}

func iconFor(name string, thin bool) *ui.SVG { return icon(name, thin) }
