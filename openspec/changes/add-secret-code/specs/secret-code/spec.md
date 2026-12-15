# Spec Delta

## Purpose

Rewards curious, technical visitors with a short party in the room when they type a classic cheat code, and greets those who open the browser console.

## ADDED Requirements

### Requirement: Key sequence
Pressing Up, Up, Down, Down, Left, Right, Left, Right, B, A in that order while the room is shown SHALL start the party. A wrong key SHALL start the sequence over. Watching for the sequence SHALL NOT change what any key does on the page.

#### Scenario: Entering the code
- **WHEN** a visitor presses the ten keys in order
- **THEN** the party starts

#### Scenario: A wrong key
- **WHEN** a visitor presses the first nine keys, then a different key, then A
- **THEN** no party starts

#### Scenario: Escape still works
- **WHEN** a visitor at the monitor presses some of the sequence and then Escape
- **THEN** the monitor closes as usual

### Requirement: Party
The party SHALL last about ten seconds. During it the fairy lights SHALL run through several colours, a wave of light SHALL cross the desk keyboard, a short jingle SHALL play unless muted, and a note written by the owner SHALL appear. The room SHALL stay usable throughout.

#### Scenario: During the party
- **WHEN** a visitor rotates the room and opens the TV during the party
- **THEN** both work as usual while the lights keep changing

#### Scenario: Muted
- **WHEN** a visitor with sound muted enters the code
- **THEN** the party runs in silence

### Requirement: Room returns to normal
When the party ends, the fairy lights and the keyboard SHALL look exactly as they did before it. Entering the code during a party SHALL NOT start another or make it longer.

#### Scenario: After the party
- **WHEN** ten seconds have passed since the code was entered
- **THEN** the fairy lights are their usual colour and no keys are lit

#### Scenario: Code entered again later
- **WHEN** a visitor enters the code again after a party has ended
- **THEN** a new party starts

### Requirement: Safe for the eyes
No light in the party SHALL change colour or brightness more than three times a second. When the visitor's device asks for reduced motion, the fairy lights SHALL change to their party colours and hold them still, and the keyboard wave SHALL NOT run.

#### Scenario: Reduced motion enabled
- **WHEN** such a visitor enters the code
- **THEN** the fairy lights show several steady colours, the note appears and nothing moves or blinks

### Requirement: Console greeting
When the room loads, the browser's developer console SHALL show, once, a short greeting written by the owner, their email, LinkedIn and GitHub links, and a hint that the room has a secret code. It SHALL NOT give the code away.

#### Scenario: Opening the console
- **WHEN** a visitor opens the developer console after the room has loaded
- **THEN** they see the greeting, the links and the hint, each once
