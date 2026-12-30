# Purrfect · Midnight Cat Club

A responsive cat-sorting puzzle built with React and Vite. Eight recognizable natural coats, original synthesized lounge music and meow effects, local progress, daily puzzles, stars and achievements, and a **solver-backed hint engine** that knows whether your board can still be won.

## Run

Requires **Node 22.22+** (see `.nvmrc`; jsdom and undici need it).

```sh
nvm use        # or any Node >= 22.22.2
npm ci
npm run dev
```

The development server listens on `0.0.0.0:5173` and accepts Arena preview hosts.

## Architecture

```
src/
  game/            pure, framework-free engine (type-checked with tsc --checkJs)
    rules.js       board model, move rules, mode limits, loss & life clocks
    solver.js      DFS solver with transposition table; proves dead ends
    session.js     whole session as one value + pure reducer (tap/undo/tick/hint)
  puzzle.js        deterministic level generator (1,000 campaign + daily seeds)
  progress.js      storage I/O and validation of all untrusted saved data
  modes.js         declarative mode catalogue (copy, accents, banners)
  App.jsx          composition: wires the reducer to React, effects and dialogs
  components/      Board (memoised), GamePanel, Lobby, Sidebar, TopBar, …
  panels/          dialog bodies (stats, daily, restart, how-to, mode intro)
  hooks/           usePersistentState, useDialogFocus, useDocumentHidden, useMeow
  main.jsx         entry point, StrictMode and a crash guard
```

Game state flows one way: UI events dispatch actions to `sessionReducer`, which returns a new immutable session plus a sequenced `event` (moved, rejected, life-lost, hint). React effects turn events into sound, shake animations and toasts. The reducer has no DOM access, so every rule is unit-tested in Node. Persistence keeps the v2 storage format (`purr-session-v2`), so existing saved games load unchanged; undo history is capped at 500 boards.

## Smart hints and dead-end detection

**A little hint** runs a solver on the current board (typically well under 1 ms; the full 1,000-level sweep is part of `npm test`).

- If the board is solvable, it lifts the right cat and lights the target tube along a real winning path. Following hints alone always finishes the level.
- If the board is a **proven** dead end (a fast grouped-move search, confirmed by a complete single-cat search), it says so and tells you exactly how many moves to undo to get back onto a winning path.
- After any move that leaves no legal moves at all, a toast suggests undoing.

## Keyboard

`1`–`9` pick tubes, `Escape` drops a lifted cat, `Z` undoes. Escape also closes menus.

## Game modes

- **Classic lounge**: expert sorting with eight breeds and one spare tube.
- **Daily night prowl**: a deterministic puzzle for the local calendar date.
- **Midnight rush**: finish before the five-minute countdown. Pause, menus and hidden tabs freeze the clock.
- **Perfect paws**: finish within 90 successful moves. Undo restores the board, not the spent move budget.
- **Peek-a-meow**: only top cats are revealed; buried coats, tooltips and accessible labels are masked.

Starting another mode replaces the current saved board after selecting it in the mode picker. Each mode has its own records and does not unlock classic levels. Current board, undo history, time, spent moves and mode are saved on the device. Browser storage is local only; there is no server account or leaderboard.

## Controls and animation

Select a tube, then a matching top breed or an empty tube. Use **Z** to undo, **1–9** to pick tubes. **Escape** closes menus. Music starts with an explicit press on the player. Effects and music are independent.

Animated transfers lock board input until landing. Invalid moves shake; completed tubes glow; each mode has ambient particles. Motion follows `prefers-reduced-motion`.

## Checks

