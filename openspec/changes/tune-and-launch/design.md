# Design

## Context

All features exist. Every asset's licence is recorded in `ASSETS.md`.

## Goals / Non-Goals

**Goals:** acceptable load and smoothness on the owner's test devices; a usable room for first-time visitors.

**Non-Goals:** supporting every old device (the text version covers them).

## Decisions

- **Phones are detected by touch input and screen size**, and the lighter settings are chosen before assets download.
- **Lighter means** compressed smaller textures, lower render resolution and no shadows or effects beyond what is baked in.
- **Measure first, then set targets** for download size and frame rate with the owner.

## Risks / Trade-offs

- [Trial shows people miss objects] → the owner decides whether to add markers or a menu; that is a new requirement, proposed separately.
- [Detection picks the wrong version for tablets] → test on whatever tablets are available.

## Open Questions

- Target download size and frame rate, set after measuring (task 1.1).
- Where the credits link sits.
