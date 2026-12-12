import { isValidTileValue } from './engine';
import type { BoardGrid } from './types';

export const HERBARIUM_KEY = 'leJardin_herbarium_v1';

export type BotanicalSeason =
  | 'Printemps'
  | 'Été'
  | 'Automne'
  | 'Toute saison';

export type BotanicalRegion =
  | 'Sous-bois européens'
  | 'Prairies tempérées'
  | 'Jardins côtiers'
  | 'Montagnes alpines';

export type BotanicalTheme =
  | 'Flore des sous-bois'
  | 'Fleurs de prairie'
  | 'Rêves nocturnes';

export interface BotanicalSpecimen {
  value: number;
  catalogCode: string;
  frenchName: string;
  latinName: string;
  family: string;
  season: BotanicalSeason;
  region: BotanicalRegion;
  theme: BotanicalTheme;
  floweringPeriod: string;
  habitat: string;
  scientificNote: string;
  note: string;
  swatchBg: string;
  swatchText: string;
  plateBg: string;
  accentColor: string;
}

export const BOTANICAL_SEASONS: readonly BotanicalSeason[] = [
  'Printemps',
  'Été',
  'Automne',
  'Toute saison',
];

export const BOTANICAL_REGIONS: readonly BotanicalRegion[] = [
  'Sous-bois européens',
  'Prairies tempérées',
  'Jardins côtiers',
  'Montagnes alpines',
];

export const BOTANICAL_THEMES: readonly BotanicalTheme[] = [
  'Flore des sous-bois',
  'Fleurs de prairie',
  'Rêves nocturnes',
];

