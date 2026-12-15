package healthscore

import (
	"fmt"

	"github.com/egoist/mygo/ui"
)

var iconBodies = map[string]string{
	"chevron": `<polyline points="4 6 8 10 12 6"/>`,
	"check":   `<polyline points="3 8 6.5 11.5 13 4"/>`,
	"spark":   `<path d="M8 2.2 9.4 6.6 13.8 8 9.4 9.4 8 13.8 6.6 9.4 2.2 8 6.6 6.6Z"/>`,
	"mail":    `<rect x="2" y="3.5" width="12" height="9" rx="1.5"/><path d="M2.5 4.5 8 8.5l5.5-4"/>`,
	"cal":     `<rect x="2.5" y="3" width="11" height="10.5" rx="1.5"/><path d="M2.5 6.5h11M5.5 1.8v2.6M10.5 1.8v2.6"/>`,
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

func chevron(thin bool) *ui.SVG  { return icon("chevron", thin) }
func check(thin bool) *ui.SVG    { return icon("check", thin) }
func spark(thin bool) *ui.SVG    { return icon("spark", thin) }
func mailIcon(thin bool) *ui.SVG { return icon("mail", thin) }
func calIcon(thin bool) *ui.SVG  { return icon("cal", thin) }
