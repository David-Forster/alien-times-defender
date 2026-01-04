# Feature Specification: Bonus Wave

**Feature Branch**: `001-bonus-wave`  
**Created**: 2026-01-04  
**Status**: Draft  
**Input**: User description: "# feature: bonus wave

## terminology

- **PS** - puzzle ship
- **GS** - gun ship
- **bonus wave** - special bonus round in waveChallenge game mode. the player cannot lose a life (i.e GS) in this round
- **formation** - a single file line of puzzle ships

## outline

introduce a new \"bonus\" wave. this wave has disinctly different rules and game play from the other waves in \"wave challenge\" mode.

the bonus wave kicks in starting at wave 3 and repeats every fourth stage thereafter (like 7, 11, etc)

multiple puzzle ships (PS) will fly onto screen either from the top left, top right or top center of the screen.

A tight formation of exactly 20 puzzle ships materializes and dives in from the sides in five distinct groups, following predetermined looping patterns—single-file rows, double-width dives alternating sides, or long sweeping lines.

for example, the 1st PS to enter will follow a sweeping curved path around the screen (always staying in the rectangular region ABOVE the gun ship thus never able to collide wit the gun ship). the subsequent puzzle ships will follow the lead PS exactly, one after the other, tracing out the same curved path.

each puzzle ship will have its \"puzzle\" displayed above its ship (the specific puzzle is determined following normal puzzle selection rules)

these puzzles ships do NOT drop bombs

example: 4 puzzles ship formation flies onto the screen from the top left, in a line, each following the one in front. PS1 3x4 then PS2 8x9 then PS3 12x12 an finally PS4 4x5. after swooping around the screen in a wide arc the puzzles ships leave the screen top center one after the other.

the player can enter the solution to ANY of the presented puzzles. if correct, the puzzle ship or ships with that solution explodes and points are awarded. if the solution entered matches no PS puzzles then nothing happens.

if a PS leaves the screen then the player can no longer enter that solution as the PS is no longer active

if the player manages to enter ALL solutions for all puzzle ships in the current formation then a special bonus is awarded on top of normal individual puzzleship scoring - e.g 100 points per puzzle ship.

if the player manages to destroy all 20 puzzle ships in a bonus wave then an additional 5000 points are awarded

prev example continued: PS1, PS2, PS3 and PS4 are on screen swooping around their predetermined trajectory. Player enters 72 and PS2 is destroyed - 100 points is awarded to the player. Player then enters 144 and PS3 explodes. PS1 has just left the screen as the player enters 12 but this is not awarded points as it is too late. Player then enters 20 and PS4 explodes (100 points) before it can exit the screen. If the player had been quick enough to answer PS1 then they would have destroyed all 4 in the mini-wave and receive a bonus 800 points.

a few seconds after one formation leaves the screen or is destroyed the next formation begins

## notes on integration into existing waveChallenge

1. constants/waveConfig.ts should be enhanced to include bonus wave rounds.
2. configurable elements are:
   1. number of PS in a bonus wave
   2. number of PS in a formation
   3. the path the formation takes - 4 predefined paths
   4. the total time a formation is on screen - the shorter the time the faster te formation moves
   5. points awarded per PS
   6. entire formation destroyed bonus points
   7. bonus wave destroyed points "

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Experience Bonus Wave Round (Priority: P1)

As a player in wave challenge mode, I want to encounter a bonus wave round starting at wave 3 and every fourth wave thereafter, where I can solve puzzles to destroy puzzle ships without losing lives.

**Why this priority**: This is the core feature that introduces the new gameplay mechanic, providing the primary value of the bonus wave.

**Independent Test**: Can be fully tested by reaching wave 3 in wave challenge mode and observing the bonus wave activation, with no life loss possible.

**Acceptance Scenarios**:

1. **Given** the game is in wave challenge mode at wave 2, **When** the player progresses to wave 3, **Then** a bonus wave round begins.
2. **Given** a bonus wave is active, **When** puzzle ships appear, **Then** the player cannot lose a life from gun ship collisions.
3. **Given** a bonus wave is active, **When** the wave ends, **Then** the next wave is a regular wave.

---

### User Story 2 - Solve Puzzles to Destroy Ships (Priority: P1)

As a player in a bonus wave, I want to enter correct solutions for the puzzles displayed on puzzle ships to destroy them and earn points.

**Why this priority**: This enables the interactive gameplay within the bonus wave, allowing players to engage with the puzzles.

**Independent Test**: Can be fully tested by entering a correct solution during a bonus wave and seeing the ship explode and score increase.

