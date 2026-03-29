# AGENTS.md

## Project Overview

This repository contains a playable Sokoban web prototype and is currently being redefined around an AI-assisted puzzle production pipeline.

The current primary goal is not to polish UI first. The goal is to make it possible to:

- define puzzle constraints that are actually fun
- have AI generate puzzle candidates under those constraints
- validate and approve good puzzles
- assemble approved puzzles into a `World > Stage` structure
- attach verified canonical solutions
- expose approved content in the playable game

## What Matters Right Now

The main discussion topic for the next agent is:

- which puzzle constraints should be tested first
- how AI should generate puzzle candidates
- how approved puzzles should be selected and grouped into worlds

Do not treat world theme text or final visual polish as the current main task.

## Current Project Structure

- `README.md`
  - Entry point for project state and document order
- `package.json`
  - Project scripts and tooling
- `src/app/`
  - Current React UI shell
- `src/game/core/`
  - Sokoban engine, state transitions, replay logic
- `src/game/data/worlds.ts`
  - Current runtime entry point for world/stage data
- `src/game/data/generated/`
  - Generated runtime world data
- `src/game/input/swipe.ts`
  - Mobile swipe direction detection
- `src/game/progression/progress.ts`
  - Local progression storage and unlock logic
- `src/game/validation/levels.ts`
  - Level parsing and validation rules
- `scripts/`
  - Import/generate/solve scripts
- `data/`
  - External and curated puzzle data
- `tests/`
  - Unit and replay tests
- `e2e/`
  - Browser smoke tests

## Document Order

The next agent should read these first:

1. `docs/mvp-roadmap.md`
2. `docs/puzzle-constraint-framework.md`
3. `docs/puzzle-generation-spec.md`
4. `docs/implementation-spec.md`

Reference after that:

- `docs/initial-game-design-document.md`
- `docs/letslogic-import-pipeline.md`
- `docs/sokoban-research.md`
- `docs/sokoban-essential-elements.md`
- `docs/asset-sources.md`

## Agreed Direction

### Core Gameplay

- Classic Sokoban push-only rules stay intact
- Player moves in 4 directions
- Yarn balls can be pushed but never pulled
- A stage clears when all yarn balls are placed on cushions

### Progression Structure

- Use the term `World`
- Use the term `Stage`
- Worlds are curated puzzle groups, not just visual themes
- A world should eventually represent a coherent puzzle constraint family

### Theme Direction

- Cat / yarn / cushion theme is still acceptable as a presentation layer
- However, visual theming is secondary to puzzle constraint design at this stage
- Do not lock the project into a house-only worldview unless explicitly requested

## Current MVP Direction

The current MVP is puzzle-system-first:

- define puzzle constraints
- define AI generation rules
- generate puzzle candidates
- validate and approve them
- map them into `World > Stage`
- attach canonical solutions
- replay-test them
- expose them in-game

The current runtime foundation already includes:

- tile-based level system
- player movement and push logic
- goal detection and stage clear handling
- mobile swipe input
- desktop keyboard input
- on-screen directional controls
- undo and restart
- auto solve
- local progression persistence

## Guidance For Future Sessions

- Treat `docs/mvp-roadmap.md` as the current execution-order reference
- Treat `docs/puzzle-constraint-framework.md` as the main design discussion document
- Treat `docs/puzzle-generation-spec.md` as the AI puzzle generation contract
- Treat `docs/implementation-spec.md` as the gameplay/UX runtime reference
- Treat `src/game/data/worlds.ts` as the current runtime content entry point
- Prefer build-time content generation or assembly over runtime raw-data parsing
- Every game-facing stage must include a solution string and pass replay tests
- Keep architecture simple and avoid unnecessary libraries

## Validation Commands

Use these commands before reporting work complete:

- `npm run test`
- `npm run e2e:smoke`
- `npm run lint`
- `npm run typecheck`
- `npm run build`

## Recommended Next Steps

- define the first 5 to 7 puzzle constraint families
- document AI puzzle generation rules
- generate and validate first candidate sets per constraint
- decide which constraints are rich enough to become worlds
- only then attach flavor/theme descriptions