```sh
npm run lint          # ESLint (incl. React Hooks rules)
npm run format:check  # Prettier
npm run typecheck     # tsc --checkJs, strict, on the engine and storage modules
npm test              # engine, solver (all 1,000 levels), reducer, storage, audio
npm run test:ui       # production build + jsdom interaction checks (6 suites)
npm run verify        # lint + format + types + unit tests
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

Phones and compact tablets now have a safe-area-aware **Play / Modes / Journey / You** navigation bar and a fixed Undo / Restart / Hint toolbar. Play scrolls the actual board above the toolbar, not the hero. Short portrait screens use compact stacks; landscape menus remain internally scrollable. Touch targets for the main controls and tubes are at least 44 CSS pixels. Forms use 16px text to avoid iOS input zoom, the close button stays reachable in long menus, and background content becomes inert while a dialog is open. Two locally bundled variable fonts replace third-party font requests.

Automated checks cover touch input, saved games, rotations, portrait/landscape resizing, focus restoration, corrupted storage, reduced motion, all appearance palettes, and axe WCAG A/AA checks on the board and settings panels. Passing automated accessibility checks is not a claim of complete accessibility certification; real devices, screen readers and software-keyboard behavior still deserve manual checks.

### Repeatable and ongoing checks

```sh
npm ci
npx playwright install --with-deps chromium webkit
npm run check          # verify + DOM regressions + real-browser tests
npm run test:watch     # rerun unit tests when their sources change
npm run test:mobile:ui # interactive browser test runner
```

`npm run test:mobile` runs three projects: Pixel 7 Chromium emulation, 320px touch Chromium, and iPhone 13 WebKit/Safari emulation. Browser binaries are test tools, not app dependencies delivered to players. `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` optionally supplies an existing Chromium binary for constrained environments; local custom-binary runs omit video recording. To run only Chromium locally:

```sh
npm run test:mobile -- --project=android-chromium --project=compact-chromium
```

The **Game quality & mobile regression** workflow runs unit tests (including all 1,000 puzzle solutions), all DOM suites and all three browser projects on PRs, pushes to `main`, a manual dispatch, and a nightly schedule at **02:17 UTC**. Scheduled runs become active once the workflow is on the default branch. Failed browser runs preserve screenshots, traces, reports and (in the normal CI browser installation) videos for 14 days. Inspect traces with `npx playwright show-trace <trace.zip>` or open the HTML report with `npx playwright show-report`.

For the v2 engine rewrite, all three projects (Android Chromium, compact Chromium and iPhone WebKit) were executed locally and passed. Browser-engine tests are still not a substitute for testing a physical iPhone or Android device.

## Security

The app is fully client-side with no accounts, network APIs or third-party scripts. `index.html` ships a Content-Security-Policy (`script-src 'self'`, no objects, restricted base and form targets) and a no-referrer policy. All values read from `localStorage` are validated before use, and a crash guard can discard only the current board if a saved game cannot render. CI runs `npm audit` on production dependencies.

## Sanctuary art system

The lobby now follows your saved atmosphere: **The moonkeeper’s atelier**, **The fern & whisker nook**, or **The rainy-day café**. Use **Choose your sanctuary** on the hero to open Appearance directly. The same original illustrations appear in the theme picker, while the board remains deliberately uncluttered.

- Original AI-generated source masters: `art-source/` (not shipped to players).
- Reproducible Sharp pipeline: `npm run assets:build`.
- Runtime: nine locally served WebP variants, responsive `srcset`, reserved aspect ratio, async decoding, lazy settings thumbnails, Vite-fingerprinted URLs.
- Performance: no canvas/render loop or parallax; no animated image filters. Only the selected theme’s image is needed on the initial page; the existing scenery preference still hides decorative art.
- Failure resilience: failed hero-image requests fall back to the previous lightweight SVG scene.
- Validation: `npm run assets:check` verifies real formats, dimensions, stripped metadata and a 420 kB total delivery-pack budget. Browser tests cover theme persistence, unchanged game state, failed-image fallback and initial image requests. These tests run as part of the existing CI suites.

The source PNG masters total about 7.6 MB; the nine runtime images together are about 380 kB. A phone normally downloads just one 8–21 kB small image (or a larger variant for a high-density screen), not the full pack. See `art-source/README.md` for provenance and rebuilding instructions. Physical-device performance and Safari should still be checked before claiming universal smoothness.

## The Living World

Complete a breed family to awaken one of eight nature layers on a lightweight SVG island: Midnight brings starlight, Snowball clouds, Ginger sunshine, Silver tabby a river, Siamese woodland, Tuxedo a forest spirit, Patch wildflowers and Calico butterflies. Restoration is **derived from the current board**: undoing or dismantling a family reverses that layer, starting a new puzzle begins its restoration again, and solving a puzzle restores all eight. Existing sort rules, the solver and every campaign level remain unchanged. Completion chords have a different root note per breed and share the existing effects mute switch, not the music volume. Reduced-motion preferences disable restoration animations.

The island also has permanent, fixed-position decorations: fern (4 dewdrops), cottage (6), pond (8), fox (10) and lanterns (12). Day/night and owned decorations are saved locally under `purr-island-v1`.

- Rewards are derived from saved win records: **3 + best stars** for each distinct campaign level across all modes, plus one reward per daily date. Existing wins count too.
- Replaying a level cannot farm another full reward. Improving stars adds only the difference. Repeated purchases are idempotent and insufficient funds cannot go negative.
- No saved balance is trusted: purchases are reconciled against local win records, with unknown/duplicate items discarded. This is a local-only progression system, **not server-backed anti-cheat or cloud storage**.
- Use **Build your little island** under the scene to open the workshop. Buildings persist between puzzles; restored nature tracks the current puzzle separately.

Pure economy/restoration tests, audio lifecycle tests and real-browser checks cover undo, completion, rewards, purchases, persistence, day/night, reduced motion and workshop accessibility. Chain-reaction powers, wildcard/frozen/dual-color pieces and the proposed new modes are deliberately not included in this release: they need their own rule engine, hint support and solvability-tested levels rather than changing the meaning of existing saves.

## Android APK

The game can now run in an Android WebView through Capacitor, with the complete built game, artwork and fonts bundled inside the APK. No hosted site, account or game server is needed for normal play. The initial app identifier is `com.threepunch.purrfect`; minimum Android version is **8.0 (API 26)**. Use an up-to-date Android System WebView/Chrome. Web-browser saves do **not** automatically transfer into the app's separate local storage.

### Build locally

Install Node from `.nvmrc`, **JDK 21**, Android SDK platform **36** and build tools **36.0.0**, then:

```sh
npm ci
npm run android:sync       # native-mode web build, sync and offline-bundle checks
npm run android:open       # optional: open Android Studio
npm run android:apk        # macOS/Linux; uses the checked-in Gradle wrapper
# Windows: after android:sync, run android\gradlew.bat -p android assembleDebug
```

Output: `android/app/build/outputs/apk/debug/app-debug.apk`. The Android build omits source maps. Native/build-tool outputs, local SDK paths and keystores are excluded from Git. `resources/app-icon.svg` is the original branded launcher artwork; native density variants are included in the Android resources.

### Download and install a test build

The **Android installable APK** workflow builds on matching pushes or manual dispatch. It sets up JDK/SDK, bundles the game, runs `assembleDebug` and `lintDebug`, verifies the APK signature, and uploads **Purrfect-Android-APK** for 14 days. Download/extract that artifact, then transfer `Purrfect-2.0.0-debug.apk` to your phone and allow installation from the specific browser/file manager you use. A SHA-256 checksum is included in the artifact. Disable the unknown-app installation permission again afterwards if desired.

This is an **automatically debug-signed sideload/test build**, not a Play Store release or a physical-device certification. Signing verification checks artifact integrity, not Google Play approval. CI debug signing keys can differ between builds; Android may require uninstalling an old debug build first, which can erase its local progress. Do not uninstall a valued save without a backup plan. Production distribution needs a stable private release signing key/Play App Signing and a release AAB; no production signing credentials are requested or committed here. Build verification does not substitute for testing audio, rotation, offline startup, safe areas and lifecycle behavior on a real Android device.
