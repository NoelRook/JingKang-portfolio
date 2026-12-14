# Spec Delta

## Purpose

Lets visitors find projects, About, skills and experience, the resume and contacts by selecting objects in the room.

## ADDED Requirements

### Requirement: Project shelf
The shelf SHALL show one uniform item per project with that project's cover art, and selecting an item SHALL lead to its case study page. The shelf SHALL fit added projects without changes to the model.

#### Scenario: Opening a project
- **WHEN** a visitor selects a shelf item
- **THEN** that project's case study page opens

### Requirement: Information objects
Selecting the PC SHALL zoom in and open About as a mock desktop. Selecting the TV SHALL show skills and experience. Selecting the desk paper SHALL open the resume PDF. Selecting the phone SHALL show email, LinkedIn and GitHub links.

#### Scenario: Opening and closing
- **WHEN** a visitor opens one of these and then closes it
- **THEN** the content is readable while open and the room returns afterwards

### Requirement: Hover highlight
On devices with a pointer, hovering over a main object or shelf item SHALL highlight it and show its name. No labels SHALL be shown otherwise.

#### Scenario: Hovering
- **WHEN** the pointer moves over the TV
- **THEN** it glows and a name label appears

### Requirement: Tap to discover
On touch devices, the first tap on a main object or shelf item SHALL show its name and a second tap SHALL open it.

#### Scenario: Two taps
- **WHEN** a phone visitor taps the paper once, then again
- **THEN** the first tap shows its name and the second opens the resume
