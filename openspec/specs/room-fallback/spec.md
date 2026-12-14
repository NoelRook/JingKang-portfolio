# room-fallback Specification

## Purpose

Makes sure every visitor can reach the portfolio content when the 3D room is unavailable or unsuitable for them.

## Requirements

### Requirement: Visible text version link
The room screen SHALL always show a small "Text version" link, available before the room finishes loading and reachable by keyboard.

#### Scenario: Skipping the room
- **WHEN** a visitor selects "Text version" while the room is loading
- **THEN** `/text` opens

### Requirement: Automatic fallback
When the room cannot run or fails to load, the site SHALL show the text version content.

#### Scenario: No 3D support
- **WHEN** a browser without 3D support opens the home page
- **THEN** the visitor gets the text version

#### Scenario: Load failure
- **WHEN** the room fails to load
- **THEN** the visitor gets the text version and not a blank or broken screen