export const SPECIMENS: readonly BotanicalSpecimen[] = [
  {
    value: 2,
    catalogCode: 'N° 001',
    frenchName: 'Graine de Mousse',
    latinName: 'Bryophyta',
    family: 'Polytrichaceae',
    season: 'Toute saison',
    region: 'Sous-bois européens',
    theme: 'Flore des sous-bois',
    floweringPeriod: 'Toute l’année (sporulation printanière)',
    habitat: 'Pierres humides, écorces moussues et lisières ombragées à hygrométrie constante.',
    scientificNote: 'Plante non vasculaire fixant l’humidité matinale par capillarité foliaire ; pionnière des sols forestiers.',
    note: 'Premier souffle vert sous la rosée du matin.',
    swatchBg: '#E8EFCF',
    swatchText: '#321E14',
    plateBg: '#E8EFCF',
    accentColor: '#C3DCCA',
  },
  {
    value: 4,
    catalogCode: 'N° 002',
    frenchName: 'Bouton de Pâquerette',
    latinName: 'Bellis perennis',
    family: 'Asteraceae',
    season: 'Printemps',
    region: 'Prairies tempérées',
    theme: 'Fleurs de prairie',
    floweringPeriod: 'Mars — Novembre',
    habitat: 'Pelouses rases, clairières ensoleillées et sols limoneux bien drainés.',
    scientificNote: 'Capitule héliotrope dont les ligules blanches se referment le soir (nyctinastie) pour protéger le disque central.',
    note: "Un petit soleil plié dans l'herbe calme.",
    swatchBg: '#FAD282',
    swatchText: '#321E14',
    plateBg: '#FAD282',
    accentColor: '#F15F57',
  },
  {
    value: 8,
    catalogCode: 'N° 003',
    frenchName: 'Brin de Menthe',
    latinName: 'Mentha spicata',
    family: 'Lamiaceae',
    season: 'Été',
    region: 'Jardins côtiers',
    theme: 'Fleurs de prairie',
    floweringPeriod: 'Juillet — Septembre',
    habitat: 'Berges fraîches, jardins potagers abrités et terres riches en humus.',
    scientificNote: 'Tige quadrangulaire aromatique riche en carvone ; propagation rapide par stolons souterrains.',
    note: 'Feuille fraîche cueillie au bord du sentier.',
    swatchBg: '#C3DCCA',
    swatchText: '#321E14',
    plateBg: '#C3DCCA',
    accentColor: '#321E14',
  },
  {
    value: 16,
    catalogCode: 'N° 004',
    frenchName: 'Pétale de Bruyère',
    latinName: 'Calluna vulgaris',
    family: 'Ericaceae',
    season: 'Automne',
    region: 'Montagnes alpines',
    theme: 'Flore des sous-bois',
    floweringPeriod: 'Août — Octobre',
    habitat: 'Landes acides, pentes granitiques ventées et tourbières d’altitude.',
    scientificNote: 'Sous-arbrisseau sempervirent à feuilles écailleuses imbriquées, adapté aux sols pauvres et siliceux.',
    note: 'Douceur mauve séchée entre deux pages.',
    swatchBg: '#F5CAD9',
    swatchText: '#321E14',
    plateBg: '#F5CAD9',
    accentColor: '#F15F57',
  },
  {
    value: 32,
    catalogCode: 'N° 005',
    frenchName: 'Églantine Sauvage',
    latinName: 'Rosa canina',
    family: 'Rosaceae',
    season: 'Printemps',
    region: 'Prairies tempérées',
    theme: 'Fleurs de prairie',
    floweringPeriod: 'Mai — Juin',
    habitat: 'Haies champêtres, talus calcaires et lisières lumineuses.',
    scientificNote: 'Corolle pentamère rosée suivie du cynorrhodon automnal, riche en acide ascorbique et caroténoïdes.',
    note: "Éclat timide des haies d'été.",
    swatchBg: '#FAB4B4',
    swatchText: '#321E14',
    plateBg: '#C3DCCA',
    accentColor: '#FAD282',
  },
  {
    value: 64,
    catalogCode: 'N° 006',
    frenchName: 'Coquelicot Rouge',
    latinName: 'Papaver rhoeas',
    family: 'Papaveraceae',
    season: 'Été',
    region: 'Prairies tempérées',
    theme: 'Fleurs de prairie',
    floweringPeriod: 'Mai — Août',
    habitat: 'Champs calcaires, friches ensoleillées et sols fraîchement remués.',
    scientificNote: 'Pétales chiffonnés dans le bouton floral, riches en anthocyanes ; capsule poricide dispersant ses graines au vent.',
    note: "Flamme légère dansant au vent d'après-midi.",
    swatchBg: '#F15F57',
    swatchText: '#321E14',
    plateBg: '#FAF0DC',
    accentColor: '#FAF0DC',
  },
  {
    value: 128,
    catalogCode: 'N° 007',
    frenchName: "Capucine d'Or",
    latinName: 'Tropaeolum majus',
    family: 'Tropaeolaceae',
    season: 'Été',
    region: 'Jardins côtiers',
    theme: 'Fleurs de prairie',
    floweringPeriod: 'Juin — Octobre',
    habitat: 'Terrasses douces, murets ensoleillés et bordures maritimes tempérées.',
    scientificNote: 'Feuilles peltées hydrophobes à effet lotus ; fleur zygomorphe prolongée d’un éperon nectarifère.',
    note: 'Corolle vive qui garde la chaleur du jour.',
    swatchBg: '#D94840',
    swatchText: '#FAF0DC',
    plateBg: '#E8EFCF',
    accentColor: '#FAD282',
  },
  {
    value: 256,
    catalogCode: 'N° 008',
    frenchName: 'Tournesol de Nuit',
    latinName: 'Helianthus annuus',
    family: 'Asteraceae',
    season: 'Automne',
    region: 'Prairies tempérées',
    theme: 'Rêves nocturnes',
    floweringPeriod: 'Juillet — Octobre',
    habitat: 'Plaines ouvertes, sols profonds et jardins orientés plein sud.',
    scientificNote: 'Inflorescence à spirales de Fibonacci (34/55) optimisant l’implantation des akènes au cœur du capitule.',
    note: 'Or nocturne veillant sur le jardin endormi.',
    swatchBg: '#321E14',
    swatchText: '#FAD282',
    plateBg: '#C3DCCA',
    accentColor: '#FAD282',
  },
  {
    value: 512,
    catalogCode: 'N° 009',
    frenchName: 'Pivoine Ancienne',
    latinName: 'Paeonia lactiflora',
    family: 'Paeoniaceae',
    season: 'Printemps',
    region: 'Jardins côtiers',
    theme: 'Rêves nocturnes',
    floweringPeriod: 'Mai — Juin',
    habitat: 'Massifs abrités du vent, terres profondes et fraîches.',
    scientificNote: 'Vivace herbacée à racines tubéreuses longévives ; sécrétion de nectar extrafloral attirant les fourmis protectrices.',
    note: 'Mille replis parfumés de mémoire lente.',
    swatchBg: '#321E14',
    swatchText: '#FAB4B4',
    plateBg: '#FAF0DC',
    accentColor: '#FAB4B4',
  },
  {
    value: 1024,
    catalogCode: 'N° 010',
    frenchName: 'Muguet des Bois',
    latinName: 'Convallaria majalis',
    family: 'Asparagaceae',
    season: 'Printemps',
    region: 'Sous-bois européens',
    theme: 'Flore des sous-bois',
    floweringPeriod: 'Avril — Mai',
    habitat: 'Hêtraies et chênaies fraîches, tapis de feuilles mortes en demi-ombre.',
    scientificNote: 'Géophyte rhizomateux formant de vastes colonies clonales ; grappe unilatérale de clochettes campanulées parfumées.',
    note: 'Clochettes blanches porteuses de sérénité.',
    swatchBg: '#321E14',
    swatchText: '#FAF0DC',
    plateBg: '#C3DCCA',
    accentColor: '#C3DCCA',
  },
  {
    value: 2048,
    catalogCode: 'N° 011',
    frenchName: 'Fleur Éternelle',
    latinName: 'Flora infinita',
    family: 'Herbarium Regium',
    season: 'Toute saison',
    region: 'Montagnes alpines',
    theme: 'Rêves nocturnes',
    floweringPeriod: 'Éclosion rare (cycle complet)',
    habitat: 'Cœur du jardin intérieur, entre patience, silence et mémoire.',
    scientificNote: 'Spécimen symbolique synthétisant onze générations florales pressées sur papier crème d’archives.',
    note: "L'éclosion parfaite — le jardin se souvient de tout.",
    swatchBg: '#FAF0DC',
    swatchText: '#321E14',
    plateBg: '#FAF0DC',
    accentColor: '#F15F57',
  },
] as const;

export interface HerbariumFilter {
  season: BotanicalSeason | 'Toutes';
  region: BotanicalRegion | 'Toutes';
  theme: BotanicalTheme | 'Tous';
}

export const SPECIMEN_IMAGE_VALUES: ReadonlySet<number> = new Set([
  2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048,
]);

export function getSpecimenImagePath(
  value: number,
  baseUrl = '/',
): string | null {
  if (!SPECIMEN_IMAGE_VALUES.has(value)) return null;
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}assets/herbarium/${value}.png`;
}

export function getSpecimenByValue(value: number): BotanicalSpecimen | undefined {
  return SPECIMENS.find((s) => s.value === value);
}

export function filterSpecimens(
  specimens: readonly BotanicalSpecimen[],
  filter: HerbariumFilter,
): BotanicalSpecimen[] {
  return specimens.filter((s) => {
    if (filter.season !== 'Toutes' && s.season !== filter.season) return false;
    if (filter.region !== 'Toutes' && s.region !== filter.region) return false;
    if (filter.theme !== 'Tous' && s.theme !== filter.theme) return false;
    return true;
  });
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
