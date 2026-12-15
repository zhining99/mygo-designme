# Porting contract

Every ported DesignMe component follows this contract. It keeps the 55 upstream
packages (plus `answerthread` and `everythingcard`, which are gallery-only
compositions) in one shape, so the gallery, screenshots, tests and web build treat them
uniformly.

## Source of truth

- Upstream repository: `bydesignme/designme-dev`.
- Pinned commit: see `THIRD_PARTY_NOTICES.md` and `reference/upstream/provenance.json`.
- Upstream component page: `components/<name>.md` (behaviour, props, copy) and
  `components/<name>.html` (settled demo markup).
- Upstream source: `packages/react/src/components/<name>/`.
- A local upstream checkout during porting: `/tmp/designme-dev`.
- An earlier NSGo port, useful for layout logic only: `/Users/zhining/Developer/apps/nsgo-designme`.

Do not copy DesignMe artwork, logos, photographs or audio. Draw icons locally
with `internal/glyphs` or inline SVG paths inside the component package.

## Package shape

Directory: `components/<name>` — `<name>` in kebab case for multiword names
(`components/model-picker`), Go package name without separators (`modelpicker`).

Required public surface:

```go
// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme)

// Optional but preferred: a reusable settled state.
func StageProps(t tokens.Theme) Props

// The component itself. New runs once; later changes arrive through signals.
func New(t tokens.Theme, p Props) ui.Element
```

Rules:

- `New` must not read a signal outside a bound property, `ui.Show`,
  `ui.For`, or `ui.Dynamic`; tests fail on untracked reads.
- Keep mutable state in `Props.Live` signals (`*ui.Signal[T]`). Nil signals
  fall back to the static `Props` field. Callbacks receive plain values.
- Use `tokens.Theme` values only. No hard-coded palette except measured
  upstream anchors that tokens do not expose; name those in `parity.md`.
- Reuse `tokens.Font`, `tokens.FontStyle`, `Theme.CardStyle` and
  `tokens.HatchColor` where they fit.
- Reuse `internal/motion` for shared durations and `internal/glyphs` for
  existing icons. Put package-local icons in the package; do not edit shared
  files.
- No new module dependencies. mygo is `v1.0.0-beta.12`.
- Accessibility: real `ui.Button`/`ui.ButtonBase` for actions, `.Label(...)`
  for icon-only controls, `Role(...)`/`.Expanded(...)`/`.Value(...)` where the
  upstream element has a role. Keyboard handlers via `.OnKey`.
- Static screenshots must settle. Frozen spinners/animations are opt-in
  (`FrozenSpinner`, `NoShimmer`) as in the existing packages.

## Files

```
components/<name>/
  <name>.go          implementation
  demo.go            Demo + StageProps
  <name>_test.go     behaviour tests
docs/components/<name>/
  README.md          usage, props, states
  parity.md          upstream paths, matched anchors, honest gaps
internal/catalog/entries_<group>.go   registration (one file per group)
```

## Gallery registration

Register exactly once in your group's file:

```go
package catalog

import (
    "<module>/components/<name>"
)

func init() {
    Register(Entry{
        Name:     "<name>",
        Title:    "<Upstream title>",
        Category: <category constant from catalog.go>,
        Demo:     <pkg>.Demo,
    })
}
```

The catalog test rejects duplicate names, unknown categories and missing
demos. Do not edit `internal/catalog/catalog.go` or another group's entries.

## Tests

Each package needs at least:

1. An interaction test with `ui.NewTester` that changes signals, clicks the
   primary control, and asserts the new text/state.
2. A style/theme loop over Blueprint/Soft/Studio × light/dark that renders
   without panic and asserts one upstream string.
3. `if u := tt.Untracked(); len(u) > 0 { t.Errorf(...) }` at the end of each
   tester test.

Run only your packages while porting:

```sh
go test ./components/<name>/...
go vet ./components/<name>/...
```

Do not run the whole repository, builds or screenshot exporters; the
integration owner does that once.

## Copy

Use upstream demo copy exactly (including punctuation). Copy is part of the
parity surface; tests assert it.
