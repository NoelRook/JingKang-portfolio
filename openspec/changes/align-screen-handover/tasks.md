# Tasks

## 1. Shared layout

- [x] 1.1 Add a reference size for each display in `layout.ts` and make `OnScreen` scale live content by `area.height / reference` (keeping today's behaviour where the window is too narrow for the whole screen), with a legibility floor; verify `tests/unit/layout.test.ts` covers the scale at 1920 by 1080, 1280 by 720 and 1024 by 768 and passes
- [x] 1.2 Add the module that renders a screen's content off-screen at its reference size, waits for fonts, reads each text line's position, font and colour and each box's background and rounding, paints them to a canvas and removes the render; verify with a browser test that the result for the monitor's About text has the same lines as the live desktop

## 2. Monitor

- [x] 2.1 Replace the hand-drawn `drawDesktop` with the new module, passing the button label ("Back to the room" or "Back to the desk") from `DeskArea`'s seated state; verify the picture's label changes with it in a browser test
- [x] 2.2 Remove `aboutText` from `RoomContent` and `app/page.tsx` and the hand-drawn picture code it fed; verify `npm run build` and the unit tests pass
- [x] 2.3 Add `data-picture-monitor` to the canvas with each line's text and reference position, and a browser test that opens the monitor from the room and from the desk at 1920 by 1080, 1280 by 720 and 1024 by 768 and checks the live text lands within 1 pixel of the picture; verify it passes

## 3. TV

- [x] 3.1 Replace the coloured bars in `TvSide.tsx` with the picture made from `TvScreen`'s content; verify by screenshot that the TV shows its heading and the start of skills and experience from across the room
- [x] 3.2 Add `data-picture-tv` and the same position test for the TV at the three window sizes; verify it passes and that it catches drift: because the picture and the live content share one layout, a padding change moves both together, so the check was a 1% skew of the live scale instead, which the 1280 by 720 TV test failed on (off by 1.6 pixels) and passed again once reverted

## 4. Integration

- [x] 4.1 Compare screenshots of the picture and the live content for both screens at the three sizes and have the owner confirm nothing visibly jumps; verify the owner's answer is written in this file — the owner reviewed the pairs on 2026-12-15 and confirmed: "alls good"
- [x] 4.2 Check first load time of the room is not noticeably worse and the page has no duplicate headings or links from the off-screen render; verify with the existing accessibility and room tests plus `npm run build`
- [x] 4.3 Verify `openspec validate align-screen-handover --strict` passes and narrow windows still show readable, reflowed content as before (the owner decided phones do not matter, so alignment there is not checked)

## Workflow follow-up

- Archive the change once the owner has confirmed 4.1, so the two new requirements join `openspec/specs/room-interactions/spec.md`.
