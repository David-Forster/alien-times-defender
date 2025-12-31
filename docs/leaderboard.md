# Leaderboard Feature

## 1. Feature Description

The leaderboard displays players ranked by mathematical mastery scores on the home screen, providing a competitive overview of player progress.

- Shows players sorted by current mastery percentage (highest first)
- Displays up to 5 players at once with scroll functionality for larger player lists
- Each entry shows: player name, current mastery rank, and all-time highest mastery score
- Active player is visually highlighted with green background and checkmark
- Clicking any player selects them as the active player for gameplay
- Mouse wheel enables scrolling through the leaderboard
- Automatically centers the active player when the screen loads

## 2. Technical Implementation

The leaderboard integrates with the menu system's UI manager and navigation components.

- Uses localStorage for persistent player data (competency tables, answer history, mastery scores)
- Calculates mastery scores through the game's mastery evaluation system
- Managed by MenuUIManager class for UI rendering and interaction handling
- Supports keyboard navigation through NavigationManager integration
- References actual code in MenuScene.ts and MenuUIManager.ts for detailed implementation
