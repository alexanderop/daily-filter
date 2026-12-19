Feature: Browse podcast recommendations

  Scenario: Find a guest and save a podcast mentioned in Following
    Given I open today's edition on a phone
    When I open "Podcasts" from the main navigation
    And I filter podcasts by show and guest
    Then I can save the Changelog interview from Following
    And the page does not scroll sideways
    When I open "Library" from the main navigation
    Then the saved episode links back to Following
