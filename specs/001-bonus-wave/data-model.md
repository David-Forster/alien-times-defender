# Data Model: Bonus Wave

## Entities

### Puzzle Ship

- **id**: string (unique identifier)
- **puzzle**: IPuzzle (puzzle object with question and solution)
- **position**: {x: number, y: number} (current position)
- **path**: IPath (predefined path definition)
- **isActive**: boolean (true if on screen and can be solved)
- **isDestroyed**: boolean (true if solved and exploded)

### Formation

- **id**: string
- **ships**: PuzzleShip[] (array of puzzle ships in formation)
- **pathType**: PathType (one of 4 predefined types)
- **entryPoint**: EntryPoint (top-left, top-right, top-center)
- **speed**: number (based on configurable time on screen)
- **isComplete**: boolean (true if all ships destroyed or exited)
- **bonusAwarded**: boolean (true if formation bonus given)

### Bonus Wave

- **waveNumber**: number (must be 3, 7, 11, etc.)
- **formations**: Formation[] (list of formations, totaling 20 ships)
- **currentFormationIndex**: number (active formation)
- **shipsDestroyed**: number (total ships destroyed, up to 20)
- **isComplete**: boolean (true when all formations done)
- **totalBonus**: number (formation bonuses + wave bonus)

### Wave Challenge Mode

- **currentWave**: number
- **isBonusWave**: boolean (true during bonus waves)
- **lives**: number (unchanged during bonus waves)
- **score**: number (accumulates bonuses)

## Relationships

- Bonus Wave contains multiple Formations
- Formation contains multiple Puzzle Ships
- Wave Challenge Mode triggers Bonus Waves at specific wave numbers

## Validation Rules

- Puzzle ships must have unique solutions within active formations
- Total ships in bonus wave = 20
- Formations appear sequentially, not overlapping
- Ships follow exact paths, staying above gun ship
