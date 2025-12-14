# Project Debug Rules (Non-Obvious Only)

- Phaser physics debug enabled via arcade.debug: true in game config
- Collision events logged in GameMechanics.onMissileHit for troubleshooting
- Player data inspectable in browser DevTools > Application > Local Storage
- Test failures often due to mocked Phaser objects missing methods
- E2E tests require browser launch for visual debugging (--headed flag)
- Cucumber step failures need tsx require paths verified

# task and issue tracking
- use beads for all issue tracking