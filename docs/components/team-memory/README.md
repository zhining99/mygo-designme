# Team memory

What the agent remembers about a team, filtered by kind, editable in place and forgotten with an Undo.

```go
import "github.com/czn574775237/mygo-designme/components/team-memory"

teammemory.New(th, teammemory.Props{
    Kinds: []teammemory.Kind{
        {Value: "brand", Label: "Brand", Color: th.AccentFG},
        {Value: "process", Label: "Process", Color: th.Muted},
    },
    Memories: []teammemory.Memory{
        {ID: "1", Kind: "brand", Text: "Headlines stay under eight words", Icon: "comment", Source: "You told the agent, Aug 30"},
    },
    Activity: &teammemory.Activity{Text: "Used in 14 answers this week"},
})
```

The settled upstream demo is `teammemory.Demo(th)`; `teammemory.StageProps(th)` returns the same state for embedding.

## Props

| Prop | What it does |
| --- | --- |
| `Title` | The panel title; defaults to "Team memory". |
| `Icon` | The header icon; defaults to "book". |
| `Kinds` | A value, tab label and text colour for each kind. |
| `Memories` | The memories, newest first. When there is no `Live.Memories`, the panel keeps its own copy. |
| `Filter` | `"all"` or a kind's value; defaults to `"all"`. |
| `AllLabel` | The first tab; defaults to "All". |
| `Activity` | The line at the foot, optionally with a `Brand`/`Icon` and `Live` shimmer flag. |
| `EditedSource` | The source an edited memory gets; defaults to "Edited by you, just now". |
| `NewLabel`, `UsedLabel` | The tags; default to "New" and "Used". |
| `UndoFor` | How long the Undo line stays; defaults to 4s. |
| `NoShimmer` | Keeps a learning memory's text still for static captures. |

Callbacks: `OnMemoriesChange`, `OnFilterChange`, `OnEdit`, `OnForget`, `OnRestore`.

`Live` replaces any of `Memories`, `Filter` and `Activity` with a signal. Edit and Forget update the memories signal (or the internal copy), then call the matching callback.

## States

- A memory marked `Learning` shows a spinner instead of its source, dims and shimmers its text, and has no Edit or Forget.
- `IsNew` shows the New tag; `Used` shows the Used tag.
- Edit turns the text into a field; Enter or leaving it saves the trimmed text, sets `EditedSource`, replaces the brand with an edit icon and calls `OnEdit`. Empty text keeps the old text.
- Forget removes the memory and leaves an inline `Forgot “…”` line with Undo for `UndoFor`; Undo restores it at its old place and calls `OnRestore`.
- The filter tabs are real tabs: `All`, then one per kind, with the selected tab underlined.

## Accessibility

The filter is a `tablist` named "Filter" with a `tab` per option and `selected` on the current one; the memories are a list named "Memories" of list items. Edit and Forget are buttons with names and tooltips, disabled while a memory is learning. Tags and sources are written text, not just marks.

## Tests

`teammemory_test.go` drives the filter, an edit, a forget and an undo through `ui.NewTester`, and renders the upstream demo in all six themes. Run `go test ./components/team-memory/...`.
