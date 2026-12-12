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

Eight original synthesized instrumental arrangements cover Classic, Daily, Rush, Precision, Mystery, menus/profile, wins and retries. They differ in tempo, melodic patterns, chord progressions and/or timbre. Automatic mode follows the current section; selecting a track manually pins it until **Follow the mood** is re-enabled. Music selection and volume are saved; playback still requires a user gesture after a page reload. Menu music may play while the board is paused, but a hidden tab suspends playback. A single reusable AudioContext handles soundtrack changes, with fading arrangement buses and disposal of scheduled audio resources.
