import { Check, Lock, Trophy } from "lucide-react";

/** Aggregate local records into the stats grid and trophy shelf. */
export function summarize(records) {
  const keys = Object.keys(records);
  const values = Object.values(records);
  return {
    cleared: keys.filter((k) => k.startsWith("classic:")).length,
    stars: values.reduce((n, r) => n + (r.stars || 0), 0),
    daily: keys.filter((k) => k.startsWith("daily:")).length,
    bestMoves: values.length ? Math.min(...values.map((r) => r.moves)) : null,
    total: keys.length,
    perfect: values.some((r) => r.stars === 3),
  };
}

export default function StatsPanel({ records }) {
  const s = summarize(records);
  const trophies = [
    ["First purr", "Finish your first puzzle", s.total >= 1],
    ["Cat whisperer", "Earn 3 stars on a puzzle", s.perfect],
    ["Night owl", "Complete a daily challenge", s.daily >= 1],
    ["Nine lives", "Complete 9 different puzzles", s.total >= 9],
  ];
  return (
    <>
      <h2>Your little victories.</h2>
      <p>Every cat counts. Every win is yours.</p>
      <div className="stats-grid">
        <div>
          <b>{s.cleared}</b>
          <span>LEVELS CLEARED</span>
        </div>
        <div>
          <b>{s.stars}</b>
          <span>STARS EARNED</span>
        </div>
        <div>
          <b>{s.daily}</b>
          <span>DAILY WINS</span>
        </div>
        <div>
          <b>{s.bestMoves ?? "—"}</b>
          <span>BEST MOVES</span>
        </div>
      </div>
      <h3 className="achievement-title">THE TROPHY SHELF</h3>
      {trophies.map(([name, desc, unlocked]) => (
        <div
          className={"achievement " + (unlocked ? "unlocked" : "")}
          key={name}
        >
          <span>{unlocked ? <Trophy size={19} /> : <Lock size={19} />}</span>
          <div>
            <b>{name}</b>
            <small>{desc}</small>
          </div>
          {unlocked && <Check size={16} />}
        </div>
      ))}
      <p className="star-rule">★★★ ≤ 65 moves · ★★ ≤ 90 · ★ for every win</p>
    </>
  );
}
