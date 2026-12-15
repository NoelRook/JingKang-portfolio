# Proposal

## Why

Many visitors to a developer's portfolio are developers. They open the browser console and they know the classic cheat code. The desk keyboard already lights up as visitors type, so the room is one step from rewarding the people who try it.

Inspired by the Konami code and console greeting in Bruno Simon's folio-2025.

Depends on `add-easter-eggs`.

## What Changes

- Typing Up, Up, Down, Down, Left, Right, Left, Right, B, A in the room starts a ten-second party: the fairy lights run through colours, a wave of light crosses the desk keyboard, a short jingle plays and a note written by the owner appears.
- The room goes back to exactly how it was afterwards.
- The browser console shows a short greeting from the owner with their contact links and a hint that the room has a secret code.

Out of scope: a way to enter the code by touch, other codes, anything that lasts beyond the party, counting the code as a hidden item.

## Capabilities

### New Capabilities
- `secret-code`: the key sequence, the party it starts, and the console greeting that hints at it

### Modified Capabilities

None. The existing live desk requirement in `room-interactions` is unchanged: keys still light while pressed and still do what they normally do.

## Impact

- Changes the fairy lights, the desk keyboard, the found note, the sound module, the room's top-level component and how `content/easter-eggs.md` is read.
- The owner writes the note's title and line and the console greeting.
- No new packages or models.
