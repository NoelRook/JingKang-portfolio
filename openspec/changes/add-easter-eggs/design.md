# Design

## Context

The room and its interaction handling exist from `add-explorable-room`.

## Goals / Non-Goals

**Goals:** adding or changing an egg means editing one list and supplying a model and animation.

**Non-Goals:** progress tracking, a counter, mini-games.

## Decisions

- **One data list** holds each egg's model, position, animation, popup title and line.
- **Animations are made in code** unless an asset already includes a suitable one, to avoid animation tooling.
- **One sound module** plays all effects and holds the mute state (saved in browser storage).
- **Sounds are original or royalty-free**, recorded in `ASSETS.md`.
- **Places, chosen by the owner:** the watch stands on a charger on the desk, the climbing shoes hang from the coat rack, the helmet is in the glass cabinet and the cat sits on the air purifier.
- **Popup wording is in `content/easter-eggs.md`**, like the rest of the site's text. Everything else about an item is in one list, `eggs.ts`.
- **Sounds are generated in code**, chosen by the owner: a key click for opening and a four-note chime for a find.
- **The little bench was dropped** at the owner's request.

## Risks / Trade-offs

- [Fully hidden items may never be found] → place them where orbiting reveals them; check during the trial in `tune-and-launch`.
- [Small items are hard to tap on phones] → give each a tap area larger than the model.
- [No suitable ready-made model, such as a cat with a hat] → combine simple parts, or agree a substitute with the owner.
