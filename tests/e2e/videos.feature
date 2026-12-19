Feature: Browse past YouTube recommendations

  Scenario: Find an earlier talk and save a video from Following
    Given I open today's edition on a phone
    When I open "Videos" from the main navigation
    Then I can find a past talk by speaker and open its original edition
    When I open "Videos" from the main navigation
    And I save the Kody Gardens trailer from Following
    And I open "Library" from the main navigation
    Then the trailer is in my saved videos
    And the page does not scroll sideways
