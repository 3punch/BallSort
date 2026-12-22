import { ArrowRight, RotateCcw } from "lucide-react";
import { MODES } from "../modes";

export function ModeInfoPanel({ mode, onStart, onBrowse }) {
  const m = MODES[mode];
  return (
    <div className="mode-intro" style={{ "--mode-accent": m.accent }}>
      <span>{m.icon}</span>
      <small>{m.tag}</small>
      <h2>{m.name}</h2>
      <p>{m.description}</p>
      <div className="mode-intro-note">
        A fresh run starts at level 1. Your current saved board will be
        replaced. Progress and records stay safe.
      </div>
      <button className="primary" onClick={onStart}>
        Let's play <ArrowRight size={15} />
      </button>
      <button className="text-button" onClick={onBrowse}>
        Explore all seven modes
      </button>
    </div>
  );
}

export function DailyPanel({ date, onStart, onCancel }) {
  return (
    <>
      <h2>The midnight challenge.</h2>
      <p>
        A new expert puzzle every day. Eight breeds, one spare tube. Your
        current game will be replaced when you start.
      </p>
      <div className="daily-date">☾ {date} · EXPERT</div>
      <button className="primary" onClick={onStart}>
        Start today’s challenge <ArrowRight size={16} />
      </button>
      <button className="text-button" onClick={onCancel}>
        Keep my current game
      </button>
    </>
  );
}

export function HowPanel({ onClose }) {
  return (
    <>
      <h2>The art of herding cats.</h2>
      <p>
        Match the same breed and coat pattern, not just a similar color. Tap a
        tube to lift its top cat. Then tap an empty tube, or one with the same
        color on top.
      </p>
      <p>
        Each tube holds four cats. Sort every color into its own tube to finish
        the level. Stuck? Ask for a hint: it checks whether your board can still
        be solved and tells you how many moves to undo if it cannot.
      </p>
      <button className="primary" onClick={onClose}>
        Let's purr <ArrowRight size={16} />
      </button>
    </>
  );
}

export function RestartPanel({ onRestart, onCancel }) {
  return (
    <>
      <h2>A fresh perspective?</h2>
      <p>
        Restart this level with a clean slate. Your current moves will be reset.
      </p>
      <button className="primary" onClick={onRestart}>
        Start fresh <RotateCcw size={16} />
      </button>
      <button className="text-button" onClick={onCancel}>
        Keep going
      </button>
    </>
  );
}
