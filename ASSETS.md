# Third-party assets

Every model and sound that is not our own is listed here as it is added.

## Approved packs

Approved by the owner on 14 December 2026.

| Pack | Author | Licence | Source |
|---|---|---|---|
| KayKit: Furniture Bits 1.0 (free edition) | Kay Lousberg, www.kaylousberg.com | CC0 1.0. No credit required | https://github.com/KayKit-Game-Assets/KayKit-Furniture-Bits-1.0 (commit 96d5930) |

## Single models

| Model | Author | Licence | Source | Changes |
|---|---|---|---|---|
| Climbing Shoe, `public/models/climbing-shoe.glb` | Jari-Pekka (KuvanTarkkaSolutions) | CC BY 4.0. **Credit required**, shown at the foot of `/text` | https://sketchfab.com/3d-models/climbing-shoe-a13e05f2475d4f89ae7fbbbeb1859e85 | Reduced from about 44,500 to 4,500 faces, smaller texture, lit by the room, mirrored to make a pair |
| Master Chief helmet (Halo), `public/models/helmet.glb` | **Unknown, to be filled in** | **Unknown, to be checked before publishing** | Supplied by the owner as `new helmet.glb`, originally from Sketchfab | Reduced from about 223,600 to 13,400 faces, smaller textures, no longer metallic |
| Palico with sword (Monster Hunter), `public/models/cat.glb` | **Unknown, to be filled in** | **Unknown, to be checked before publishing** | Supplied by the owner as `new cat.glb`, originally from Sketchfab | Reduced from about 77,900 to 15,600 faces, smaller textures, no longer metallic, base separated from the cat |
| Desk Lamp, `public/models/desk-lamp.glb` | stamvrahnos | CC BY 4.0. **Credit required**, shown at the foot of `/text` | https://sketchfab.com/3d-models/desk-lamp-d86864e31eac4042a986c39bbc59dc87 | Reduced from about 300,000 to 13,600 faces, spring coils replaced by rods |

Original downloads are kept in `assets/source-models/`, which is not in Git: they are large, and some may not be published. Only the files in `public/models/` are used by the site.

## Files in use

In `public/models/kaykit/`, unmodified, with the pack's `LICENSE.txt`:

| Model | Used as |
|---|---|
| `table_medium_long` | desk (scaled to fit) |
| `cabinet_medium` | drawers under the desk |
| `rug_oval_A` | rug |
| `book_set`, `book_single`, `cactus_small_A`, `cactus_small_B` | decoration on the project shelf and in the glass cabinet |
| `furniturebits_texture.png` | colours for all of the above |

The sounds are our own, generated in code by `components/room/sound.ts`. Of the hidden items (`components/room/eggModels.tsx`), only the watch is our own design. The others are listed above.

Everything else in the room is built in code and is our own, except the LinkedIn and GitHub logos on the phone (`components/room/phone.ts`). Those are trademarks of their owners and are only used to link to the profiles there.
