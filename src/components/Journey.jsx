import { Fragment } from "react";
import { ArrowUpRight, Check, Lock } from "lucide-react";
import { TOTAL_LEVELS } from "../catalog";

const WINDOW = 7;

/** Seven-level progress track around the current level. */
export default function Journey({ current, best, onStart, onBrowse }) {
  const first = Math.min(TOTAL_LEVELS - WINDOW + 1, Math.max(1, current - 2));
  const unlocked = Math.max(best + 1, current);
  return (
    <div className="journey">
      <div className="journey-heading">
        <span>
          <span className="journey-dot" /> YOUR PAWGRESS
        </span>
        <button onClick={onBrowse}>
          All 1,000 levels <ArrowUpRight size={15} />
        </button>
      </div>
      <div className="journey-track">
        {Array.from({ length: WINDOW }, (_, i) => first + i).map((n) => (
          <Fragment key={n}>
            <button
              aria-label={`Level ${n}${n > unlocked ? ", locked" : ""}`}
              className={
                "journey-level " +
                (n === current ? "current" : n <= best ? "done" : "locked")
              }
              disabled={n > unlocked}
              onClick={() => onStart(n)}
            >
              {n <= best && n !== current ? (
                <Check size={17} />
              ) : n > unlocked ? (
                <Lock size={14} />
              ) : (
                String(n).padStart(2, "0")
              )}
            </button>
            <div className={"track-line " + (n < current ? "filled" : "")} />
          </Fragment>
        ))}
      </div>
      <p>Every little pawstep counts.</p>
    </div>
  );
}
