import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACHIEVEMENTS,
  createDefaultDailyProgress,
  createGardenInitialState,
  evaluateAchievements,
  GARDENS,
  getDailyChallenge,
  isDailyChallengeSatisfied,
  parseDailyProgress,
} from './gardens';

test('getDailyChallenge is deterministic per dateKey and differs across dates', () => {
  const a1 = getDailyChallenge('2026-12-10');
  const a2 = getDailyChallenge('2026-12-10');
  const b = getDailyChallenge('2026-12-11');

  assert.deepEqual(a1, a2);
  assert.equal(a1.dateKey, '2026-12-10');
  assert.notDeepEqual(a1.seedGrid, b.seedGrid);
});

test('createGardenInitialState configures preset starting tiles cleanly', () => {
  assert.equal(GARDENS.length, 4);

  const alpine = createGardenInitialState('serre-alpine', 300, '2026-12-10', () => 0.1);
  assert.deepEqual(
    alpine.grid.flat().filter((v) => v > 0).sort((a, b) => a - b),
    [4, 4],
  );
  assert.equal(alpine.bestScore, 300);
  assert.equal(alpine.moves, 0);

  const nocturnal = createGardenInitialState('jardin-nocturne', 0, '2026-12-10', () => 0.2);
  assert.deepEqual(
    nocturnal.grid.flat().filter((v) => v > 0).sort((a, b) => a - b),
    [2, 4, 8],
  );

  const daily = createGardenInitialState('defi-du-jour', 0, '2026-12-10');
  const challenge = getDailyChallenge('2026-12-10');
  assert.deepEqual(daily.grid, challenge.seedGrid);
});

test('isDailyChallengeSatisfied checks targetTile, targetScore, and maxMoves', () => {
  const challenge = {
    dateKey: '2026-12-10',
    title: 'Test',
    targetTile: 128,
    targetScore: 1000,
    maxMoves: 90,
    seedGrid: [
      [128, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  };

  const base = createGardenInitialState('defi-du-jour', 0, '2026-12-10');
  assert.equal(
    isDailyChallengeSatisfied(
      { ...base, grid: challenge.seedGrid, score: 1000, moves: 90 },
      challenge,
    ),
    true,
  );
  assert.equal(
    isDailyChallengeSatisfied(
      { ...base, grid: challenge.seedGrid, score: 1000, moves: 91 },
      challenge,
    ),
    false,
  );
  assert.equal(
    isDailyChallengeSatisfied(
      { ...base, grid: challenge.seedGrid, score: 990, moves: 50 },
      challenge,
    ),
    false,
  );
});

test('evaluateAchievements grants eligible awards without duplicating existing ones', () => {
  const base = createGardenInitialState('jardin-matinal');
  const first = evaluateAchievements({
    existing: ['premiere-pousse'],
    state: { ...base, score: 5200, bestScore: 5200, won: true },
    unlockedSpecimensCount: 11,
    dailyCompleted: true,
    visitedGardensCount: 3,
  });

  assert.equal(first.achievements.length, ACHIEVEMENTS.length);
  assert.equal(first.newlyUnlocked.some((a) => a.id === 'premiere-pousse'), false);
  assert.equal(first.newlyUnlocked.some((a) => a.id === 'herbier-complet'), true);
  assert.equal(first.newlyUnlocked.some((a) => a.id === 'explorateur-jardins'), true);
});

test('parseDailyProgress resets completed flag on a new day while preserving streak', () => {
  const yesterday = JSON.stringify({
    dateKey: '2026-12-09',
    completed: true,
    bestScore: 1400,
    bestMoves: 62,
    streak: 4,
    lastCompletedDate: '2026-12-09',
  });
  const today = parseDailyProgress(yesterday, '2026-12-10');
  assert.equal(today.dateKey, '2026-12-10');
  assert.equal(today.completed, false);
  assert.equal(today.bestScore, 0);
  assert.equal(today.bestMoves, null);
  assert.equal(today.streak, 4);
  assert.equal(today.lastCompletedDate, '2026-12-09');

  const empty = createDefaultDailyProgress('2026-12-10');
  assert.equal(empty.streak, 0);
});
