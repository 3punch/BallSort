export function puzzleQuality(board) {
  const boundaries = board.reduce(
    (n, t) => n + t.slice(1).filter((c, i) => c !== t[i]).length,
    0,
  );
  const completeStacks = board.filter(
    (t) => t.length === 4 && t.every((c) => c === t[0]),
  ).length;
  return {
    boundaries,
    completeStacks,
    isExpert: boundaries >= 14 && completeStacks === 0,
  };
}
// Reverse legal moves from a solved board so every generated puzzle has a solution.
export function createPuzzle(level) {
  const count = 8;
  let seed = level * 1789 + 21;
  const rand = (n) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed % n;
  };
  let best,
    bestScore = -Infinity;
  for (
    let attempt = 0;
    attempt < 96 || (attempt < 1536 && !best?.quality.isExpert);
    attempt++
  ) {
    const board = Array.from({ length: count }, (_, i) =>
      Array(4).fill(i),
    ).concat([[]]);
    const moves = [];
    let last = [];
    for (let step = 0; step < 480 + Math.min(level, 100) * 16; step++) {
      const pairs = [];
      for (let i = 0; i < board.length; i++)
        for (let j = 0; j < board.length; j++) {
          if (i === j || !board[i].length || board[j].length === 4) continue;
          if (board[i].length > 1 && board[i].at(-1) !== board[i].at(-2))
            continue;
          if (last[0] === j && last[1] === i) continue;
          pairs.push([i, j]);
        }
      if (!pairs.length) break;
      const [i, j] = pairs[rand(pairs.length)];
      board[j].push(board[i].pop());
      moves.push([j, i]);
      last = [i, j];
    }
    // Prefer buried colors, many color boundaries and few already-sorted stacks.
    let score = 0;
    for (const tube of board) {
      score += new Set(tube).size * 3;
      for (let i = 1; i < tube.length; i++)
        if (tube[i] !== tube[i - 1]) score += 5;
      if (tube.length === 4 && tube.every((c) => c === tube[0])) score -= 30;
    }
    const quality = puzzleQuality(board);
    if (quality.isExpert) score += 10000;
    if (score > bestScore) {
      best = { board, solution: moves.reverse(), quality };
      bestScore = score;
    }
  }
  return best;
}
