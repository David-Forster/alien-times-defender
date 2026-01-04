# Tasks: Bonus Wave

**Input**: Design documents from `/specs/001-bonus-wave/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are included as explicitly requested (write tests for every new module and function, ensure existing tests pass).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root
- Paths based on plan.md structure

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create bonus wave configuration in src/constants/waveConfigs.ts
- [ ] T002 [P] Create interface definitions in src/interfaces/IBonusWaveConfig.ts
- [ ] T003 [P] Create interface definitions in src/interfaces/IFormation.ts
- [ ] T004 [P] Create interface definitions in src/interfaces/IBonusPuzzleShip.ts
- [ ] T005 [P] Create interface definitions in src/interfaces/IPath.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T006 Create BonusWaveManager class in src/managers/BonusWaveManager.ts
- [ ] T007 Create FormationManager class in src/managers/FormationManager.ts
- [ ] T008 Create PuzzleShipManager class in src/managers/PuzzleShipManager.ts
- [ ] T009 Extend WaveManager for bonus wave triggers in src/managers/WaveManager.ts
- [ ] T010 [P] Unit tests for BonusWaveManager in src/managers/**tests**/BonusWaveManager.test.ts
- [ ] T011 [P] Unit tests for FormationManager in src/managers/**tests**/FormationManager.test.ts
- [ ] T012 [P] Unit tests for PuzzleShipManager in src/managers/**tests**/PuzzleShipManager.test.ts
- [ ] T013 [P] Unit tests for WaveManager bonus extensions in src/managers/**tests**/WaveManager.bonus.test.ts

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Experience Bonus Wave Round (Priority: P1) 🎯 MVP

**Goal**: Players encounter bonus wave rounds at specific waves with no life loss

**Independent Test**: Reach wave 3 in wave challenge mode and verify bonus wave activates without allowing life loss

### Tests for User Story 1 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T014 [P] [US1] Unit test for bonus wave trigger in src/managers/**tests**/WaveManager.bonus.test.ts
- [ ] T015 [P] [US1] Integration test for bonus wave activation in src/scenes/**tests**/PlayScene.bonus.test.ts

### Implementation for User Story 1

- [ ] T016 [US1] Implement bonus wave detection logic in src/managers/WaveManager.ts
- [ ] T017 [US1] Add bonus wave state management in src/managers/BonusWaveManager.ts
- [ ] T018 [US1] Disable life loss during bonus waves in src/managers/WaveManager.ts
- [ ] T019 [US1] Integrate bonus wave display in src/scenes/PlayScene.ts

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Solve Puzzles to Destroy Ships (Priority: P1)

**Goal**: Players enter puzzle solutions to destroy puzzle ships and earn points

**Independent Test**: During bonus wave, enter correct solutions to destroy ships and verify scoring

### Tests for User Story 2 ⚠️

- [ ] T020 [P] [US2] Unit test for puzzle solution handling in src/managers/**tests**/PuzzleShipManager.test.ts
- [ ] T021 [P] [US2] Unit test for ship destruction and scoring in src/managers/**tests**/BonusWaveManager.test.ts
- [ ] T022 [P] [US2] Integration test for input and destruction in src/scenes/**tests**/PlayScene.bonus.test.ts

### Implementation for User Story 2

- [ ] T023 [US2] Implement puzzle display on ships in src/managers/PuzzleShipManager.ts
- [ ] T024 [US2] Add solution input handling in src/scenes/PlayScene.ts
- [ ] T025 [US2] Implement ship destruction logic in src/managers/PuzzleShipManager.ts
- [ ] T026 [US2] Add individual ship scoring in src/managers/BonusWaveManager.ts
- [ ] T027 [US2] Handle inactive ships (off-screen) in src/managers/PuzzleShipManager.ts

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Complete Formation for Bonus Scoring (Priority: P2)

**Goal**: Players receive bonus points for destroying all ships in a formation

**Independent Test**: Destroy all ships in a formation and verify bonus points are awarded

### Tests for User Story 3 ⚠️

- [ ] T028 [P] [US3] Unit test for formation completion detection in src/managers/**tests**/FormationManager.test.ts
- [ ] T029 [P] [US3] Unit test for formation bonus scoring in src/managers/**tests**/BonusWaveManager.test.ts

### Implementation for User Story 3

- [ ] T030 [US3] Track formation completion in src/managers/FormationManager.ts
- [ ] T031 [US3] Implement formation bonus calculation in src/managers/BonusWaveManager.ts
- [ ] T032 [US3] Award formation bonuses on completion in src/managers/BonusWaveManager.ts

**Checkpoint**: User Story 3 works independently, integrates with previous stories

---

## Phase 6: User Story 4 - Complete Entire Bonus Wave for Max Scoring (Priority: P3)

**Goal**: Players receive ultimate bonus for destroying all 20 ships in a bonus wave

**Independent Test**: Destroy all 20 ships in a bonus wave and verify 5000 point bonus

### Tests for User Story 4 ⚠️

- [ ] T033 [P] [US4] Unit test for wave completion detection in src/managers/**tests**/BonusWaveManager.test.ts
- [ ] T034 [P] [US4] Unit test for wave bonus scoring in src/managers/**tests**/BonusWaveManager.test.ts

### Implementation for User Story 4

- [ ] T035 [US4] Track total ships destroyed in src/managers/BonusWaveManager.ts
- [ ] T036 [US4] Implement wave completion logic in src/managers/BonusWaveManager.ts
- [ ] T037 [US4] Award wave bonus on full completion in src/managers/BonusWaveManager.ts

**Checkpoint**: All user stories should now be independently functional

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T038 Run all existing tests to ensure no regressions
- [ ] T039 [P] Code review and SOLID principle validation
- [ ] T040 [P] Performance optimization for 60 FPS with 20 ships
- [ ] T041 [P] Add comprehensive error handling
- [ ] T042 [P] Documentation updates in README.md
- [ ] T043 Validate quickstart.md scenarios

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - Depends on US1 for bonus wave activation
- **User Story 3 (P2)**: Can start after Foundational (Phase 2) - Depends on US2 for ship destruction
- **User Story 4 (P3)**: Can start after Foundational (Phase 2) - Depends on US2 and US3 for scoring

### Within Each User Story

- Tests (if included) MUST be written and FAIL before implementation
- Models before services
- Services before endpoints
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tests for a user story marked [P] can run in parallel
- Models within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 2

```bash
# Launch all tests for User Story 2 together:
Task: "Unit test for puzzle solution handling in src/managers/__tests__/PuzzleShipManager.test.ts"
Task: "Unit test for ship destruction and scoring in src/managers/__tests__/BonusWaveManager.test.ts"
Task: "Integration test for input and destruction in src/scenes/__tests__/PlayScene.bonus.test.ts"

# Launch implementation tasks sequentially within story:
Task: "Implement puzzle display on ships in src/managers/PuzzleShipManager.ts"
Task: "Add solution input handling in src/scenes/PlayScene.ts"
Task: "Implement ship destruction logic in src/managers/PuzzleShipManager.ts"
Task: "Add individual ship scoring in src/managers/BonusWaveManager.ts"
Task: "Handle inactive ships (off-screen) in src/managers/PuzzleShipManager.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Add User Story 4 → Test independently → Deploy/Demo
6. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 2
   - Developer C: User Story 3 + 4
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
