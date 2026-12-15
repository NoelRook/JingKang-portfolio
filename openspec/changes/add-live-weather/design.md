# Design

## Context

- `Window.tsx` paints an invented skyline onto a canvas once for day and once for night (`drawView(daytime)`) and shows it on a flat panel behind the blinds.
- `singapore.ts` works out day or night from the clock with no network. `Room.tsx` passes the result to `Window` and `Lighting` and exposes it as `data-sky` for the browser tests.
- `Lighting.tsx` picks one of two fixed sets of brightness values. Its lights are never added or removed, because that forces every material to be rebuilt.
- The site has no server endpoints and calls no outside service apart from Vercel analytics.
- `Interactive` names and opens main objects. There is no way yet to name something that does not open.

## Goals / Non-Goals

**Goals:**
- The room looks the same as today whenever the weather is unknown.
- The weather costs phones almost nothing to draw.
- The browser tests never depend on the real weather.

**Non-Goals:**
- Drawing rain as real 3D drops, wet glass or puddles.
- Sound. `sound-effects` allows short effects only and no sound before the visitor acts; steady rain would break both.

## Decisions

- **Open-Meteo is the source.** It needs no account or key and one request returns a standard weather code for a place. Alternatives: Singapore's data.gov.sg feeds give forecasts by district as text, which would need mapping and a choice of district; OpenWeather needs a key to keep secret.
- **Our own endpoint, `/api/weather`, sits in front of it** and answers with just one word: `clear`, `cloudy`, `rain` or `storm`. It is cached for 10 minutes (`export const revalidate = 600`; Cache Components is off in this project, so that setting applies). This keeps visitors' addresses away from a third party, shares one upstream request among all visitors, and lets us swap the source later. Alternative: calling Open-Meteo from the browser is less code but fails the privacy requirement.
- **Codes map to four kinds in one pure function** in a new `components/room/weather.ts`: 0 and 1 are clear; 2, 3, 45 and 48 are cloudy; 95 and above are storm; every other code from 51 up is rain. Anything unrecognised is clear.
- **A hook, `useSingaporeWeather()`, lives beside the mapping.** It starts as unknown, fetches after the room has mounted, and fetches again every 10 minutes. With the 10-minute cache this stays inside the 30-minute requirement. A failure or a wait of more than 5 seconds leaves the last known value, or unknown on the first try.
- **The sky is repainted, not layered.** `drawView` takes the weather as well as day or night: grey gradients, heavier cloud, and no sun, moon or stars except in clear weather. The skyline stays as it is. Eight small canvases at most, each made when first needed.
- **Rain is one extra see-through panel** between the view and the window bars, showing a streak picture that slides down by moving the picture's offset each frame. No particles. Under reduced motion the offset is left alone.
- **Lightning briefly brightens the view panel and the existing window light.** No light is added. Flashes are spaced at random between 8 and 20 seconds, comfortably inside the five-second requirement.
- **Lighting gets a dullness factor**, applied to the daytime sunlight, ambient light and window glow: 0.85 for cloudy, 0.7 for rain and storm. Night values are untouched, since the room is lamplit then.
- **The window is named but not opened.** `Interactive` gains a name-only form: it shows the label on hover or tap, with no glow, no pointer cursor and nothing on click. Alternative: a caption fixed on screen is always in the way and adds clutter to a room that has almost none.
- **`Room.tsx` exposes `data-weather`** next to `data-sky`, with `unknown` as a value. Browser tests answer `/api/weather` themselves with `page.route`.
- **The test server never calls out.** When the environment variable `WEATHER` is set, the endpoint answers with its value and skips Open-Meteo. `playwright.config.ts` sets it to `clear`, so existing tests see today's room.

## Risks / Trade-offs

- [Open-Meteo is down, slow or changes its terms] → the room falls back to clear; only one file knows about the source.
- [Free use is for non-commercial sites and the data needs a credit] → confirm the terms before building and record the credit in `ASSETS.md`, where the credits listing in `tune-and-launch` will pick it up.
- [Rain makes the daytime room too dull for reading the screens] → the screens are lit by themselves; check the monitor, TV and shelf covers by eye in each weather and raise the factors if needed.
- [Flashes bother some visitors] → soft, rare and off under reduced motion.
- [One code for the whole island can be wrong for where the owner lives] → accepted; the label says "in Singapore".
- [`Room.tsx` has uncommitted changes from `align-screen-handover`] → land that change first.
