# status-pill parity

Upstream: `packages/react/src/components/status-pill/{StatusPill.tsx,status-pill.css}`
at `bydesignme/designme-dev@4af23ba27e97c8df09dd8acde2e8dd5f71e11771`.
Baselines: [`reference/upstream/status-pill/`](../../../reference/upstream/status-pill/),
provenance in [`provenance.json`](../../../reference/upstream/provenance.json).
Native renders: [`shots/status-pill/`](../../../shots/status-pill/).
Every provenance entry has `validated: true`, the expected text, and empty `truncated`/`blurred` lists; a frame taken mid width-animation or with clipped text is rejected. Both sets are 1440×900; upstream frames were captured from the locally served
static demo with Playwright at 1440×900, clipped to the component stage (site
header, sidebar and demo switcher hidden). The native frames are `ui.Render`
output, not display captures.

## Static comparison

| State | Blueprint L/D | Soft L/D | Studio L/D | Native result |
| --- | --- | --- | --- | --- |
| idle | reference images | reference images | reference images | pale dot, `FG2` label |
| thinking | reference images | reference images | reference images | four-dot mark, shimmer |
| reading | reference images | reference images | reference images | radar mark, shimmer |
| working | reference images | reference images | reference images | spinner, shimmer |
| waiting | reference images | reference images | reference images | amber dot |
| done | reference images | reference images | reference images | green check |
| pill / bar | 40px square hairline / `row+45` | 40px rounded soft shadow / `row+45` | 36px hairline pill / `row+45` | matched per style; Blueprint uses radius 0 and a 1px hairline shadow |
| file chip, action | 24px chip, 28px button | same | 28px ink button | matched |
| disabled | hatch in upstream | half opacity | half opacity | `--dm-dis-hatch` via `ui.Stripes` in Blueprint |

## Differences (not hidden)

- Blueprint's disabled hatch is drawn with `ui.Stripes` (`--dm-dis-hatch`);
  Soft and Studio keep upstream's half-opacity disabled fill. See the
  "Latest fixes" section below.
- The reading radar is a 13px ring with an open right arc and a 6px solid
  centre, both `t.FG`; the ring rotates `.9s linear` (`1s steps(8)` in
  Blueprint). Think is four 3.4px dots rotating 0→180° with staggered
  `.35` pulses over 1.6s; Working is a 12px 1.5px spinner; Waiting is the
  6px `WarnMark` dot; Done is the 14px `ok` circle-check.
- Shimmer sweeps a text-only faint band across the label over a 2.2s linear
  cycle without tinting the pill behind it; reduced motion hides it and
  keeps `t.FG`. Static demo captures no longer set `NoShimmer`.
- A state/label change keeps the previous snapshot (glyph, label, meta,
  file, action) as the row fades/blurs/translates out for 180ms, then swaps
  to the live snapshot which enters over 320ms (220ms Studio). A pill↔bar
  change fades the row and track, swaps shape at 170ms, and restores the
  row at 430ms.
- The row's blur snaps rather than tweening (MyGo transitions cover opacity
  and transforms); opacity and the Studio -3px translate animate.
- Tooltip on the action button is not present upstream's pill either (the
  demo shows plain Review). No change.
- 1440×900 is our gallery format. Upstream's own shipped thumbnails are
  640×400 and its OG cards 1200×630; those are auxiliary only.

## Motion proof

