import { createEmptyGrid, buildTilesFromGrid, spawnRandomTile, type RandomFn } from './engine';
import type { BoardGrid, GardenId, GameState } from './types';

export const GARDEN_ID_KEY = 'leJardin_active_garden_v1';
export const GARDEN_BESTS_KEY = 'leJardin_garden_bests_v1';
export const DAILY_KEY = 'leJardin_daily_v1';
export const ACHIEVEMENTS_KEY = 'leJardin_achievements_v1';
export const VISITED_GARDENS_KEY = 'leJardin_visited_gardens_v1';

export interface GardenPreset {
  id: GardenId;
  name: string;
  subtitle: string;
  description: string;
  spawnFourChance: number;
  initialValues: number[];
}

export const GARDENS: readonly GardenPreset[] = [
  {
    id: 'jardin-matinal',
    name: 'Jardin Matinal',
    subtitle: 'Classique · 2 graines douces',
    description: 'Le rythme originel du jardin : deux pousses de départ et une progression sereine.',
    spawnFourChance: 0.1,
    initialValues: [],
  },
  {
    id: 'serre-alpine',
    name: 'Serre Alpine',
    subtitle: 'Altitude · Pousses de 4 fréquentes',
    description: 'Sous verre clair, les graines de 4 apparaissent plus souvent pour atteindre les hauts sommets.',
    spawnFourChance: 0.28,
    initialValues: [4, 4],
  },
  {
    id: 'jardin-nocturne',
    name: 'Jardin Nocturne',
    subtitle: 'Brume · Départ à 3 fleurs',
    description: 'Une clairière du soir débutant avec trois spécimens déjà éclos (2, 4 et 8).',
    spawnFourChance: 0.15,
    initialValues: [2, 4, 8],
  },
  {
    id: 'defi-du-jour',
    name: 'Défi du Jour',
    subtitle: 'Quotidien · Graine partagée',
    description: 'Une configuration quotidienne identique pour tout le monde avec objectif précis.',
    spawnFourChance: 0.12,
    initialValues: [],
  },
] as const;

export interface DailyChallengeSpec {
  dateKey: string;
  title: string;
  targetTile: number;
  targetScore: number;
  maxMoves: number;
  seedGrid: BoardGrid;
}

export interface DailyProgress {
  dateKey: string;
  completed: boolean;
  bestScore: number;
  bestMoves: number | null;
  streak: number;
  lastCompletedDate: string | null;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
}

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  {
    id: 'premiere-pousse',
    title: 'Première Pousse',
    description: 'Effectuer un premier assemblage sur le plateau.',
  },
  {
    id: 'collectionneur-5',
    title: 'Herbier Naissant',
    description: 'Récolter 5 espèces différentes dans l’herbier.',
  },
  {
    id: 'herbier-complet',
    title: 'Maître Botaniste',
    description: 'Récolter les 11 espèces de 2 à 2048.',
  },
  {
    id: 'fleur-2048',
    title: 'Éclosion Parfaite',
    description: 'Atteindre la cellule 2048 (Fleur Éternelle).',
  },
  {
    id: 'score-5000',
    title: 'Mémoire Vive',
    description: 'Dépasser 5 000 points en une seule partie.',
  },
  {
    id: 'defi-du-jour',
    title: 'Gardien du Jour',
    description: 'Compléter un défi quotidien.',
  },
  {
    id: 'explorateur-jardins',
    title: 'Promeneur Curieux',
    description: 'Explorer les 3 jardins botaniques.',
  },
] as const;

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createSeededRng(seedStr: string): RandomFn {
  let state = hashString(seedStr) || 1;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function getGardenPreset(id: GardenId): GardenPreset {
  return GARDENS.find((g) => g.id === id) ?? GARDENS[0];
}

export function getDailyChallenge(dateKey: string = getLocalDateKey()): DailyChallengeSpec {
  const rng = createSeededRng(`le-jardin-${dateKey}`);
  const grid = createEmptyGrid();

  const placements: Array<[number, number, number]> = [];
  const candidates: Array<[number, number]> = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      candidates.push([r, c]);
    }
  }

  const pickCell = () => {
    const idx = Math.floor(rng() * candidates.length);
    return candidates.splice(idx, 1)[0];
  };

  const [r1, c1] = pickCell();
  const [r2, c2] = pickCell();
  const [r3, c3] = pickCell();
  placements.push([r1, c1, 4], [r2, c2, 4], [r3, c3, 2]);
  for (const [r, c, val] of placements) {
    grid[r][c] = val;
  }

  const goals = [
    { title: 'Rosée du Matin', targetTile: 128, targetScore: 1000, maxMoves: 90 },
    { title: 'Brise des Cimes', targetTile: 256, targetScore: 2200, maxMoves: 150 },
    { title: 'Floraison Calme', targetTile: 128, targetScore: 1200, maxMoves: 80 },
  ];
  const goal = goals[Math.floor(rng() * goals.length)];

  return {
    dateKey,
    ...goal,
    seedGrid: grid,
  };
}

