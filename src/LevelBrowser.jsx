import React, { useState } from "react";
import { ChevronRight, ArrowLeft, Lock } from "lucide-react";
import {
  TOTAL_LEVELS,
  CHAPTER_SIZE,
  chapterFor,
  chapterLevels,
} from "./catalog";
export default function LevelBrowser({ current, best, records, onStart }) {
  const [chapter, setChapter] = useState(() => chapterFor(current));
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const completed = Object.keys(records).filter((k) =>
    k.startsWith("classic:"),
  ).length;
  function jump(e) {
    e.preventDefault();
    const n = Number(query);
    if (!Number.isInteger(n) || n < 1 || n > TOTAL_LEVELS) {
      setError("Choose a level from 1 to 1,000.");
      return;
    }
    setChapter(chapterFor(n));
    setError("");
  }
  return (
    <>
      <h2>A thousand little adventures.</h2>
      <p>
        1,000 expert puzzles. Eight breeds, one spare tube. Every board has a
        verified path home.
      </p>
      <div className="catalog-progress">
        <span>
          {completed} / {TOTAL_LEVELS} cleared
        </span>
        <b>{Math.round((completed / TOTAL_LEVELS) * 100)}%</b>
        <i>
          <em style={{ width: (completed / TOTAL_LEVELS) * 100 + "%" }} />
        </i>
      </div>
      <div className="chapter-toolbar">
        <button
          aria-label="Previous chapter"
          disabled={chapter === 0}
          onClick={() => setChapter((c) => c - 1)}
        >
          <ArrowLeft size={15} />
        </button>
        <label>
          <span>CHAPTER</span>
          <select
            aria-label="Chapter"
            value={chapter}
            onChange={(e) => setChapter(Number(e.target.value))}
          >
            {Array.from({ length: TOTAL_LEVELS / CHAPTER_SIZE }, (_, i) => (
              <option key={i} value={i}>
                {String(i + 1).padStart(2, "0")} · Levels {i * CHAPTER_SIZE + 1}
                –{(i + 1) * CHAPTER_SIZE}
              </option>
            ))}
          </select>
        </label>
        <button
          aria-label="Next chapter"
          disabled={chapter === TOTAL_LEVELS / CHAPTER_SIZE - 1}
          onClick={() => setChapter((c) => c + 1)}
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <form className="level-search" onSubmit={jump}>
        <input
          aria-label="Find level"
          type="number"
          min="1"
          max={TOTAL_LEVELS}
          placeholder="Find a level · 1–1000"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit">
          Find <ChevronRight size={13} />
        </button>
      </form>
      {error && <p role="status">{error}</p>}
      <p className="star-rule">★★★ ≤ 65 moves · ★★ ≤ 90 · ★ for finishing</p>
      <div className="level-grid">
        {chapterLevels(chapter).map((n) => (
          <button
            key={n}
            title={
              n > Math.max(best + 1, current)
                ? `Level ${n} · locked`
                : `Play level ${n}`
            }
            disabled={n > Math.max(best + 1, current)}
            className={
              (n === current ? "current " : "") +
              (Number(query) === n ? "search-match" : "")
            }
            onClick={() => onStart(n)}
          >
            {n > Math.max(best + 1, current) ? (
              <span className="locked-level">
                <Lock size={11} />
                <small>{n}</small>
              </span>
            ) : (
              <span className="level-record">
                {n}
                <small>{"★".repeat(records["classic:" + n]?.stars || 0)}</small>
              </span>
            )}
          </button>
        ))}
      </div>
      <button
        className="text-button"
        onClick={() => {
          setChapter(chapterFor(current));
          setQuery("");
        }}
      >
        Return to current level · {current}
      </button>
    </>
  );
}
