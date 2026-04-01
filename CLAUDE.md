# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

PacVim Web — a browser-based educational game that teaches Vim navigation commands through Pac-Man-style gameplay. Players move through text-filled mazes using Vim motions (h/j/k/l, w/b/e, 0/$, gg/G) to collect all characters while avoiding ghosts and hazards.

## Development

No build tools or package manager. Pure vanilla JS/HTML/CSS served statically.

- **Run**: Open `index.html` directly in a browser, or serve with any static server (e.g. `python3 -m http.server`)
- **No tests**: No test framework is configured

## Architecture

All modules use global scope (no ES Modules/bundler). Script load order in `index.html` is strict and must follow the dependency chain.

### Dependency Chain

```
constants.js → utils.js → i18n.js → maps.js → map.js → audio.js →
input.js → ghost.js → camera.js → renderer.js → player.js →
game.js → screen.js → main.js
```

### Core Singletons

- `audio` (audio.js) — Web Audio API 8-bit sound synthesizer
- `i18n` (i18n.js) — i18n manager, supports zh/en/ko, persists to localStorage

### Key Patterns

**Grid/Pixel Coordinate Split**: Player and Ghost each maintain `gridX/gridY` (logical) and `renderX/renderY` (visual). Movement sets the grid target, then `renderX/renderY` interpolate toward it each frame. Arrival triggers cell logic (collect, death, win check).

**Command Queue**: `Player.executeCommand(cmd, count)` expands a Vim command into a path of single-cell moves stored in `moveQueue`, consumed one per frame. When the player is mid-animation, inputs buffer in `pendingInput` (max 3).

**Input FSM**: `InputBuffer` (input.js) is a 4-state finite state machine (IDLE → DIGITS / GG_PENDING / G_PENDING) that parses Vim command sequences like `3w`, `gg`, `5G`. Resets after 2s idle timeout.

**Screen Management**: `ScreenManager` (screen.js) owns the UI state machine (start/game/levelComplete/gameOver/levelSelect/help). All menu navigation uses Vim keys (h/j/k/l + Enter). Game communicates back to ScreenManager via `onLevelCompleteCallback`.

**Rendering Pipeline**: `Renderer` (renderer.js) does pixel-art Canvas rendering with auto-scaling (0.45x–2.8x), DPR adaptation, viewport culling, 3D-style walls (connectivity-based highlights/shadows), ghost wave animation, player glow, and particle effects.

**Camera**: Smooth lerp-follow (speed=6) with boundary clamping. `snapTo()` for instant alignment at level start.

### Game Mechanics

- **Vim Commands**: h/j/k/l, w/W/b/B/e/E (word/WORD semantics from utils.js char classifiers), 0/$/^, gg/G/NG, numeric prefix for all motions
- **Maps**: 10 levels in maps.js, ASCII art where `#`=wall, `~`=instant-death hazard, printable chars=collectible text (famous quotes), lines starting with `/sleepTime` define ghost spawn params, `p` defines player start
- **Scoring**: +10 per char collected, time bonus = max(0, (120 - seconds)) * 5, extra life at levels 0/3/6/9
- **Ghost AI**: Greedy — picks the adjacent cell closest to the player (Euclidean distance). Think interval varies per map (0.35–1.45s), scaled by difficulty and cycle multiplier (0.8x per 10-level cycle)
- **Collision**: Grid match OR pixel distance < 0.5 tiles (dual check prevents tunneling)
- **Death**: 300ms freeze + 1500ms death overlay, then retry or game over

## Conventions

- Color theme defined in `Palette` (constants.js) — dark retro palette, modify there for theming
- All game config in `GAME_CONFIG` (constants.js) — speeds, life counts, scoring, timers
- Wall rendering depends on `computeWallConnectivity()` in map.js — stores 4-direction connectivity per wall cell
- i18n keys are referenced in screen.js DOM updates and help content generation
