# Design

## Context

- `HiddenItems.tsx` plays an item's animation and the `found` sound, then calls `find(id)` in `Room.tsx`, which shows `EggPopup` with that item's title and line. Nothing is kept.
- The item names are the list `EGG_IDS` in `lib/content.ts`. Their wording is in `content/easter-eggs.md`, read by `getEggs()`, which stops the build when an entry is missing.
- `sound.ts` already keeps one choice in the browser's storage, copes with storage being switched off, and shares it through `useSyncExternalStore`.
- `MuteButton` is the only thing fixed on screen over the room, at the top left.
- `add-easter-eggs` listed progress tracking as a non-goal of its own design. This change adds it on top without changing how an item is found.

## Goals / Non-Goals

**Goals:**
- Adding or removing a hidden item later needs no change here: the total follows `EGG_IDS`.
- No new packages, models or downloads.

**Non-Goals:**
- A general achievements system. Only hidden items count.
- Keeping progress across devices.

## Decisions

- **A new `components/room/progress.ts` holds the found set**, built like the mute state in `sound.ts`: a module-level value, the storage key `room-found` holding a list of item names, a `try`/`catch` around storage, and a `useFound()` hook. Alternative: state in `Room.tsx` would be lost on reload and the storage code would sit in a component.
- **Stored names are checked against `EGG_IDS` when read.** Unknown names are dropped, so renaming or removing an item never produces "5 of 4", and a damaged value counts as nothing found.
- **`record(id)` returns what happened**: the new count, the total and whether this find completed the set. `Room.find` uses the answer to choose between the ordinary note and the celebration, so the decision is made in one place.
- **`EggPopup` gains a progress line**, such as "2 of 4 found", under the item's line. On the completing find it shows the closing note instead, with the same count, and stays up longer (12 seconds, not 7).
- **The counter is a small pill to the right of the mute button**, such as "★ 2/4", with "2 of 4 hidden items found" as its accessible name. It is text, not a button, and ignores the pointer so the room can be dragged through it. When complete it turns gold. Alternative: a trophy model in the glass cabinet is more charming but needs a model, a place and a second look from the owner; it can follow later.
- **Confetti is one instanced mesh of about 120 small coloured squares** falling from the ceiling for about 3 seconds, moved in code, then removed. Half as many on narrow screens. It sits outside `InteractionArea` and takes no pointer events. Alternative: a confetti package draws on a second canvas over the room and adds a dependency for 3 seconds of effect.
- **The celebration sound is a new entry, `complete`, in `SOUNDS`**: the four bell notes of `found`, then a held chord. `HiddenItems` goes on playing `found` at the click; `Room.find` adds `complete` only when the set is completed. Both are short effects after a click, which `sound-effects` allows.
- **The closing note's wording is a `complete` entry in `content/easter-eggs.md`**, with a title and a line like the items. It is read by a separate function so that `EGG_IDS` stays a list of real items, and the build stops if it is missing.
- **Tests read a `data-found` attribute on the room** holding the count, and `data-celebrating` while confetti is present.

## Risks / Trade-offs

- [Knowing there are four makes the items feel less hidden] → the counter gives numbers only and appears only after a first find.
- [The pill adds clutter to a room with almost no fixed controls] → it is absent for visitors who never find anything, and small for those who do.
- [Storage is cleared, or the visitor changes device] → progress starts again; accepted.
- [Confetti lowers the frame rate on weak phones] → few pieces, one draw call, 3 seconds; measure with the other effects in `tune-and-launch`.
- [`add-secret-code` also edits `EggPopup.tsx`, `sound.ts` and `content/easter-eggs.md`] → whichever lands second merges those three files; the two do not depend on each other.
