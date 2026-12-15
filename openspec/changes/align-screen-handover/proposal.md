# Proposal

## Why

When the camera arrives at the monitor or the TV, the live page content replaces the picture drawn on the 3D screen. The two do not line up, so the text visibly jumps at that moment.

Measured at 1280 by 720:

- **Monitor:** the picture and the live desktop differ by 1 to 2 pixels in text, icon and heading positions. The button also reads "Back to the desk" in the picture but "Back to the room" when opened from the room.
- **TV:** the picture is a set of blank bars with no text. They sit at different positions and sizes from the real heading and lines that replace them.

## What Changes

- The monitor's picture is laid out to match the live desktop, so the swap on arrival moves nothing. This includes the button label, which follows where the visitor came from.
- The TV's picture shows the real skills and experience text, laid out to match the live TV content, replacing the blank bars.
- Both pictures are made from the live content's own layout instead of a second hand-written one, and the live content scales from the same fixed size the picture uses. A browser test checks that text on the live page lands on the picture's text, on the monitor and the TV, at several window sizes.

Out of scope: the phone (its picture is already close and was not reported), the camera's travel and timing, and the look of either screen. Windows too narrow to show a whole screen are also left alone: the live content already reflows to what is visible there, so it cannot match a picture of the whole screen. The owner confirmed that phones do not matter for this change, and that the TV's picture should show real text.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `room-interactions`: gains "Seamless screens" (the picture and live content of the monitor and TV line up) and "Live TV" (the TV's picture shows its real text). Existing requirements are unchanged.

## Impact

- `components/room/desktop.ts`, `DeskArea.tsx`, `TvSide.tsx`, `TvScreen.tsx`, `MockDesktop.tsx`, `OnScreen.tsx`, `layout.ts` and `Room.tsx`.
- A new module that turns a screen's live layout into its picture, and a test in `tests/e2e/room-interactions.spec.ts`.
- No new dependencies. Because pictures follow the live layout, changing a screen's layout no longer means redrawing its picture by hand.
