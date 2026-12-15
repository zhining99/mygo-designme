package statcards

import (
	"math"

	"github.com/czn574775237/mygo-designme/tokens"
)

// Upstream demo data: components/stat-cards.md "Example".
func demoPeriods() []Period {
	return []Period{
		{Label: "7 days", Compare: "vs previous 7 days"},
		{Label: "30 days", Compare: "vs previous 30 days"},
		{Label: "Quarter", Compare: "vs last quarter"},
	}
}

// wobble makes each period's shape a little different, like real weeks do.
func wobble(base []float64, p int) []float64 {
	out := make([]float64, len(base))
	for k, y := range base {
		amp := .5
		if p != 0 {
			amp = 1
		}
		out[k] = y + math.Sin(float64(k)*1.7+float64(p)*2)*amp
	}
	return out
}

func stat(icon, label string, values [][2]float64, base []float64, extra Stat) Stat {
	out := extra
	out.Icon = icon
	out.Label = label
	out.Values = make([]Value, len(values))
	for i, pair := range values {
		out.Values[i] = Value{Value: pair[0], Change: pair[1], Points: wobble(base, i)}
	}
	return out
}

func demoStats() []Stat {
	return []Stat{
		stat("spark", "Agent runs", [][2]float64{{412, 12}, {1730, 18}, {4980, 22}}, []float64{3, 4, 4, 5, 6, 5, 7, 8}, Stat{}),
		stat("users", "Active editors", [][2]float64{{318, 4}, {1130, 9}, {1620, 31}}, []float64{5, 5, 6, 6, 6, 7, 7, 8}, Stat{}),
		stat("clock", "Hours saved", [][2]float64{{96, 15}, {402, 21}, {1180, 26}}, []float64{2, 3, 3, 4, 5, 6, 6, 8}, Stat{Suffix: "h"}),
		stat("coins", "Agent spend", [][2]float64{{84, -6}, {341, -3}, {960, 8}}, []float64{6, 5, 6, 5, 4, 4, 4, 3}, Stat{Prefix: "$", LowerIsBetter: true}),
	}
}

// StageProps is the settled upstream state: 30 days, all four headline
// numbers on one shared sparkline scale.
func StageProps(t tokens.Theme) Props {
	shared := [2]float64{0, 8.75}
	return Props{
		Title:      "Workspace",
		Stats:      demoStats(),
		Periods:    demoPeriods(),
		Period:     1,
		SparkRange: &shared,
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
