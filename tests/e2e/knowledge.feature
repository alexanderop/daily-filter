Feature: Search the knowledge archive

  Scenario: Find a deliberately collected video by subject
    Given I open the knowledge library
    When I search the archive for "property testing"
    Then the archive shows the collected Bombadil video once
    And the knowledge library does not scroll sideways
