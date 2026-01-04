# Alien Times Defender

A Phaser 3 web game to train multiplication tables (2×2 to 12×12) with adaptive difficulty and local persistence.

## Features

- Interactive multiplication training game (2×2 to 12×12)
- Adaptive difficulty system with competency tracking
- Wave Challenge mode with progressive difficulty and bonus waves
- Formation-based bonus waves with puzzle ship destruction
- Local persistence for player progress and high scores
- Multiple game modes: Classic and Wave Challenge
- Built with Phaser 3, TypeScript, and Vite
- Cross-platform desktop app via Tauri
- Comprehensive test suite with unit and e2e tests

## Development Setup

### Prerequisites

- Node.js >= 18.0.0
- pnpm package manager

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd alien-times-defender
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Start the development server:
   ```bash
   pnpm run dev
   ```

   The game will be available at `http://localhost:5173`

### Available Scripts

- `pnpm run dev` - Start development server
- `pnpm run build` - Build for production
- `pnpm run preview` - Preview production build
- `pnpm run test` - Run unit tests with Vitest
- `pnpm run test:watch` - Run unit tests in watch mode
- `pnpm run test:ui` - Run unit tests with UI
- `pnpm run test:coverage` - Run unit tests with coverage reporting
- `pnpm run test:e2e` - Run Cucumber e2e tests
- `pnpm run bundle` - Build and create distribution bundle

## Testing

### Unit Tests

Unit tests are written with Vitest and located in `src/**/__tests__/` directories.

```bash
# Run all unit tests
pnpm run test

# Run tests in watch mode
pnpm run test:watch

# Run tests with UI
pnpm run test:ui

# Run tests with coverage reporting
pnpm run test:coverage

# View coverage report
open coverage/index.html
```

**Coverage Thresholds:** Tests will fail if coverage drops below:
- Statements: 80%
- Branches: 70%
- Functions: 80%
- Lines: 80%

Coverage reports are excluded from version control but can be integrated with CI services using the generated `coverage/lcov.info` file.

### End-to-End Tests

The project includes e2e tests using Cucumber BDD with Gherkin syntax.

**Prerequisites for e2e tests:**
- Development server must be running: `pnpm run dev`
- Tests use Playwright for browser automation

**Running e2e tests:**

```bash
# Run all e2e tests
pnpm run test:e2e

# Run specific feature file
pnpm run test:e2e tests/features/basic.feature
```

**Current test scenarios:**
- `tests/features/basic.feature` - Basic UI functionality
- `tests/features/play_scene.feature` - Core gameplay mechanics
- `tests/features/multi-wave.feature` - Wave challenge mode and bonus waves

**Test Structure:**
- Feature files: `tests/features/*.feature`
- Step definitions: `tests/step-definitions/steps.ts`
- World configuration: `tests/step-definitions/world.ts`
- Configuration: `.cucumberrc.json`

## Project Structure

```
src/
├── constants/           # Game constants and configurations
│   ├── game.ts
│   ├── initialData.ts
│   └── waveConfigs.ts
├── interfaces/          # TypeScript interfaces
│   ├── IBonusPuzzleShip.ts
│   ├── IBonusWaveConfig.ts
│   ├── IExplosionConfig.ts
│   ├── IFeedbackStrategy.ts
│   ├── IFormation.ts
│   ├── IGameMechanics.ts
│   ├── IHighScoreEntry.ts
│   ├── IInputHandler.ts
│   ├── IPath.ts
│   ├── IPhysicsManager.ts
│   ├── IScoringManager.ts
│   ├── ITimeThreshold.ts
│   ├── IUIManager.ts
│   ├── IWaveRuleManager.ts
│   └── IWaveTypes.ts
├── managers/            # Game logic managers
│   ├── BombDropper.ts
│   ├── BonusWaveManager.ts
│   ├── ClassicFeedbackStrategy.ts
│   ├── DialogManager.ts
│   ├── ExplosionManager.ts
│   ├── FeedbackContext.ts
│   ├── FeedbackManager.ts
│   ├── FeedbackUIManager.ts
│   ├── FormationManager.ts
│   ├── GameMechanics.ts
│   ├── HighScoreManager.ts
│   ├── InputHandler.ts
│   ├── InputUIManager.ts
│   ├── MenuUIManager.ts
│   ├── NavigationManager.ts
│   ├── PhysicsManager.ts
│   ├── PuzzleManager.ts
│   ├── PuzzleShipManager.ts
│   ├── PuzzleShipUIManager.ts
│   ├── ScoringManager.ts
│   ├── SoundManager.ts
│   ├── UIManager.ts
│   ├── WaveFeedbackStrategy.ts
│   ├── WaveManager.ts
│   ├── WaveRuleManager.ts
│   └── __tests__/      # Manager unit tests
├── scenes/              # Phaser scenes
│   ├── ManagePlayersScene.ts
│   ├── MenuScene.ts
│   ├── PlayScene.ts
│   ├── SummaryScene.ts
│   ├── WaveSummaryScene.ts
│   └── __tests__/      # Scene unit tests
├── services/            # Business logic services
│   ├── StorageService.ts
│   ├── SummarySceneService.ts
│   ├── WaveSummarySceneService.ts
│   └── __tests__/      # Service unit tests
├── utils/               # Utility functions
│   ├── CompetencyChartRenderer.ts
│   ├── DIContainer.ts
│   ├── KeyboardNavigation.ts
│   ├── mastery.ts
│   ├── player.ts
│   ├── playerStatePersistence.ts
│   ├── starfieldSelector.ts
│   └── __tests__/      # Utility unit tests
└── main.ts              # Application entry point

tests/
├── features/           # Cucumber e2e feature files
│   ├── basic.feature
│   ├── play_scene.feature
│   └── multi-wave.feature
└── step-definitions/   # Cucumber step definitions
    ├── steps.ts
    ├── world.ts
    ├── play-scene-steps.ts
    ├── ui-steps.ts
    └── multi-wave-steps.ts

specs/                  # Feature specifications
├── 001-bonus-wave/
│   ├── spec.md
│   ├── plan.md
│   ├── quickstart.md
│   └── tasks.md

public/assets/          # Game assets (sounds, images)
src-tauri/             # Tauri desktop app configuration
.beads/                # Issue tracking database
```

## Game Modes

### Classic Mode
- Single-session gameplay with 10 puzzles
- 3 lives system
- Adaptive difficulty based on player performance
- Competency tracking for long-term improvement

### Wave Challenge Mode
- Progressive wave-based gameplay
- Increasing difficulty with each wave
- Bonus waves with formation-based puzzles (every 4th wave)
- Multi-wave scoring with wave bonuses
- Persistent high scores

## Technologies Used

- **Phaser 3** - 2D game framework with physics and animation
- **TypeScript** - Type-safe JavaScript with strict configuration
- **Vite** - Fast build tool and development server
- **Vitest** - Unit testing framework with coverage reporting
- **Playwright** - End-to-end testing with browser automation
- **Cucumber** - BDD testing framework with Gherkin syntax
- **Tauri** - Cross-platform desktop app framework
- **pnpm** - Fast package manager
- **ESLint + Prettier** - Code linting and formatting

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run tests: `pnpm run test && pnpm run test:coverage && pnpm run test:e2e`
6. Ensure coverage thresholds are met
7. Submit a pull request

## License

MIT License