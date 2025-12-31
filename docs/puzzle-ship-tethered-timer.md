# PuzzleShip Tethered Timer Specification

## Feature Description

The PuzzleShip tethered timer introduces time pressure to the puzzle-solving phase by progressively restricting the puzzle ship's movement as the timer counts down. When activated, the ship enters a tethered state where its position is constrained within an increasingly tight radius around the gunship, culminating in the ship being pulled directly to the gunship position if time expires.

The feature creates urgency through:

- Shrinking movement area over time
- Visual indicators showing time pressure
- Automatic ship repositioning in critical time periods
- Strategic positioning requirements for successful puzzle completion

## Technical Implementation

The implementation uses a Phaser-based timer system to manage the countdown and position constraints. Key components include:

- Timer activation setting tethered state and starting countdown
- Oscillating base movement calculations using sine waves for X and Y axes
- Distance constraint enforcement with linear shrinking radius
- Visual feedback through colored timer bar and force field
- Sound effects with increasing urgency cues
- Position updates that pull the ship toward gunship when time is critical

The code handles state transitions for success (puzzle solved) and failure (timeout or wrong answer) scenarios, integrating with existing game mechanics for missile firing and ship destruction effects.
