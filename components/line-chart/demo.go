package linechart

import (
	"math"

	"github.com/czn574775237/mygo-designme/tokens"
)

// Upstream demo copy: components/line-chart.md "Example" and the settled
// preview in components/line-chart.html.
var demoProjects = []Option{
	{Key: "web", Label: "Website", Mark: "W"},
	{Key: "app", Label: "Mobile app", Mark: "M"},
	{Key: "docs", Label: "Docs", Mark: "D"},
}

var demoRanges = []Range{
	{Key: "day", Label: "Day"},
	{Key: "week", Label: "Week"},
	{Key: "month", Label: "Month"},
}

type demoRange struct {
	points, ticks []string
	now           int
	main, compare string
	each, what    string
	grid          []int
	base          []float32
	baseB         []float32
	ka, kb        float32
}

func hours() []string {
	out := make([]string, 24)
	for h := range out {
		hour := h % 12
		if hour == 0 {
			hour = 12
		}
		if h < 12 {
			out[h] = itoa(hour) + "am"
		} else {
			out[h] = itoa(hour) + "pm"
		}
	}
	return out
}

func itoa(n int) string {
	if n < 10 {
		return string(rune('0' + n))
	}
	return string(rune('0'+n/10)) + string(rune('0'+n%10))
}

var demoData = map[string]demoRange{}

func init() {
	days := []string{"Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"}
	ticks := make([]string, len(days))
	for i, d := range days {
		ticks[i] = d[:3]
	}
	nov := make([]string, 30)
	for d := range nov {
		nov[d] = "Nov " + itoa(d+1)
	}
	monthBase := make([]float32, 30)
	monthBaseB := make([]float32, 30)
	for d := range monthBase {
		if d%7 == 0 || d%7 == 6 {
			monthBase[d] = 1500
		} else {
			monthBase[d] = 4500
		}
		if (4+d)%7 == 0 || (4+d)%7 == 6 {
			monthBaseB[d] = 1450
		} else {
			monthBaseB[d] = 4400
		}
	}
	demoData["day"] = demoRange{
		points: hours(), ticks: hours(), now: 14, main: "Today", compare: "Yesterday",
		each: "Hour", what: "today against yesterday",
		grid: []int{1, 2, 3, 4, 6, 12}, ka: 1.05, kb: .93,
		base: []float32{110, 80, 64, 58, 62, 96, 210, 460, 820, 1120, 1290, 1360, 1180, 1260, 1330, 1250, 1130, 960, 720, 510, 360, 260, 190, 140},
	}
	demoData["week"] = demoRange{
		points: days, ticks: ticks, now: 3, main: "This week", compare: "Last week",
		each: "Day", what: "this week against last week",
		grid: []int{1}, ka: 1.04, kb: .92,
		base: []float32{4380, 4720, 4610, 4890, 4420, 1680, 1240},
	}
	demoData["month"] = demoRange{
		points: nov, ticks: nov, now: 18, main: "This month", compare: "Last month",
		each: "Day", what: "this month against last month",
		grid: []int{1, 7, 14}, ka: 1.02, kb: .95,
		base: monthBase, baseB: monthBaseB,
	}
}

// wob is the demo's seeded wobble, so each project's numbers differ but are
// the same on every visit.
func wob(seed, i int) float32 {
	x := math.Sin(float64(seed)*91.7+float64(i)*12.9898) * 43758.5453
	return float32(x - math.Floor(x) - .5)
}

func demoView(source, rangeKey string) View {
	g, ok := demoData[rangeKey]
	if !ok {
		g = demoData["day"]
	}
	p := 0
	size := float32(1)
	for i, o := range demoProjects {
		if o.Key == source {
			p, size = i, []float32{1, .58, .27}[i]
		}
	}
	va := make([]float32, g.now+1)
	for i := 0; i <= g.now; i++ {
		va[i] = round(g.base[i] * g.ka * size * (1 + wob(p+1, i)*.14))
	}
	baseB := g.baseB
	if len(baseB) == 0 {
		baseB = g.base
	}
	vb := make([]float32, len(baseB))
	for i := range baseB {
		vb[i] = round(baseB[i] * g.kb * size * (1 + wob(p+7, i)*.14))
	}
	v := View{
		Points: g.points, Ticks: g.ticks, Now: g.now,
		Main:    Series{Label: g.main, Values: va},
		Compare: &Series{Label: g.compare, Values: vb},
		Grid:    g.grid, Each: g.each, What: g.what,
	}
	if len(g.baseB) > 0 {
		shape := make([]float32, len(g.base))
		for i := range g.base {
			shape[i] = g.base[i] * (1 + wob(p+13, i)*.06)
		}
		v.Projected = make([]float32, 0, len(g.base)-g.now)
		for i := g.now; i < len(g.base); i++ {
			v.Projected = append(v.Projected, round(va[g.now]*shape[i]/shape[g.now]))
		}
	}
	return v
}

func round(v float32) float32 { return float32(math.Round(float64(v))) }

// StageProps is the settled state used by the gallery and shots: active
// editors on the website, today against yesterday.
func StageProps(t tokens.Theme) Props {
	return Props{
		Title:          "Active editors",
		Sources:        demoProjects,
		Source:         "web",
		Ranges:         demoRanges,
		Range:          "day",
		Data:           demoView,
		NowLabel:       "Now",
		ProjectedLabel: "Projected",
		PointName:      "Point",
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
