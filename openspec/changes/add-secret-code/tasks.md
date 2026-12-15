# Tasks

## 1. The code

- [ ] 1.1 Add `components/room/secretCode.ts` with the sequence and its matcher; verify unit tests cover the exact sequence, a wrong key near the end, an extra Up at the start and the sequence entered twice in a row
- [ ] 1.2 Add the `useSecretCode` hook and the `party` flag with its 10-second timer in `Room.tsx`, exposed as `data-party`; verify browser tests show the party starting on the sequence, not starting on a wrong one, ending after ten seconds, not lengthening when the code is entered again meanwhile, and Escape still closing the monitor part-way through the sequence

## 2. The party

- [ ] 2.1 Owner writes the note's title and line and the console greeting as `code` in `content/easter-eggs.md`, read at build time; verify the build stops with a clear message when one is missing and no placeholder text remains
- [ ] 2.2 Let `EggPopup` take its heading and show the note when the party starts; verify browser tests show the note with its own heading, and the hidden items' notes unchanged
- [ ] 2.3 Add the `party` jingle; verify with the owner by ear, and that nothing plays when muted
- [ ] 2.4 Make the fairy lights step through the palette and return to their own colour; verify a unit test of the stepping gives no bulb more than three changes a second, and with the owner by eye that the lights are back to normal afterwards
- [ ] 2.5 Add the keyboard wave through the lit-key map; verify a browser test sees `data-lit-keys` fill during the party and empty after it, and the existing typing tests still pass
- [ ] 2.6 Hold the lights still and skip the wave under reduced motion; verify a browser test shows the party flag and the note with `data-lit-keys` never holding more than the keys the visitor pressed

## 3. Console greeting

- [ ] 3.1 Print the greeting, links and hint once when the room mounts; verify a browser test collects console messages and finds each exactly once, and that the text does not contain the code
- [ ] 3.2 Add the code's wording to the content table in `README.md`; verify by changing the note's line

## 4. Whole-room check

- [ ] 4.1 Verify unit tests, browser tests, lint, typecheck and the build all pass
- [ ] 4.2 Verify with the owner on a computer that the party looks and sounds right by day and by night, and that the room works normally during and after it
