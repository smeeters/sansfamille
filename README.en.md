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

## Development

```
npm install
npm run build    # docs/ (GitHub Pages: main, /docs)
npm test         # build + tests
```

Structure: `src/plugin.js` (sandbox, built as IIFE), `src/main.js` + `index.html` (interface), `src/i18n.js`, `public/` (manifest, icon, fonts).

Version 1.0.0
