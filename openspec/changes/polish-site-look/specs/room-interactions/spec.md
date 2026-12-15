# Spec Delta

## ADDED Requirements

### Requirement: Contacts on the phone only
In the room, the owner's email, LinkedIn and GitHub links SHALL be offered on the phone and nowhere else. The monitor SHALL NOT offer Contact.

#### Scenario: Looking at the monitor
- **WHEN** a visitor opens the monitor
- **THEN** the desktop has no Contact icon or window

#### Scenario: Getting in touch
- **WHEN** a visitor at the desk opens the phone
- **THEN** the mail, LinkedIn and GitHub app icons are there as before

### Requirement: Resume on the paper only
In the room, the resume SHALL be opened from the paper on the desk and nowhere else. The monitor SHALL NOT offer the resume.

#### Scenario: Looking at the monitor
- **WHEN** a visitor opens the monitor
- **THEN** the desktop offers About, Projects, and Skills and experience, with no resume icon, link or button

#### Scenario: Opening the resume
- **WHEN** a visitor at the desk selects the paper
- **THEN** the resume PDF opens as before

### Requirement: Modelled mouse
The mouse on the desk SHALL be shown as a modelled computer mouse, in the same place on the desk mat, at life size and pointing away from the chair. Selecting it SHALL do what it did before. It SHALL arrive with the other desk objects and SHALL NOT hold up the rest of the room while it downloads. Its author SHALL be credited with the site's other third-party assets.

#### Scenario: Looking at the desk
- **WHEN** a visitor sits at the desk
- **THEN** a recognisable computer mouse sits beside the keyboard

#### Scenario: Selecting it
- **WHEN** a visitor in the room selects the mouse
- **THEN** the view moves to the desk, as it did before

#### Scenario: Slow connection
- **WHEN** the mouse's file is slow to arrive
- **THEN** the rest of the room appears and works without it

### Requirement: Paper says what it is
The paper on the desk SHALL show the word "Resume" as its heading, the right way up and readable from the desk view without hovering or tapping.

#### Scenario: Sitting at the desk
- **WHEN** a visitor sits at the desk and looks at the paper
- **THEN** they can read "Resume" on it before pointing at anything

#### Scenario: Touch device
- **WHEN** a phone visitor sits at the desk
- **THEN** the word is readable on the paper without a first tap to name it
