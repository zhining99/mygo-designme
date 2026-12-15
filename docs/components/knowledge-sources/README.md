# Knowledge sources

The files, websites and folders an agent knows, each with how far it has been indexed, a row menu, and Add source.

```go
import "github.com/czn574775237/mygo-designme/components/knowledge-sources"

knowledgesources.New(th, knowledgesources.Props{
    Sources: []knowledgesources.Source{
        {Key: "docs", Kind: knowledgesources.Folder, Name: "Product docs", Count: 86, State: knowledgesources.Ready, Synced: "2m ago", Chunks: 642},
        {Key: "pdf", Kind: knowledgesources.Files, Name: "Brand book 2024.pdf", Count: 24, State: knowledgesources.Queued},
    },
    Folders: []knowledgesources.SourceFolder{
        {Key: "specs", Name: "Design specs", Detail: "Google Drive"},
    },
    OnResync:        func(key string) {},
    OnRemove:        func(key string) {},
    OnAddWebsite:    func(address string) {},
    OnConnectFolder: func(key string) {},
})
```

The settled upstream demo is `knowledgesources.Demo(th)`; `knowledgesources.StageProps(th)` returns its two indexed sources, an indexing PDF and two folders.

## Props

| Prop | What it does |
| --- | --- |
| `Sources` | The sources. The package reports actions through callbacks and does not mutate the list; supply `Live.Sources` to redraw it. |
| `OnUpload` | Adds "Upload files" to Add source. The native package has no file picker, so the host opens one. |
| `OnAddWebsite` | Adds "Add a website"; the address is handed over without `http(s)://` or a trailing slash. |
| `Address` / `Live.Address`, `OnAddressChange` | The field's controlled value and change callback. |
| `Folders` | Folders listed under Connect a folder. |
| `OnConnectFolder` | Called with a folder's key. |
| `OnResync`, `OnRemove`, `OnFix` | Row actions; Re-sync is unavailable while queued or indexing. |
| `Title` | Defaults to "Knowledge sources". |
| `Status` / `Live.Status` | Replaces the default "N chunks indexed" line. |

## States

- `Queued`, `Indexing`, `Ready`, `Failed` (values `"queued"`, `"indexing"`, `"ready"`, `"failed"`).
- `Kind` is `Files`, `Web` or `Folder` (`"files"`, `"web"`, `"folder"`), with a local icon on an avatar-colour tile.
- Indexing shows a 56px progress bar and "64 of 142 pages" (or files) from `Done`, `Count` and `Unit`.
- Ready reads "142 pages · Synced 2m ago"; queued reads `Note` or "Queued"; failed shows `Error` in red with its `Fix` button and Remove.
- With no sources it shows the empty state: a sketch of the list, "No sources yet", one line and Add source.

## Accessibility

The sources are a list named "Sources"; each row's menu button is named "Actions for <source>". An indexing row's bar is a progress bar with the count as its value text. Menu rows are `menuitem`s. The status line is a text role, and a failed reason wraps rather than being truncated.

## Tests

`knowledgesources_test.go` covers index progress, the status line, row Re-sync and Remove, adding a website, connecting a folder, the failed fix, the empty state and the six themes. Run `go test ./components/knowledge-sources/...`.