| Scenario | Upstream | Native |
| --- | --- | --- |
| pill↔bar width morph | [`video`](../../../proof/motion/upstream/status-pill/pill-bar/video.mp4) · [`strip`](../../../proof/motion/upstream/status-pill/pill-bar/strip.png) · [`timing`](../../../proof/motion/upstream/status-pill/pill-bar/timing.json) | [`video`](../../../proof/motion/native/status-pill/pill-bar/video.mp4) · [`strip`](../../../proof/motion/native/status-pill/pill-bar/strip.png) · [`timing`](../../../proof/motion/native/status-pill/pill-bar/timing.json) |
| state loop | [`video`](../../../proof/motion/upstream/status-pill/state-loop/video.mp4) · [`strip`](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [`video`](../../../proof/motion/native/status-pill/state-loop/video.mp4) · [`strip`](../../../proof/motion/native/status-pill/state-loop/strip.png) |
| hover/press | [`video`](../../../proof/motion/upstream/status-pill/hover-press/video.mp4) · [`strip`](../../../proof/motion/upstream/status-pill/hover-press/strip.png) | [`video`](../../../proof/motion/native/status-pill/hover-press/video.mp4) · [`strip`](../../../proof/motion/native/status-pill/hover-press/strip.png) |

Upstream pill↔bar: 170ms shape swap, 430ms total morph; width `.6s` and
height/radius `.5s` with `--dm-ease` (Studio width `--dm-t`, height/radius
`.42s`). Native: `ui.Transition` Width/Height/Radius, 600ms Soft/Blueprint
and 340ms Studio with the matching easing (one duration covers all three).
Progress fill: 800ms Soft/Blueprint, 600ms Studio.

## State × style × theme matrix

| State | Style | Mode | Upstream | Native | Note |
| --- | --- | --- | --- | --- | --- |
| idle | blueprint | light | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| idle | blueprint | dark | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| idle | soft | light | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| idle | soft | dark | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| idle | studio | light | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| idle | studio | dark | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| thinking | blueprint | light | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| thinking | blueprint | dark | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| thinking | soft | light | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| thinking | soft | dark | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| thinking | studio | light | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| thinking | studio | dark | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| reading | blueprint | light | [frame](../../../reference/upstream/status-pill/blueprint-light.png) | [frame](../../../shots/status-pill/blueprint-light.png) | settled demo state; static baseline |
| reading | blueprint | dark | [frame](../../../reference/upstream/status-pill/blueprint-dark.png) | [frame](../../../shots/status-pill/blueprint-dark.png) | settled demo state; static baseline |
| reading | soft | light | [frame](../../../reference/upstream/status-pill/soft-light.png) | [frame](../../../shots/status-pill/soft-light.png) | settled demo state; static baseline |
| reading | soft | dark | [frame](../../../reference/upstream/status-pill/soft-dark.png) | [frame](../../../shots/status-pill/soft-dark.png) | settled demo state; static baseline |
| reading | studio | light | [frame](../../../reference/upstream/status-pill/studio-light.png) | [frame](../../../shots/status-pill/studio-light.png) | settled demo state; static baseline |
| reading | studio | dark | [frame](../../../reference/upstream/status-pill/studio-dark.png) | [frame](../../../shots/status-pill/studio-dark.png) | settled demo state; static baseline |
| working | blueprint | light | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| working | blueprint | dark | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| working | soft | light | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| working | soft | dark | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| working | studio | light | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| working | studio | dark | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| waiting | blueprint | light | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| waiting | blueprint | dark | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| waiting | soft | light | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| waiting | soft | dark | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| waiting | studio | light | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| waiting | studio | dark | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| done | blueprint | light | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| done | blueprint | dark | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| done | soft | light | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| done | soft | dark | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| done | studio | light | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |
| done | studio | dark | [motion](../../../proof/motion/upstream/status-pill/state-loop/strip.png) | [motion](../../../proof/motion/native/status-pill/state-loop/strip.png) | state exercised in motion proof; no separate static baseline |

## Latest fixes (font weight, color, motion)

- All label, meta and file-chip text now declares `t.WeightRegular` and the
  bundled Inter 400 face is selected (see `docs/font-parity.md`).
- Glyph colors match upstream's `Glyph`: live states use `t.FG`, waiting
  uses `t.WarnMark`, done uses `t.OKMark`, idle's dot uses `t.Faint`.
- Blueprint uses square corners and a hairline shadow (already fixed earlier);
  disabled states now use `--dm-dis-hatch` via `ui.Stripes`.
- State label transition: 180ms exit with 4px blur, 320ms enter; progress 800ms.
  Shimmer sweep and the two-beat fade are implemented; see the next section
  and `docs/motion-parity.md`.
- Root width is intrinsic (`s.Fit`), the row fills the pill's height and
  centers vertically, meta uses tabular numerals and 1.5 line height, and a
  zero-width end spacer participates in the pill gap (hidden in bar mode).
- Studio dark uses the `.5/.6` contact/short shadow colors; Blueprint keeps
  its square corners and 50% line hairline.

## Shimmer and label color (current round)

- The live label text is `t.FG`, idle label is `t.FG2`, and meta remains
  `t.Muted` with tabular numerals. All glyph marks use their state colour
  above; reading's ring and centre are both `t.FG`.
- Static gallery shots render the live demo without `Props.NoShimmer`; at
  the captured phase the band is offscreen, matching upstream's `t=900ms`
  frame where the sweep window is all `t.FG`.
- In motion, three clipped copies of the label in `t.Faint` (31%/20%/9%
  half-widths) sweep across in a 2.2s linear cycle, reproducing
  `background-clip: text` without painting the pill background.
- File chips use the 12.5px `.dm-fchip` pill metrics, inset 50% line ring,
  type colour (`t.React`, `t.PM`, `t.PR`, `t.PL`) and uppercase 9.5/500
  extension text.
- All label, meta and chip text sets `tokens.Font(t, t.WeightRegular)`.
