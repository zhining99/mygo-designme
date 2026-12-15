package catalog

import (
	"github.com/czn574775237/mygo-designme/components/health-score"
	"github.com/czn574775237/mygo-designme/components/line-chart"
	"github.com/czn574775237/mygo-designme/components/stat-cards"
	"github.com/czn574775237/mygo-designme/tokens"
)

// Charts and tables: charts drawn natively, one panel each.
func init() {
	add := func(name, title string, demo func(t tokens.Theme)) {
		Register(Entry{Name: name, Title: title, Category: ChartsTables, Demo: demo})
	}
	add("line-chart", "Line chart", linechart.Demo)
	add("health-score", "Health score", healthscore.Demo)
	add("stat-cards", "Stat cards", statcards.Demo)
}
