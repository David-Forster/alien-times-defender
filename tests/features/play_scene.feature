Feature: PlayScene puzzle answering

  Scenario: Correct answer loads next puzzle ship
    Given I am in PlayScene with an active puzzle
    When I submit a correct answer
    Then another puzzle ship should load

  Scenario: Incorrect answer reduces lives and loads next puzzle
    Given I am in PlayScene with 3 lives
    When I submit an incorrect answer
    Then lives should be reduced to 2
    And the next puzzle should load

  Scenario: Two incorrect answers reduce reserve ships to 1 and load next puzzle
    Given I am in PlayScene with 3 lives
    When I submit an incorrect answer
    And I submit an incorrect answer
    Then reserve ships count should be 1
    And the next puzzle should load

  Scenario: Puzzle timeout reduces lives and loads next puzzle
    Given I am in PlayScene with 3 lives
    When a puzzle times out
    Then lives should be reduced to 2
    And the next puzzle should load

  Scenario: Starting a multi-wave game initializes wave 1
    Given I start a multi-wave game
    Then I should be in wave 1
    And the total points should be 0
    And competency should be initialized
    And wave progress should show 0 completed out of required puzzles

  Scenario: Completing puzzles in a wave accumulates points and updates competency
    Given I am in multi-wave PlayScene with an active puzzle
    When I submit a correct answer
    Then the points should increase
    And competency should be updated
    And wave progress should show 1 completed out of required puzzles

  Scenario: Completing a wave shows wave bonus and progresses to next wave
    Given I am in multi-wave PlayScene in wave 1
    When I complete all puzzles in the wave with high accuracy
    Then I should transition to WaveSummaryScene
    And the wave bonus should be shown in WaveSummaryScene
    And after WaveSummaryScene, I should progress to wave 2
    And the total points should include puzzle points and wave bonus
    And competency should be updated based on wave performance

  Scenario: Completing all waves triggers game completion
    Given I am in multi-wave PlayScene in the final wave
    When I complete all puzzles in the final wave
    Then the game should complete
    And high score should be submitted
    And I should transition to SummaryScene

  Scenario: Losing all lives in multi-wave game ends the game
    Given I am in multi-wave PlayScene with 1 life
    When I submit an incorrect answer
    Then the game should end
    And final points and competency should be recorded
    And I should transition to SummaryScene

  Scenario: Wave progression requires completing all puzzles in current wave
    Given I am in multi-wave PlayScene in wave 1 with 1 puzzle remaining
    When I submit a correct answer
    Then the wave should complete
    And I should transition to WaveSummaryScene

  Scenario: Scoring system calculates time bonuses correctly
    Given I am in multi-wave PlayScene with an active puzzle
    When I submit a correct answer quickly
    Then the puzzle points should include a time bonus
    And competency should be adjusted based on time thresholds
    And faster answers should yield higher points