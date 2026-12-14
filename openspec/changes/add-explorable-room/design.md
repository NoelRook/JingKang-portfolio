# Design

## Context

Pages and content readers exist from `add-site-and-content-pages`. Layout, window at the top:

```
+------------------- window + blinds --------------------+
| [desk]                [monitors]             [PC]      |
|                        [chair]               +---------+
| [purifier]                                   |         |
| [cabinet + fan]                              |  OPEN   |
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

## Risks / Trade-offs

- [No always-visible labels, so a hurried visitor may miss the paper or phone] → trial with a few people in `tune-and-launch`; add markers if they struggle.
- [Assets from different authors clash] → approve a shortlist together before importing.
- [Large downloads] → compress models and textures and watch the total size as assets are added.
- [Shelf looks sparse with few projects] → see Open Questions.

## Migration Plan

Remove the `/` redirect when the room replaces it. Roll back by promoting the previous deployment.

## Open Questions

- Which decor, if any, fills empty shelf space.
- What else the mock desktop offers besides the About window.
- Whether scroll or pinch zoom is wanted in addition to selecting objects.
