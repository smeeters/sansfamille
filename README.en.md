# Orphan Rescue

Penpot plugin that reconnects **orphan component instances** (copies that lost their link to the library, typically after a server migration) to the right component, **keeping what you changed** (text, icon, fills, strokes, visibility, opacity, font size).

🇫🇷 [Version française](README.md)

## Install

Penpot → plugin manager → paste this address:

```
https://smeeters.github.io/sansfamille/manifest.json
```

## What it does

- Lists orphan roots on the page or in the selection, grouped by name, with their source.
- If nothing is found, **select the right component in Penpot** and click “Use the selected component”.
- Finds the **probable source** when the name does not match exactly (name score, node count, confidence level).
- **Before / after PNG preview** and a plain-language list of the content that will be preserved.
- **Batch** reconnection (page, selection, one component), interruptible, with grouped cancel.
- Downloadable **report** (.txt / .json) and **values saved** before each change (.json).
- Interface in English or French (detected from the browser, EN/FR selector remembered).

## Methods

- **In place** (default): the root keeps its id, place and layout. A probe on a clone runs first; if it fails, nothing is touched.
- **Replace**: builds a new instance, swaps it in, then deletes the orphan (new id). Cancellable until confirmed.

## Limits

- Only orphan **roots** are reconnected; the source library must be connected.
- Structure differences between the orphan and the component refuse the reconnection.
- Penpot may freeze for a moment after deletions: do not relaunch anything.

## Privacy

Everything happens inside the file. The plugin sends nothing outside.

## Publishing (GitHub Pages)

The built plugin lives in the **`docs/`** folder, not at the repository root: `manifest.json`, `plugin.js`, `index.html`, `icon.png`, `assets/` and `fonts/` are all inside `docs/`.

1. Upload the **contents of `docs/`** to the `docs/` folder of the repository (keep `.nojekyll` inside it).
2. GitHub → Settings → Pages → Branch **`main`**, folder **`/docs`**.
3. The install address stays `https://smeeters.github.io/sansfamille/manifest.json`: Pages serves `docs/` as the site root.

## Development

```
npm install
npm run build    # docs/ (GitHub Pages: main, /docs)
npm test         # build + tests
```

Structure: `src/plugin.js` (sandbox, built as IIFE), `src/main.js` + `index.html` (interface), `src/i18n.js`, `public/` (manifest, icon, fonts).

Version 1.0.2
