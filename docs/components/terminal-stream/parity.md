# terminal-stream parity

Upstream: `packages/react/src/components/terminal-stream/{TerminalStream.tsx,terminal-stream.css}`
at `bydesignme/designme-dev@4af23ba27e97c8df09dd8acde2e8dd5f71e11771`.
Baselines: [`reference/upstream/terminal-stream/`](../../../reference/upstream/terminal-stream/)
with [`provenance.json`](../../../reference/upstream/terminal-stream/provenance.json).
Native: [`shots/terminal-stream/`](../../../shots/terminal-stream/).

Validated moment: the story's `Passed` state — install, build, a failed test,
the agent's fix, the passing test, and “Ran 3 commands” at the foot. The log is
scrolled to its newest line, as upstream's `pinned` scroll does.

## Static comparison

| State | Blueprint L/D | Soft L/D | Studio L/D | Native |
| --- | --- | --- | --- | --- |
| header | reference images | reference images | reference images | 63px / 61px Studio, 16px padding, `--dm-line` hairline |
| passed tag | reference images | reference images | reference images | green `--dm-ok-bg` chip, 22px tall |
| commands | reference images | reference images | reference images | 22px rows, 16px `$` column, mono 12px |
| folded output | reference images | reference images | reference images | last 4 lines, “Show N more lines” |
| note / edit | reference images | reference images | reference images | spark mark, +/− counts, tinted diff lines |
| footer | reference images | reference images | reference images | “Ran 3 commands” with a green check |
| rail | 1px marching dashes | 2px accent on run | none | 1px/2px, no Studio rail |

## Text audit

| Node | Native | Upstream |
| --- | --- | --- |
| Directory | `FontSize(12.5)`, `t.FG2` | `terminal-stream.css:17` |
| Tag | `FontSize(12)`, `t.FG2`/`OK`/`Bad` | `terminal-stream.css:18`, `94-95` |
| `$` and command | `$` mono 500 `AccentFG` (Studio `Muted`); command mono 400, `t.FG` | `terminal-stream.css:40`, `45-46` |
| Output | mono 12px `FixedLineHeight(21.6)`, `t.FG2` + tones | `terminal-stream.css:34`, `40`, `53-55` |
| Note | 12.5px `LineHeight(1.5)` (18.75), `t.FG2` | `terminal-stream.css:82` |
| Summary | 13px, `t.FG` | `terminal-stream.css:87` |

`FixedLineHeight` is used because upstream specifies pixel line heights while
MyGo's `LineHeight` is a multiplier.

## Differences (not hidden)

- The root grows to its content up to 420px (`MaxHeight`) and the body follows
  its end (`FollowEnd`); at 1440×900 the demo settles at 420px with the same
  newest-line scroll region as upstream. The grow spring between heights is
  not animated mid-change.
- Icons use upstream's exact 24×24 paths (`term`, `copy`, `check`, `stop`,
  `spark`, `edit`, `chev-d`, `ok`, `alert`) at xs/s sizes with 1.7px strokes
  (1.5px Studio), and the spinner is an SVG arc with the same .8s linear
  (Blueprint .9s steps(8)) rotation.
- Output lines wrap in the 384px column; exact monospace rasterization differs
  by the bundled JetBrains Mono face at 12px.
- Running-state text shimmer (header tag and newest note), SwapIcon
  crossfades, the header sweep line, Blueprint marching dashes and the live
  block cursor are still not animated in this batch.

## Motion proof

Upstream's strip captures the auto-play run; its timing.json holds the 60Hz
WAAPI samples of the scripted fold/copy interaction. Native shows scripted
fold/copy frames.

| Scenario | Upstream | Native |
| --- | --- | --- |
| fold + copy | [`strip`](../../../proof/motion/upstream/terminal-stream/fold-copy/strip.png) · [`timing`](../../../proof/motion/upstream/terminal-stream/fold-copy/timing.json) | [`strip`](../../../proof/motion/native/terminal-stream/fold-copy/strip.png) · [`timing`](../../../proof/motion/native/terminal-stream/fold-copy/timing.json) |
| reduced motion | — | [`strip`](../../../proof/motion/native/terminal-stream/fold-copy-reduce/strip.png) |

