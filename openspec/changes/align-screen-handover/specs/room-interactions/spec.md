# Spec Delta

## ADDED Requirements

### Requirement: Seamless screens
When the camera arrives at the monitor or the TV, the live content SHALL replace the screen's picture without a visible shift: every line of text, icon and button stays within one pixel of where the picture showed it, and nothing is added, removed or reworded. This SHALL hold wherever the whole screen fits in the window.

#### Scenario: Arriving at the monitor from the room
- **WHEN** a visitor selects the monitor from the room and the camera arrives
- **THEN** the desktop's icons, About text and "Back to the room" button sit where the picture showed them

#### Scenario: Arriving at the monitor from the desk
- **WHEN** a visitor sitting at the desk selects the monitor and the camera arrives
- **THEN** the button reads "Back to the desk", as the picture showed it

#### Scenario: Arriving at the TV
- **WHEN** a visitor selects the TV and the camera arrives
- **THEN** the heading, button and first lines of skills and experience sit where the picture showed them

#### Scenario: Window sizes
- **WHEN** the window is 1920 by 1080, 1280 by 720 or 1024 by 768
- **THEN** the monitor and the TV each line up as above

### Requirement: Live TV
The TV SHALL show its heading and the start of skills and experience as text on its picture, even from a distance, in the same way the monitor shows About. It SHALL NOT show blank bars in place of text.

#### Scenario: Looking at the TV from across the room
- **WHEN** a visitor turns to the TV wall and zooms in without selecting it
- **THEN** the TV's picture shows readable "Skills and experience" text
