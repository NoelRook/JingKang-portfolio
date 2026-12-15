# Design

## Context

What the review found, by the checklist's headings. Screenshots were taken of every page and room screen at 1440 by 900 and 390 by 844.

| Checklist point | Finding |
|---|---|
| Homepage says what you do, above the fold | **Fails.** The room shows no name, tagline, hint or action. The name is there for screen readers only (`sr-only` in `Room.tsx`). On an upright phone the room fills the middle third and the rest is empty. |
| Clean, cohesive layout | Passes. One 672-pixel reading column (`PageShell`), even spacing, no walls of text. |
| High-quality, consistent images | Project covers are a matched set, but `/text` lists projects without them. The owner's photo appears only on the monitor, as a 960 by 1280, 275 KB file shown 80 pixels wide, in which the face is very small. The monitor's icons are emoji (`desktop.ts`), drawn differently by every system. |
| Cohesive colour palette | Passes. Six colours in `globals.css`; ink, muted and link colours on cream and paper measure 5.96:1 to 12.06:1, above the 4.5:1 needed. |
| Simple navigation | Case study pages have one link, "All projects", and nothing saying whose site it is. No page has a footer with contact details. |
| Typography | `--font-display` is Georgia and `--font-sans` is `ui-rounded, "Segoe UI", system-ui`, so Apple devices get a rounded face, Windows gets Segoe UI, and Android and Linux get something else. Sizes are consistent. |
| Clear copy with a call to action on every page | The copy is specific and backed by numbers. But every action is the same underlined brown link, the resume is one such link, and case studies end without a next step. |
| Mobile-friendly | Text pages pass. The room on phones belongs to `tune-and-launch`. |
| Trust | Real results and a real photo exist but are under-used. The home page has no link preview image. Two models in `ASSETS.md` have unknown licences, already tracked there. |
| Kept up to date | Nothing stale. |

Constraints that shape the work:

- The monitor and TV pictures are painted from the same HTML by `ScreenPicture.tsx`, which draws boxes, images and text itself. Whatever the HTML uses, that painter must be able to draw.
- `tests/e2e/accessibility.spec.ts` requires exactly one `h1` per page, heading levels in order, every image described and every link in `main` reachable by Tab.
- The owner chose to keep the room free of fixed controls: the "Text version" link was hidden until focused (commit 94cbbcd).

## Goals / Non-Goals

**Goals:**
- A visitor knows whose site this is and what they do within a few seconds, on every page.
- One place defines each shared thing: fonts, the button, the header and the footer.

**Non-Goals:**
- A component library or design tokens beyond what `globals.css` already has.
- Changing the reading column, the palette or the room's models and lighting.

## Decisions

