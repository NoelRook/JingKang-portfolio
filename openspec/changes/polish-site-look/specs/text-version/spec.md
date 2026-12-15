# Spec Delta

## ADDED Requirements

### Requirement: Projects shown with covers
Each project in the text version's list SHALL show its cover image beside its title, summary and stack. The images SHALL be described for screen readers and SHALL NOT slow the first view of the page.

#### Scenario: Scanning the projects
- **WHEN** a visitor opens `/text`
- **THEN** each project appears with its cover

#### Scenario: Narrow screen
- **WHEN** `/text` is opened on a phone
- **THEN** each cover sits above its project's text and nothing runs off the screen

### Requirement: Owner's photo
The About section of the text version SHALL show a photo of the owner in which their face can be recognised, with a description for screen readers.

#### Scenario: Reading About
- **WHEN** a visitor reaches About on `/text`
- **THEN** the owner's photo is shown beside the text
