# text-version Specification

## Purpose

Provides all portfolio information as an ordinary web page that works without 3D, with a keyboard or with a screen reader.

## Requirements

### Requirement: Complete content
The text version at `/text` SHALL show the project list with links to case studies, About, skills and experience, the resume, and email, LinkedIn and GitHub links.

#### Scenario: Reading the page
- **WHEN** a visitor opens `/text`
- **THEN** all of these are available on that page

### Requirement: Resume access
Visitors SHALL be able to open the resume PDF and save it.

#### Scenario: Opening the resume
- **WHEN** a visitor selects the resume link
- **THEN** the PDF opens in a new tab, from which it can be saved

### Requirement: Keyboard and screen reader use
The text version and case study pages MUST be fully usable with a keyboard and MUST expose headings, link names and image descriptions to screen readers.

#### Scenario: Keyboard only
- **WHEN** a visitor moves through the page using only the keyboard
- **THEN** every link can be reached and activated, and the focused item is visible

### Requirement: No 3D needed
The text version and case study pages SHALL work on browsers that cannot run 3D graphics.

#### Scenario: 3D unavailable
- **WHEN** a browser without 3D support opens `/text`
- **THEN** all content and links work
