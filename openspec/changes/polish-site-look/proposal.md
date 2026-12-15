# Proposal

## Why

A review of the site against a twelve-point checklist for professional-looking websites (catherinehendry.com, "How to Make a Website Look Professional") found the content and colours sound but the first impression weak. The room opens with no name, no line about what the owner does and no hint that anything can be selected. Away from the room, the pages lack the small consistent details that make a site look finished: fonts differ from device to device, every action is the same underlined brown link, and case study pages have no way on.

The site is about to be shared with recruiters in `tune-and-launch`, so this is the time to fix it.

## What Changes

- **The site opens with an introduction.** The home page shows the whole room for a moment, then the view moves in to the desk by itself, where the monitor, the paper marked "Resume" and the phone are all in view.
- **A landing page on the monitor.** The monitor opens on the owner's photo, name and tagline and a line about how the room tells visitors more about them, with the name large enough to read from the desk.
- **A nameplate.** Over the whole room, a small nameplate shows the name, the same line about the room and a one-line hint on how to explore. It steps aside when something is opened.
- **Two chosen typefaces**, one for headings and one for text, that look the same on every device and on the room's screens. Today each device picks its own.
- **Buttons for main actions.** Resume, email, demo and repository look like buttons. Links inside sentences stay as links.
- **Drawn icons on the monitor** in one style, in place of emoji that differ between devices.
- **Contact and the resume leave the monitor.** The phone on the desk already holds the contact links and the paper already opens the resume, so the monitor's Contact icon and window and its Resume icon are removed. **BREAKING** for anyone used to finding them there.
- **A modelled mouse on the desk.** The two boxes standing in for a mouse are replaced by the computer mouse model the owner has supplied (`computer_mouse.glb`), reduced to a size fit for the web and credited.
- **The paper on the desk says "Resume".** Now that it is the only way to the resume in the room, it is labelled on the sheet itself and not only on hover.
- **A header and footer on every page outside the room**: the name linking home, four links and a Resume button, and contact details and credits at the foot.
- **The text version shows more**: each project with its cover, and the owner's photo beside About.
- **Case studies lead somewhere**: each ends with the next project and a way to get in touch.
- **The home page gets a link preview** with a picture, as case studies already have.

Out of scope: rewording content, the colour palette (every text pairing already passes contrast checks), the look of the 3D room itself, how the room fits phone screens (`tune-and-launch`), a visible "Text version" link in the room (hidden by the owner's choice), testimonials, dark mode.

## Capabilities

### New Capabilities
- `site-identity`: what stays the same across every page so the site reads as one piece: typefaces, how actions look, icons, the header and footer, and the home page's link preview

### Modified Capabilities
- `room-interactions`: contacts are offered on the phone only and the resume on the paper only, not on the monitor; the paper shows the word "Resume"; the mouse is a model
- `explorable-room`: adds the arrival sequence, the landing page on the monitor and the nameplate
- `text-version`: adds project covers and the owner's photo
- `case-study-pages`: adds onward links at the end of each case study

## Impact

- Changes the site layout and stylesheet, the page shell, the text version, case study and not-found pages, the room's top-level component, the monitor's desktop and the shared button.
- Font files are downloaded at build time and served from this site. No new packages.
- Adds one model file to `public/models/` and one more credit: the mouse is licensed CC BY 4.0, which requires naming its author.
- The monitor and TV pictures are made from the same HTML, so they change with the fonts and icons; browser tests that check where their text lands will need new expected values.
- The owner chooses the typefaces, writes the line about the room, approves the arrival sequence and nameplate, and supplies a square crop of their photo.
- Almost every browser test starts from the whole room, so the tests need a way to skip the arrival sequence.
