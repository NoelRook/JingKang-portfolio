# Proposal

## Why

The site's purpose includes showing creative skill. This change makes the landing page a cozy, explorable 3D version of the owner's room, where the portfolio is found by exploring.

Depends on `add-site-and-content-pages`.

## What Changes

- `/` becomes a 3D room in a cozy stylised look, based on the owner's real room, with full 360 orbit.
- A new open shelf replaces the fold-away bed and holds one uniform item per project, showing its cover art.
- The PC opens About as a mock desktop, the TV shows skills and experience, a paper on the desk opens the resume, and a phone shows email, LinkedIn and GitHub.
- Hover highlight on desktop; tap-to-discover on phones.
- The room builds up as it loads.
- A visible "Text version" link, and automatic fallback when 3D cannot run.

Out of scope: easter eggs, sounds, the lighter phone version.

## Capabilities

### New Capabilities
- `explorable-room`: the room, its camera and how it loads
- `room-interactions`: finding and opening portfolio content from room objects
- `room-fallback`: reaching the content without the room

### Modified Capabilities

None.

## Impact

Adds three.js, React Three Fiber and drei. Adds 3D model files. `/` stops redirecting to `/text`.
