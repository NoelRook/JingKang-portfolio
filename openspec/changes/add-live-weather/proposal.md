# Proposal

## Why

The window already follows Singapore's clock, but the sky outside is always the same clear one. Showing Singapore's real weather makes the room feel lived in and gives visitors a reason to look twice: if it is pouring in Singapore, it is pouring outside the window.

Inspired by the weather, rain and lightning in Bruno Simon's folio-2025, scaled down to one window.

## What Changes

- The window view shows one of four skies: clear, cloudy, rain or thunderstorm, following the current weather in Singapore.
- Rain falls past the window. A thunderstorm adds an occasional soft flash of lightning.
- The room is a little duller when it is overcast or raining by day.
- Hovering over the window, or tapping it, says what the weather is, such as "Raining in Singapore right now", so visitors know it is real.
- If the weather cannot be fetched, the window shows the clear sky it shows today.

Out of scope: rain or thunder sounds, temperature, forecasts, seasons, the weather where the visitor is.

## Capabilities

### New Capabilities
- `window-weather`: what the window shows for Singapore's current weather, and what happens when the weather is unknown

### Modified Capabilities

None. The day and night requirement in `explorable-room` still holds; weather adds to the view it describes.

## Impact

- Adds the site's first server endpoint and its first outside data source, Open-Meteo (free, no account or key; needs a credit).
- Changes the window, the lighting and the room's top-level component.
- No new packages.