Upstream folds over `--dm-t-fast` and copies with a crossfade
(`terminal-stream.css:70-77`); native uses `motion.Transition(t, "fast")`.
The upstream timing JSON records 60Hz WAAPI samples; its strip is a Playwright
screenshot sequence, so no 60fps claim is made for the strip itself.

## License / brand

Copy and log text are upstream MIT demo text. No brand artwork is embedded.

## Per-node font audit (product gate)

`ui.NewTester` renders the real `terminalstream.StageDemo`, `tt.Find` locates
each node, and the node is compared with an isolated Inter render at the
same size/weight/color at 190 and 220 (±15% ink and mean stroke). Full table
and outline hashes: [`proof/font/lane4-audit.md`](../../../proof/font/lane4-audit.md).

| Node | Real 190 | Isolated 190 | Δ190 | Real 220 | Isolated 220 | Δ220 | Upstream raw 190/220 | Gate |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Passed tag 12px/400 | 109/12.11 | 98/10.89 | +11.2% | 109/12.11 | 98/10.89 | +11.2% | 0/0.00 / 0/0.00 | PASS |
| Exit tag 11.5px/500 | 0/0.00 | 0/0.00 | +0.0% | 55/6.11 | 57/6.33 | +3.5% | 0/0.00 / 45/5.62 | PASS |
| fold button 12px/400 | 263/29.22 | 260/28.89 | +1.2% | 263/29.22 | 260/28.89 | +1.2% | 210/23.33 / 210/23.33 | PASS |
| agent note 12.5px/400 | 1371/44.23 | 1371/44.23 | +0.0% | 1371/44.23 | 1371/44.23 | +0.0% | 1116/36.00 / 1116/36.00 | PASS |
| summary 13px/400 | 235/26.11 | 235/26.11 | +0.0% | 235/26.11 | 235/26.11 | +0.0% | 13/1.44 / 13/1.44 | PASS |

Upstream raw ink is raster-only evidence, not a pass/fail criterion. The
color mask excludes tinted chip backgrounds from ink counts. `Exit 1` was
aligned to upstream `designme.css:206` (11.5px/500); no other parameter was
tuned. The observed upstream `Passed` computed color is recorded as an
evidence note in `proof/font/lane4-audit.md`.

## Structure checklist (1:1)

Component-level side-by-side crop:
[`lane4-terminal-stream-soft-light-pair.png`](../../../proof/structure/lane4-terminal-stream-soft-light-pair.png).

Build-row crop from the upstream static baseline:
[`lane4-terminal-stream-upstream-build-block-soft-light.png`](../../../proof/structure/lane4-terminal-stream-upstream-build-block-soft-light.png),
[`soft-dark`](../../../proof/structure/lane4-terminal-stream-upstream-build-block-soft-dark.png).

| Structure | Upstream | Native |
| --- | --- | --- |
| header icon | 24×24 `term` path, 14px, 1.7px stroke (1.5 Studio) | exact path in `icon("term")`, same stroke |
| copy icon | 24×24 `copy` path, 14px, 1.7px stroke (1.5 Studio) | exact path in `icon("copy")`, check swap on copy |
| build rows | four `dist/...` rows at y=303-381, mono 12px/21.6px, 40px left inset, 2px rail (1px Blueprint) | same rows and rail width; 40px output inset, 16px command padding |
| folded build output | transparent `.dm-tmx-more` button at 32px/16px margins, 8px padding, chev-d rotates 180°; hidden lines fold | same button metrics and chev-d; hidden lines collapse with `ui.Show` + `Collapse` |
| diff line background | add 10% `--dm-add`, delete 10% `--dm-del`, 1px/8px padding, clipped block | `alpha(t.Add, 0.10)` / `alpha(t.Del, 0.10)`, 2/16/32 margins, `s.Padding(1, 8)`, `s.Clip` |
| diff line text | first letter in `--dm-add`/`--dm-del`, rest `--dm-fg2`, mono 12px/21.6 | first rune in `t.Add`/`t.Del`, remainder `t.FG2`, mono 12px/21.6 |
| rail / command rows | 2px rail at 7px, 22px command rows, 16px `$` column, command weight 400 | same rail and command row; `$` mono 500 `AccentFG` (Studio `Muted`) |

Only structure was added; sizes, weights, colors and the shared renderer were
not touched.
