# Spec Delta

## Purpose

Shows the owner's hobbies through hidden items in the room that respond when a visitor finds them.

## ADDED Requirements

### Requirement: Five hidden items
The room SHALL contain a sports watch, climbing shoes, a visor helmet, a cat in a hat and a little bench. They SHALL NOT be highlighted or labelled on hover or otherwise.

#### Scenario: Hovering over an item
- **WHEN** the pointer moves over one of the five items
- **THEN** no highlight or name appears

### Requirement: Found response
Clicking or tapping once on an item SHALL play its animation and the achievement sound, and show a popup with a title and a line about the hobby.

#### Scenario: Finding an item
- **WHEN** a visitor taps the climbing shoes
- **THEN** the shoes animate, the sound plays and the popup appears

#### Scenario: Finding it again
- **WHEN** a visitor selects an item already found
- **THEN** the response plays again

### Requirement: Popup is non-blocking
The popup SHALL disappear on its own, be closable sooner, and not stop the visitor from using the room.

#### Scenario: Ignoring the popup
- **WHEN** a visitor keeps rotating the room after finding an item
- **THEN** the room responds and the popup later disappears

### Requirement: Original designs
The items and sounds MUST NOT copy characters, gear, artwork or audio from games or platforms.

#### Scenario: Reviewing an item
- **WHEN** an item or sound is added
- **THEN** its recorded source shows it is original or licensed, and not taken from a game or platform
