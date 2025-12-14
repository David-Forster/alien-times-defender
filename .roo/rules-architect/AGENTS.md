# Project Architecture Rules (Non-Obvious Only)

- Managers instantiated in scenes and injected to prevent circular dependencies
- Phaser scenes handle UI rendering, managers encapsulate game logic
- Pure utility functions in src/utils/ ensure testability and reusability
- LocalStorage-only persistence (no server backend required)
- Arcade physics engine used for all game mechanics
- Competency-based adaptive difficulty requires stateful player tracking
- Time-sensitive scoring demands precise timer management

# task and issue tracking
- use beads for all issue tracking