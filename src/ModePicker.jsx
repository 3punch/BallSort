import React from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { MODES } from "./modes";
export default function ModePicker({ current, onChoose }) {
  return (
    <>
      <h2>Pick your kind of purr.</h2>
      <p>
        Seven ways to play. New twists. The same clever cats.
        <br />
        Starting a mode replaces your current board.
      </p>
      <div className="mode-cards">
        {Object.entries(MODES).map(([key, m]) => (
          <button
            key={key}
            className={"mode-card " + (key === current ? "is-current" : "")}
            style={{ "--mode-accent": m.accent }}
            onClick={() => onChoose(key)}
          >
            <span className="mode-card-icon">{m.icon}</span>
            <span>
              <small>
                {m.tag}
                {["portal", "buddy", "lives"].includes(key) && (
                  <i className="new-mode-badge">NEW</i>
                )}
              </small>
              <b>{m.name}</b>
              <em>{m.description}</em>
            </span>
            {key === current ? <Check size={17} /> : <ArrowUpRight size={17} />}
          </button>
        ))}
      </div>
    </>
  );
}
