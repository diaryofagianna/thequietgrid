import test from 'node:test';
import assert from 'node:assert/strict';
import { ACHIEVEMENTS, GARDENS } from './gardens';
import {
  BOTANICAL_REGIONS,
  BOTANICAL_SEASONS,
  BOTANICAL_THEMES,
  SPECIMENS,
} from './herbarium';
import {
  getLocaleMeta,
  getStrings,
  parseLocale,
  SUPPORTED_LOCALES,
  type Locale,
} from './i18n';

test('parseLocale normalizes vi/vn, ru, en and defaults unknown values to fr', () => {
  assert.equal(parseLocale('vn'), 'vn');
  assert.equal(parseLocale('vi'), 'vn');
  assert.equal(parseLocale('ru'), 'ru');
  assert.equal(parseLocale('en'), 'en');
  assert.equal(parseLocale('fr'), 'fr');
  assert.equal(parseLocale(null), 'fr');
  assert.equal(parseLocale('de'), 'fr');
});

test('all supported locales provide complete translations for specimens, gardens, filters, and achievements', () => {
  const locales: Locale[] = SUPPORTED_LOCALES.map((l) => l.code);
  assert.deepEqual(locales, ['fr', 'vn', 'ru', 'en']);

  for (const locale of locales) {
    const t = getStrings(locale);
    assert.ok(t.scoreCurrent.length > 0);
    assert.ok(t.scoreBest.length > 0);
    assert.ok(getLocaleMeta(locale).htmlLang.length > 0);

    for (const s of SPECIMENS) {
      const entry = t.specimens[s.value];
      assert.ok(entry, `Missing specimen ${s.value} in ${locale}`);
      assert.ok(entry.name.length > 0);
      assert.ok(entry.floweringPeriod.length > 0);
      assert.ok(entry.habitat.length > 0);
      assert.ok(entry.scientificNote.length > 0);
      assert.ok(entry.note.length > 0);
    }

    for (const g of GARDENS) {
      const entry = t.gardens[g.id];
      assert.ok(entry, `Missing garden ${g.id} in ${locale}`);
      assert.ok(entry.name.length > 0);
      assert.ok(entry.subtitle.length > 0);
      assert.ok(entry.description.length > 0);
    }

    for (const a of ACHIEVEMENTS) {
      const entry = t.achievements[a.id];
      assert.ok(entry, `Missing achievement ${a.id} in ${locale}`);
      assert.ok(entry.title.length > 0);
      assert.ok(entry.description.length > 0);
    }

    for (const season of BOTANICAL_SEASONS) {
      assert.ok(t.seasons[season].length > 0);
    }
    for (const region of BOTANICAL_REGIONS) {
      assert.ok(t.regions[region].length > 0);
    }
    for (const theme of BOTANICAL_THEMES) {
      assert.ok(t.themes[theme].length > 0);
    }
  }
});
