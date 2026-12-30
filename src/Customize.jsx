import { Check, RotateCcw } from "lucide-react";
import { THEMES, ACCENTS, DEFAULT_PREFS } from "./preferences";
import Cat from "./Cat";
import SanctuaryArt from "./components/SanctuaryArt";
export default function Customize({ value, onChange }) {
  const set = (key, v) => onChange({ ...value, [key]: v });
  return (
    <>
      <div className="customize-heading">
        <small>MAKE YOURSELF AT HOME</small>
        <h2>Your lounge. Your rules.</h2>
        <p>
          A little more you. Changes apply instantly and stay on this device.
        </p>
      </div>
      <div className={"custom-preview glass-" + value.glass}>
        <span>YOUR LITTLE CORNER</span>
        <div className="preview-tube">
          <Cat kind={2} />
          <Cat kind={5} />
        </div>
        <i>✧</i>
        <b>{THEMES.find((t) => t.id === value.theme).name}</b>
      </div>
      <fieldset className="custom-field">
        <legend>01 / Pick your atmosphere</legend>
        <div className="theme-options">
          {THEMES.map((t) => (
            <button
              key={t.id}
              aria-pressed={value.theme === t.id}
              className={value.theme === t.id ? "picked" : ""}
              onClick={() => set("theme", t.id)}
            >
              <span
                className="sanctuary-swatch"
                style={{
                  background: `linear-gradient(135deg,${t.colors[0]},${t.colors[1]})`,
                }}
              >
                <SanctuaryArt theme={t.id} thumbnail />
                <i style={{ background: t.colors[2] }} />
                {value.theme === t.id && <Check size={15} />}
              </span>
              <b>{t.name}</b>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="custom-field">
        <legend>02 / Your signature color</legend>
        <div className="accent-options">
          {ACCENTS.map((a) => (
            <button
              key={a.id}
              aria-label={a.name}
              title={a.name}
              aria-pressed={value.accent === a.id}
              style={{ "--swatch": a.color }}
              onClick={() => set("accent", a.id)}
            >
              {value.accent === a.id && <Check size={16} />}
            </button>
          ))}
          <span>{ACCENTS.find((a) => a.id === value.accent).name}</span>
        </div>
      </fieldset>
      <fieldset className="custom-field">
        <legend>03 / A touch of glass</legend>
        <div className="glass-options">
          {[
            ["crystal", "Crystal"],
            ["aurora", "Aurora glow"],
            ["etched", "Starlight etch"],
          ].map(([id, name]) => (
            <button
              key={id}
              aria-pressed={value.glass === id}
              onClick={() => set("glass", id)}
            >
              {name}
              {value.glass === id && <Check size={12} />}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="custom-toggles">
        {[
          ["motion", "Animated moments", "Flights, sparkles and celebrations"],
          ["numbers", "Tube numbers", "A little extra guidance on the board"],
          [
            "scenery",
            "Cozy illustration",
            "Your moonlit window and little friends",
          ],
        ].map(([key, name, desc]) => (
          <label key={key}>
            <span>
              <b>{name}</b>
              <small>{desc}</small>
            </span>
            <input
              type="checkbox"
              checked={value[key]}
              onChange={(e) => set(key, e.target.checked)}
            />
            <i aria-hidden="true" />
          </label>
        ))}
      </div>
      <button
        className="reset-custom"
        onClick={() => onChange({ ...DEFAULT_PREFS })}
      >
        <RotateCcw size={13} /> Restore default look
      </button>
      <p className="custom-save-note">
        <Check size={12} /> Saved automatically · your game stays untouched
      </p>
    </>
  );
}
