import { parseSavedState, serializeState } from './engine';
import {
  ACHIEVEMENTS,
  createDefaultDailyProgress,
  GARDENS,
  getLocalDateKey,
  parseDailyProgress,
  type DailyProgress,
} from './gardens';
import { parseHerbarium, serializeHerbarium } from './herbarium';
import { getStrings, isValidLocale, type Locale } from './i18n';
import type { GameState, GardenId } from './types';

export interface SaveBundleV1 {
  app: 'le-jardin-de-nombres';
  version: 1;
  exportedAt: string;
  locale?: Locale;
  activeGarden: GardenId;
  visitedGardens: GardenId[];
  gardenBests: Partial<Record<GardenId, number>>;
  muted: boolean;
  gameState: {
    grid: number[][];
    score: number;
    bestScore: number;
    moves: number;
    won: boolean;
    gameOver: boolean;
    continued: boolean;
  };
  herbarium: number[];
  achievements: string[];
  daily: DailyProgress;
}

const VALID_GARDEN_IDS = new Set<string>(GARDENS.map((g) => g.id));
const VALID_ACHIEVEMENT_IDS = new Set<string>(ACHIEVEMENTS.map((a) => a.id));

export function createExportBundle(params: {
  locale?: Locale;
  activeGarden: GardenId;
  visitedGardens: GardenId[];
  gardenBests: Partial<Record<GardenId, number>>;
  muted: boolean;
  gameState: GameState;
  herbarium: number[];
  achievements: string[];
  daily: DailyProgress;
}): SaveBundleV1 {
  const serializedGame = JSON.parse(serializeState(params.gameState)) as SaveBundleV1['gameState'];
  const cleanHerbarium = JSON.parse(serializeHerbarium(params.herbarium)) as number[];

  return {
    app: 'le-jardin-de-nombres',
    version: 1,
    exportedAt: new Date().toISOString(),
    ...(params.locale ? { locale: params.locale } : {}),
    activeGarden: params.activeGarden,
    visitedGardens: params.visitedGardens.filter((id) => VALID_GARDEN_IDS.has(id)),
    gardenBests: params.gardenBests,
    muted: Boolean(params.muted),
    gameState: {
      ...serializedGame,
      moves: params.gameState.moves,
    },
    herbarium: cleanHerbarium,
    achievements: params.achievements.filter((id) => VALID_ACHIEVEMENT_IDS.has(id)),
    daily: params.daily,
  };
}

export interface ImportedSaveData {
  locale?: Locale;
  activeGarden: GardenId;
  visitedGardens: GardenId[];
  gardenBests: Partial<Record<GardenId, number>>;
  muted: boolean;
  gameState: GameState;
  herbarium: number[];
  achievements: string[];
  daily: DailyProgress;
}

export function parseImportBundle(
  raw: string,
  todayKey: string = getLocalDateKey(),
  locale: Locale = 'fr',
): { ok: true; data: ImportedSaveData } | { ok: false; error: string } {
  const errStrings = getStrings(locale).importErrors;

  if (!raw || typeof raw !== 'string') {
    return { ok: false, error: errStrings.empty };
  }

  let parsed: Partial<SaveBundleV1>;
  try {
    parsed = JSON.parse(raw) as Partial<SaveBundleV1>;
  } catch {
    return { ok: false, error: errStrings.invalidJson };
  }

  if (parsed.app !== 'le-jardin-de-nombres' || parsed.version !== 1) {
    return {
      ok: false,
      error: errStrings.wrongApp,
    };
  }

  const restoredGame = parseSavedState(JSON.stringify(parsed.gameState ?? null));
  if (!restoredGame) {
    return { ok: false, error: errStrings.corruptedGrid };
  }

  const activeGarden: GardenId =
    typeof parsed.activeGarden === 'string' && VALID_GARDEN_IDS.has(parsed.activeGarden)
      ? (parsed.activeGarden as GardenId)
      : 'jardin-matinal';

  const visitedGardens: GardenId[] = Array.isArray(parsed.visitedGardens)
    ? (Array.from(
        new Set(
          parsed.visitedGardens.filter(
            (id): id is GardenId => typeof id === 'string' && VALID_GARDEN_IDS.has(id),
          ),
        ),
      ) as GardenId[])
    : [activeGarden];

  const gardenBests: Partial<Record<GardenId, number>> = {};
  if (parsed.gardenBests && typeof parsed.gardenBests === 'object') {
    for (const [k, v] of Object.entries(parsed.gardenBests)) {
      if (
        VALID_GARDEN_IDS.has(k) &&
        typeof v === 'number' &&
        Number.isInteger(v) &&
        v >= 0
      ) {
        gardenBests[k as GardenId] = v;
      }
    }
  }

  const herbarium = parseHerbarium(JSON.stringify(parsed.herbarium ?? []));
  const achievements = Array.isArray(parsed.achievements)
    ? Array.from(
        new Set(
          parsed.achievements.filter(
            (id): id is string => typeof id === 'string' && VALID_ACHIEVEMENT_IDS.has(id),
          ),
        ),
      )
    : [];

  const daily = parsed.daily
    ? parseDailyProgress(JSON.stringify(parsed.daily), todayKey)
    : createDefaultDailyProgress(todayKey);

  return {
    ok: true,
    data: {
      ...(isValidLocale(parsed.locale) ? { locale: parsed.locale } : {}),
      activeGarden,
      visitedGardens: visitedGardens.length > 0 ? visitedGardens : [activeGarden],
      gardenBests,
      muted: Boolean(parsed.muted),
      gameState: restoredGame,
      herbarium,
      achievements,
      daily,
    },
  };
}
