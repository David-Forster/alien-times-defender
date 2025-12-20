# Alien Times Defender

A Phaser 3 web game to train multiplication tables (2×2 to 12×12) with adaptive difficulty and local persistence.

## Features

- Interactive multiplication training game
- Adaptive difficulty system
- Local persistence for player progress
- Built with Phaser 3, TypeScript, and Vite
- Cross-platform desktop app via Tauri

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
- `tests/features/basic.feature` - Contains 2 scenarios:
  - Load the game (verifies home page loads)
  - Open and close about modal (tests modal functionality)

**Test Structure:**
- Feature files: `tests/features/*.feature`
- Step definitions: `tests/step-definitions/steps.ts`
- World configuration: `tests/step-definitions/world.ts`
- Configuration: `.cucumberrc.json`

## Project Structure

```
src/
├── constants.ts          # Game constants
├── main.ts              # Application entry point
├── managers/            # Game managers
│   ├── DialogManager.ts
│   ├── GameMechanics.ts
│   ├── InputHandler.ts
│   ├── MenuUIManager.ts
│   ├── NavigationManager.ts
│   ├── PuzzleManager.ts
│   ├── SoundManager.ts
│   └── UIManager.ts
├── scenes/              # Phaser scenes
│   ├── ManagePlayersScene.ts
│   ├── MenuScene.ts
│   ├── PlayScene.ts
│   ├── SummaryScene.ts
│   └── __tests__/      # Scene unit tests
└── utils/               # Utility functions
    ├── mastery.ts
    ├── player.ts
    ├── playerStatePersistence.ts
    ├── starfieldSelector.ts
    └── __tests__/      # Utility unit tests

tests/
├── features/           # Cucumber feature files
│   ├── basic.feature
│   └── play_scene.feature
└── step-definitions/   # Cucumber step definitions
    ├── steps.ts
    └── world.ts

public/assets/          # Game assets
src-tauri/             # Tauri desktop app configuration
```

## Technologies Used

- **Phaser 3** - Game framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Build tool and dev server
- **Vitest** - Unit testing
- **Playwright** - E2E testing
- **Cucumber** - BDD testing framework
- **Tauri** - Desktop app framework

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