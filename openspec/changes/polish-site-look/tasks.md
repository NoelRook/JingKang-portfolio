# Tasks

## 1. Typefaces

- [x] 1.1 Show the owner the text version in both proposed pairs and record the choice in design.md; verify the choice is written down
- [x] 1.2 Load the chosen pair with `next/font` in the site layout and put them first in `--font-display` and `--font-sans`; verify a browser test finds the computed heading and text fonts on `/text` and a case study, and that the built site makes no font request to another site
- [x] 1.3 Make `ScreenPicture` wait for the fonts before painting; verify the existing tests comparing the monitor and TV pictures with their live content pass, updating any fixed positions

## 2. Buttons and icons

- [x] 2.1 Add the `ActionLink` component and use it for the resume, email, demo and repository links on the text version, case studies, and the project popup; verify a browser test finds each at least 44 pixels high, and the keyboard focus test in `accessibility.spec.ts` still passes
- [x] 2.2 Give `LeaveButton` the same look; verify by eye on the monitor, TV, phone, desk and shelf
- [x] 2.3 Remove Contact and the resume from the monitor's desktop, and the room's unused contact content; verify a browser test finds no Contact button and no resume link on the desktop, the paper still opens the resume, the monitor test in `room-interactions.spec.ts` is updated to match, the phone test still passes and typecheck is clean
- [x] 2.4 Paint "Resume" as the heading of the paper on the desk; verify with the owner, on a computer and a real phone, that it reads the right way up from the desk view, and that the existing paper tests (name on hover, opening the PDF) still pass
- [x] 2.5 Replace the emoji in `desktop.ts` with drawn icons and teach `ScreenPicture` to paint them; verify a unit or browser test finds no emoji in the desktop's text, and by eye that the monitor's picture and live desktop match

## 3. Header and footer

- [x] 3.1 Add the header and footer to `PageShell`, moving the section links and credits out of `TextContent` and removing "All projects" from case studies; verify browser tests find the name linking to `/`, the four links and the Resume button on `/text`, a case study and a not-found address, and the contact links and credits in each footer
- [x] 3.2 Verify `accessibility.spec.ts` passes on every page: one `h1`, headings in order, every link reachable by Tab
- [x] 3.3 Verify the fallback shown when the room cannot run still gives the full text version with the new header and footer, using the existing no-3D browser test

## 4. Text version and case studies

- [x] 4.1 Add covers to the project list; verify browser tests find one described image per project on `/text`, and no sideways scrolling at 390 pixels wide
- [x] 4.2 Owner supplies a square head-and-shoulders photo; verify `public/jk-photo.jpg` is 320 pixels square and under 40 KB
- [x] 4.3 Show the photo beside About on `/text`; verify a browser test finds it with a description, and by eye that the monitor's About window still looks right with the new file
- [x] 4.4 Add the next project and the email button to the end of each case study; verify a browser test follows "next" from the first project through every project and back to the first

## 5. The room's introduction

- [x] 5.1 Owner writes the line about the room as `room` in `content/about.md`, read at build time; verify the build stops with a clear message when it is missing, and add it to the content table in `README.md`
- [x] 5.2 Add the line to the top of the monitor's About window and size the name to be read from the desk; verify browser tests find the photo, name, tagline and line there, the tests comparing the monitor's picture with its live content pass, and with the owner by eye that the name can be read on the monitor from the desk view
- [x] 5.3 Add the nameplate with the name, the line and the hint; verify browser tests find the name as the page's one `h1`, visible in the room, hidden at the desk, monitor, shelf and TV, and visible again on returning
- [x] 5.4 Verify a browser test starts a drag on the nameplate's text in the room and the room turns, and that at 1440 by 900 and 390 by 844 the nameplate's box contains none of the main objects' screen positions in the room view
- [x] 5.5 Add the shared test helper that marks the session as welcomed and use it in every existing room test; verify the whole browser suite passes unchanged before the sequence is added
- [x] 5.6 Add the arrival sequence; verify browser tests show the room first and then the desk view with the monitor, paper and phone selectable, "Back to the room" returning to the whole room, no move after an early drag, click or key press, no move on a second load in the same session, and an instant change under reduced motion
- [x] 5.7 Verify with the owner, on a computer and a real phone, the length of the pause, the landing page, and the nameplate's size, wording and place

## 6. Mouse model

- [x] 6.1 Reduce `computer_mouse.glb` and save it as `public/models/computer-mouse.glb`, moving the original to `assets/source-models/`; verify the new file is under 150 KB and no model file is left in the project root
- [x] 6.2 Record the model, its author, licence, source and the changes made in `ASSETS.md`, and add its credit to the footer's credits line; verify a browser test finds the author's name in the footer of `/text`
- [x] 6.3 Replace the box mouse in `DeskArea.tsx` with the model, at the same place and size; verify with the owner by eye from the desk view, and that the existing tests that hover and select the mouse pass
- [x] 6.4 Verify a browser test that blocks the mouse's file still sees the rest of the desk placed and the room usable

## 7. Link preview

- [x] 7.1 Add the home page's preview image and its description; verify the built home page declares a title, description and image, and the image opens at 1200 by 630

## 8. Whole-site check

- [x] 8.1 Update the content table in `README.md` for the photo and the fonts; verify by following it
- [x] 8.2 Verify unit tests, browser tests, lint, typecheck and the build all pass
- [x] 8.3 Verify with the owner, on a computer and a real phone, every page and room screen against the findings table in design.md
