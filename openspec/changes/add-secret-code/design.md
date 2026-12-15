# Design

## Context

- `Keyboard.tsx` listens to `keydown` and `keyup` on the window without stopping them, and lights the matching key on the model. It keeps a map of lit keys that fade once released, and exposes them as `data-lit-keys` for the browser tests. The model has no arrow keys, so those light nothing.
- `FairyLights` in `Shell.tsx` is 19 unlit spheres in one fixed colour, `#ffd28a`.
- Escape closes whatever is open (`OnScreen.tsx`). The camera controls do not listen to the keyboard, and the room does not scroll, so the arrow keys do nothing in the room today.
- `EggPopup` shows a title and a line under the fixed heading "You found something", then leaves by itself.
- `sound.ts` makes every sound in code and holds the mute state. Browsers allow sound after a key press, as after a click.

## Goals / Non-Goals

**Goals:**
- The effect is made only of things already in the room. No new models, packages or downloads.
- Nothing about the party can be left behind when it ends.

**Non-Goals:**
- A general system for several codes.
- Lighting the scene differently. Adding or changing lights forces materials to be rebuilt and would put the reading of the screens at risk.

## Decisions

- **Matching is one pure function in a new `components/room/secretCode.ts`**: it keeps the last ten keys pressed and reports whether they are the sequence. This is simpler than counting how far along the visitor is, and gets an extra Up at the start right ("Up, Up, Up, Down…" still works). It compares `event.code`, as `Keyboard.tsx` does, so keyboard layout does not matter.
- **A hook, `useSecretCode(onEntered)`, adds a passive `keydown` listener on the window.** It ignores repeats from a held key, presses with Ctrl, Alt or Meta held, and presses inside a text field, of which there are none today.
- **`Room.tsx` holds one `party` flag**, set by the hook and cleared by a 10-second timer. While it is set, entering the code does nothing. The flag is passed to `FairyLights` and, through `DeskArea`, to `Keyboard`, and exposed as `data-party` for the tests. Alternative: a shared store like the mute state is not needed for something only the room reads.
- **Fairy lights step through a palette of five colours**, each bulb offset from its neighbour so the colours travel along the string, one step every 0.4 seconds (2.5 changes a second, under the limit of three). Colours are set on the existing materials in `useFrame`. Under reduced motion the bulbs take their first colours and hold them. When the flag clears, every bulb is set back to `#ffd28a`.
- **The keyboard wave reuses the lit-key map.** While the party runs, each frame marks the keys in one column as fully lit and moves the column across, three sweeps in all; the existing fade does the rest and returns every key to rest. Keys the visitor is really holding stay lit as now. Skipped under reduced motion.
- **The jingle is a new entry, `party`, in `SOUNDS`**: a short rising run of square-wave notes, about a second long.
- **The note reuses `EggPopup`**, whose heading becomes part of what it is given: "You found something" for items, "Cheat code accepted" here.
- **Wording lives in `content/easter-eggs.md`** under a new `code` entry with a title, a line and a console greeting. It is read by its own function so that `EGG_IDS` stays a list of items, and the build stops if any of the three is missing.
- **The greeting is printed by the room when it mounts**, guarded by a module-level flag so that development's double mount prints it once. It uses the name and links the room already has. Alternative: printing from the site layout would also reach `/text` and case study pages, where the hint about the room makes no sense.
- **The code is not a hidden item.** It has no entry in `EGGS` or `EGG_IDS`.

## Risks / Trade-offs

- [Almost nobody finds it] → the console greeting hints at it; that is the price of a secret, and it costs little to build.
- [Touch visitors cannot enter it] → accepted and stated in the proposal.
- [Arrow keys gain a use later, such as turning the room] → the listener only watches, so both can coexist.
- [Coloured, moving lights trouble some visitors] → slow steps, no brightness flashing, still under reduced motion, over in ten seconds.
- [The party flag reaches `Keyboard` through `DeskArea`, which has uncommitted changes from `align-screen-handover`] → land that change first.
- [`add-discovery-tracker` also edits `EggPopup.tsx`, `sound.ts` and `content/easter-eggs.md`] → whichever lands second merges those three files; the two do not depend on each other.
