package modelpicker

import "github.com/czn574775237/mygo-designme/tokens"

func demoModels() []Model {
	return []Model{
		{
			ID: "opus", Name: "Opus 5.5", Mark: "O", Tone: TonePurple,
			Note: "Deepest reasoning, slower", Speed: 2, Quality: 5, Cost: 5,
			SpeedDetail: "38 tokens a second", QualityDet: "Quality 5 of 5", CostDetail: "$0.021 a reply",
		},
		{
			ID: "sonnet", Name: "Sonnet 5.5", Mark: "S", Tone: ToneAccent,
			Note: "Balanced, the default for design work", Speed: 4, Quality: 4, Cost: 2,
			SpeedDetail: "74 tokens a second", QualityDet: "Quality 4 of 5", CostDetail: "$0.006 a reply",
		},
		{
			ID: "haiku", Name: "Haiku 5.5", Mark: "H", Tone: ToneGreen,
			Note: "Fastest, for quick edits", Speed: 5, Quality: 3, Cost: 1,
			SpeedDetail: "142 tokens a second", QualityDet: "Quality 3 of 5", CostDetail: "$0.001 a reply",
		},
	}
}

// StageProps is upstream's settled demo state: the open list with Sonnet 5.5
// picked and Medium thinking, with no confirmation under it.
func StageProps(t tokens.Theme) Props {
	return Props{
		Models: demoModels(),
		Value:  "sonnet",
		Effort: "Medium",
		Open:   true,
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
