# mygo-designme

Unofficial native [MyGo](https://github.com/egoist/mygo) port of the
[DesignMe](https://github.com/bydesignme/designme-dev) component library.
Every widget is drawn by MyGo's native UI from Go — no WebView, HTML,
JavaScript or frontend build in the delivered app. The same view runs on the
desktop and in browsers through MyGo's `js/wasm` backend.

This is a **native port, not an affiliated DesignMe product**. No DesignMe
artwork, logos, photographs or audio are distributed. See
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for attribution and the
bundled font licences.

## Version

- Port: the full 55-component upstream library, in its ten sections, plus two
  gallery-only showcase cards (`answer-thread`, `everything-card`)
- Upstream: `bydesignme/designme-dev@4af23ba27e97c8df09dd8acde2e8dd5f71e11771`
- MyGo: `github.com/egoist/mygo v1.0.0-beta.12` (latest beta), signals
- Go: 1.27.3 or newer

## Gallery

```sh
go run ./cmd/gallery
```

The gallery is organized the way upstream's library is:

- a category menu for Conversation, Agent status, Review and approve, Sources
  and output, Workspace, Charts and tables, Dates, Forms and inputs,
  Collaboration, Product and Showcase;
- each category is shown in batches of six component cards, with batch tabs;
- `Open` shows one component on its own at its natural 1:1 size, hugging the
  demo's 440px width and growing with its height, so type, icons and popovers
  keep the component's real proportions; the stage lists the rest of the
  section for jumping;
- the header switches Blueprint / Soft / Studio and light / dark, and the
  whole gallery rebuilds from signals when either changes.

The web build is the same application:

```sh
go tool mygo build -platform web -o dist ./cmd/gallery
# serve dist/web/ from any static file server
```

Deep-link a component with `?component=<slug>`, for example
`http://127.0.0.1:8000/?component=model-picker`.

To export offscreen 1440×900 renders of every component in all six themes:

```sh
go run ./cmd/gallery -shots -out shots
```

`ui.Render` paints each frame in memory. It does not capture the display, so it
needs no screen-recording permission and never writes black placeholders.

## Packages

| Package | Component |
| --- | --- |
| `tokens` | Blueprint / Soft / Studio × light / dark themes |
| `internal/catalog` | The single component registry the gallery reads |
| `internal/galleryshots` | Gallery view, batch navigation and offscreen exporter |
| `internal/glyphs`, `internal/motion` | Shared icons and measured motion |
| `components/<name>` | One Go package per upstream component, with `Demo` and tests |

Each component follows [`docs/porting-contract.md`](docs/porting-contract.md):
`New(t tokens.Theme, p Props) ui.Element`, static props, optional `Live`
signals, `Demo`, tests with `ui.NewTester`, and `README.md` + `parity.md`
under `docs/components/<name>/`.

## Verification

```sh
go vet ./...
go test ./...
go test ./internal/catalog -run 'TestCatalog|TestEveryDemoRenders' -v
CGO_ENABLED=0 go test ./...
go tool mygo vet <each package directory>
go build ./cmd/gallery
go tool mygo build -platform web -o dist ./cmd/gallery
```

CI runs the same set. The catalog guardrail rejects a missing component, a
duplicate entry, a component with no demo, and a component without its two
docs files. `TestEveryDemoRenders` renders every registered demo in three
themes and rejects untracked signal reads.

## Web track (Solid 2 + rspack)

`web/` is a second implementation of the same components in Solid 2, built with
rspack. It is the template the MyGo port is checked against, and both are kept
in lockstep by shared inputs rather than by hand:

- **Tokens**: `cmd/tokencss` writes `web/src/tokens.css` from the Go `tokens`
  table, so colour, radius, spacing, weights and durations cannot drift. Run
  `go run ./cmd/tokencss` after changing `tokens/`.
- **References**: `tools/capture-all.mjs` screenshots the pinned upstream site
  into `reference/upstream/` (55 components × 3 styles × 2 themes).
- **Parity score**: `go run ./cmd/pixeldiff -all` compares a native render with
  the reference and prints mismatch share and mean channel error, aligned by
  content box. The web build is measured the same way before it is accepted as
  the template.

```sh
cd web
npm install
npm run build      # dist/
npm run serve      # dev server
```

All 57 Solid components are ported, each with its demo, title and a matching
gallery entry. The tree is also packaged as an installable library: run
`npm run build:lib` in `web/` to produce `web/lib/`. It is not on the npm
registry yet — install it from the `npm-pkg` branch instead:

```sh
npm i github:zhining99/mygo-designme#npm-pkg
```

npm 12 needs `npm config set allow-git root` first; pnpm and bun need no extra
setup. See [`web/README.md`](web/README.md) for usage and the Solid 2-only
requirement.

## Scope

The 55 upstream components are the library listed in
`bydesignme/designme-dev/llms.txt` at the pinned commit. `answer-thread` and
`everything-card` are gallery-only compositions with no upstream original; each
says so in its `parity.md`. Templates (Sales CRM,
workflow editor, whiteboard) are separate upstream pages and are not part of
this component library port.
