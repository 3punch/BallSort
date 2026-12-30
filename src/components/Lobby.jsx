import { useEffect, useRef } from "react";
import { ArrowUpRight, ChevronRight, Grid2X2, Heart } from "lucide-react";
import Cat, { breeds } from "../Cat";
import LoungeScene from "../LoungeScene";
import { MODES } from "../modes";
import { sanctuaryArt } from "../sanctuaries";
import { scrollBehavior } from "../motion";

const COAT_NOTES = [
  "Solid black",
  "Solid white",
  "Orange stripes",
  "Gray stripes",
  "Dark face mask",
  "White face blaze",
  "One black eye patch",
  "Orange & black patches",
];

export function Hero({ mode, onModes, theme, onSanctuary }) {
  return (
    <div className="title-row lounge-hero">
      <div>
        <div className="eyebrow">
          <span /> YOUR COZY CORNER OF THE INTERNET
        </div>
        <h1>
          A little mischief.
          <br />A lot of <em>purr.</em>
        </h1>
        <p className="subtitle">
          Clever puzzles. Curious cats. A moment just for you.
        </p>
      </div>
      <div className="hero-bottom">
        <button className="mode-button" onClick={onModes}>
          <Grid2X2 size={14} />
          {MODES[mode]?.name || "Daily challenge"}
          <ChevronRight size={13} />
        </button>
        <span className="hero-note">Headphones on. World off.</span>
      </div>
      <LoungeScene key={theme} theme={theme} />
      <button
        className="sanctuary-invite"
        onClick={onSanctuary}
        aria-label="Choose your sanctuary"
      >
        <span>YOUR SANCTUARY</span>
        <b>{sanctuaryArt(theme).title}</b>
        <ArrowUpRight size={14} />
      </button>
      <span className="hero-edition">THE SANCTUARY COLLECTION · VOL. 02</span>
    </div>
  );
}

export function SectionHeading({ index, title, note, className = "" }) {
  return (
    <div className={"section-heading " + className}>
      <div>
        <span>{index} /</span>
        <h2>{title}</h2>
      </div>
      <span>{note}</span>
    </div>
  );
}

/** Horizontal mode tabs; keeps the active tab centred on narrow screens. */
export function ModeShortcuts({ mode, prefs, onPreview }) {
  const bar = useRef(null);
  useEffect(() => {
    const active = bar.current?.querySelector("button.active");
    if (!bar.current || !active) return;
    bar.current.scrollTo?.({
      left: Math.max(
        0,
        active.offsetLeft -
          bar.current.offsetLeft -
          (bar.current.clientWidth - active.clientWidth) / 2,
      ),
      behavior: scrollBehavior(prefs),
    });
    // Only re-centre when the mode changes, not when preferences change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);
  return (
    <div className="mode-shortcuts" aria-label="Game modes" ref={bar}>
      {Object.entries(MODES).map(([key, m]) => (
        <button
          key={key}
          aria-pressed={mode === key}
          title={m.description}
          className={mode === key ? "active" : ""}
          style={{ "--mode-accent": m.accent }}
          onClick={() => onPreview(key)}
        >
          <span>{m.icon}</span>
          <span className="mode-tab-copy">
            <b>{m.name}</b>
            <small>{m.short}</small>
          </span>
          {mode === key && <i />}
        </button>
      ))}
    </div>
  );
}

export function FeatureRow({
  dailyChosen,
  dailyDone,
  onDaily,
  collection,
  onToggleCollection,
}) {
  return (
    <div className="feature-row">
      <button
        className={"daily-launch " + (dailyChosen ? "chosen" : "")}
        onClick={onDaily}
      >
        <span className="feature-icon">
          ☾<i>✦</i>
        </span>
        <span>
          <small className="daily-eyebrow">A FRESH LITTLE ADVENTURE</small>
          <b>
            Daily night prowl <span className="daily-new">DAILY</span>
          </b>
          <small>
            {dailyDone
              ? "Completed today · come back tomorrow"
              : "One puzzle. A fresh challenge every day."}
          </small>
        </span>
        <ArrowUpRight size={18} />
      </button>
      <button
        className="collection-launch"
        aria-label="Meet the eight cats"
        onClick={onToggleCollection}
        aria-expanded={collection}
      >
        <Heart size={17} />
        <span>
          <b>The little cat club</b>
          <small>8 unique coats. Endless personality.</small>
        </span>
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

export function CatCollection() {
  return (
    <section className="cat-collection" aria-label="Cat breed guide">
      {breeds.map((name, i) => (
        <div key={name}>
          <Cat kind={i} />
          <b>{name}</b>
          <span>{COAT_NOTES[i]}</span>
        </div>
      ))}
    </section>
  );
}
