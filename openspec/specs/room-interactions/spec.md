# room-interactions Specification

## Purpose

Lets visitors find projects, About, skills and experience, the resume and contacts by selecting objects in the room.

## Requirements

### Requirement: Project shelf
The shelf SHALL show one uniform item per project with that project's cover art, and selecting the shelf or anything on it SHALL first show every project together. From there, selecting an item SHALL zoom in to it and open its write-up in a popup beside its cover, without leaving the room. Closing SHALL return to the shelf. The shelf SHALL fit added projects without changes to the model.

#### Scenario: Opening a project
- **WHEN** a visitor looking at the shelf selects an item
- **THEN** its write-up opens in a popup, with a link to its own page for sharing

### Requirement: Information objects
Selecting the monitor SHALL zoom in to it, and it itself shows About as a mock desktop. Selecting the TV SHALL zoom in to it and show skills and experience on it. None SHALL use a popup. From the chair, selecting the paper SHALL open the resume PDF and selecting the phone SHALL zoom in to it and show mail, LinkedIn and GitHub app icons on it.

#### Scenario: Opening and closing
- **WHEN** a visitor opens one of these and then closes it
- **THEN** the content is readable while open and the room returns afterwards

### Requirement: Sitting at the desk
From the room, selecting the chair, the desk or anything on it except the monitor SHALL show the desk with the resume, keyboard, mouse, phone and monitor all in view and selectable. Leaving an object opened from there SHALL return to this view.

#### Scenario: Focusing on the monitor
- **WHEN** a visitor sitting at the desk selects the monitor and later leaves it
- **THEN** the view moves in to the monitor, then returns to the desk

### Requirement: Live desk
The monitor SHALL show the desktop and its About text even from a distance. Keys on the keyboard SHALL light up while the visitor presses the matching keys, without changing what those keys do on the page.

#### Scenario: Typing
- **WHEN** a visitor holds the G key
- **THEN** the G on the keyboard lights up until it is released

### Requirement: Hover highlight
On devices with a pointer, hovering over a main object or shelf item SHALL highlight it and show its name. No labels SHALL be shown otherwise.

#### Scenario: Hovering
- **WHEN** the pointer moves over the TV
- **THEN** it glows and a name label appears

### Requirement: Tap to discover
On touch devices, the first tap on a main object or shelf item SHALL show its name and a second tap SHALL open it.

#### Scenario: Two taps
- **WHEN** a phone visitor sitting at the desk taps the paper once, then again
- **THEN** the first tap shows its name and the second opens the resume
