Feature: Finish a briefing without opening every link

  Scenario: Save one pick and finish the edition on a phone
    Given I open today's edition on a phone
    When I save the first pick and finish the briefing
    And I reload the page
    Then the briefing is finished without an external click
    When I open "Library" from the main navigation
    Then my saved pick is there and I can remove it
    And the page does not scroll sideways

  Scenario: Catch up after missing several editions
    Given I return after missing several editions
    Then I see a single catch-up with at most ten picks
    When I save a missed podcast and finish catching up
    And I reload the page
    Then the catch-up stays dismissed and my podcast is in Library
