import { memo, useId } from "react";
import { Moon, Sun, Droplets } from "lucide-react";
import { ELEMENTS, DECORATIONS, restoredElements } from "../livingWorld";

function LivingWorld({ board, wallet, onBuy, onNight, onPlay }) {
  const restored = restoredElements(board),
    id = useId().replaceAll(":", "");
  const layer = (kind) =>
    "world-element " + (restored.includes(kind) ? "restored" : "dormant");
  return (
    <section className="living-world" aria-labelledby={id + "-heading"}>
      <div className="world-heading">
        <div>
          <small>THE LIVING WORLD</small>
          <h2 id={id + "-heading"}>Little paws. A world reborn.</h2>
        </div>
        <span
          className="world-count"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {restored.length} / 8 restored
        </span>
      </div>
      <p className="world-intro">
        Complete a family of cats to awaken its part of the island. Finish
        levels to build a home.
      </p>
      <div className={"world-scene " + (wallet.night ? "is-night" : "is-day")}>
        <svg
          viewBox="0 0 600 260"
          role="img"
          aria-label={`Magical island: ${restored.length} of 8 elements restored${restored.length ? ". " + restored.map((n) => ELEMENTS[n].name).join(", ") : ""}. ${wallet.owned.length} decorations built.`}
        >
          <defs>
            <linearGradient id={id + "-sky"} x2="0" y2="1">
              <stop stopColor={wallet.night ? "#211d3e" : "#476e86"} />
              <stop
                offset="1"
                stopColor={wallet.night ? "#4d365b" : "#c5c0b1"}
              />
            </linearGradient>
            <linearGradient id={id + "-land"} x2="0" y2="1">
              <stop stopColor="#73627a" />
              <stop offset="1" stopColor="#342a46" />
            </linearGradient>
          </defs>
          <rect width="600" height="260" fill={`url(#${id}-sky)`} />
          <g className={layer(0)} fill="#e7d5ff">
            {[
              [95, 35],
              [185, 57],
              [313, 23],
              [410, 48],
              [520, 31],
              [555, 93],
            ].map(([x, y]) => (
              <path key={x} d={`M${x} ${y - 5}l2 4 4 1-4 2-2 4-1-4-4-2 4-1Z`} />
            ))}
          </g>
          <g className={layer(2)}>
            <circle cx="465" cy="62" r="27" fill="#ffd88b" />
            <circle
              cx="465"
              cy="62"
              r="37"
              fill="none"
              stroke="#ffd88b"
              strokeWidth="2"
              strokeDasharray="2 9"
            />
          </g>
          <g className={layer(1)} fill="#e8e7f2">
            <path d="M59 77q-9-16 10-21 2-22 24-17 18-12 26 10 28-5 28 17 11 13-7 16H63Z" />
            <path d="M327 65q-8-13 8-17 4-20 22-10 17-7 21 10 24 1 19 18Z" />
          </g>
          <ellipse cx="300" cy="235" rx="170" ry="13" fill="#110d252e" />
          <path
            d="M105 149 197 117 365 119 492 151 415 185 353 230 245 221 183 185Z"
            fill={`url(#${id}-land)`}
          />
          <path
            d="m105 149 92-32 168 2 127 32-81 32-223-1Z"
            fill={restored.length === 8 ? "#9cc589" : "#7e7d76"}
          />
          <g className={layer(3)}>
            <path
              d="M338 125q-28 21 6 29t-22 33v43l22-11v-34q63-28 18-39t-2-22"
              fill="#8cd7e8"
            />
            <path d="M331 184v36m7-34v24" stroke="#d7f9fa" strokeWidth="3" />
          </g>
          <g className={layer(4)}>
            {[
              [177, 143, 1],
              [216, 133, 0.8],
              [405, 145, 1.1],
            ].map(([x, y, s]) => (
              <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
                <path d="M0 0v-45" stroke="#705642" strokeWidth="8" />
                <path
                  d="m-27-28 15-24-7-1 20-35 22 35h-8l15 25Z"
                  fill="#8cb987"
                />
                <path d="M0-82v52" stroke="#bcdaa2" strokeWidth="2" />
              </g>
            ))}
          </g>
          <g className={layer(6)}>
            {[207, 231, 255, 379, 397].map((x, i) => (
              <g key={x} transform={`translate(${x} ${163 - (i % 2) * 9})`}>
                <path d="M0 0v-15" stroke="#9ac28d" strokeWidth="3" />
                <path
                  d="M0-12q-16-9-8-16 7-5 8 6 2-14 10-7 7 9-10 17"
                  fill="#f1a7be"
                />
              </g>
            ))}
          </g>
          <g className={layer(5)} transform="translate(286 127)">
            <ellipse cy="-14" rx="13" ry="18" fill="#c2a7ef" />
            <path d="m-12-24 1-14 10 9 10-9 3 15" fill="#c2a7ef" />
            <circle cx="-5" cy="-18" r="3" fill="#30243c" />
            <circle cx="5" cy="-18" r="3" fill="#30243c" />
            <path d="m-2-10 2 4 3-4" fill="#ffe09c" />
          </g>
          <g className={layer(7)} fill="#efbd87">
            {[
              [254, 70],
              [365, 91],
              [143, 106],
            ].map(([x, y]) => (
              <path
                key={x}
                d={`M${x} ${y}q-21-25-18-6 1 12 18 6 23-22 18-4-4 9-18 4Z`}
              />
            ))}
          </g>
          {wallet.owned.includes("cottage") && (
            <g transform="translate(250 164)">
              <path d="M-25 0v-37h49V0" fill="#f4ceb1" />
              <path d="m-34-35 34-30 34 30Z" fill="#8a6388" />
              <path d="M-7 0v-20q7-9 14 0V0" fill="#765b71" />
              <rect
                x="-19"
                y="-29"
                width="9"
                height="10"
                rx="2"
                fill="#ffdf99"
              />
            </g>
          )}
          {wallet.owned.includes("pond") && (
            <ellipse
              cx="367"
              cy="164"
              rx="24"
              ry="8"
              fill="#9ce4ec"
              stroke="#d5f5e7"
              strokeWidth="3"
            />
          )}
          {wallet.owned.includes("fern") && (
            <g
              transform="translate(157 159)"
              stroke="#b5dc99"
              strokeWidth="4"
              fill="none"
            >
              <path d="M0 0v-33m0 21-16-12m16 1 14-13M0-3l17-12M0-22l-11-9" />
            </g>
          )}
          {wallet.owned.includes("friend") && (
            <g transform="translate(429 165)">
              <path d="M-9 0q-22 4-18-12 7 12 18 5" fill="#edac76" />
              <path d="M-9 0v-22l7 7 10-7 2 22" fill="#eeb27f" />
              <path d="m-5-9 5 5 6-5" fill="#fff0dc" />
            </g>
          )}
          {wallet.owned.includes("lantern") && (
            <g stroke="#f0cf8e" fill="#f0cf8e">
              {[118, 482, 305].map((x, i) => (
                <g key={x} transform={`translate(${x} ${90 - i * 15})`}>
                  <path d="M0 0v-17" />
                  <rect x="-5" y="-17" width="10" height="13" rx="3" />
                  <circle cy="-10" r="13" opacity=".12" />
                </g>
              ))}
            </g>
          )}
        </svg>
        <button
          className="world-time"
          onClick={() => onNight(!wallet.night)}
          aria-label={
            wallet.night ? "Switch island to day" : "Switch island to night"
          }
        >
          {wallet.night ? <Moon size={15} /> : <Sun size={15} />}{" "}
          {wallet.night ? "Moonlight" : "Daylight"}
        </button>
        {restored.length === 8 && (
          <span className="world-reborn">✦ Your world is alive</span>
        )}
      </div>
      <div className="world-elements" aria-label="Nature restoration progress">
        {ELEMENTS.map((e, i) => (
          <span
            key={e.name}
            className={restored.includes(i) ? "awake" : ""}
            style={{ "--element": e.color }}
            title={`${e.breed} restores ${e.name.toLowerCase()}`}
          >
            <i />
            {e.name}
            <span className="world-sr">
              {restored.includes(i)
                ? " restored"
                : ` — complete a ${e.breed} tube`}
            </span>
          </span>
        ))}
      </div>
      <div className="world-wallet">
        <span>
          <Droplets size={16} /> <b>{wallet.balance}</b> dewdrops
        </span>
        <button className="world-play" onClick={onPlay}>
          Play &amp; restore →
        </button>
        <small>
          Earn 3 + stars per unique level. Replays across modes share one
          reward.
        </small>
      </div>
      <details className="island-builder">
        <summary>
          Build your little island{" "}
          <span>
            {wallet.owned.length} / {DECORATIONS.length}
          </span>
        </summary>
        <div className="island-shop">
          {DECORATIONS.map((item) => {
            const owned = wallet.owned.includes(item.id);
            return (
              <button
                key={item.id}
                disabled={owned || wallet.balance < item.cost}
                onClick={() => onBuy(item.id)}
                aria-label={
                  owned
                    ? `${item.name}, built`
                    : `Build ${item.name} for ${item.cost} dewdrops`
                }
              >
                <span aria-hidden="true">{item.icon}</span>
                <b>{item.name}</b>
                <small>{owned ? "Built ✓" : `${item.cost} dewdrops`}</small>
              </button>
            );
          })}
        </div>
        <p>
          Decorations stay on this device. Daily puzzles earn one reward per
          date. Better stars earn only the difference.
        </p>
      </details>
    </section>
  );
}
export default memo(LivingWorld);
