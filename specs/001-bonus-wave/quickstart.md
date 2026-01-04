# Quickstart: Bonus Wave

## Prerequisites

- Node.js, pnpm installed
- Game running in wave challenge mode

## Testing the Feature

1. Start the game and enter wave challenge mode
2. Progress to wave 3 (or 7, 11, etc.)
3. Observe bonus wave activation: No life loss possible
4. Puzzle ships appear in formations from top areas
5. Enter puzzle solutions via input to destroy ships
6. Verify scoring: Individual ship points, formation bonuses, wave bonus

## Running Tests

```bash
pnpm test src/managers/__tests__/BonusWaveManager.test.ts
pnpm test src/managers/__tests__/FormationManager.test.ts
pnpm test src/managers/__tests__/PuzzleShipManager.test.ts
```

## Integration Points

- WaveManager triggers bonus waves
- PlayScene handles display and input
- ScoringManager awards bonuses
