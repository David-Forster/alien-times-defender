# Wave Challenge Mode Scoring System

## 1. Feature Description

- Players earn points for each puzzle solved in wave challenge mode, calculated as a base score plus a time bonus that decreases as solving time increases
- Base score is 100 points per puzzle, with time bonus up to 50 points (reduced based on time taken, rewarding faster solutions)
- Puzzle points are multiplied by the current wave's difficulty multiplier, scaling points with increasing challenge levels
- At the end of each wave, a wave bonus is awarded based on puzzle accuracy (correct answers divided by total attempts) and overall wave time performance
- Total score accumulates across all completed waves, encouraging consistent performance through progressive difficulty
- Final scores are saved for leaderboard ranking, with wave challenge mode scores tracked separately from competency-based mastery

## 2. Technical Implementation

- Scoring calculations handled by ScoringManager, integrating puzzle-level point formulas with wave-specific multipliers
- Wave progression and bonus application managed through WaveManager and WaveSummaryScene for interim wave results
- Wave configurations from constants/waveConfigs.ts apply difficulty multipliers and time limits that affect scoring
- Score persistence uses StorageService, maintaining separation from the competency system (handled by utils/mastery.ts and related services)
- High score tracking integrates with HighScoreManager for leaderboard display
