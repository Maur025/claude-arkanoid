# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Arkanoid game in HTML, CSS and vanilla JavaScript with **zero dependencies**. The game is not implemented yet: only the assets and the spec workflow exist. README is in Spanish.

This folder is a course exercise and its own git repository.

## Run

No build, tests or linter. Once `index.html` exists, open it directly or run `python3 -m http.server` from this folder and visit `localhost:8000`.

## Assets

`assets/spritesheet.js` is a ready-made global script (no modules) for drawing from `assets/spritesheet-breakout.png`:

- Load it before the game script, and call `loadSpritesheet(cb)` before starting the loop. `drawSprite` and `drawFrame` silently draw nothing until the image has loaded.
- The image path is relative to the HTML document, so `index.html` belongs in this folder's root.
- `drawSprite(ctx, name, x, y, w, h)` takes `paddle`, `ball` or `block_<color>`. Unknown names are silently ignored.
- `drawFrame(ctx, frame, x, y, w, h)` draws a raw rect, used with `EXPLOSION_FRAMES[color]` (4 frames per color; `EXPLOSION_DURATION` = 150). `gray` reuses the `red` frames.

Sound effects are in `assets/sounds/` (`ball-bounce.mp3`, `break-sound.mp3`).

## Spec-driven workflow

Large features are specified before they are coded, using two user-invoked skills:

- `/spec` writes `specs/NN-slug.md` (no code).
- `/spec-impl NN-slug` implements it step by step, only if the user has marked it Approved.

The skills live in `.agents/skills/` (symlinked from `.claude/skills/`) and are pinned from an external repo in `skills-lock.json`.
