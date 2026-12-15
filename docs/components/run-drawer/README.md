# run-drawer

Native port of upstream `RunDrawer.tsx` + `run-drawer.css`. A workflow's run
under its canvas: the steps' timeline, the log and each step's data, with Stop,
Follow the run, a fold and a resize handle.

```go
th := tokens.Resolve(tokens.Soft, tokens.Light)
drawer := rundrawer.New(th, rundrawer.Props{
    RunID:  "2088",
    Label:  "Test run",
    State:  rundrawer.Waiting,
    Time:   7.6,
    Tokens: 2600,
    Cost:   0.0117,
    Steps:  rundrawer.Steps,
    Spans:  rundrawer.Spans,
    Log:    rundrawer.Log,
    Waiting: &rundrawer.Question{
        Step:  "approve",
        Title: "Rep approves is waiting for you",
    },
    OnApprove: approve,
    OnReject:  reject,
    OnStop:    stop,
    OnRunAgain: again,
})
```

`Live` signals drive a real run: `State`, `Time`, `Tokens`, `Cost`, `Tab`,
`Filter`, `Follow`, `Expanded`, `Height`, `Selected`. Nil signals fall back to
the static fields; `Follow` and `Expanded` default to true, `Height` to 312.

## Props

| Field | Type | Notes |
| --- | --- | --- |
| `RunID`, `Label` | `string` | Shown as "Test run #2088"; label defaults to Test run. |
| `State` | `running` / `waiting` / `passed` / `failed` / `stopped` | The head's coloured state tag; running adds a spinner. |
| `Time` | `float32` | Seconds since the run started. |
| `Tokens`, `Cost` | `int`, `float64` | Shown after the time as "2.6k tokens, $0.012". |
| `Width` | `float32` | Card width; 0 fills the parent. `StageProps` uses 440. |
| `Compact` | `bool` | Trims the head to the chevron, state tag and Stop, as upstream's container queries do in a 440px card. |
| `Steps` | `[]Step` | The workflow's steps for the strip and Data. Input/Output are ordered `[]Field`. |
| `Spans` | `[]Span` | Timeline bars, a step at level 0 and its calls at level 1. `End` 0 means still running. |
| `Log` | `[]LogLine` | Time, level, title and message. |
| `Waiting` | `*Question` | The step waiting for a person: notice with Approve / Reject. |
| `OnApprove`, `OnReject`, `OnStop`, `OnRunAgain` | `func()` | Buttons appear only when their callback is set. |
| `Tab`, `Filter` | `steps`/`log`/`data`, `all`/`warn`/`error` | Initial tab and log level filter. |
| `Follow`, `Expanded`, `Height`, `Selected` | | Initial state; `Follow`/`Expanded` default true, `Height` 312. |
| `FrozenSpinner` | `bool` | Pins the running spinner to phase zero for captures. |
| `Live` | `*Live` | Signals for the values above. |

`StageProps` is the settled upstream card: 440×472, a moment into a running
test at 1.25s, with the dotted canvas and the step chain, a compact head
(chevron, Running tag, stop icon), and the first four timeline rows (Demo
request form, Research and score, Sonnet 5.5 reads the input, Company lookup).
The tests keep the wider, waiting state to exercise approval, filtering and
Data.

## States

- The head: fold chevron, run label and number, a state tag (running accent,
  waiting amber, passed green, failed red, stopped grey), the time/tokens/cost,
  Stop while live or Run again once ended, and a Follow toggle.
- Steps: a time-axis header, then each step's row with its tile, name, bar and
  duration; model and tool calls indent under their step. Bars take their
  kind's colour, a failed try is red, a retry or wait is hatched amber.
- The waiting notice: amber tint, warning sign, the question and detail, Reject
  and Approve.
- Log: Time/Message header, the level filter menu with counts, coloured level
  tags, and an error line on a red tint.
- Data: finished steps on the left; Field/Value rows for the picked step's
  Input and Output on the right.
- The strip over the drawer: step tiles wired in order, the running step ringed
  in the accent and amber while it retries or waits, done steps ticked; picking
  a tile, a row or a Data step picks it everywhere.
- Folding hides the tabs, body and Follow; the grip drags the drawer taller or
  shorter, and the arrow keys on it do the same (Home/End to the ends).

## Tests

`go test ./components/run-drawer/...` covers tab switching, the log filter, Data selection,
Approve/Reject, Stop/Run again, Follow, folding, the grip's arrow keys, and the
six-theme render loop.
