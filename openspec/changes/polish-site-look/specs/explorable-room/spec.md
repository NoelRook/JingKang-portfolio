# Spec Delta

## ADDED Requirements

### Requirement: Arrival sequence
On a visitor's first arrival in a browsing session, the home page SHALL first show the whole room, then move the view in to the desk by itself, where the monitor, the paper, the phone, the keyboard and the mouse are all in view and selectable. The room SHALL be in view long enough to be taken in. No sound SHALL play during the sequence.

#### Scenario: Arriving
- **WHEN** a visitor opens the home page and does nothing
- **THEN** they see the whole room, then the view moves in to the desk

#### Scenario: Visitor acts first
- **WHEN** a visitor drags, selects or presses a key before the view starts to move
- **THEN** the view stays under their control and does not move in by itself

#### Scenario: Coming back in the same session
- **WHEN** a visitor opens a case study and then returns to the home page
- **THEN** the room is shown and the view does not move in by itself

#### Scenario: Reduced motion
- **WHEN** a visitor whose device asks for reduced motion opens the home page
- **THEN** the room is shown, then the view changes to the desk without a glide

#### Scenario: Leaving the desk
- **WHEN** a visitor brought to the desk chooses to go back to the room
- **THEN** the whole room is shown, as when leaving the desk at any other time

### Requirement: Landing page on the monitor
The monitor SHALL open on a landing page showing the owner's photo, name and tagline, and a line in the owner's words about the room telling visitors more about them. The About text SHALL follow on the same page. The owner's name on the landing page SHALL be readable on the monitor from the desk view.

#### Scenario: Arriving at the desk
- **WHEN** the arrival sequence ends at the desk on a computer
- **THEN** the visitor can read the owner's name on the monitor without selecting anything

#### Scenario: Opening the monitor
- **WHEN** a visitor at the desk selects the monitor
- **THEN** the landing page is shown in full, and leaving it returns to the desk

### Requirement: Nameplate
While the whole room is in view, the page SHALL show a nameplate with the owner's name, the line about the room and a short hint on how to explore. The nameplate SHALL NOT cover the room's objects or stop the visitor from dragging or selecting, and SHALL be hidden while the visitor is at the desk, the shelf or any opened object.

#### Scenario: Before moving in
- **WHEN** a visitor on a first visit sees the whole room before the view moves in
- **THEN** the nameplate shows whose room it is and how to explore it

#### Scenario: At the desk
- **WHEN** the view is at the desk, after arriving or after selecting the chair
- **THEN** no nameplate is shown, and it returns when the visitor goes back to the room

#### Scenario: Opening an object
- **WHEN** a visitor opens the TV
- **THEN** the nameplate is hidden, and it returns when they are back in the room

#### Scenario: Dragging across it
- **WHEN** a visitor in the whole-room view starts a drag on the nameplate's text
- **THEN** the room turns

#### Scenario: Phone
- **WHEN** the room is in view on a phone held upright
- **THEN** the nameplate and every object in the room can be seen together
