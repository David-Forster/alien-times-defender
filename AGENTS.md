# AGENTS.md

This file provides guidance to agents when working with code in this repository.

- Run single unit test: `vitest run src/path/__tests__/file.test.ts`
- Run single e2e test: `playwright test tests/specific.spec.ts`
- Cucumber tests require tsx with specific require paths (see package.json test:cucumber)
- TypeScript config lenient: strict=false, unused checks disabled
- Avoid circular imports using 'any' type for forward references in managers
- Player data in localStorage prefixed 'player_{name}_' (competencyTable, answerHistory, playCount)
- Competency table: array of {puzzle: string, rating: number, userRating: number}
- Scoring uses time thresholds from constants.ts for rating deltas
- Explosion effects vary by answer time (2s instant, 3s very fast, 5s fast, 10s medium, >10s slow)
- Game sessions: 10 puzzles, 3 lives, adaptive difficulty