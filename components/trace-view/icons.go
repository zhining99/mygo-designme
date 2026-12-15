package traceview

import (
	"fmt"

	"github.com/egoist/mygo/ui"
)

var localPaths = map[string]string{
	"cpu":   `<rect x="4" y="4" width="8" height="8" rx="1"/><path d="M6.5 1.5v2M9.5 1.5v2M6.5 12.5v2M9.5 12.5v2M1.5 6.5h2M1.5 9.5h2M12.5 6.5h2M12.5 9.5h2"/>`,
	"spark": `<path d="M8 1.5 9.4 6.6 14.5 8 9.4 9.4 8 14.5 6.6 9.4 1.5 8 6.6 6.6z"/>`,
	"term":  `<rect x="2" y="3" width="12" height="10" rx="1"/><polyline points="4.5 6.5 6.5 8 4.5 9.5"/><polyline points="8 10 11 10"/>`,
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