- **Fonts come from `next/font/google`**, which downloads them at build time and serves them from this site with matched fallbacks, so nothing shifts and no visitor contacts Google. Each is exposed as a CSS variable and placed first in `--font-display` and `--font-sans`; the present system fonts stay as fallbacks. Alternative: font files added by hand with `next/font/local` do the same with more upkeep.
- **The proposed pair is Fraunces for headings and Nunito Sans for text**: a soft serif and a slightly rounded sans, close to the warm look the site has on Apple devices today. The owner picks from this and one plainer pair (Lora with Inter) by looking at both on the text version before the rest is built. **Chosen by the owner on 15 December 2026: Fraunces with Nunito Sans**, after comparing screenshots of `/text` and a case study in each pair.
- **Screen pictures wait for the fonts.** `ScreenPicture` paints only after `document.fonts.ready`, otherwise the monitor and TV would be painted in a fallback and then not match the live HTML laid over them.
- **One `ActionLink` component in `components/`** gives the button look: a filled pill in the link colour with light text for the main action of a view, and an outlined pill for others, at least 44 pixels high. `LeaveButton` in `OnScreen.tsx` keeps its role and takes its look from the same classes. Links in running text keep the underline.
- **Icons are single SVG paths on a 24 by 24 grid**, kept in `desktop.ts` the way the phone's are in `phone.ts`. `ScreenPicture` gains the ability to paint an SVG path with `Path2D`. Alternative: an icon package is more than three icons need, and the painter would still have to learn to draw them.
- **The monitor loses Contact, at the owner's request (15 December 2026): the phone already represents it.** The `contact` entry is removed from `WINDOWS` in `desktop.ts`, and with it the `contact` field of `RoomContent` and the `ContactLinks` passed in from `app/page.tsx`, which nothing else in the room uses. `ContactLinks` itself stays for the text version.
- **The monitor loses the resume too, for the same reason: the paper on the desk already opens it.** `RESUME_ICON` and its link are removed from `desktop.ts` and `MockDesktop.tsx`, and the landing page gets no Resume button. The desktop is left with About, Projects, and Skills and experience. In the room the resume is then reached only by the paper; outside it, the header's Resume button stays.
- **The mouse becomes the owner's model, at the owner's request.** Today it is two boxes in `DeskItems` in `DeskArea.tsx`, 6 by 3 by 10 centimetres. The supplied `computer_mouse.glb` in the project root says of itself: "Computer mouse." by kubassa, CC BY 4.0, from Sketchfab. As supplied it is 4.9 MB with about 142,000 triangles and six textures, far too heavy for an object 10 centimetres long, so it goes through the same steps as the lamp and the shoe: reduced to about 5,000 triangles and small textures, under 150 KB, saved as `public/models/computer-mouse.glb`, with the original moved to `assets/source-models/`, which is not in Git. It is loaded the way `PhoneStand` is, inside its own `Suspense`, scaled to the old footprint and turned to point away from the chair. The keyboard and mat stay in the `keyboard` drop-in, so a late mouse never holds them back.
- **The mouse's credit joins the others** in `ASSETS.md` and in the credits line, which this change moves into the shared footer.
- **The paper is headed "Resume", at the owner's request.** Today `Paper` in `DeskArea.tsx` is a blank sheet with five dark bars standing in for text, and its name shows only on hover or first tap. The top bar is replaced by the word, painted once onto a small canvas and laid flat on the sheet the way `Keyboard.tsx` paints its key labels, facing the chair. The four bars below stay. It is set in the heading typeface, so it waits for the fonts like the screen pictures do. At 22 centimetres wide the sheet is too small for the word to be read from across the room; the requirement is the desk view.
- **The owner's two decisions (15 December 2026):** keep the nameplate, with a line about how the room tells visitors more about them; and open on the whole room, then move in to the monitor to show the nameplate and landing page. This design reads that as two places for the introduction: the landing page on the monitor and a nameplate over the room.
- **Later the same day the owner changed the destination to the desk, not the monitor**, after moving contact and the resume off the monitor. From the desk the visitor sees the monitor with the landing page on it, the paper marked "Resume" and the phone together, so nothing they are likely to want is a step away.
- **The line about the room is a new `room` entry in `content/about.md`**, beside `name` and `tagline`, required at build time. The owner asked for it to be introspective and not egotistical. Suggested wording for the owner to replace: "I've always thought the things people keep say more than what they'd tell you. These are the ones I keep."
- **The arrival sequence is the existing trip to the desk, started by a timer.** `Room.tsx` waits until the main objects have dropped in, holds for 1.5 seconds, then sets the path to `desk` the way selecting the chair would, without the click sound. `CameraRig` needs no change: it already glides for 0.9 seconds, or jumps under reduced motion. The visitor ends in the ordinary desk view, with its "Back to the room" button and Escape, and keyboard focus is not moved. Alternative: starting at the desk and pulling back is the opposite of what the owner asked for.
- **Any pointer press, wheel turn or key press before the timer ends cancels it.** A visitor who has started exploring is not pulled away.
- **Once per browsing session**, remembered with a `room-welcomed` entry in session storage, written when the sequence starts or is cancelled. Coming back from a case study, or reloading, shows the room without the move. A new visit another day plays it again. Alternative: remembering for good in local storage would skip the introduction for returning recruiters, who are the ones it is for.
- **The landing page is the monitor's About window with a fuller top.** That window already opens first and already shows the photo, name and tagline (`MockDesktop.tsx`). It gains the line about the room; the About text follows below. It needs no button of its own now that the visitor arrives at the desk: the monitor already has its "Back to the desk" button. Because the monitor's picture is painted from the same HTML, the landing page is what the visitor sees on the monitor from the desk, so the name is set large enough to be read from there; the rest need only be readable once the monitor is opened.
- **The nameplate shows over the whole room only, at the owner's request (15 December 2026).** It was first built to show at the desk too; the owner had it removed there, leaving the desk view clear. Visitors arriving by the sequence see it during the pause before the move, and the monitor's landing page carries the name at the desk. It is shown while `path` is empty.
- **The nameplate is the existing `h1` made visible**, with the line about the room and the hint "Drag to look around. Select an object to open it." beneath. It sits at the bottom left on wide windows, where the room leaves a margin, and at the top on upright ones, in the space above the room. It takes no pointer events, so drags pass through. Elsewhere it goes back to being for screen readers only, which keeps one `h1` on the page. Alternatives: an opening splash screen adds a click before the room; a centred banner covers the room.
- **Browser tests skip the sequence by default.** A shared helper sets `room-welcomed` before the page loads, so the existing tests still start in the room. Only the tests of the sequence itself leave it unset.
- **`PageShell` gains the header and footer**, so the text version, case studies, the not-found page and the fallback shown when the room cannot run all get them from one place. The header's name is an `h1` only where `TextContent` asks for it, and a plain link elsewhere, which keeps one `h1` per page. The header replaces the "On this page" list in `TextContent` and the lone "All projects" link on case studies. The credits move from `TextContent` into the footer unchanged.
- **Header links point at `/text#projects`, `#about`, `#skills` and `#contact`; the name points at `/`.** Skills stays a section but is labelled Experience in the header, since that is what a recruiter looks for.
- **Project covers in the list use `next/image`** at about 200 pixels wide beside the text, full width above it on narrow screens, loaded lazily after the first two. Their descriptions are the existing `coverAlt`.
- **One photo file serves both places**: a square crop of the owner's head and shoulders, 320 pixels and under 40 KB, replacing `public/jk-photo.jpg`. The monitor needs a plain `img` for the painter, so the file itself must be small.
- **Onward links are worked out from `getProjects()`**, which already returns projects in listed order.
- **The home page's preview is a static `app/opengraph-image.png`**, 1200 by 630: a capture of the room with the name and tagline set on it, made once and committed. Alternative: generating it on request is more moving parts for a picture that changes when the room does, which is rarely.

