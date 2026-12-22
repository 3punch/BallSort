import Cat from "../Cat";

/**
 * Measure a transfer before the board changes. Returns null when the source or
 * target is not on screen (e.g. jsdom or a scrolled-away board).
 * @param {number} from
 * @param {{ landing: number, count: number, board: number[][] }} result
 * @param {number} cat
 */
export function measureFlight(from, result, cat) {
  const groups = document.querySelectorAll(".tube-group");
  const source = groups[from]?.querySelector(".ball:last-of-type");
  const target = groups[result.landing]?.querySelector(".tube");
  if (!source || !target) return null;
  const a = source.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const step =
    parseFloat(getComputedStyle(target).getPropertyValue("--ball-step")) ||
    (b.height < 180 ? 36 : 45);
  return {
    cat,
    to: result.landing,
    count: result.count,
    x: a.left,
    y: a.top,
    dx: b.left + (b.width - a.width) / 2 - a.left,
    dy:
      b.bottom -
      10 -
      (result.board[result.landing].length - 1) * step -
      a.height -
      a.top,
    size: a.width,
  };
}

export default function FlyingCat({ flight, onDone }) {
  return (
    <div
      className="flying-cat"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onDone();
      }}
      aria-hidden="true"
      style={{
        left: flight.x,
        top: flight.y,
        width: flight.size,
        height: flight.size,
        "--dx": flight.dx + "px",
        "--dy": flight.dy + "px",
      }}
    >
      {Array.from({ length: (flight.count || 1) - 1 }, (_, i) => (
        <div key={i} className="flight-companion" style={{ "--buddy": i + 1 }}>
          <Cat kind={flight.cat} />
        </div>
      ))}
      <Cat kind={flight.cat} />
      <span>{flight.count > 1 ? "×" + flight.count : "✦"}</span>
    </div>
  );
}
