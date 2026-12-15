# Spec Delta

## Purpose

Shows Singapore's current weather through the room's window, so that the view outside matches the real sky over the owner's home.

## ADDED Requirements

### Requirement: Weather follows Singapore
The window SHALL show a clear, cloudy, rainy or stormy sky that matches the current weather in Singapore, whatever the visitor's own location, by day and by night. Rain SHALL be seen falling in rainy and stormy weather.

#### Scenario: Raining in Singapore
- **WHEN** a visitor abroad opens the room while it is raining in Singapore
- **THEN** the window shows an overcast sky with rain falling

#### Scenario: Clear in Singapore
- **WHEN** a visitor opens the room while the sky over Singapore is clear
- **THEN** the window shows the clear day or night view

### Requirement: Lighting matches the weather
By day, the room SHALL be lit less brightly in cloudy, rainy and stormy weather than in clear weather. Every object SHALL stay easy to see and to read.

#### Scenario: Overcast afternoon
- **WHEN** a visitor opens the room on a rainy Singapore afternoon
- **THEN** the room is duller than on a clear afternoon and the monitor, TV and shelf can still be read

### Requirement: Weather stays current
While the room is open, the weather shown SHALL be no more than 30 minutes behind the weather reported for Singapore.

#### Scenario: Rain starts during a visit
- **WHEN** a visitor leaves the room open and rain starts in Singapore
- **THEN** the window changes to rain within 30 minutes, without a reload

### Requirement: Room never waits for the weather
The room SHALL load and work without waiting for the weather. When the weather is not yet known, or cannot be fetched, the window SHALL show the clear sky.

#### Scenario: Weather unavailable
- **WHEN** a visitor opens the room and the weather cannot be fetched
- **THEN** the room loads as usual, the window shows the clear sky and no error is shown

### Requirement: Window says what the weather is
On devices with a pointer, hovering over the window SHALL show the current weather in words, naming Singapore. On touch devices, tapping the window SHALL show the same. Selecting the window SHALL NOT open anything or move the view. When the weather is unknown, no words SHALL be shown.

#### Scenario: Hovering in the rain
- **WHEN** the pointer moves over the window while it is raining in Singapore
- **THEN** a label such as "Raining in Singapore right now" appears

#### Scenario: Clicking the window
- **WHEN** a visitor clicks the window
- **THEN** the view stays where it is and nothing opens

### Requirement: Gentle lightning
In stormy weather the window SHALL flash softly now and then. There SHALL be no more than one flash in any five seconds.

#### Scenario: Watching a storm
- **WHEN** a visitor watches the window for a minute during a storm
- **THEN** flashes are seen, never closer together than five seconds

### Requirement: Reduced motion
When the visitor's device asks for reduced motion, rain SHALL be shown without movement and there SHALL be no lightning flashes.

#### Scenario: Reduced motion in a storm
- **WHEN** such a visitor opens the room during a storm
- **THEN** the window shows a stormy sky with still rain and never flashes

### Requirement: Visitors are not exposed to the weather source
The visitor's browser SHALL get the weather from this site only. Nothing about the visitor SHALL be passed on to the weather source.

#### Scenario: Loading the weather
- **WHEN** a visitor opens the room
- **THEN** their browser makes no request to any other site for the weather
