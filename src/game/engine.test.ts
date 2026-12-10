import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTilesFromGrid,
  continueAfterWin,
  createInitialState,
  hasAvailableMoves,
  isValidTileValue,
  moveBoard,
  parseSavedState,
  serializeState,
  shouldShowOverlay,
} from './engine';
import type { GameState } from './types';

function makeStateFromGrid(
  grid: number[][],
  overrides: Partial<GameState> = {},
): GameState {
  const { tiles, nextId } = buildTilesFromGrid(grid);
  return {
    grid,
    tiles,
    nextId,
    score: 0,
    bestScore: 0,
    moves: 0,
    won: false,
    gameOver: false,
    continued: false,
    lastMergedValues: [],
    ...overrides,
  };
}

test('createInitialState spawns exactly two tiles with score 0', () => {
  let step = 0;
  const rng = () => [0.1, 0.2, 0.8, 0.95][step++ % 4];
  const state = createInitialState(120, rng);
  assert.equal(state.tiles.length, 2);
  assert.equal(state.score, 0);
  assert.equal(state.bestScore, 120);
  assert.equal(state.won, false);
  assert.equal(state.gameOver, false);
  const nonZero = state.grid.flat().filter((v) => v > 0);
  assert.equal(nonZero.length, 2);
});

test('moveBoard merges adjacent equal tiles only once per move', () => {
  const state = makeStateFromGrid([
    [2, 2, 2, 2],
    [2, 2, 4, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]);

  const { state: next, moved } = moveBoard(state, 'left', () => 0.1);
  assert.equal(moved, true);
  assert.deepEqual(next.grid[0].slice(0, 2), [4, 4]);
  assert.deepEqual(next.grid[1].slice(0, 2), [4, 4]);
  // 4 + 4 + 4 = 12 points gained
  assert.equal(next.score, 12);
  assert.equal(next.bestScore, 12);
});

test('no-op move does not spawn a tile or change score', () => {
  const state = makeStateFromGrid([
    [2, 4, 8, 16],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]);

  const { state: next, moved } = moveBoard(state, 'left', () => 0.5);
  assert.equal(moved, false);
  assert.equal(next, state);
});

test('supports all four directions accurately', () => {
  const state = makeStateFromGrid([
    [0, 0, 0, 2],
    [0, 0, 0, 2],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]);

  const up = moveBoard(state, 'up', () => 0.99);
  assert.equal(up.moved, true);
  assert.equal(up.state.grid[0][3], 4);

  const down = moveBoard(state, 'down', () => 0.0);
  assert.equal(down.moved, true);
  assert.equal(down.state.grid[3][3], 4);

  const right = moveBoard(
    makeStateFromGrid([
      [2, 2, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]),
    'right',
    () => 0.99,
  );
  assert.equal(right.moved, true);
  assert.equal(right.state.grid[0][3], 4);
});

test('winning at 2048 shows win overlay once and stays dismissed after continue', () => {
  const state = makeStateFromGrid([
    [1024, 1024, 0, 0],
    [2, 4, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]);

  const winStep = moveBoard(state, 'left', () => 0.1);
  assert.equal(winStep.moved, true);
  assert.equal(winStep.state.won, true);
  assert.equal(winStep.state.continued, false);
  assert.equal(shouldShowOverlay(winStep.state), 'win');

  const continuedState = continueAfterWin(winStep.state);
  assert.equal(continuedState.continued, true);
  assert.equal(shouldShowOverlay(continuedState), null);

  const afterContinueMove = moveBoard(continuedState, 'right', () => 0.1);
  assert.equal(afterContinueMove.moved, true);
  assert.equal(afterContinueMove.state.won, true);
  assert.equal(afterContinueMove.state.continued, true);
  assert.equal(shouldShowOverlay(afterContinueMove.state), null);
});

test('gameOver is detected when board fills with no valid merges', () => {
  const fullGrid = [
    [2, 4, 8, 16],
    [16, 8, 4, 2],
    [2, 4, 8, 16],
    [16, 8, 4, 2],
  ];
  assert.equal(hasAvailableMoves(fullGrid), false);

  const almostFull = makeStateFromGrid([
    [2, 2, 8, 16],
    [16, 8, 4, 2],
    [2, 4, 8, 16],
    [16, 8, 4, 2],
  ]);
  // Merge row 0 left -> [4, 8, 16, 0] -> spawns 2 at [0, 3] -> [4, 8, 16, 2]
  // Check if moves remain with [4, 8, 16, 2] over [16, 8, 4, 2]: [0,1] == [1,1] (8==8)!
  assert.equal(hasAvailableMoves(almostFull.grid), true);

  const deadEndAlmost = makeStateFromGrid([
    [2, 2, 16, 32],
    [16, 8, 4, 64],
    [2, 4, 8, 16],
    [16, 8, 4, 2],
  ]);
  // Merging [2, 2] -> 4 yields [4, 16, 32, 2] (when rng=0.1 -> 2), which has no neighbor equalities!
  const res = moveBoard(deadEndAlmost, 'left', () => 0.1);
  assert.equal(res.moved, true);
  assert.equal(res.state.gameOver, true);
  assert.equal(shouldShowOverlay(res.state), 'gameover');

  // Further moves are blocked
  const blocked = moveBoard(res.state, 'up', () => 0.1);
  assert.equal(blocked.moved, false);
});

test('serializeState and parseSavedState preserve won, gameOver, continued, and scores', () => {
  const state = makeStateFromGrid(
    [
      [2048, 4, 8, 16],
      [16, 8, 4, 2],
      [2, 4, 8, 16],
      [16, 8, 4, 2],
    ],
    {
      score: 20480,
      bestScore: 25000,
      moves: 42,
      won: true,
      gameOver: true,
      continued: true,
    },
  );

  const raw = serializeState(state);
  const restored = parseSavedState(raw);
  assert.ok(restored);
  assert.equal(restored.score, 20480);
  assert.equal(restored.bestScore, 25000);
  assert.equal(restored.moves, 42);
  assert.equal(restored.won, true);
  assert.equal(restored.gameOver, true);
  assert.equal(restored.continued, true);
  assert.equal(restored.tiles.length, 16);
  assert.equal(shouldShowOverlay(restored), 'gameover');
});

test('isValidTileValue accepts 0 and powers of two >= 2, rejects invalid numbers', () => {
  assert.equal(isValidTileValue(0), true);
  assert.equal(isValidTileValue(2), true);
  assert.equal(isValidTileValue(2048), true);
  assert.equal(isValidTileValue(8192), true);
  assert.equal(isValidTileValue(1), false);
  assert.equal(isValidTileValue(3), false);
  assert.equal(isValidTileValue(6), false);
  assert.equal(isValidTileValue(-4), false);
  assert.equal(isValidTileValue(2.5), false);
  assert.equal(isValidTileValue(NaN), false);
});

test('parseSavedState rejects corrupted grids and sanitizes invalid scores', () => {
  const nonPowerOfTwo = JSON.stringify({
    grid: [
      [3, 2, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    score: 10,
    bestScore: 10,
  });
  assert.equal(parseSavedState(nonPowerOfTwo), null);

  const negativeTile = JSON.stringify({
    grid: [
      [-2, 2, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    score: 10,
    bestScore: 10,
  });
  assert.equal(parseSavedState(negativeTile), null);

  const weirdScores = JSON.stringify({
    grid: [
      [2048, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    score: -50,
    bestScore: 12.5,
    won: false,
  });
  const sanitized = parseSavedState(weirdScores);
  assert.ok(sanitized);
  assert.equal(sanitized.score, 0);
  assert.equal(sanitized.bestScore, 0);
  assert.equal(sanitized.moves, 0);
  assert.equal(sanitized.won, true);
});

test('moveBoard increments moves only on valid moves and respects spawnFourChance', () => {
  const state = makeStateFromGrid([
    [2, 2, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]);

  // No-op up does not increment moves
  const noop = moveBoard(state, 'up', () => 0.75, 0.28);
  assert.equal(noop.moved, false);
  assert.equal(noop.state.moves, 0);

  // rng() = 0.75 >= 1 - 0.28 (0.72) -> spawns a 4
  const valid = moveBoard(state, 'left', () => 0.75, 0.28);
  assert.equal(valid.moved, true);
  assert.equal(valid.state.moves, 1);
  const nonZero = valid.state.grid.flat().filter((v) => v > 0);
  assert.deepEqual(nonZero, [4, 4]);
});

