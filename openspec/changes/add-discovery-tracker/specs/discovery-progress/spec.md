# Spec Delta

## Purpose

Remembers which hidden items a visitor has found, tells them how many there are, and celebrates when they have found them all.

## ADDED Requirements

### Requirement: Finds are remembered
The room SHALL remember on the visitor's device which hidden items they have found, across visits. Finding the same item again SHALL NOT count twice. Where the device does not allow storage, finds SHALL be remembered until the page is closed.

#### Scenario: Returning visitor
- **WHEN** a visitor finds two items, leaves and returns on the same device
- **THEN** the room still counts two found

#### Scenario: Same item twice
- **WHEN** a visitor finds the cat and then selects it again
- **THEN** the count stays at one

### Requirement: Found note shows progress
The note shown when an item is found SHALL also say how many of the hidden items the visitor has found, out of how many there are.

#### Scenario: Second find
- **WHEN** a visitor who has found one of four items finds another
- **THEN** the note says 2 of 4

### Requirement: Counter appears after the first find
Once a visitor has found at least one item, the room SHALL show a small counter of items found out of the total, readable by screen readers. Before the first find the counter SHALL NOT be shown. The counter SHALL NOT get in the way of using the room.

#### Scenario: Before any find
- **WHEN** a new visitor opens the room
- **THEN** no counter is shown

#### Scenario: After a find
- **WHEN** the note for a visitor's first find has gone
- **THEN** a counter showing 1 of 4 remains on screen

### Requirement: No hints
The counter and the note SHALL NOT reveal which items remain or where they are.

#### Scenario: Looking for a clue
- **WHEN** a visitor with one item left looks at the counter
- **THEN** it shows only the numbers

### Requirement: Celebration on finding them all
When a visitor finds the last item they had not found, the room SHALL show confetti, play a longer celebration sound unless muted, and show a closing note written by the owner. The room SHALL stay usable throughout.

#### Scenario: Last item
- **WHEN** a visitor who has found three of four items finds the fourth
- **THEN** confetti falls, the celebration sound plays and the closing note appears

#### Scenario: Muted
- **WHEN** a visitor with sound muted finds the last item
- **THEN** the confetti and the closing note appear in silence

### Requirement: Celebration happens once
After the celebration, the counter SHALL show that everything has been found. Finding an item again, or returning later, SHALL NOT repeat the celebration.

#### Scenario: Returning after finding everything
- **WHEN** a visitor who has found every item returns and selects one
- **THEN** its usual response plays, the counter shows them all found and there is no confetti

### Requirement: Reduced motion
When the visitor's device asks for reduced motion, the celebration SHALL show the closing note and play the sound without confetti.

#### Scenario: Reduced motion enabled
- **WHEN** such a visitor finds the last item
- **THEN** the closing note appears and nothing falls