## Risks / Trade-offs

- [A view that moves by itself can annoy or disorient] → it happens once per session, only if the visitor has not touched anything, takes under a second, and is a jump under reduced motion; "Back to the room" and Escape both lead straight back.
- [The name on the monitor is too small to read from the desk on a phone, and the desk view has no nameplate] → phone visitors still see the nameplate during the pause before the move, and opening the monitor shows the name in full; on computers, check by eye and enlarge the name if needed.
- [On a slow connection the objects arrive late and the room is in view for a long time before the move] → the timer starts from the objects' arrival, not from page load, so the room is never left before it is complete.
- [The nameplate adds fixed text to a room the owner kept bare] → agreed by the owner; it is small, lets drags through and leaves when anything is opened.
- [New fonts move every line on the monitor and TV pictures] → the tests that compare line positions between picture and HTML should still agree, since both use the same fonts; any fixed expected numbers are updated in the same task.
- [Fonts add download weight] → two variable fonts, Latin only; measured in `tune-and-launch`.
- [The nameplate clashes with the counter proposed in `add-discovery-tracker` or the notes at the bottom centre] → it keeps to the bottom left and the top; check together if both land.
- [`Room.tsx`, `MockDesktop.tsx`, `OnScreen.tsx` and `desktop.ts` have uncommitted changes from `align-screen-handover`] → land that change first.
- [A visitor who opens the monitor looks there for the resume or contact details and finds neither] → they arrive at the desk, where the paper says "Resume" and the phone is named "Contact" on hover, and the nameplate's hint says objects can be selected. The trial in `tune-and-launch` already has people find the resume and contacts without help.
- [Cutting the mouse from 142,000 triangles to 5,000 spoils its shape] → judge by eye from the desk view, the closest it is ever seen, and raise the count if needed; the file-size limit matters more than the exact number.
- [A browser test clicks the mouse at a fixed point] → the model keeps the old position and footprint, so `MOUSE` in `room-interactions.spec.ts` still lands on it.
- [A header on the not-found page adds links to a page meant to be bare] → accepted; a lost visitor benefits most from them.
