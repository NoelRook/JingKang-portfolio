# Proposal

## Why

A visitor who finds one hidden item has no idea there are three more, and nothing marks finding them all. Telling them how many are left turns a one-off surprise into a small hunt, which keeps people exploring the room for longer.

Inspired by the achievements and confetti in Bruno Simon's folio-2025.

Depends on `add-easter-eggs`, which left a found counter out of its own scope.

## What Changes

- The room remembers, on the visitor's device, which hidden items they have found.
- The note shown on a find also says how many have been found, such as "2 of 4".
- After the first find, a small counter stays on screen. It is absent before then, so that the first find stays a surprise.
- Finding the last item sets off a celebration: confetti in the room, a longer chime and a closing note written by the owner.
- A returning visitor keeps their progress.

Out of scope: hints about where items are, achievements for anything other than hidden items, a reset button, sharing or leaderboards, tracking finds in analytics.

## Capabilities

### New Capabilities
- `discovery-progress`: remembering which hidden items a visitor has found, showing how many, and celebrating the full set

### Modified Capabilities

None.

## Impact

- Changes the found note, the room's top-level component, the sound module and how `content/easter-eggs.md` is read.
- Stores a short list of item names in the browser's storage, next to the mute choice. Nothing is sent anywhere.
- The owner writes a title and a line for the closing note.
- No new packages or models.
