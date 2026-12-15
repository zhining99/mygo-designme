# Tools and connections

The tools an agent can reach, each with an Off, Ask or Allow permission, its connection state, a Test all button and Connect a tool.

```go
import "github.com/czn574775237/mygo-designme/components/tool-connections"

toolconnections.New(th, toolconnections.Props{
    Tools: []toolconnections.Tool{
        {Key: "figma", Name: "Figma", Detail: "Read and edit frames", Brand: "figma", Permission: toolconnections.Ask},
        {Key: "github", Name: "GitHub", Detail: "designme/web, PRs only", Brand: "github", Permission: toolconnections.Off},
        {Key: "web", Name: "Web search", Detail: "Any public site", Icon: "globe", Color: "b", Permission: toolconnections.Allow},
    },
    Available: []toolconnections.Tool{
        {Key: "linear", Name: "Linear", Brand: "linear"},
    },
    OnTest:      func() {},
    OnReconnect: func(key string) {},
})
```

The settled upstream demo is `toolconnections.Demo(th)`; `toolconnections.StageProps(th)` returns the same five tools and three available tools.

## Props

| Prop | What it does |
| --- | --- |
| `Tools` | The connected tools. Without `Live.Tools`, the card keeps its own list. |
| `Available` | Tools listed under Connect a tool, minus the ones already connected. |
| `OnToolsChange` | Called with the full list after a permission change or a connection. |
| `OnConnect` | Called with a tool picked from Connect a tool; it joins with "Just connected" and Ask. |
| `OnTest` | Adds Test all. Report progress through each tool's `Status` and `Note`. |
| `Testing` / `Live.Testing` | Test all shows a spinner and "Testing" and waits. |
| `OnReconnect` | Called by the Reconnect button of a tool with `StatusError`. |
| `Title` | Defaults to "Tools and connections". |
| `Status` / `Live.Status` | The line in the foot, like "4 of 4 healthy". |
| `Healthy` / `Live.Healthy` | Leads the status line with the green tick when not testing. |

`Live.Tools`, `Live.Testing`, `Live.Status` and `Live.Healthy` make the card controlled.

## States

- `PermissionOff`, `PermissionAsk`, `PermissionAllow` (values `"off"`, `"ask"`, `"allow"`); empty means Ask.
- `StatusOK`, `StatusTesting`, `StatusError`, `StatusReconnecting` (values `"ok"`, `"testing"`, `"error"`, `"reconnecting"`).
- A connected tool shows a green dot; a failed or reconnecting one a red dot and Reconnect; testing shows a small ring. Off has no dot and dims the tile and name.
- `Note` replaces the detail line while set; it is red on a failed tool.
- The permission switch is a `group` named "<tool> permission" with Off / Ask / Allow buttons and tooltips.

## Accessibility

Rows are list items in a list named "Tools". Each permission switch is a labelled group of three buttons with tooltips such as "Agent asks first". Test all, Reconnect and Connect a tool are buttons; the menu has `menuitem` rows. The state dot is decorative, as upstream. The permission switch names its tool, and the status line announces the result of a test.

## Tests

`toolconnections_test.go` covers permission changes, connecting a tool, Test all, the status line, an error row's Reconnect and the six themes. Run `go test ./components/tool-connections/...`.
