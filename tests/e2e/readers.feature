Feature: Reading the daily edition
  A reader opens today's edition, follows it to people and older editions,
  and agents can read the same content as Markdown. The steps work with
  whatever edition is newest, because the agent adds one every day.

  Scenario: Today's edition is finite and tracks what I opened
    Given I open today's edition as a reader
    Then I see at most 10 items and an end-of-edition message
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

  Scenario: Find familiar venues and remember another one on a phone
    Given I open today's edition on a phone
    When I open "Conferences" from the main navigation
    And I mark a conference as attended
    And I reload the page
    Then my attendance mark is still selected
    And I can filter to previous appearances and undo my mark
    And the page does not scroll sideways

  Scenario: Conference deadlines keep moving between builds
    Given I visit the conference list on the day a call closes
    Then I see a same-day application link
    When Berlin reaches the next day
    Then that conference is closed without an application link

  Scenario: Compare conferences that share dates on a phone
    Given I look for open calls in Oslo on a phone
    Then the Oslo card still warns about conferences outside my filters
    When I expand the date overlaps and reload
    Then I can jump from the shared dates to the Oslo card
    And the page does not scroll sideways

  Scenario: Marking a meetup hides it across the conference page
    Given I compare a conference with a meetup on the same day
    When I mark that meetup as attended
    Then the meetup disappears from the list and the shared dates
    When I reload the page
    Then the meetup disappears from the list and the shared dates
    When I undo my meetup attendance
    Then the shared date returns

  Scenario: Only in-person conferences appear in Been there
    Given I open today's edition on a phone
    When I open "Conferences" from the main navigation
    Then online events and previous meetups are absent from the conference page
    And Been there keeps previous in-person conferences
    And the public Markdown omits online events and previous meetups

  Scenario: Compare open calls in Europe and the USA
    Given I look for open calls in the USA on a phone
    When I reload the page
    Then the USA filter still limits results and recordings
    When I switch to Europe
    Then I see European open calls without US meetups in the overlaps
    And the page does not scroll sideways
    And I can clear the region together with the other filters
