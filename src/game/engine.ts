import type { BoardGrid, Direction, GameState, PersistedState, Tile } from './types';

export const GRID_SIZE = 4;
export const SAVE_KEY = 'leJardin_save_v1';

export type RandomFn = () => number;

export function createEmptyGrid(): BoardGrid {
  return Array.from({ length: GRID_SIZE }, () => Array<number>(GRID_SIZE).fill(0));
}

export function cloneGrid(grid: BoardGrid): BoardGrid {
  return grid.map((row) => [...row]);
}

export function buildTilesFromGrid(
  grid: BoardGrid,
  startId = 1,
): { tiles: Tile[]; nextId: number } {
  const tiles: Tile[] = [];
  let nextId = startId;
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const value = grid[row]?.[col] ?? 0;
      if (value > 0) {
        tiles.push({ id: nextId++, value, row, col });
      }
    }
  }
  return { tiles, nextId };
}

export function getEmptyCells(grid: BoardGrid): Array<[number, number]> {
  const empty: Array<[number, number]> = [];
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      if (grid[row][col] === 0) {
        empty.push([row, col]);
      }
    }
  }
  return empty;
}

export function spawnRandomTile(
  grid: BoardGrid,
  tiles: Tile[],
  nextId: number,
  rng: RandomFn = Math.random,
  spawnFourChance = 0.1,
): { grid: BoardGrid; tiles: Tile[]; nextId: number; spawned: Tile | null } {
  const empty = getEmptyCells(grid);
  if (empty.length === 0) {
    return { grid, tiles, nextId, spawned: null };
  }

  const pickIndex = Math.min(empty.length - 1, Math.floor(rng() * empty.length));
  const [row, col] = empty[pickIndex];
  const value = rng() < 1 - spawnFourChance ? 2 : 4;

  const nextGrid = cloneGrid(grid);
  nextGrid[row][col] = value;

  const spawned: Tile = {
    id: nextId,
    value,
    row,
    col,
    isNew: true,
  };

  return {
    grid: nextGrid,
    tiles: [...tiles, spawned],
    nextId: nextId + 1,
    spawned,
  };
}

export function createInitialState(
  bestScore = 0,
  rng: RandomFn = Math.random,
  spawnFourChance = 0.1,
): GameState {
  let grid = createEmptyGrid();
  let tiles: Tile[] = [];
  let nextId = 1;

  const first = spawnRandomTile(grid, tiles, nextId, rng, spawnFourChance);
  grid = first.grid;
  tiles = first.tiles;
  nextId = first.nextId;

  const second = spawnRandomTile(grid, tiles, nextId, rng, spawnFourChance);
  grid = second.grid;
  tiles = second.tiles;
  nextId = second.nextId;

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

export function hasAvailableMoves(grid: BoardGrid): boolean {
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const val = grid[row][col];
      if (val === 0) return true;
      if (col < GRID_SIZE - 1 && val === grid[row][col + 1]) return true;
      if (row < GRID_SIZE - 1 && val === grid[row + 1][col]) return true;
    }
  }
  return false;
}

interface LineEntry {
  tile: Tile;
}

function getLineCoordinates(
  dir: Direction,
  lineIndex: number,
  step: number,
): [number, number] {
  switch (dir) {
    case 'left':
      return [lineIndex, step];
    case 'right':
      return [lineIndex, GRID_SIZE - 1 - step];
    case 'up':
      return [step, lineIndex];
    case 'down':
      return [GRID_SIZE - 1 - step, lineIndex];
  }
}

