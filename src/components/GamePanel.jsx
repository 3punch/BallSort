import {
  ArrowRight,
  ArrowUpRight,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import Tubes from "./Board";
import { MODES } from "../modes";
import { starsFor } from "../progress";
import { TOTAL_LEVELS } from "../catalog";
import {
  LIFE_SECONDS,
  LIVES,
  PRECISION_BUDGET,
  RUSH_SECONDS,
} from "../game/rules.js";

const pad = (n) => String(n).padStart(2, "0");

function ModeBanner({ session, life, onModes }) {
  const { mode, seconds, spent } = session;
  const info = MODES[mode];
  return (
    <div
      className={
        "mode-banner " +
        (mode === "rush" && RUSH_SECONDS - seconds <= 30 ? "urgent" : "")
      }
    >
      <span>
        {info.icon} {info.name}
      </span>
      <b>{info.banner({ spent, livesUsed: life.used })}</b>
      <button onClick={onModes}>
        Switch mode <ArrowUpRight size={12} />
      </button>
    </div>
  );
}

function LifeMeter({ life }) {
  return (
    <div
      className={"life-meter " + (life.remaining <= 5 ? "heart-racing" : "")}
      aria-label={LIVES - life.used + " lives remaining"}
    >
      <div>
        {Array.from({ length: LIVES }, (_, i) => (
          <span
            key={i}
            className={i >= LIVES - life.used ? "empty-heart" : ""}
            aria-hidden="true"
          >
            ♥
          </span>
        ))}
      </div>
      <span>{life.remaining}s to make your next move</span>
      <i>
        <em style={{ width: (life.remaining / LIFE_SECONDS) * 100 + "%" }} />
      </i>
    </div>
  );
}

function BuddyControls({ all, disabled, onChange }) {
  return (
    <div className="buddy-controls">
      <span>Choose your lift</span>
      <div role="group" aria-label="Lift size">
        <button
          aria-pressed={!all}
          disabled={disabled}
          onClick={() => onChange(false)}
        >
          Single lift ×1
        </button>
        <button
          aria-pressed={all}
          disabled={disabled}
          onClick={() => onChange(true)}
        >
          Buddy lift ×ALL
        </button>
      </div>
    </div>
  );
}

function difficultyLabel(level) {
  return level < 4
    ? "Expert · 8 colors"
    : level < 10
      ? "Cat mastermind"
      : "Nine lives expert";
}

function GameTop({ session, life, onTogglePause }) {
  const { mode, level, date, spent, seconds, paused } = session;
  const time =
    mode === "rush"
      ? Math.max(0, RUSH_SECONDS - seconds)
      : mode === "lives"
        ? life.remaining
        : seconds;
  return (
    <div className="game-top">
      <div className="level-tag">
        <span className="level-icon">
          <Sparkles size={20} />
        </span>
        <div>
          <span className="small-label">PAWS UP FOR A CHALLENGE</span>
          <div className="level-name">
            {mode === "daily" ? "Daily · " + date : "Level " + pad(level)}{" "}
            <span>{difficultyLabel(level)}</span>
          </div>
        </div>
      </div>
      <div className="stats">
        <div>
          <span>{mode === "precision" ? "LEFT" : "MOVES"}</span>
          <b>
            {pad(
              mode === "precision"
                ? Math.max(0, PRECISION_BUDGET - spent)
                : spent,
            )}
          </b>
        </div>
        <i />
        <div>
          <span>
            {mode === "rush"
              ? "TIME LEFT"
              : mode === "lives"
                ? "NEXT MOVE"
                : "TIME"}
          </span>
          <b>
            {pad(Math.floor(time / 60))}
            <em>:</em>
            {pad(time % 60)}
          </b>
        </div>
        <button
          className="pause-button"
          title={paused ? "Resume" : "Pause"}
          aria-label={paused ? "Resume" : "Pause"}
          onClick={onTogglePause}
        >
          {paused ? <Play size={17} /> : <Pause size={17} />}
        </button>
      </div>
    </div>
  );
}

function LossOverlay({ mode, onRetry, onModes }) {
  const copy = {
    rush: [
      "◷",
      "Time for another life.",
      "The clock ran out. Your next try could be the one.",
    ],
    lives: [
      "♡",
      "Nine lives. One more try?",
      "Your hearts ran out. Keep the next move in mind and try again.",
    ],
  }[mode] ?? [
    "◎",
    "Every pawstep counted.",
    "All 90 moves used. Try a different route.",
  ];
  return (
    <div className="loss-overlay" role="status">
      <span className="loss-symbol">{copy[0]}</span>
      <h2>{copy[1]}</h2>
      <p>{copy[2]}</p>
      <button className="primary" onClick={onRetry}>
        Try again <RotateCcw size={16} />
      </button>
      <button className="text-button" onClick={onModes}>
        Explore other modes
      </button>
    </div>
  );
}

function WinOverlay({ session, life, onNext }) {
  const { mode, level, spent, seconds } = session;
  const stars = starsFor(spent);
  const flavour =
    {
      daily: "Daily challenge complete!",
      portal: "You outsmarted a shifting room!",
      buddy: "Better together. Beautifully sorted.",
      lives: LIVES - life.used + " hearts brought home.",
    }[mode] ?? "A new little victory.";
  return (
    <div className="win-overlay" role="status">
      <div className="confetti" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => (
          <i key={i} style={{ "--i": i }} />
        ))}
      </div>
      <div className="win-stars" aria-label={stars + " of 3 stars"}>
        {"★".repeat(stars)}
        {"☆".repeat(3 - stars)}
      </div>
      <h2>Absolutely purrfect!</h2>
      <p>
        {spent} moves · {Math.floor(seconds / 60)}m {seconds % 60}s · {flavour}
      </p>
      <button className="primary" onClick={onNext}>
        {mode === "daily"
          ? "Back to classic"
          : level >= TOTAL_LEVELS
            ? "You did it! Play again"
            : "On to level " + (level + 1)}{" "}
        <ArrowRight size={17} />
      </button>
    </div>
  );
}