export function createGardenInitialState(
  gardenId: GardenId,
  bestScore = 0,
  dateKey: string = getLocalDateKey(),
  rng: RandomFn = Math.random,
): GameState {
  if (gardenId === 'defi-du-jour') {
    const daily = getDailyChallenge(dateKey);
    const grid = daily.seedGrid.map((row) => [...row]);
    const { tiles, nextId } = buildTilesFromGrid(grid);
    return {
      grid,
      tiles,
      nextId,
      score: 0,
      bestScore,
      moves: 0,
      won: false,
      gameOver: false,
      continued: false,
      lastMergedValues: [],
    };
  }

  const preset = getGardenPreset(gardenId);
  let grid = createEmptyGrid();
  let tiles: GameState['tiles'] = [];
  let nextId = 1;

  if (preset.initialValues.length > 0) {
    const cells: Array<[number, number]> = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        cells.push([r, c]);
      }
    }
    for (const val of preset.initialValues) {
      const idx = Math.min(cells.length - 1, Math.floor(rng() * cells.length));
      const [row, col] = cells.splice(idx, 1)[0];
      grid[row][col] = val;
      tiles.push({ id: nextId++, value: val, row, col, isNew: true });
    }
  } else {
    const first = spawnRandomTile(grid, tiles, nextId, rng, preset.spawnFourChance);
    grid = first.grid;
    tiles = first.tiles;
    nextId = first.nextId;

    const second = spawnRandomTile(grid, tiles, nextId, rng, preset.spawnFourChance);
    grid = second.grid;
    tiles = second.tiles;
    nextId = second.nextId;
  }

  return {
    grid,
    tiles,
    nextId,
    score: 0,
    bestScore,
    moves: 0,
    won: false,
    gameOver: false,
    continued: false,
    lastMergedValues: [],
  };
}

export function isDailyChallengeSatisfied(
  state: GameState,
  challenge: DailyChallengeSpec,
): boolean {
  const maxTile = Math.max(0, ...state.grid.flat());
  return (
    maxTile >= challenge.targetTile &&
    state.score >= challenge.targetScore &&
    state.moves <= challenge.maxMoves
  );
}

export function evaluateAchievements(params: {
  existing: readonly string[];
  state: GameState;
  unlockedSpecimensCount: number;
  dailyCompleted: boolean;
  visitedGardensCount: number;
}): { achievements: string[]; newlyUnlocked: AchievementDef[] } {
  const known = new Set<string>(params.existing);
  const newlyUnlocked: AchievementDef[] = [];

  const grant = (id: string, condition: boolean) => {
    if (!condition || known.has(id)) return;
    known.add(id);
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (def) newlyUnlocked.push(def);
  };

  const maxTile = Math.max(0, ...params.state.grid.flat());
  grant('premiere-pousse', params.state.score > 0);
  grant('collectionneur-5', params.unlockedSpecimensCount >= 5);
  grant('herbier-complet', params.unlockedSpecimensCount >= 11);
  grant('fleur-2048', maxTile >= 2048 || params.state.won);
  grant('score-5000', params.state.score >= 5000 || params.state.bestScore >= 5000);
  grant('defi-du-jour', params.dailyCompleted);
  grant('explorateur-jardins', params.visitedGardensCount >= 3);

  return {
    achievements: Array.from(known),
    newlyUnlocked,
  };
}

export function createDefaultDailyProgress(dateKey: string = getLocalDateKey()): DailyProgress {
  return {
    dateKey,
    completed: false,
    bestScore: 0,
    bestMoves: null,
    streak: 0,
    lastCompletedDate: null,
  };
}

export function parseDailyProgress(
  raw: string | null,
  todayKey: string = getLocalDateKey(),
): DailyProgress {
  const fallback = createDefaultDailyProgress(todayKey);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Partial<DailyProgress>;
    const streak =
      typeof parsed.streak === 'number' && Number.isInteger(parsed.streak) && parsed.streak >= 0
        ? parsed.streak
        : 0;
    const lastCompletedDate =
      typeof parsed.lastCompletedDate === 'string' ? parsed.lastCompletedDate : null;

    if (parsed.dateKey !== todayKey) {
      return {
        dateKey: todayKey,
        completed: false,
        bestScore: 0,
        bestMoves: null,
        streak,
        lastCompletedDate,
      };
    }

    return {
      dateKey: todayKey,
      completed: Boolean(parsed.completed),
      bestScore:
        typeof parsed.bestScore === 'number' && Number.isInteger(parsed.bestScore) && parsed.bestScore >= 0
          ? parsed.bestScore
          : 0,
      bestMoves:
        typeof parsed.bestMoves === 'number' && Number.isInteger(parsed.bestMoves) && parsed.bestMoves >= 0
          ? parsed.bestMoves
          : null,
      streak,
      lastCompletedDate,
    };
  } catch {
    return fallback;
  }
}
