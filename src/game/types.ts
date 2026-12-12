export type Direction = 'left' | 'right' | 'up' | 'down';

export type BoardGrid = number[][];

export type GardenId = 'jardin-matinal' | 'serre-alpine' | 'jardin-nocturne' | 'defi-du-jour';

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
  moves: number;
  won: boolean;
  gameOver: boolean;
  continued: boolean;
  lastMergedValues: number[];
}

export interface PersistedState {
  grid: BoardGrid;
  score: number;
  bestScore: number;
  moves?: number;
  won: boolean;
  gameOver: boolean;
  continued: boolean;
}
