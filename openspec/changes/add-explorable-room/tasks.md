# Tasks

## 1. Room shell and camera

- [x] 1.1 Add React Three Fiber and drei and render floor and walls at `/`, replacing the redirect; verify a browser test loads the page without errors
- [x] 1.2 Add full orbit with distance and height limits and nearest-wall hiding; verify by rotating a full turn with mouse and touch

## 2. Fallback

- [x] 2.1 Add the "Text version" link, available before the room loads; verify a browser test
- [x] 2.2 Show text version content when 3D is unsupported or loading fails; verify browser tests for both cases

## 3. Furnishing

- [x] 3.1 Shortlist asset packs and get the owner's approval, checking licences; verify the approved list is in `ASSETS.md`
- [ ] 3.2 Build shelf, glass cabinet and wardrobe and place all furniture per the floor plan; verify the owner approves screenshots from four angles
- [x] 3.3 Add the build-up loading sequence; verify on a throttled connection that walls appear first
- [x] 3.4 Respect reduced motion for loading and camera moves; verify with the setting switched on

## 4. Interactions

- [ ] 4.1 Add hover highlight, name labels and tap-to-discover; verify with mouse and on a real phone
- [x] 4.2 Generate shelf items from project content with cover art; verify adding a sample project adds an item and selecting it opens its page
- [x] 4.3 Add the PC mock desktop with an About window; verify open, read and close
- [x] 4.4 Add the TV, paper and phone content; verify each shows the same content as `/text`
- [x] 4.5 Update README.md with how the room gets its content; verify the steps by adding a project
- [ ] 4.6 Verify on the live site that every object works on a desktop and a phone
