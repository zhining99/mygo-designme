# Model picker

The native port of DesignMe's Model picker: a model radio list with speed,
quality and cost meters, a busy or checking status, a warning notice with a way
out, and the thinking effort in a small menu.

```go
import (
	"github.com/czn574775237/mygo-designme/components/model-picker"
	"github.com/czn574775237/mygo-designme/tokens"
)

th := tokens.Resolve(tokens.Soft, tokens.Light)
modelpicker.New(th, modelpicker.StageProps(th))
```

## Behaviour

- The trigger names the picked model and effort and opens and closes the list.
  Escape closes the list and puts the focus back on the trigger.
- Each model row is a radio. A click or the arrow keys pick a model, wrapping at
  the ends, and call `OnValueChange`.
- `Speed`, `Quality` and `Cost` are five-step meters from 1 to 5. Each meter
  carries its `SpeedDetail`, `QualityDet` or `CostDetail` as a tooltip and the
  picked row's meters take the accent mark.
- `StatusChecking` spins beside the model name; `StatusBusy` turns the tile and
  the line amber. Either replaces `Note` with `StatusText`.
- A non-nil `Suggestion` opens a warning notice under the rows. The last action
  button takes the warning tint, as upstream's `Use Sonnet on high`.
- The thinking menu lists `Efforts`, defaults to Off, Low, Medium and High, and
  shows the picked level's `Detail` under "Thinking".
- A `Note` adds a confirmation with a green check under the picker. In Studio it
  becomes the card's last strip.

`StatusReady` is the default status. The component calls `OnValueChange` for a
busy model too: checking availability belongs to the caller, as upstream.

## Props

| Prop | What it does |
| --- | --- |
| `Models []Model` | The rows: `ID`, `Name`, `Mark`, `Tone`, `Note`, the three 1–5 values and their details, and `Status`/`StatusText`. |
| `Value string` | The picked model's id. Empty picks the first model. |
| `Effort string` | The picked effort label. Empty picks the third effort, or the last. |
| `Efforts []Effort` | The thinking levels; defaults to `DefaultEfforts`. |
| `Open bool` | The initial fold state. |
| `Suggestion *Suggestion` | The warning text and its actions. |
| `Note string` | The confirmation under the picker. |
| `Label string` | The label beside the trigger; defaults to "Model for this chat". |
| `OnValueChange func(string)` | Called when a model is picked. |
| `OnEffortChange func(string)` | Called when the thinking level changes. |
| `OnOpenChange func(bool)` | Called when the trigger or Escape opens or closes the list. |
| `Live *Live` | Signals for models, value, effort, open, suggestion and note; a nil signal falls back to the prop. |

`Tone` is `ToneAccent` (upstream `--dm-c1`), `TonePurple` (`--dm-pl`) or
`ToneGreen` (`--dm-pm`).

## Demo

`Demo` and `StageProps` settle upstream's initial demo state: the list is open,
Sonnet 5.5 is picked with Medium thinking, and no confirmation shows. The
gallery shows it in all six themes.
