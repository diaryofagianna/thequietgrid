import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultDailyProgress, createGardenInitialState } from './gardens';
import { createExportBundle, parseImportBundle } from './storage';

test('createExportBundle and parseImportBundle round-trip full application backup', () => {
  const state = createGardenInitialState('serre-alpine', 1420, '2026-12-10', () => 0.1);
  const bundle = createExportBundle({
    locale: 'vn',
    activeGarden: 'serre-alpine',
    visitedGardens: ['jardin-matinal', 'serre-alpine'],
    gardenBests: { 'jardin-matinal': 880, 'serre-alpine': 1420 },
    muted: true,
    gameState: { ...state, score: 340, moves: 18 },
    herbarium: [2, 4, 8, 16],
    achievements: ['premiere-pousse'],
    daily: {
      ...createDefaultDailyProgress('2026-12-10'),
      completed: true,
      bestScore: 1200,
      bestMoves: 64,
      streak: 2,
      lastCompletedDate: '2026-12-10',
    },
  });

  const parsed = parseImportBundle(JSON.stringify(bundle), '2026-12-10', 'vn');
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  assert.equal(parsed.data.locale, 'vn');
  assert.equal(parsed.data.activeGarden, 'serre-alpine');
  assert.deepEqual(parsed.data.visitedGardens, ['jardin-matinal', 'serre-alpine']);
  assert.equal(parsed.data.gardenBests['serre-alpine'], 1420);
  assert.equal(parsed.data.muted, true);
  assert.equal(parsed.data.gameState.score, 340);
  assert.equal(parsed.data.gameState.moves, 18);
  assert.deepEqual(parsed.data.herbarium, [2, 4, 8, 16]);
  assert.deepEqual(parsed.data.achievements, ['premiere-pousse']);
  assert.equal(parsed.data.daily.completed, true);
  assert.equal(parsed.data.daily.streak, 2);
});

test('parseImportBundle rejects invalid JSON, wrong app/version, and corrupted boards with localized errors', () => {
  const invalidJson = parseImportBundle('{broken', '2026-12-10', 'ru');
  assert.equal(invalidJson.ok, false);
  if (!invalidJson.ok) {
    assert.ok(invalidJson.error.includes('JSON'));
  }

  const wrongApp = parseImportBundle(
    JSON.stringify({ app: 'other', version: 1 }),
    '2026-12-10',
    'en',
  );
  assert.equal(wrongApp.ok, false);
  if (!wrongApp.ok) {
    assert.ok(wrongApp.error.includes('archive'));
  }

  const badGrid = parseImportBundle(
    JSON.stringify({
      app: 'le-jardin-de-nombres',
      version: 1,
      gameState: {
        grid: [
          [3, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        score: 0,
        bestScore: 0,
      },
    }),
    '2026-12-10',
    'vn',
  );
  assert.equal(badGrid.ok, false);
});
