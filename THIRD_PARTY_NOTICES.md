# Third-party notices

This repository is an **unofficial native MyGo port** of the DesignMe component
library. It contains no DesignMe artwork, logos, brand marks, photography or
audio. The component structure, CSS values and demo copy are reimplemented in
Go from the upstream MIT-licensed source.

## DesignMe (MIT)

Source: <https://github.com/bydesignme/designme-dev>, pinned at
`4af23ba27e97c8df09dd8acde2e8dd5f71e11771`.

- Upstream license: [`third_party/designme/LICENSE`](third_party/designme/LICENSE)
- Upstream notices: [`third_party/designme/NOTICE.md`](third_party/designme/NOTICE.md)

Copyright (c) 2026 DesignMe. Used under the MIT License.

## Inter (SIL Open Font License 1.1)

The Inter font files in `fonts/` are derived from the upstream WOFF2 files,
converted to TrueType for MyGo's `ui.RegisterFont`. The original SIL OFL 1.1
license text is preserved verbatim in
[`fonts/LICENSE-Inter.txt`](fonts/LICENSE-Inter.txt). Copyright (c) 2016-2020
The Inter Project Authors.

## JetBrains Mono (SIL Open Font License 1.1)

The JetBrains Mono font files in `fonts/` are derived from the upstream WOFF2
files, converted to TrueType for MyGo's `ui.RegisterFont`. The original SIL
OFL 1.1 license text is preserved verbatim in
[`fonts/LICENSE-JetBrains-Mono.txt`](fonts/LICENSE-JetBrains-Mono.txt).
Copyright (c) 2020 The JetBrains Mono Project Authors.

## MyGo (MIT)

The native UI toolkit is [`github.com/egoist/mygo`](https://github.com/egoist/mygo),
pinned at `v1.0.0-beta.12`. It is a build-time dependency; its source is not
vendored here. Copyright (c) 2026 MyGo contributors, under the MIT License.

## Icons

The component glyphs (dot, spinner, radar, check, chevron, clip, mic, arrow,
stop, retry, close) are drawn locally with MyGo primitives and small SVG
paths. No third-party icon set, including Phosphor's brand assets, is bundled.
