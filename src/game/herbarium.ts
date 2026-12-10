import { isValidTileValue } from './engine';
import type { BoardGrid } from './types';

export const HERBARIUM_KEY = 'leJardin_herbarium_v1';

export interface BotanicalSpecimen {
  value: number;
  frenchName: string;
  latinName: string;
  note: string;
  swatchBg: string;
  swatchText: string;
  accentColor: string;
}

export const SPECIMENS: readonly BotanicalSpecimen[] = [
  {
    value: 2,
    frenchName: 'Graine de Mousse',
    latinName: 'Bryophyta',
    note: 'Premier souffle vert sous la rosée du matin.',
    swatchBg: '#E8EFCF',
    swatchText: '#321E14',
    accentColor: '#C3DCCA',
  },
  {
    value: 4,
    frenchName: 'Bouton de Pâquerette',
    latinName: 'Bellis perennis',
    note: "Un petit soleil plié dans l'herbe calme.",
    swatchBg: '#FAD282',
    swatchText: '#321E14',
    accentColor: '#F15F57',
  },
  {
    value: 8,
    frenchName: 'Brin de Menthe',
    latinName: 'Mentha spicata',
    note: 'Feuille fraîche cueillie au bord du sentier.',
    swatchBg: '#C3DCCA',
    swatchText: '#321E14',
    accentColor: '#321E14',
  },
  {
    value: 16,
    frenchName: 'Pétale de Bruyère',
    latinName: 'Calluna vulgaris',
    note: 'Douceur mauve séchée entre deux pages.',
    swatchBg: '#F5CAD9',
    swatchText: '#321E14',
    accentColor: '#F15F57',
  },
  {
    value: 32,
    frenchName: 'Églantine Sauvage',
    latinName: 'Rosa canina',
    note: "Éclat timide des haies d'été.",
    swatchBg: '#FAB4B4',
    swatchText: '#321E14',
    accentColor: '#FAD282',
  },
  {
    value: 64,
    frenchName: 'Coquelicot Rouge',
    latinName: 'Papaver rhoeas',
    note: "Flamme légère dansant au vent d'après-midi.",
    swatchBg: '#F15F57',
    swatchText: '#321E14',
    accentColor: '#FAF0DC',
  },
  {
    value: 128,
    frenchName: "Capucine d'Or",
    latinName: 'Tropaeolum majus',
    note: 'Corolle vive qui garde la chaleur du jour.',
    swatchBg: '#D94840',
    swatchText: '#FAF0DC',
    accentColor: '#FAD282',
  },
  {
    value: 256,
    frenchName: 'Tournesol de Nuit',
    latinName: 'Helianthus annuus',
    note: 'Or nocturne veillant sur le jardin endormi.',
    swatchBg: '#321E14',
    swatchText: '#FAD282',
    accentColor: '#FAD282',
  },
  {
    value: 512,
    frenchName: 'Pivoine Ancienne',
    latinName: 'Paeonia lactiflora',
    note: 'Mille replis parfumés de mémoire lente.',
    swatchBg: '#321E14',
    swatchText: '#FAB4B4',
    accentColor: '#FAB4B4',
  },
  {
    value: 1024,
    frenchName: 'Muguet des Bois',
    latinName: 'Convallaria majalis',
    note: 'Clochettes blanches porteuses de sérénité.',
    swatchBg: '#321E14',
    swatchText: '#FAF0DC',
    accentColor: '#C3DCCA',
  },
  {
    value: 2048,
    frenchName: 'Fleur Éternelle',
    latinName: 'Flora infinita',
    note: "L'éclosion parfaite — le jardin se souvient de tout.",
    swatchBg: '#FAF0DC',
    swatchText: '#321E14',
    accentColor: '#F15F57',
  },
] as const;

export function getSpecimenByValue(value: number): BotanicalSpecimen | undefined {
  return SPECIMENS.find((s) => s.value === value);
}

export function extractTileValues(grid: BoardGrid): number[] {
  const seen = new Set<number>();
  for (const row of grid) {
    for (const val of row) {
      if (isValidTileValue(val) && val >= 2) {
        seen.add(val);
      }
    }
  }
  return Array.from(seen).sort((a, b) => a - b);
}

export function mergeUnlockedValues(
  existing: readonly number[],
  grid: BoardGrid,
): { unlocked: number[]; newlyUnlocked: number[] } {
  const known = new Set<number>(
    existing.filter((v) => isValidTileValue(v) && v >= 2 && v <= 2048),
  );
  const newlyUnlocked: number[] = [];

  for (const val of extractTileValues(grid)) {
    const capped = val > 2048 ? 2048 : val;
    if (!known.has(capped)) {
      known.add(capped);
      newlyUnlocked.push(capped);
    }
  }

  return {
    unlocked: Array.from(known).sort((a, b) => a - b),
    newlyUnlocked: newlyUnlocked.sort((a, b) => a - b),
  };
}

export function serializeHerbarium(unlocked: readonly number[]): string {
  const clean = Array.from(
    new Set(unlocked.filter((v) => isValidTileValue(v) && v >= 2 && v <= 2048)),
  ).sort((a, b) => a - b);
  return JSON.stringify(clean);
}

export function parseHerbarium(raw: string | null): number[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const clean = new Set<number>();
    for (const item of parsed) {
      if (isValidTileValue(item) && item >= 2 && item <= 2048) {
        clean.add(item);
      }
    }
    return Array.from(clean).sort((a, b) => a - b);
  } catch {
    return [];
  }
}
