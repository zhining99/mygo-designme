# @mygo-designme/solid

Unofficial Solid 2 port of the [DesignMe](https://github.com/bydesignme/designme-dev)
component library. 57 AI-app components — conversation, agent status, review,
sources, workspace, charts, dates, forms, collaboration, product and showcase —
in three styles and two colour modes.

This is a native port, not an affiliated DesignMe product. No DesignMe artwork,
logos, photographs or audio are distributed. See `THIRD_PARTY_NOTICES.md`.

## Install

```sh
npm i @mygo-designme/solid
# or: pnpm add / bun add
```

The registry package is not published yet. Until then, install from the
`npm-pkg` branch, which keeps the package at the repository root and carries
the prebuilt `lib/`:

```sh
npm i github:zhining99/mygo-designme#npm-pkg
pnpm add github:zhining99/mygo-designme#npm-pkg
bun add github:zhining99/mygo-designme#npm-pkg
```

npm 12 disables git dependencies by default (`EALLOWGIT`). For a top-level
dependency, allow them with `npm config set allow-git root` or
`npm_config_allow_git=root npm i`. pnpm and bun need no extra configuration.

GitHub installs have no semver resolution and do not appear in npm search —
pin a tag or commit instead of the branch for reproducible builds.

`solid-js` and `@solidjs/web` are peer dependencies (both `^2.0.5`) — install
them in the host app. Solid 1.x is not supported: the compiled components
target Solid 2's `@solidjs/web` runtime, and 1.x's `solid-js/web` is absent.

## Use

```tsx
import { StatusPill, ModelPicker } from '@mygo-designme/solid';
import '@mygo-designme/solid/styles.css';

export default function App() {
  return (
    <div data-dm data-style="soft" data-theme="light">
      <StatusPill state="reading" label="Reading Figma frames" meta="1 of 4" />
    </div>
  );
}
```

Add `data-dm` to a wrapper (or to `<html>`) to enable the component styles, then
choose a style with `data-style="blueprint | soft | studio"` and a colour mode
with `data-theme="light | dark"`. The attributes can be changed at runtime; the
components pick up the CSS variables immediately.

Import `styles.css` once, anywhere in the app. The components themselves do not
import CSS, so the stylesheet is the single styling entry point.

> **Client-only.** Components build DOM templates when their modules load, so
> importing them on the server throws a Solid "Client-only API called on the
> server side" error. In an SSR setup, load them behind a client-only boundary.

## Fonts

The stylesheet embeds `@font-face` rules for Inter and JetBrains Mono and expects
the bundled `.woff2` files at `@mygo-designme/solid/fonts/*`. Most bundlers handle
this automatically. If you serve assets yourself, copy those files and override
the `--dm-sans` / `--dm-mono` tokens in your own CSS.

## Subpath imports

Every component is also available on its own path, which lets a bundler drop
the rest:

```tsx
import { StatusPill, type StatusPillProps } from '@mygo-designme/solid/components/status-pill';
```

The 57 slugs match the directory names under `src/components/`.

## What ships

- `lib/` — compiled ESM, per-module `.d.ts`, the original CSS files and fonts
- `lib/styles.css` — one aggregated stylesheet in dependency order
- `LICENSE` and `THIRD_PARTY_NOTICES.md`

## Development

The `web/` workspace is also the gallery app used as the parity reference.

```sh
npm run build       # gallery app -> dist/
npm run serve
npm run check       # Solid 2 / catalog guards
npm run build:lib   # publishable library -> lib/
```

`npm run build:lib` regenerates `src/index.ts` from the component directories,
compiles TSX with the Solid Babel plugin, strips CSS imports from the JavaScript,
and emits declarations with TypeScript.
