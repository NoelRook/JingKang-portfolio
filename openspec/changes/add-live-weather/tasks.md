# Tasks

## 1. Weather data

- [ ] 1.1 Confirm Open-Meteo's terms allow this site's use and record the source and its credit in `ASSETS.md`; verify the entry is there with the owner's approval
- [ ] 1.2 Add `components/room/weather.ts` with the four kinds and the mapping from weather codes; verify unit tests cover a code of each kind, the boundaries (1, 2, 48, 51, 94, 95) and an unknown code
- [ ] 1.3 Add `/api/weather`, cached for 10 minutes, answering with one of the four kinds, and with the `WEATHER` variable's value when that is set; verify by calling it locally, and that it still answers `clear` when Open-Meteo is unreachable
- [ ] 1.4 Set `WEATHER=clear` for the test server in `playwright.config.ts`; verify the existing browser tests pass unchanged
- [ ] 1.5 Add the `useSingaporeWeather()` hook and expose `data-weather` on the room; verify browser tests show `unknown` before the answer, the answered kind after it, and `unknown` when the request fails, with the room loading in every case and no request leaving for another site

## 2. Window and lighting

- [ ] 2.1 Repaint the window view for each kind by day and by night; verify with the owner, by setting `WEATHER` in turn, that all eight skies look right and the clear ones are unchanged
- [ ] 2.2 Add the falling rain panel for rain and storm; verify by eye that it falls behind the blinds, and by a browser test that it is still under reduced motion
- [ ] 2.3 Add lightning for storms; verify a unit test of the timing never gives two flashes within five seconds, and a browser test shows none under reduced motion
- [ ] 2.4 Dull the daytime lighting for cloudy, rain and storm; verify with the owner that the monitor, TV and shelf covers are still easy to read in each, and that night is unchanged

## 3. Naming the weather

- [ ] 3.1 Add the name-only form to `Interactive` and use it on the window; verify browser tests show the label on hover and on tap, no label when the weather is unknown, and that clicking the window leaves the view where it was
- [ ] 3.2 Add a line about the window to the room table in `README.md`, with how to preview each weather using `WEATHER`; verify by following it

## 4. Whole-room check

- [ ] 4.1 Verify unit tests, browser tests, lint, typecheck and the build all pass
- [ ] 4.2 Verify on a computer and a real phone, with `WEATHER=storm`, that the room stays smooth and every object, shelf item and hidden item still works
