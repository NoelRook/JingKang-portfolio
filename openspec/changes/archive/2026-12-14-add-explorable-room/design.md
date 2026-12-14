# Design

## Context

Pages and content readers exist from `add-site-and-content-pages`. Layout, window at the top:

```
+------------------- window + blinds --------------------+
| [desk + lamp]         [monitors]     [PC]              |
|                        [chair]               +---------+
| [purifier]                                   |         |
|                  [rug]                       |  OPEN   |
| [TV, glass cabinet above]                    |  SHELF  |
|                                              |         |
|                                              +---------+
| [door]           [coat rack]        [wardrobe]         |
+--------------------------------------------------------+
```

## Goals / Non-Goals

**Goals:** a room that resembles the owner's, with content shared with the pages.

**Non-Goals:** an exact replica; walking or an avatar; easter eggs; sound.

## Decisions

- **React Three Fiber with drei.** Owner's choice; drei covers orbit controls, model loading and progress.
- **Room is loaded in the browser only**; the page shell and "Text version" link are rendered ahead of time so they appear first.
- **Walls, floor, shelf, glass cabinet and wardrobe are simple shapes built in code or basic models.** They render at once for the build-up and may not exist in asset packs. Other furniture uses ready-made cozy assets (GLB), chosen with the owner for a consistent style and suitable licences.
- **Each asset's source, author and licence is recorded** in `ASSETS.md` as it is added.
- **Shelf items are generated** from the project reader, so a new Markdown file adds an item.
- **Overlays are HTML over the canvas**, so text stays sharp, selectable and readable by assistive tools.
- **The window shows a generic view**, not the real one, and no private items from the room are modelled.
- **Orbit keeps the camera within fixed distance and height limits**; selecting an object moves the camera to it.

Decided by the owner during implementation:

- **The drawer unit below the TV and the fan are left out.** The office chair is built in code to resemble the real one.
- **Lighting follows Singapore time:** bright by day, lamplit by night, with a desk lamp, strip behind the TV, shelf light, fairy lights and soft shadows. Fixed 7am and 7pm limits are enough because sunrise and sunset there barely move.
- **The window is centred with wooden venetian blinds** like the real ones. The skyline behind them is invented.
- **Scroll and pinch zoom are on, within limits** that keep the camera out of the walls and furniture.
- **One monitor, and no popups for the monitor, TV or phone.** The camera stops squarely in front of the screen and HTML is laid exactly over its glass, which keeps text sharp and usable. On narrow windows the sides of the screen run off the edges so that it stays readable. The phone leans on a stand so that the camera can face it squarely.
- **The monitor's picture is drawn from the same content** on a canvas (`desktop.ts`), with sizes that follow the real desktop. Live HTML in the scene would show through the chair and walls. Changing the desktop's layout means changing both.
- **The mock desktop has shortcuts** to projects, skills, resume and contact as well as About.
- **Books and plants fill empty shelf places** and make way for projects.

## Risks / Trade-offs

- [No always-visible labels, so a hurried visitor may miss the paper or phone] → trial with a few people in `tune-and-launch`; add markers if they struggle.
- [Assets from different authors clash] → approve a shortlist together before importing.
- [Large downloads] → compress models and textures and watch the total size as assets are added.
- [Shelf looks sparse with few projects] → see Open Questions.

## Migration Plan

Remove the `/` redirect when the room replaces it. Roll back by promoting the previous deployment.