export function moveBoard(
  state: GameState,
  dir: Direction,
  rng: RandomFn = Math.random,
  spawnFourChance = 0.1,
): { state: GameState; moved: boolean } {
  if (state.gameOver) {
    return { state, moved: false };
  }

  // Index existing tiles by position for deterministic lookup
  const tileMap = new Map<string, Tile>();
  for (const tile of state.tiles) {
    tileMap.set(`${tile.row},${tile.col}`, tile);
  }

  const nextGrid = createEmptyGrid();
  const nextTiles: Tile[] = [];
  let nextId = state.nextId;
  let moved = false;
  let gained = 0;
  const mergedValues: number[] = [];

  for (let lineIndex = 0; lineIndex < GRID_SIZE; lineIndex++) {
    const entries: LineEntry[] = [];
    for (let step = 0; step < GRID_SIZE; step++) {
      const [row, col] = getLineCoordinates(dir, lineIndex, step);
      const val = state.grid[row][col];
      if (val > 0) {
        const existing = tileMap.get(`${row},${col}`) ?? {
          id: nextId++,
          value: val,
          row,
          col,
        };
        entries.push({ tile: existing });
      }
    }

    let targetStep = 0;
    let i = 0;
    while (i < entries.length) {
      const current = entries[i].tile;
      const [targetRow, targetCol] = getLineCoordinates(dir, lineIndex, targetStep);

      if (i + 1 < entries.length && entries[i + 1].tile.value === current.value) {
        const mergedValue = current.value * 2;
        gained += mergedValue;
        mergedValues.push(mergedValue);
        moved = true;

        nextGrid[targetRow][targetCol] = mergedValue;
        nextTiles.push({
          id: nextId++,
          value: mergedValue,
          row: targetRow,
          col: targetCol,
          isMerged: true,
        });
        i += 2;
      } else {
        if (current.row !== targetRow || current.col !== targetCol) {
          moved = true;
        }
        nextGrid[targetRow][targetCol] = current.value;
        nextTiles.push({
          id: current.id,
          value: current.value,
          row: targetRow,
          col: targetCol,
        });
        i += 1;
      }
      targetStep += 1;
    }
  }

  if (!moved) {
    return { state, moved: false };
  }

  const spawnedResult = spawnRandomTile(
    nextGrid,
    nextTiles,
    nextId,
    rng,
    spawnFourChance,
  );
  const nextScore = state.score + gained;
  const nextBestScore = Math.max(state.bestScore, nextScore);

  const reached2048 = spawnedResult.grid.some((row) => row.some((val) => val === 2048));
  const newlyWon = !state.won && gained > 0 && reached2048;
  const won = state.won || newlyWon;
  const continued = newlyWon ? false : state.continued;
  const gameOver = !hasAvailableMoves(spawnedResult.grid);

  return {
    moved: true,
    state: {
      grid: spawnedResult.grid,
      tiles: spawnedResult.tiles,
      nextId: spawnedResult.nextId,
      score: nextScore,
      bestScore: nextBestScore,
      moves: state.moves + 1,
      won,
      gameOver,
      continued,
      lastMergedValues: mergedValues,
    },
  };
}

export function continueAfterWin(state: GameState): GameState {
  if (!state.won || state.continued) {
    return state;
  }
  return {
    ...state,
    continued: true,
  };
}

export function serializeState(state: GameState): string {
  const payload: PersistedState = {
    grid: state.grid,
    score: state.score,
    bestScore: state.bestScore,
    moves: state.moves,
    won: state.won,
    gameOver: state.gameOver,
    continued: state.continued,
  };
  return JSON.stringify(payload);
}

export function isValidTileValue(value: unknown): value is number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    return false;
  }
  if (value === 0) return true;
  if (value < 2) return false;
  return (value & (value - 1)) === 0;
}

export function parseSavedState(raw: string | null): GameState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (
      !Array.isArray(parsed.grid) ||
      parsed.grid.length !== GRID_SIZE ||
      !parsed.grid.every(
        (row) =>
          Array.isArray(row) &&
          row.length === GRID_SIZE &&
          row.every((v) => isValidTileValue(v)),
      )
    ) {
      return null;
    }

    const hasAnyTile = parsed.grid.some((row) => row.some((v) => v > 0));
    if (!hasAnyTile) {
      return null;
    }

    const grid = cloneGrid(parsed.grid);
    const { tiles, nextId } = buildTilesFromGrid(grid);
    const score =
      typeof parsed.score === 'number' &&
      Number.isInteger(parsed.score) &&
      parsed.score >= 0
        ? parsed.score
        : 0;
    const rawBest =
      typeof parsed.bestScore === 'number' &&
      Number.isInteger(parsed.bestScore) &&
      parsed.bestScore >= 0
        ? parsed.bestScore
        : 0;
    const bestScore = Math.max(rawBest, score);
    const moves =
      typeof parsed.moves === 'number' &&
      Number.isInteger(parsed.moves) &&
      parsed.moves >= 0
        ? parsed.moves
        : 0;
    const hasWinningTile = grid.some((row) => row.some((v) => v >= 2048));

    return {
      grid,
      tiles,
      nextId,
      score,
      bestScore,
      moves,
      won: Boolean(parsed.won) || hasWinningTile,
      gameOver: Boolean(parsed.gameOver) || !hasAvailableMoves(grid),
      continued: Boolean(parsed.continued),
      lastMergedValues: [],
    };
  } catch {
    return null;
  }
}

export function shouldShowOverlay(state: GameState): 'win' | 'gameover' | null {
  if (state.gameOver) return 'gameover';
  if (state.won && !state.continued) return 'win';
  return null;
}
