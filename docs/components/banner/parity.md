# banner parity

Upstream: `components/banner.md`, `components/banner.html` and
`packages/react/src/components/banner/{Banner.tsx,banner.css}` at the pinned
`bydesignme/designme-dev` commit.

## Matched anchors

- Region labelled "Announcement"; eyebrow, title, description and action copy
  from the settled demo ("New", "Memory that carries across threads", …,
  "Turn on memory", "What it keeps").
- Seven tones: accent tint of `tokens.Accent`, neutral `Chip`, blue/violet/
  green/amber from the tag palette, warning from `WarnBg`/`WarnMark` with the
  filled warning sign. Tints are mixed onto `Theme.Surface` at 10% (light) and
  14% (dark); Blueprint's accent banner mixes 20% light and 9% dark, as its
  CSS override does.
- Four drawings keep upstream's isometric composition, a dashed floor and a
  hairline weight. They are drawn locally; no DesignMe artwork is copied.
- Primary button rules: 28px pill (0 radius Blueprint), 11px padding, 12.5px
  500 label; white surface with the 8%/.12 inset hairline (Soft/Studio) or
  Blueprint's outer 50% line on coloured banners in light mode, accent in
  Soft/Blueprint dark, Studio dark's ink gradient with depth/press shadows,
  accent on neutral and warning tint with the inset tint hover on warning.
  The Blueprint card edge is an inset 20% tint-mixed hairline.
- Dismiss is a real button labelled "Dismiss"; after it, a quiet
  "Banner dismissed" line keeps the place with an Undo button.

## Differences (not hidden)

- The drawings do not draw themselves in, do not pull apart under the pointer
  and switch instantly: no keyframe strokes or parallax. The settled state is
  the complete drawing.
- Stacked mode implements the narrow layout directly (128px art strip with
  bottom mask fade, 240×160 SVG at .72 anchored 24px in, text padding
  124/24/24, 280px card) instead of a measured container query; the wide mode
  keeps the right-side drawing at its fixed 240×160 size.
- The four drawings use our local approximations of upstream's paths; the
  composition, 240×160 box, stroke weight and mask match but the path data
  is not upstream's exact artwork.
- Dismiss closes immediately rather than playing out over 320ms; the undo line
  is not height-matched to the dismissed card.
- Text does not crossfade when the eyebrow, title or description changes; the
  props are static and changes rebuild the component.
- The gallery demo leaves out the close button, matching the settled upstream
  card.
