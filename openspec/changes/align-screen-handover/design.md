# Design

## Context

See proposal.md for why. How the handover works today:

- Each screen has a picture on its 3D mesh. The monitor's is drawn on a canvas by hand in `desktop.ts`, in a 1024 by 576 space with its own sizes for icons, padding and line height. The TV's is nine coloured rectangles in `TvSide.tsx`, with no text.
- On arrival, `OnScreen` lays the live HTML over the glass, sized by `displayArea`. It scales the content with `zoom = max(1, area.height / 620)`.
- Two mismatches follow, found by screenshotting the 3D picture and the live content at 1280 by 720:
  - The picture's text is drawn at a different baseline from the browser's line boxes, which gives the 1 to 2 pixel shift on the monitor.
  - The live content is laid out in a box 620 pixels tall at most sizes, while the picture is a 576 pixel space scaled to fit. At 1280 by 720 the glass is about 576 tall, so the two nearly agree. On larger windows the live layout is a different shape from the picture, and the shift grows.
- The monitor picture also says "Back to the desk" always, while the live button says "Back to the room" when opened from the room.

## Goals / Non-Goals

**Goals:**
- Live content and picture share one layout, so they cannot drift apart.
- The TV picture shows real text.
- A test that fails when the two disagree by more than a pixel.

**Non-Goals:**
- Pixel-identical anti-aliasing. The picture is a texture on a 3D plane and the live text is browser-rendered, so edges will differ slightly. Positions will not.
- The phone screen, windows too narrow to show a whole screen, and any visual redesign. The owner confirmed phones do not matter here, so no work goes into narrow layouts.

## Decisions

**1. Make the picture from the live layout instead of hand-drawing it.**
Render the real screen content once, off-screen, in a fixed reference box. Read each text line's position, font and colour (using ranges over the text, and computed styles) and each box's background, border and corner rounding. Paint those onto the canvas. The picture then follows whatever the CSS does, including Markdown headings, bold and bullets on the TV.
- *Alternative: keep hand-drawing and tune the offsets.* Cheapest now, but the TV's content is arbitrary Markdown, so a hand-drawn copy would need its own list, bold and heading styles, and would drift again at the next CSS edit.
- *Alternative: draw the live HTML into an image through an SVG `foreignObject`.* Needs every style inlined and handles fonts and emoji unevenly.
- *Fallback:* if measuring proves unreliable for some content, hand-draw that screen and rely on decision 4 to catch drift.

**2. One reference size per screen, used by both picture and live content.**
Give each display a reference height (576 for the monitor, with the width following its shape, and the same height for the TV) in `layout.ts`. The off-screen render uses it. `OnScreen` scales the live content by `area.height / reference` rather than `max(1, area.height / 620)`, so its layout box is always the reference size and only scales as a whole. Text on a window shorter than the reference scales a little below 1, so a legibility floor is applied and, below it, alignment is not promised.
- The scaling uses `transform: scale()` on a reference-sized box, not CSS `zoom`: zoom lays the content out again at the new scale and rounds each length, which measured up to 2 pixels off at 1920 by 1080, while a transform multiplies the finished geometry exactly.
- Where the window is too narrow for the whole screen, `OnScreen` keeps today's behaviour (zoom of at least 1, content reflows to the visible width). That case is a non-goal.

**3. The button label is part of the picture.**
`DeskArea` already knows whether the visitor is seated, which is the same fact `Room` uses to choose "Back to the desk" or "Back to the room". Pass the label to the monitor so its picture is made with the label it will open with. Only the label differs, so it is built once per label.

**4. A test compares positions, not pixels.**
The room already exposes test hooks as `data-*` attributes on the canvas (`data-placed-*`, `data-lit-keys`). The picture step adds a `data-picture-<screen>` attribute holding each line's text and position in reference pixels. The browser test opens each screen, maps those to the window with the same area calculation the page uses, and compares them with the rectangles of the same text in the live dialog, within 1 pixel. Run at 1920 by 1080, 1280 by 720 and 1024 by 768 for both screens, and from the room and the desk for the monitor.
- *Alternative: screenshot diffs.* Software rendering and anti-aliasing make a threshold either flaky or too loose to catch a 1 pixel shift.

**5. Pictures are made at load, from the same content the live screens get.**
Decision 1 reads the rendered `about` and `skills` nodes, so `aboutText` (a Markdown copy kept only for the old hand-drawn picture) is no longer needed and is removed. A picture must exist before its screen is selected, since it is what the visitor sees from across the room, so the off-screen render happens at load, once per screen and label, not on arrival.

## Risks / Trade-offs

- **Off-screen render at load adds work** → The render is two small trees, done once and cached as textures. Measure the effect on first load and on phones as part of `tune-and-launch`.
- **Fonts not ready when measuring would give wrong line breaks** → Wait for `document.fonts.ready` before measuring.
- **The picture holds a lot of text for a long skills list** → Paint only what falls inside the screen's reference box, as the live content is clipped and scrolls there.
- **Scaling the live content below 1 makes text smaller on short windows** → A floor on the scale keeps it readable. Windows below the floor keep a small mismatch.
- **Duplicate content in the page** → The off-screen render is removed after measuring, so the page's headings, links and the text version are not duplicated for screen readers or tests.
