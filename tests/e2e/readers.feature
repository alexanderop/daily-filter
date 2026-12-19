Feature: Reading the daily edition
  A reader opens today's edition, follows it to people and older editions,
  and agents can read the same content as Markdown. The steps work with
  whatever edition is newest, because the agent adds one every day.

  Scenario: Today's edition is finite and tracks what I opened
    Given I open today's edition as a reader
    Then I see at most 10 items and an end-of-edition message
    And no rating controls are shown to readers
    When I open the first item
    And I reload the page
    Then the edition shows the first item as opened

  Scenario: Go from Following to a page and on to the archive
    Given I open today's edition
    When I follow the first entry in Following since yesterday
    Then I land on that person or topic's page
    When I open the archive from the main navigation
    Then the newest archive entry opens an edition with items

  Scenario: Navigation works on a phone
    Given I open today's edition on a phone
    When I open "Taste" from the main navigation
    Then I see the agent's taste file
    And the page does not scroll sideways

  Scenario: Agents can read the edition as Markdown
    Given I open today's edition
    When I fetch the Markdown version the page advertises
    Then it lists the same number of items with their sources
    And llms.txt links to it
