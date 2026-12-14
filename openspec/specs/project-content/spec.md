# project-content Specification

## Purpose

Lets the owner add and edit portfolio projects as Markdown files without changing application code.

## Requirements

### Requirement: One Markdown file per project
The site SHALL publish one project for each Markdown file in the project content folder, with no change to application code. The number of projects SHALL NOT be fixed.

#### Scenario: Adding a project
- **WHEN** a new valid project file is added and the site is rebuilt
- **THEN** the project appears in the project list and has its own case study page

### Requirement: Required project information
Each project MUST provide a title, short summary, technology stack, cover image, the owner's role, the problem, the approach and the result. Links to a demo or repository SHALL be optional.

#### Scenario: Missing required information
- **WHEN** a project file lacks a required item
- **THEN** the build fails with a message naming the file and the missing item

#### Scenario: No links
- **WHEN** a project has no demo or repository link
- **THEN** it publishes without showing an empty link
