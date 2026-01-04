# Implementation Plan: Bonus Wave

**Branch**: `001-bonus-wave` | **Date**: 2026-01-04 | **Spec**: specs/001-bonus-wave/spec.md
**Input**: Feature specification from `/specs/001-bonus-wave/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Implement bonus wave rounds in wave challenge mode, where players solve puzzles to destroy formations of puzzle ships without losing lives, with scoring bonuses. Use modular design with SOLID principles, integrate into existing waveChallenge mode, write tests for all new modules/functions, ensure existing tests pass.

## Technical Context

**Language/Version**: TypeScript (ES2020+)

**Primary Dependencies**: Phaser 3 (game engine), Tauri (desktop app), Vite (build tool)

**Storage**: localStorage for player data persistence

**Testing**: Jest with pnpm test, unit and integration tests

**Target Platform**: Desktop application via Tauri, browser-compatible

**Project Type**: Game application (single project structure)

**Performance Goals**: Maintain 60 FPS, handle up to 20 simultaneous puzzle ships with smooth animations

**Constraints**: Modular design with SOLID principles, integrate into existing waveChallenge mode, write tests for all new modules/functions, ensure existing tests pass

**Scale/Scope**: Small feature addition, ~5-10 new classes/modules, integrate with existing WaveManager and related systems

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Constitution file is template (placeholders only). No specific gates defined. Proceeding with best practices: modular design, SOLID principles, comprehensive testing.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── managers/
│   ├── WaveManager.ts           # Extend for bonus wave logic
│   ├── BonusWaveManager.ts      # New: Manage bonus wave rounds
│   ├── FormationManager.ts      # New: Handle puzzle ship formations
│   └── PuzzleShipManager.ts     # New: Manage puzzle ships in bonus waves
├── scenes/
│   └── PlayScene.ts             # Integrate bonus wave display
├── interfaces/
│   ├── IBonusWaveConfig.ts      # New: Configuration interface
│   ├── IFormation.ts            # New: Formation interface
│   └── IBonusPuzzleShip.ts      # New: Bonus puzzle ship interface
└── constants/
    └── waveConfigs.ts           # Extend with bonus wave configs

src/**/__tests__/
├── managers/
│   ├── BonusWaveManager.test.ts
│   ├── FormationManager.test.ts
│   └── PuzzleShipManager.test.ts
├── scenes/
│   └── PlayScene.bonus.test.ts
└── constants/
    └── waveConfigs.bonus.test.ts
```

**Structure Decision**: Single project structure. New modules follow existing patterns (managers for logic, interfaces for types). Tests mirror source structure with .test.ts files.

## Complexity Tracking

No constitution violations. Feature follows modular design with SOLID principles.
