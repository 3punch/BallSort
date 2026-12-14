# Purrfect · Midnight Cat Club

A responsive cat-sorting puzzle built with React and Vite. Eight recognizable natural coats, original synthesized lounge music and meow effects, local progress, daily puzzles, stars and achievements.

## Run

```sh
npm ci
npm run dev
```

The development server listens on `0.0.0.0:5173` and accepts Arena preview hosts.

## Game modes

- **Classic lounge**: expert sorting with eight breeds and one spare tube.
- **Daily night prowl**: a deterministic puzzle for the local calendar date.
- **Midnight rush**: finish before the five-minute countdown. Pause, menus and hidden tabs freeze the clock.
- **Perfect paws**: finish within 90 successful moves. Undo restores the board, not the spent move budget.
- **Peek-a-meow**: only top cats are revealed; buried coats, tooltips and accessible labels are masked.

Starting another mode replaces the current saved board after selecting it in the mode picker. Each mode has its own records and does not unlock classic levels. Current board, undo history, time, spent moves and mode are saved on the device. Browser storage is local only; there is no server account or leaderboard.

## Controls and animation

Select a tube, then a matching top breed or an empty tube. Use **Z** to undo. **Escape** closes menus. Music starts with an explicit press on the player. Effects and music are independent.

Animated transfers lock board input until landing. Invalid moves shake; completed tubes glow; each mode has ambient particles. Motion follows `prefers-reduced-motion`.

## Checks

```sh
npm test          # generators, legal solutions, audio cleanup, storage and mode limits
npm run test:ui  # production build and jsdom interaction checks
npm run build
```

The DOM interaction checks exercise mode selection, mystery masking, transfer state, move-budget accounting, countdown expiry, retry, pause, saving, reload, undo, daily puzzles and win records. They are not screenshot or real-browser audio tests.

## Make it yours

Open **Make it yours** in the sidebar, or the sliders button in the header. Choose among three atmosphere palettes, four accent colors, and three glass finishes. Animation, tube-number and hero-scenery switches apply immediately without changing the puzzle. Preferences persist locally; reset restores the original look. System reduced-motion preferences remain respected even when animations are enabled.

## Extended campaign

The campaign contains **1,000 levels**, browsable in 20 chapters of 50, with level search, progress and per-level stars. Locked levels can be previewed in the chapter browser but cannot be entered. Puzzle boards are generated on demand, not stored as a large dataset. The generator searches extra candidates when its normal candidate pool misses the expert mixing threshold. The test suite checks **every campaign level** for valid inventory, unique layout, at least 14 color boundaries, no pre-completed stacks, and a complete sequence of legal moves back to a solved board. These checks preserve a measurable expert baseline; they do not assert that every successive puzzle has a strictly higher optimal solving difficulty.

## User & settings hub

The header avatar and sidebar **User & settings** entry open a keyboard-accessible four-tab hub:

- **You**: a locally stored display name (32 characters), short bio (120 characters), and one of eight cat avatars. No login or server-side account is implied.
- **Appearance**: the existing instant customization controls, without resetting the board.
- **Sound**: adaptive/manual soundtrack selection, music playback and volume, and a separate move-meow toggle.
- **Progress**: summary statistics, achievements/levels shortcuts and a local-data notice.

The sliders shortcut opens Appearance directly; the player's library button opens Sound directly. The avatar no longer doubles as the levels button; levels remain accessible from the journey controls and Progress tab.

## Adaptive radio

Eleven original synthesized instrumental arrangements cover Classic, Daily, Rush, Precision, Mystery, Portal, Buddy, Nine Lives, menus/profile, wins and retries. They differ in tempo, melodic patterns, chord progressions and/or timbre. Automatic mode follows the current section; selecting a track manually pins it until **Follow the mood** is re-enabled. Music selection and volume are saved; playback still requires a user gesture after a page reload. Menu music may play while the board is paused, but a hidden tab suspends playback. A single reusable AudioContext handles soundtrack changes, with fading arrangement buses and disposal of scheduled audio resources.

## Mischievous rooms expansion

Three more selectable modes bring the menu to **seven modes plus the Daily challenge**:

- **Portal party**: every fourth successful move rotates tube contents three positions. Rotation is applied atomically with the move, so saving/reloading cannot miss or duplicate a portal event. Tube permutations preserve legal solvability. Undo restores the complete pre-move board, but does not rewind the move counter or portal cadence.
- **Buddy lift**: matching consecutive cats at the top can travel together, up to destination capacity, for one move. **Single lift** remains available for exact control and preserves the original single-cat solution path. Undo restores the entire group transfer in one step.
- **Nine lives**: a successful move resets a 20-second turn clock. Each full timeout consumes a heart; the ninth timeout ends the run. Pause, menus and hidden tabs freeze time. Hints and undo do not refund hearts or reset the deadline. Hearts, deadline and lifting preference persist with the saved board.

Portal rings, group-flight companions and a heartbeat meter follow the same reduced-motion controls as the rest of the app. Each new mode has independent win records and its own instrumental arrangement, increasing the radio library from eight to **eleven tracks**. Shortcut cards offer a rule preview before replacing the current board.

## Mobile play & accessibility

Phones open straight into the board: the board comes first, the level HUD is a compact chip row, game modes sit in a two-column grid, and menus open as bottom sheets. In landscape, the tubes form a single row around the icon rail. Every button, avatar and tube keeps a 44px touch target, and animation still follows the reduced-motion setting.

Phones and compact tablets also have a safe-area-aware **Play / Modes / Journey / You** navigation bar and a fixed Undo / Restart / Hint toolbar. Play scrolls the actual board above the toolbar, not the hero. Short portrait screens use compact stacks; landscape menus remain internally scrollable. Touch targets for the main controls and tubes are at least 44 CSS pixels. Forms use 16px text to avoid iOS input zoom, the close button stays reachable in long menus, and background content becomes inert while a dialog is open. Two locally bundled variable fonts replace third-party font requests.

Automated checks cover touch input, saved games, rotations, portrait/landscape resizing, focus restoration, corrupted storage, reduced motion, all appearance palettes, and axe WCAG A/AA checks on the board and settings panels. Passing automated accessibility checks is not a claim of complete accessibility certification; real devices, screen readers and software-keyboard behavior still deserve manual checks.

### Repeatable and ongoing checks

```sh
npm ci
npx playwright install --with-deps chromium webkit
npm run check          # unit tests + DOM regressions + real-browser tests
npm run test:watch     # rerun unit tests when their sources change
npm run test:mobile:ui # interactive browser test runner
```

`npm run test:mobile` runs three projects: Pixel 7 Chromium emulation, 320px touch Chromium, and iPhone 13 WebKit/Safari emulation. Browser binaries are test tools, not app dependencies delivered to players. `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` optionally supplies an existing Chromium binary for constrained environments; local custom-binary runs omit video recording. To run only Chromium locally:

```sh
npm run test:mobile -- --project=android-chromium --project=compact-chromium
```

The **Game quality & mobile regression** workflow runs unit tests (including all 1,000 puzzle solutions), all DOM suites and all three browser projects on PRs, pushes to `main`, a manual dispatch, and a nightly schedule at **02:17 UTC**. Scheduled runs become active once the workflow is on the default branch. Failed browser runs preserve screenshots, traces, reports and (in the normal CI browser installation) videos for 14 days. Inspect traces with `npx playwright show-trace <trace.zip>` or open the HTML report with `npx playwright show-report`.

For this change, Chromium touch projects were executed locally. WebKit/Safari is configured for CI but is not claimed as locally verified; browser-engine tests are not a substitute for testing a physical iPhone or Android device.
