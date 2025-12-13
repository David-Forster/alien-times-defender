Feature: Basic functionality
  Scenario: Load the game
    Given I am on the home page
    Then I should see the game title

  Scenario: Open and close about modal
    Given I am on the home page
    When I click the about button
    Then I should see the about modal
    When I click the close button in the modal
    Then the modal should be closed