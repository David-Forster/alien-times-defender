# Leaderboard Feature

## 1. Feature Description

The leaderboard displays players ranked by either mathematical mastery scores (Classic Mode) or high scores from Wave Challenge mode on the home screen, providing a competitive overview of player progress.

### Classic Mode Leaderboard

- Shows players sorted by current mastery percentage (highest first)
- Displays up to 5 players at once with scroll functionality for larger player lists
- Each entry shows: player name, current mastery rank, and all-time highest mastery score
- Active player is visually highlighted with green background and checkmark
- Clicking any player selects them as the active player for gameplay
- Mouse wheel enables scrolling through the leaderboard
- Automatically centers the active player when the screen loads

### Wave Challenge Mode Leaderboard

- Shows players sorted by highest Wave Challenge score (highest first)
- Each entry shows: player name, highest score, and waves completed in that run
- Same display and interaction mechanics as Classic Mode

## 2. Technical Implementation

The leaderboard integrates with the menu system's UI manager and navigation components, adapting its sorting and display based on the selected game mode.

- Uses localStorage for persistent player data (competency tables, answer history, mastery scores, and high scores)
- Calculates mastery scores through the game's mastery evaluation system for Classic Mode
- Retrieves high scores from HighScoreManager for Wave Challenge Mode
- Managed by MenuUIManager class for UI rendering and interaction handling
- Supports keyboard navigation through NavigationManager integration
- Dynamically updates sorting and display when game mode is changed
- References actual code in MenuScene.ts and MenuUIManager.ts for detailed implementation
