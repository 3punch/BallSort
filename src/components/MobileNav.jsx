import { Gamepad2, Grid2X2, Trophy, UserRound } from "lucide-react";

export default function MobileNav({
  inert,
  onPlay,
  onModes,
  onLevels,
  onUser,
  playing,
}) {
  return (
    <nav className="mobile-nav" aria-label="Mobile navigation" inert={inert}>
      <button
        aria-label="Play board"
        aria-current={playing ? "page" : undefined}
        onClick={onPlay}
      >
        <Gamepad2 size={21} />
        <span>Play</span>
      </button>
      <button aria-label="Browse game modes" onClick={onModes}>
        <Grid2X2 size={20} />
        <span>Modes</span>
      </button>
      <button aria-label="Browse levels" onClick={onLevels}>
        <Trophy size={20} />
        <span>Journey</span>
      </button>
      <button aria-label="Your settings" onClick={onUser}>
        <UserRound size={20} />
        <span>You</span>
      </button>
    </nav>
  );
}