export default function GamePanel({
  session,
  status,
  flight,
  rejected,
  onTap,
  onBuddy,
  onTogglePause,
  onResume,
  onRetry,
  onNext,
  onModes,
}) {
  const { mode, level, board, paused, portalPulse } = session;
  const { won, lost, life } = status;
  return (
    <section className={"game-panel " + (lost ? "has-lost" : "")}>
      {mode !== "classic" && mode !== "daily" && (
        <ModeBanner session={session} life={life} onModes={onModes} />
      )}
      {mode === "lives" && <LifeMeter life={life} />}
      {mode === "buddy" && (
        <BuddyControls
          all={session.buddyAll}
          disabled={!!flight}
          onChange={onBuddy}
        />
      )}
      <GameTop session={session} life={life} onTogglePause={onTogglePause} />
      <div className={"board " + (paused ? "is-paused" : "")}>
        <div
          key={portalPulse}
          className={"portal-ripple " + (portalPulse ? "active" : "")}
          aria-hidden="true"
        />
        <div className="ambient-particles" aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} style={{ "--p": i }}>
              {MODES[mode]?.particle ?? "✧"}
            </span>
          ))}
        </div>
        <div className="board-grain" />
        <div className="stage-orbit" aria-hidden="true" />
        <div className="stage-label" aria-hidden="true">
          ✧ KEEP IT COZY ✧
        </div>
        <div className="board-caption">
          <span>✦</span> A PLACE FOR EVERY LITTLE PAW <span>✦</span>
        </div>
        <span className="board-star star1">✦</span>
        <span className="board-star star2">✧</span>
        <Tubes
          key={mode + ":" + level + ":" + portalPulse}
          board={board}
          mode={mode}
          selected={session.selected}
          hint={session.hint}
          rejected={rejected}
          landing={flight}
          onTap={onTap}
        />
        {lost && (
          <LossOverlay mode={mode} onRetry={onRetry} onModes={onModes} />
        )}
        {paused && !lost && (
          <div className="pause-overlay">
            <span>
              <Pause size={26} />
            </span>
            <h2>A little breather.</h2>
            <p>Your colors can wait.</p>
            <button className="primary" onClick={onResume}>
              <Play size={16} /> Keep playing
            </button>
          </div>
        )}
        {won && !flight && (
          <WinOverlay session={session} life={life} onNext={onNext} />
        )}
      </div>
      <div className="game-bottom">
        <div className="instruction">
          <span className="instruction-icon">
            <Lightbulb size={16} />
          </span>
          <p>
            {session.selected !== null
              ? "Now choose a matching color or an empty tube."
              : "Tap a tube to pick a cat, then tap another to move it."}
          </p>
        </div>
        <span className="capacity">SAME COLOR. SAME CAT-TITUDE.</span>
      </div>
    </section>
  );
}
