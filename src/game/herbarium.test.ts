import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractTileValues,
  filterSpecimens,
  getSpecimenByValue,
  getSpecimenImagePath,
  mergeUnlockedValues,
  parseHerbarium,
  serializeHerbarium,
  SPECIMENS,
} from './herbarium';

test('SPECIMENS defines 11 botanical entries from 2 to 2048 with full scientific metadata', () => {
  assert.equal(SPECIMENS.length, 11);
  assert.deepEqual(
    SPECIMENS.map((s) => s.value),
    [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048],
  );
  for (const s of SPECIMENS) {
    assert.ok(s.catalogCode.length > 0);
    assert.ok(s.family.length > 0);
    assert.ok(s.habitat.length > 0);
    assert.ok(s.scientificNote.length > 0);
    assert.ok(s.floweringPeriod.length > 0);
    assert.ok(s.plateBg.startsWith('#'));
    assert.equal(getSpecimenImagePath(s.value, '/'), `/assets/herbarium/${s.value}.png`);
    assert.equal(
      getSpecimenImagePath(s.value, '/thequietgrid'),
      `/thequietgrid/assets/herbarium/${s.value}.png`,
    );
  }
  assert.equal(getSpecimenImagePath(4096, '/'), null);
  assert.equal(getSpecimenByValue(1024)?.frenchName, 'Muguet des Bois');
});

test('filterSpecimens filters cleanly by season, region, and theme', () => {
  const all = filterSpecimens(SPECIMENS, {
    season: 'Toutes',
    region: 'Toutes',
    theme: 'Tous',
  });
  assert.equal(all.length, 11);

  const spring = filterSpecimens(SPECIMENS, {
    season: 'Printemps',
    region: 'Toutes',
    theme: 'Tous',
  });
  assert.ok(spring.every((s) => s.season === 'Printemps'));
  assert.ok(spring.some((s) => s.value === 4));

  const alpine = filterSpecimens(SPECIMENS, {
    season: 'Toutes',
    region: 'Montagnes alpines',
    theme: 'Tous',
  });
  assert.deepEqual(
    alpine.map((s) => s.value),
    [16, 2048],
  );

  const nocturnalSummer = filterSpecimens(SPECIMENS, {
    season: 'Automne',
    region: 'Prairies tempérées',
    theme: 'Rêves nocturnes',
  });
  assert.deepEqual(
    nocturnalSummer.map((s) => s.value),
    [256],
  );
});

test('mergeUnlockedValues detects newly unlocked tiles without duplicates', () => {
  const grid = [
    [2, 4, 16, 0],
    [0, 16, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];
  const { unlocked, newlyUnlocked } = mergeUnlockedValues([2, 4], grid);
  assert.deepEqual(unlocked, [2, 4, 16]);
  assert.deepEqual(newlyUnlocked, [16]);

  const secondPass = mergeUnlockedValues(unlocked, grid);
  assert.deepEqual(secondPass.unlocked, [2, 4, 16]);
  assert.deepEqual(secondPass.newlyUnlocked, []);
});

test('extractTileValues filters out zeroes and returns sorted unique values', () => {
  const values = extractTileValues([
    [8, 0, 2, 8],
    [0, 4, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]);
  assert.deepEqual(values, [2, 4, 8]);
});

test('parseHerbarium rejects invalid entries and round-trips valid collections', () => {
  const raw = serializeHerbarium([32, 2, 16, 2]);
  assert.deepEqual(parseHerbarium(raw), [2, 16, 32]);
  assert.deepEqual(parseHerbarium('[3, -2, "x", 0, 64, 4096]'), [64]);
  assert.deepEqual(parseHerbarium('not json'), []);
});
