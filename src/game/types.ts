export type Direction = 'left' | 'right' | 'up' | 'down';

export type BoardGrid = number[][];

export interface Tile {
  id: number;
  value: number;
  row: number;
  col: number;
  isNew?: boolean;
  isMerged?: boolean;
}

export interface GameState {
  grid: BoardGrid;
  tiles: Tile[];
  nextId: number;
  score: number;
  bestScore: number;
  won: boolean;
  gameOver: boolean;
  continued: boolean;
  lastMergedValues: number[];
}

export interface PersistedState {
  grid: BoardGrid;
  score: number;
  bestScore: number;
  won: boolean;
  gameOver: boolean;
  continued: boolean;
}
