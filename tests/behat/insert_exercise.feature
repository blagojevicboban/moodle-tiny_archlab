@editor @editor_tiny @tiny @tiny_archlab @javascript
Feature: Insert an ArchLab exercise using TinyMCE
  In order to add interactive computer systems exercises to course pages
  As a teacher
  I need to open the ArchLab TinyMCE dialog and see grouped presets

  Background:
    Given the following "courses" exist:
      | fullname | shortname |
      | Course 1 | C1        |
    And the following "users" exist:
      | username | firstname | lastname | email                |
      | teacher1 | Teacher   | One      | teacher1@example.com |
    And the following "course enrolments" exist:
      | user     | course | role           |
      | teacher1 | C1     | editingteacher |

  Scenario: Teacher opens the ArchLab TinyMCE dialog on a page form
    Given I log in as "teacher1"
    And I am on "Course 1" course homepage with editing mode on
    When I add a "page" activity to course "Course 1" section "1"
    And I click on the "ArchLab" button for the "Page content" TinyMCE editor
    Then ".tiny-archlab-dialog" "css_element" should be visible
    And "#tiny-archlab-preset optgroup" "css_element" should exist
