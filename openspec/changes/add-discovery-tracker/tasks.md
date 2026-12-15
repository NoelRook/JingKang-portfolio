# Tasks

## 1. Remembering finds

- [ ] 1.1 Add `components/room/progress.ts` with the found set, its storage and the `useFound()` hook; verify unit tests cover counting an item once, dropping unknown and damaged stored values, working when storage throws, and reporting the completing find exactly once
- [ ] 1.2 Record each find from `Room.find` and expose `data-found` on the room; verify a browser test finds two items, reloads and still reads 2

## 2. Showing progress

- [ ] 2.1 Add the progress line to the found note; verify a browser test reads "1 of 4" then "2 of 4", and still "2 of 4" after finding the second item again
- [ ] 2.2 Add the counter beside the mute button; verify browser tests show no counter for a new visitor, a counter after the first find, an accessible name giving both numbers, and that the room can be dragged with the pointer starting on it
- [ ] 2.3 Verify with the owner, on a computer and a phone, that the counter's size and place suit the room

## 3. Celebration

- [ ] 3.1 Owner writes the closing note's title and line as `complete` in `content/easter-eggs.md`, read at build time; verify the build stops with a clear message when it is missing and no placeholder text remains
- [ ] 3.2 Add the `complete` sound; verify with the owner by ear, and that nothing plays when muted
- [ ] 3.3 Add the confetti and show the closing note on the completing find; verify browser tests show `data-celebrating` and the closing note after the fourth find, the counter marked complete, and no second celebration on finding an item again or after a reload
- [ ] 3.4 Skip the confetti under reduced motion; verify a browser test shows the closing note without `data-celebrating`
- [ ] 3.5 Add to the hidden items part of `README.md` that the total follows the list of items and how to edit the closing note; verify by changing its line

## 4. Whole-room check

- [ ] 4.1 Verify unit tests, browser tests, lint, typecheck and the build all pass
- [ ] 4.2 Verify on a computer and a real phone that finding all four, muted and unmuted, works and the room stays smooth during the confetti
