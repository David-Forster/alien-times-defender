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