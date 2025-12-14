# Project Coding Rules (Non-Obvious Only)

- Managers are instantiated in scenes and dependency-injected to avoid circular imports (use 'any' for forward refs)
- All game constants must be imported from src/constants.ts (no magic numbers)
- Utils in src/utils/ are pure functions - no side effects or dependencies
- Scenes handle Phaser lifecycle and UI, managers handle game logic and state
- Player persistence keys follow 'player_{name}_{dataType}' pattern in localStorage
- Competency ratings adjust based on time thresholds, not just correctness
- Explosion visuals depend on answer timing (not just success/failure)

# task and issue tracking
- use beads for all issue tracking