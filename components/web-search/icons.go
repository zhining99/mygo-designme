package websearch

import (
	"fmt"

	"github.com/egoist/mygo/ui"
)

var localPaths = map[string]string{
	"globe": `<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c1.8 1.8 2.7 3.8 2.7 6S9.8 12.2 8 14C6.2 12.2 5.3 10.2 5.3 8S6.2 3.8 8 2z"/>`,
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
