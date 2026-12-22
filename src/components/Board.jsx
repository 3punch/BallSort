import { memo } from "react";
import { Check } from "lucide-react";
import Cat, { breeds } from "../Cat";
import { isCompleteTube } from "../game/rules.js";

const COAT_CLASS = [
  "coral",
  "blue",
  "gold",
  "mint",
  "purple",
  "pink",
  "peach",
  "ice",
];

/**
 * The tube grid. Memoised so the one-second clock re-renders only the HUD,
 * not 32 SVG cats.
 */
function Tubes({ board, mode, selected, hint, rejected, landing, onTap }) {
  const masked = (tube, j) => mode === "mystery" && j < tube.length - 1;
  return (
    <div className={"tubes count-" + board.length}>
      {board.map((tube, i) => {
        const complete = isCompleteTube(tube);
        const contents =
          tube
            .map((c, j) => (masked(tube, j) ? "hidden cat" : breeds[c]))
            .join(", ") || "empty";
        return (
          <button
            aria-label={`Tube ${i + 1}, bottom to top: ${contents}${selected === i ? ", selected" : ""}`}
            key={i}
            style={{ "--tube-index": i }}
            onClick={() => onTap(i)}
            className={
              "tube-group " +
              (rejected === i ? "rejected " : "") +
              (selected === i ? "selected " : "") +
              (hint.includes(i) ? "hint " : "") +
              (complete ? "complete" : "")
            }
          >
            <div className="tube">
              <div className="tube-shine" />
              {tube.map((c, j) => (
                <span
                  key={j}
                  title={masked(tube, j) ? "Hidden cat" : breeds[c]}
                  className={
                    "ball natural-cat " +
                    COAT_CLASS[c] +
                    (masked(tube, j) ? " mystery-cat" : "") +
                    (landing?.to === i && j >= tube.length - landing.count
                      ? " landing-cat"
                      : "")
                  }
                  style={{ bottom: 8 + j * 45 + "px" }}
                >
                  {masked(tube, j) ? (
                    <span className="hidden-cat">
                      ?<i>✧</i>
                    </span>
                  ) : (
                    <Cat kind={c} />
                  )}
                </span>
              ))}
              <div className="tube-rim" />
            </div>
            <span className="tube-number">
              {complete ? <Check size={13} /> : String(i + 1).padStart(2, "0")}
            </span>
          </button>
        );
      })}
    </div>
  );
}
export default memo(Tubes);
