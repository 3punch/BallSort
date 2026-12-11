import test from 'node:test';
import assert from 'node:assert/strict';
import { createPuzzle } from '../src/puzzle.js';

test('first 30 levels are deterministic, mixed and solvable with legal moves', () => {
  for (let level = 1; level <= 30; level++) {
    const { board, solution } = createPuzzle(level);
    assert.deepEqual(board, createPuzzle(level).board);
    assert.ok(board.some(t => new Set(t).size > 1));
    const counts = new Map();
    for (const tube of board) {
      assert.ok(tube.length <= 4);
      for (const cat of tube) counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    assert.ok([...counts.values()].every(n => n === 4));
    assert.equal(counts.size, 8);
    const state = board.map(t => [...t]);
    for (const [from, to] of solution) {
      assert.ok(state[from].length > 0);
      assert.ok(state[to].length < 4);
      assert.ok(!state[to].length || state[to].at(-1) === state[from].at(-1));
      state[to].push(state[from].pop());
    }
    assert.ok(state.every(t => !t.length || (t.length === 4 && t.every(c => c === t[0]))));
  }
});

test('expert difficulty starts at level one with eight colors and only four spare slots', () => {
  const { board } = createPuzzle(1);
  assert.equal(board.length, 9);
  assert.equal(board.flat().length, 32);
  assert.equal(board.length * 4 - board.flat().length, 4);
  assert.ok(!board.some(t => t.length === 4 && t.every(c => c === t[0])));
  const boundaries = board.reduce((sum, t) => sum + t.slice(1).filter((c, i) => c !== t[i]).length, 0);
  assert.ok(boundaries >= 15, 'opening must have at least 15 color boundaries');
});