**Acceptance Scenarios**:

1. **Given** a puzzle ship is on screen with a displayed puzzle, **When** the player enters the correct solution, **Then** the ship explodes and points are awarded.
2. **Given** multiple ships with different puzzles, **When** the player enters a solution that matches one ship, **Then** only that ship is destroyed.
3. **Given** a ship has left the screen, **When** the player enters its solution, **Then** no points are awarded.

---

### User Story 3 - Complete Formation for Bonus Scoring (Priority: P2)

As a player in a bonus wave, I want to destroy all ships in a formation to receive additional bonus points.

**Why this priority**: Adds strategic depth and reward for completing formations, enhancing replay value.

**Independent Test**: Can be fully tested by destroying all ships in a single formation and verifying the bonus points are added.

**Acceptance Scenarios**:

1. **Given** all ships in a formation are destroyed by correct solutions, **When** the formation ends, **Then** bonus points are awarded on top of individual ship scores.
2. **Given** some ships in a formation are destroyed and others leave the screen, **When** the formation ends, **Then** no formation bonus is awarded.

---

### User Story 4 - Complete Entire Bonus Wave for Max Scoring (Priority: P3)

As a player in a bonus wave, I want to destroy all 20 puzzle ships to receive the ultimate bonus points.

**Why this priority**: Provides a high-reward goal for skilled players, encouraging mastery.

**Independent Test**: Can be fully tested by destroying all 20 ships in a bonus wave and verifying the additional 5000 points are awarded.

**Acceptance Scenarios**:

1. **Given** all 20 ships in the bonus wave are destroyed, **When** the wave ends, **Then** 5000 bonus points are awarded.

---

### Edge Cases

- What happens when multiple ships have the same puzzle solution? (Only one ship should be destroyed, assuming unique puzzles per ship.)
- How does the system handle player entering an incorrect solution? (Nothing happens.)
- What if the player tries to enter a solution after the ship has left the screen? (No points awarded.)
- Behavior when formations overlap or player is solving multiple at once.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: System MUST trigger bonus wave rounds starting at wave 3 and every 4th wave thereafter in wave challenge mode.
- **FR-002**: During bonus waves, the player MUST NOT lose lives from gun ship collisions.
- **FR-003**: System MUST display formations of exactly 20 puzzle ships in total, divided into groups following predefined paths.
- **FR-004**: Each puzzle ship MUST display a puzzle determined by normal puzzle selection rules.
- **FR-005**: Puzzle ships MUST NOT drop bombs during bonus waves.
- **FR-006**: System MUST allow players to enter solutions for any active puzzle ship on screen.
- **FR-007**: Upon correct solution entry, the matching puzzle ship MUST explode and award points.
- **FR-008**: If a solution matches no active puzzle ship, no action MUST occur.
- **FR-009**: Once a puzzle ship leaves the screen, its solution MUST no longer be accepted for points.
- **FR-010**: When all ships in a formation are destroyed, a bonus MUST be awarded on top of individual scores.
- **FR-011**: When all 20 ships in the bonus wave are destroyed, an additional 5000 points MUST be awarded.
- **FR-012**: Formations MUST follow one of 4 predefined looping patterns (single-file rows, double-width dives, etc.).
- **FR-013**: The speed of formations MUST vary based on configurable on-screen time, with shorter time meaning faster movement.
- **FR-014**: Scoring values (per ship, formation bonus, wave bonus) MUST be configurable.
- **FR-015**: Formations MUST appear from top left, top right, or top center of the screen.
- **FR-016**: Subsequent formations MUST start a few seconds after the previous one ends.

### Key Entities _(include if feature involves data)_

- **Puzzle Ship**: Represents a ship with a displayed puzzle, following a path, with solution for destruction.
- **Formation**: A group of puzzle ships moving in a line following a path.
- **Bonus Wave**: A special wave round with no life loss, containing multiple formations totaling 20 ships.
- **Wave Challenge Mode**: The game mode that includes bonus waves at specific intervals.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Players can solve puzzles and destroy ships in under 10 seconds per ship on average.
- **SC-002**: Bonus waves activate correctly at waves 3, 7, 11, etc., without disrupting regular wave progression.
- **SC-003**: No lives are lost during bonus waves, even with ship collisions.
- **SC-004**: Scoring accurately reflects individual ship destructions, formation completions, and full wave completions.
- **SC-005**: 95% of players can complete at least one formation in a bonus wave session.
- **SC-006**: Average session score increases by 20% when bonus waves are included.
