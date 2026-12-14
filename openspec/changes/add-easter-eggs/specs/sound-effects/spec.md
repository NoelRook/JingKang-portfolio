# Spec Delta

## Purpose

Adds short sound effects to the room while keeping visitors in control of whether they hear them.

## ADDED Requirements

### Requirement: Effects only
The room SHALL play short sounds when a main object is opened and when an easter egg is found. It SHALL NOT play background music, and SHALL NOT make sound before the visitor interacts.

#### Scenario: Arriving
- **WHEN** a visitor loads the room and does nothing
- **THEN** there is silence

### Requirement: Mute button
The room SHALL show a mute button, reachable by keyboard. Sound SHALL be on until muted, and the choice SHALL be remembered on that device.

#### Scenario: Muting
- **WHEN** a visitor mutes, leaves and returns
- **THEN** the room is still muted
