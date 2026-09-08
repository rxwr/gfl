# GFL Live2D Viewer

## [**Try the live demo**](https://gfl-live2d.github.io/)

[![Viewer](https://img.shields.io/badge/Viewer-gfl--live2d.github.io-2ea44f?style=for-the-badge)](https://gfl-live2d.github.io/)

Browser-based Live2D model viewer for Girls' Frontline. Built with SvelteKit 5, PixiJS 8, and [untitled-pixi-live2d-engine](https://github.com/Untitled-Story/untitled-pixi-live2d-engine).

This app is currently in beta. Assets are not included in this repository. You supply your own.

## Features

- Model browser with search, sort, variant switching.
- Focus tracking (click, hold, or touch to pull the model's gaze).
- Motion and voice playback with caption overlay.
- Pinch/scroll zoom, middle-click pan, right-click background drag.
- Background image drop/paste.
- Deep link: `?model=<gun-code>&variant=<variant-name>`, or a path route like `/pa-15/damaged`.
- Hide UI via `?ui=0`, or drop it entirely with a path route or `?only=<gun-code>`.
- Load-time control over framing, focus, captions and volume. See [`URL_PARAMETERS.md`](URL_PARAMETERS.md).
- Iframe-friendly: the app generates a ready embed snippet for the selected model.
- Keyboard shortcuts (M move, F focus, +/- zoom, 0 reset background, Ctrl+V paste).

## TODO

- Multi-instance Live2D: load several models at once, control them independently, and layer them.
- Browse and pick from default static and Live2D backgrounds from the game, instead of requiring a user-supplied image.

## Getting Started

```bash
bun install
bun run dev
```

Open <http://localhost:5173>.

Clone with `--recurse-submodules`, or run `git submodule update --init` if you already cloned.
The `gfl-data-miner-python` submodule is only needed for the extraction scripts, not to run the viewer.

> Nothing in the codebase is bun-specific, so `pnpm`/`npm`/`yarn` should work too.

### Asset layout

The viewer expects assets under `static/assets/`:

```
static/assets/
  models/<gun-code>/<variant>/...   # Cubism 3 model files (model3.json + moc3 + textures + motion3.json)
  audio/<char-id>/*.ogg             # Voice lines (optional)
```

To point at a CDN instead, set `PUBLIC_CDN_URL` (falls back to `/assets`):

```bash
PUBLIC_CDN_URL=https://cdn.example.com
```

## URL Parameters

The viewer takes its model, variant, framing, theme and audio from the query:

```
/pa-15?ui=0&zoom=1.5&y=-60&focus&volume=0
```

See [`URL_PARAMETERS.md`](URL_PARAMETERS.md) for every parameter, path routes, display-only mode
and subdomain mode.

## Embedding

The viewer is iframe-friendly. Open Direct Access, Embedding in the app: it builds a ready
snippet for the selected model and variant, with a toggle for whether the control panel comes
along. Copy that rather than writing one by hand.

The snippet already carries `style="background: transparent"`, since browsers paint an opaque
iframe background by default. Add `allowtransparency="true"` for older engines.

Everything below is for cases the panel does not cover.

### Framing headers

These control whether a third-party page may put the viewer in an iframe. They are set by whatever
serves the app, and are unrelated to CORS. Check that your deployment does **not** send:

- `X-Frame-Options: DENY` or `SAMEORIGIN`
- `Content-Security-Policy: frame-ancestors 'self'` (or a list that excludes your embedder)

SvelteKit and `@sveltejs/adapter-node` don't set either by default, but reverse proxies often do. To
allow any origin:

```nginx
# nginx
add_header Content-Security-Policy "frame-ancestors *;" always;
# and remove any `add_header X-Frame-Options ...;` line
```

```caddyfile
# Caddy
header Content-Security-Policy "frame-ancestors *;"
header -X-Frame-Options
```

To allow specific sites only, replace `*` with a space-separated list, e.g.
`frame-ancestors https://example.com https://*.example.org`. `X-Frame-Options` has no multi-origin
form, so drop it entirely and let `frame-ancestors` do the work.

### CORS headers

Separate problem, and it applies whether or not the viewer is embedded. When assets are served from
another origin (`PUBLIC_CDN_URL`, or the mirror a static build falls back to), the host serving
**the assets** must allow cross-origin reads. WebGL is strict here: a texture fetched without CORS
approval taints the canvas and the model fails to draw.

```nginx
# nginx, on the asset host
add_header Access-Control-Allow-Origin "*" always;
```

```caddyfile
# Caddy, on the asset host
header Access-Control-Allow-Origin "*"
```

Same-origin deployments (`/assets` under the app itself, the `adapter-node` default) need none of
this.

The copy-link button and the embed snippet's `allow="clipboard-write"` require no extra headers.

## Data Files

The viewer ships with pre-extracted JSON metadata under `src/lib/data/`:

- `live2d.json`: character metadata (id, code, skin, fit_gun)
- `motions.json`: motion lookup
- `voice.json`: voice line captions
- `variants.json`: per-model variant list
- `costumes.json`, `names.json`: generated display-name lookups
- `aliases.json`: hand-maintained alternate model names
- `live2d-overrides.json`: hand-maintained per-model render placement
- `name-overrides.json`: hand-maintained corrections applied to generated names
- `censor.json`: hand-maintained per-model part visibility rules

To regenerate the game-derived files and the per-variant `data.json` payloads, see
[`scripts/README.md`](scripts/README.md). The sync step embeds the applicable hand-maintained aliases
and overrides into each character payload.

## Using the Controller Standalone

The main use is the app above: host the whole viewer with its UI. The other is to drop the model
renderer into your own page and skip the UI entirely.

`Live2DController` manages a PixiJS application and an `untitled-pixi-live2d-engine` model, with no
dependency on SvelteKit or the viewer UI. It renders and exposes motions, zoom, focus and part
control; input bindings and any UI are yours to build.

`bun run build:lib` writes three standalone files to `dist/`, all committed in the release tag:

- [module-example.html](https://gfl-live2d.github.io/demo/module-example.html) imports `viewer.js`,
  an ES module bundling PixiJS and the engine.
- `viewer.global.js` is the equivalent bundled IIFE for a plain script tag.
- [global-example.html](https://gfl-live2d.github.io/demo/global-example.html) loads
  `viewer.external.js` with plain script tags, reading PixiJS and the engine off the `PIXI` global
  the way the Cubism SDK does.

All three need Cubism Core on the page first. The GitHub Release page currently attaches
`viewer.js`; the complete three-file output is under `dist/` in the corresponding tag.

## Licence

MIT. See `LICENSE`.

GFL game assets are property of Sunborn / MICA Team and are not distributed here.
