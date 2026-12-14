# Spec Delta

## Purpose

Presents the portfolio's landing page as an explorable 3D room that feels like the owner's own.

## ADDED Requirements

### Requirement: Room as landing page
The site's home page SHALL show a 3D room with the desk and PC by the window, a TV with a glass cabinet above it, an open project shelf where the bed stands in the real room, and the door, coat rack and wardrobe.

#### Scenario: Arriving
- **WHEN** a visitor with 3D support opens the home page
- **THEN** the room is shown

### Requirement: Full orbit
Visitors SHALL be able to drag, by mouse or touch, to rotate fully around the room. The wall nearest the camera SHALL be hidden so it does not block the view.

#### Scenario: Rotating
- **WHEN** a visitor rotates the view a full turn
- **THEN** all four sides can be seen and the interior is never hidden behind a wall

### Requirement: Room builds up while loading
The room SHALL assemble as it loads: walls first, then objects appearing as they arrive. The screen MUST NOT stay blank while models download.

#### Scenario: Slow connection
- **WHEN** a visitor opens the home page on a slow connection
- **THEN** the walls appear before all objects have arrived

### Requirement: Reduced motion
When the visitor's device asks for reduced motion, objects SHALL appear without drop-in animation and camera moves SHALL be instant.

#### Scenario: Reduced motion enabled
- **WHEN** such a visitor loads the room and selects an object
- **THEN** nothing drops in and the view changes without a glide
