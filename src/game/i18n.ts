import type {
  BotanicalRegion,
  BotanicalSeason,
  BotanicalTheme,
} from './herbarium';
import type { GardenId } from './types';

export type Locale = 'fr' | 'vn' | 'ru' | 'en';

export const LOCALE_KEY = 'leJardin_locale_v1';

export const SUPPORTED_LOCALES: readonly {
  code: Locale;
  shortLabel: string;
  nativeName: string;
  htmlLang: string;
  numberLocale: string;
}[] = [
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', htmlLang: 'fr', numberLocale: 'fr-FR' },
  { code: 'vn', shortLabel: 'VN', nativeName: 'Tiếng Việt', htmlLang: 'vi', numberLocale: 'vi-VN' },
  { code: 'ru', shortLabel: 'RU', nativeName: 'Русский', htmlLang: 'ru', numberLocale: 'ru-RU' },
  { code: 'en', shortLabel: 'EN', nativeName: 'English', htmlLang: 'en', numberLocale: 'en-US' },
] as const;

export function isValidLocale(value: unknown): value is Locale {
  return value === 'fr' || value === 'vn' || value === 'ru' || value === 'en';
}

export function parseLocale(raw: string | null | undefined): Locale {
  if (raw === 'vi') return 'vn';
  if (isValidLocale(raw)) return raw;
  return 'fr';
}

export function getLocaleMeta(locale: Locale) {
  return SUPPORTED_LOCALES.find((l) => l.code === locale) ?? SUPPORTED_LOCALES[0];
}

export interface SpecimenLocaleContent {
  name: string;
  floweringPeriod: string;
  habitat: string;
  scientificNote: string;
  note: string;
}

export interface GardenLocaleContent {
  name: string;
  subtitle: string;
  description: string;
}

export interface AchievementLocaleContent {
  title: string;
  description: string;
}

export interface AppStrings {
  languageLabel: string;
  savedLabel: string;
  localLabel: string;
  movesShort: string;
  openGardenHubAria: string;
  openGardenHubTitle: string;
  openHerbariumAria: string;
  openHerbariumTitle: string;
  muteAria: string;
  unmuteAria: string;
  muteTitle: string;
  unmuteTitle: string;
  restartAria: string;
  restartTitle: string;
  scoreCurrent: string;
  scoreBest: string;
  boardAria: string;
  winTitle: string;
  winSubtitle: string;
  gameOverTitle: string;
  gameOverSubtitle: string;
  continueBtn: string;
  restartBtn: string;
  newSpecimenPrefix: string;
  herbariumSummary: (unlocked: number, total: number) => string;
  achievementsSummary: (unlocked: number, total: number) => string;
  footerQuote: string;
  hintArrows: string;
  hintAutoSave: string;
  hintSwipe: string;
  dailySuccessToast: (streak: number) => string;
  achievementToast: (title: string) => string;
  pwaInstallAria: string;
  pwaInstallTitle: string;
  iosInstallAria: string;
  iosInstallTitle: string;
  iosModalTitle: string;
  iosStep1Start: string;
  iosStep1Share: string;
  iosStep1End: string;
  iosStep2Start: string;
  iosStep2Action: string;
  iosConfirm: string;
  closeLabel: string;
  offlineLabel: string;
  herbarium: {
    titlePrefix: string;
    titleAccent: string;
    closeAria: string;
    collectedCount: (unlocked: number, total: number) => string;
    backToGrid: string;
    prevAria: string;
    nextAria: string;
    cellLabel: (value: number) => string;
    hiddenSpecies: string;
    lockedTitle: string;
    lockedDetailTitle: string;
    lockedDetailSubtitle: (value: number) => string;
    lockedSpotlightHint: (value: number) => string;
    lockedFullHint: (halfValue: number, value: number) => string;
    openDetailBtn: string;
    labelCollection: string;
    labelRegion: string;
    labelFlowering: string;
    labelHabitat: string;
    labelScientificNote: string;
    filterThemeLabel: string;
    filterThemeAll: string;
    filterSeasonLabel: string;
    filterSeasonAll: string;
    filterRegionLabel: string;
    filterRegionAll: string;
    filteredCount: (shown: number, total: number) => string;
    showAllBtn: string;
    emptyFilterMessage: string;
    resetFiltersBtn: string;
    discoverLabel: string;
  };
  gardenHub: {
    titlePrefix: string;
    titleAccent: string;
    titleSuffix: string;
    subtitle: string;
    closeAria: string;
    tabsAria: string;
    tabGardens: string;
    tabDaily: string;
    tabBackup: string;
    activeBtn: string;
    playGardenBtn: string;
    bestLabel: string;
    fourChanceLabel: string;
    dailyHeader: (dateKey: string) => string;
    dailyCompleted: string;
    dailyPending: string;
    dailyTargetTile: string;
    dailyTargetScore: string;
    dailyMoveLimit: string;
    dailyStreak: string;
    dailyStreakValue: (days: number) => string;
    playDailyBtn: string;
    achievementsHeading: string;
    unlockedLabel: string;
    lockedLabel: string;
    backupIntro: string;
    backupStats: (specimens: number, totalSpecimens: number, achievements: number, totalAchievements: number, records: number) => string;
    exportHeading: string;
    exportDownloadBtn: string;
    exportCopyBtn: string;
    copiedBtn: string;
    copySuccess: string;
    copyFallbackError: string;
    importHeading: string;
    importChooseFileBtn: string;
    importPasteToggle: string;
    importPasteHide: string;
    importTextareaLabel: string;
    importRestoreBtn: string;
    importSuccess: string;
    importReadError: string;
  };
  importErrors: {
    empty: string;
    invalidJson: string;
    wrongApp: string;
    corruptedGrid: string;
  };
  seasons: Record<BotanicalSeason, string>;
  regions: Record<BotanicalRegion, string>;
  themes: Record<BotanicalTheme, string>;
  specimens: Record<number, SpecimenLocaleContent>;
  gardens: Record<GardenId, GardenLocaleContent>;
  dailyTitles: Record<string, string>;
  achievements: Record<string, AchievementLocaleContent>;
}

const FR: AppStrings = {
  languageLabel: 'Langue',
  savedLabel: 'Enregistré',
  localLabel: 'Local',
  movesShort: 'coups',
  openGardenHubAria: 'Ouvrir le carnet du jardin',
  openGardenHubTitle: 'Jardins, défis & sauvegarde (G)',
  openHerbariumAria: "Ouvrir l'herbier numérique",
  openHerbariumTitle: 'Herbier (H)',
  muteAria: 'Couper le son',
  unmuteAria: 'Activer le son',
  muteTitle: 'Couper le son (M)',
  unmuteTitle: 'Activer le son (M)',
  restartAria: 'Recommencer la partie',
  restartTitle: 'Recommencer (R)',
  scoreCurrent: 'Actuel',
  scoreBest: 'Mémoire',
  boardAria: 'Plateau de jeu 4 sur 4',
  winTitle: 'Félicitations',
  winSubtitle: 'Le jardin a atteint sa pleine floraison.',
  gameOverTitle: 'La fin du cycle',
  gameOverSubtitle: 'Chaque nombre finit par trouver sa paix.',
  continueBtn: 'Continuer ✦',
  restartBtn: 'Recommencer',
  newSpecimenPrefix: 'Nouveau spécimen ·',
  herbariumSummary: (u, t) => `Herbier · ${u} / ${t}`,
  achievementsSummary: (u, t) => `Succès · ${u} / ${t}`,
  footerQuote: '« Un jardin qui se souvient de chaque pas, de chaque souffle. »',
  hintArrows: '⟵ Flèches',
  hintAutoSave: 'Sauvegarde auto',
  hintSwipe: 'Glisser ⟶',
  dailySuccessToast: (streak) => `Défi du jour réussi · Série ${streak} j`,
  achievementToast: (title) => `Succès débloqué · ${title}`,
  pwaInstallAria: "Installer l'application",
  pwaInstallTitle: "Installer l'application",
  iosInstallAria: "Ajouter à l'écran d'accueil",
  iosInstallTitle: "Ajouter à l'écran d'accueil",
  iosModalTitle: 'Installer sur iPhone',
  iosStep1Start: '1. Touchez le bouton',
  iosStep1Share: 'Partager',
  iosStep1End: 'dans Safari.',
  iosStep2Start: '2. Choisissez',
  iosStep2Action: "Sur l'écran d'accueil",
  iosConfirm: 'Compris',
  closeLabel: 'Fermer',
  offlineLabel: 'Mode hors ligne · Archive locale',
  herbarium: {
    titlePrefix: 'Herbier',
    titleAccent: 'numérique',
    closeAria: "Fermer l'herbier",
    collectedCount: (u, t) => `${u} / ${t} spécimens récoltés`,
    backToGrid: "Retour à l'herbier",
    prevAria: 'Espèce précédente',
    nextAria: 'Espèce suivante',
    cellLabel: (v) => `Cellule ${v}`,
    hiddenSpecies: 'Espèce cachée',
    lockedTitle: 'À découvrir sur le plateau',
    lockedDetailTitle: 'Spécimen non récolté',
    lockedDetailSubtitle: (v) => `Cellule ${v} à assembler sur le plateau`,
    lockedSpotlightHint: (v) => `Assemblez les nombres jusqu'à ${v} pour presser cette fleur.`,
    lockedFullHint: (h, v) =>
      `Assemblez deux cellules de ${h} sur le plateau pour atteindre ${v} et débloquer l'illustration botanique, l'habitat et les notes scientifiques de cette espèce.`,
    openDetailBtn: 'Fiche →',
    labelCollection: 'Collection',
    labelRegion: 'Région',
    labelFlowering: 'Floraison',
    labelHabitat: 'Habitat naturel',
    labelScientificNote: 'Note botanique',
    filterThemeLabel: 'Thème',
    filterThemeAll: 'Tous les thèmes',
    filterSeasonLabel: 'Saison',
    filterSeasonAll: 'Toutes saisons',
    filterRegionLabel: 'Région',
    filterRegionAll: 'Toutes régions',
    filteredCount: (s, t) => `${s} / ${t} espèces affichées`,
    showAllBtn: 'Tout afficher',
    emptyFilterMessage: 'Aucune espèce ne correspond à cette combinaison de filtres.',
    resetFiltersBtn: 'Réinitialiser les filtres',
    discoverLabel: 'À découvrir',
  },
  gardenHub: {
    titlePrefix: 'Carnet',
    titleAccent: 'du',
    titleSuffix: 'Jardin',
    subtitle: 'Parcelles · Défis · Archives JSON',
    closeAria: 'Fermer le carnet du jardin',
    tabsAria: 'Sections du carnet',
    tabGardens: 'Jardins',
    tabDaily: 'Défi & Succès',
    tabBackup: 'Sauvegarde',
    activeBtn: 'En cours',
    playGardenBtn: 'Cultiver',
    bestLabel: 'Record',
    fourChanceLabel: 'Graines de 4',
    dailyHeader: (d) => `Défi du jour · ${d}`,
    dailyCompleted: 'Complété ✓',
    dailyPending: 'À relever',
    dailyTargetTile: 'Cellule cible',
    dailyTargetScore: 'Score cible',
    dailyMoveLimit: 'Limite coups',
    dailyStreak: 'Série',
    dailyStreakValue: (d) => `${d} j`,
    playDailyBtn: 'Jouer le défi du jour',
    achievementsHeading: 'Succès botaniques',
    unlockedLabel: 'Débloqué',
    lockedLabel: 'Verrouillé',
    backupIntro:
      'Exportez votre archive complète (plateau actuel, herbiers, records des jardins, série du défi quotidien et succès) pour la transférer sur un autre appareil.',
    backupStats: (s, ts, a, ta, r) =>
      `${s} / ${ts} espèces · ${a} / ${ta} succès · ${r} records`,
    exportHeading: 'Exporter la sauvegarde',
    exportDownloadBtn: 'Télécharger (.json)',
    exportCopyBtn: 'Copier le JSON',
    copiedBtn: 'Copié',
    copySuccess: 'Archive JSON copiée dans le presse-papiers.',
    copyFallbackError: 'Copie automatique indisponible — utilisez Télécharger (.json).',
    importHeading: 'Importer une sauvegarde',
    importChooseFileBtn: 'Choisir un fichier .json',
    importPasteToggle: 'Coller du JSON',
    importPasteHide: 'Masquer le texte',
    importTextareaLabel: "Contenu de l'archive JSON :",
    importRestoreBtn: 'Restaurer cette archive',
    importSuccess: 'Sauvegarde restaurée avec succès.',
    importReadError: 'Impossible de lire ce fichier.',
  },
  importErrors: {
    empty: 'Fichier de sauvegarde vide.',
    invalidJson: 'Format JSON invalide.',
    wrongApp: 'Ce fichier ne correspond pas à une archive Le Jardin de Nombres (v1).',
    corruptedGrid: 'État du plateau corrompu ou invalide.',
  },
  seasons: {
    Printemps: 'Printemps',
    Été: 'Été',
    Automne: 'Automne',
    'Toute saison': 'Toute saison',
  },
  regions: {
    'Sous-bois européens': 'Sous-bois européens',
    'Prairies tempérées': 'Prairies tempérées',
    'Jardins côtiers': 'Jardins côtiers',
    'Montagnes alpines': 'Montagnes alpines',
  },
  themes: {
    'Flore des sous-bois': 'Flore des sous-bois',
    'Fleurs de prairie': 'Fleurs de prairie',
    'Rêves nocturnes': 'Rêves nocturnes',
  },
  specimens: {
    2: {
      name: 'Graine de Mousse',
      floweringPeriod: 'Toute l’année (sporulation printanière)',
      habitat: 'Pierres humides, écorces moussues et lisières ombragées à hygrométrie constante.',
      scientificNote: 'Plante non vasculaire fixant l’humidité matinale par capillarité foliaire ; pionnière des sols forestiers.',
      note: 'Premier souffle vert sous la rosée du matin.',
    },
    4: {
      name: 'Bouton de Pâquerette',
      floweringPeriod: 'Mars — Novembre',
      habitat: 'Pelouses rases, clairières ensoleillées et sols limoneux bien drainés.',
      scientificNote: 'Capitule héliotrope dont les ligules blanches se referment le soir (nyctinastie) pour protéger le disque central.',
      note: "Un petit soleil plié dans l'herbe calme.",
    },
    8: {
      name: 'Brin de Menthe',
      floweringPeriod: 'Juillet — Septembre',
      habitat: 'Berges fraîches, jardins potagers abrités et terres riches en humus.',
      scientificNote: 'Tige quadrangulaire aromatique riche en carvone ; propagation rapide par stolons souterrains.',
      note: 'Feuille fraîche cueillie au bord du sentier.',
    },
    16: {
      name: 'Pétale de Bruyère',
      floweringPeriod: 'Août — Octobre',
      habitat: 'Landes acides, pentes granitiques ventées et tourbières d’altitude.',
      scientificNote: 'Sous-arbrisseau sempervirent à feuilles écailleuses imbriquées, adapté aux sols pauvres et siliceux.',
      note: 'Douceur mauve séchée entre deux pages.',
    },
    32: {
      name: 'Églantine Sauvage',
      floweringPeriod: 'Mai — Juin',
      habitat: 'Haies champêtres, talus calcaires et lisières lumineuses.',
      scientificNote: 'Corolle pentamère rosée suivie du cynorrhodon automnal, riche en acide ascorbique et caroténoïdes.',
      note: "Éclat timide des haies d'été.",
    },
    64: {
      name: 'Coquelicot Rouge',
      floweringPeriod: 'Mai — Août',
      habitat: 'Champs calcaires, friches ensoleillées et sols fraîchement remués.',
      scientificNote: 'Pétales chiffonnés dans le bouton floral, riches en anthocyanes ; capsule poricide dispersant ses graines au vent.',
      note: "Flamme légère dansant au vent d'après-midi.",
    },
    128: {
      name: "Capucine d'Or",
      floweringPeriod: 'Juin — Octobre',
      habitat: 'Terrasses douces, murets ensoleillés et bordures maritimes tempérées.',
      scientificNote: 'Feuilles peltées hydrophobes à effet lotus ; fleur zygomorphe prolongée d’un éperon nectarifère.',
      note: 'Corolle vive qui garde la chaleur du jour.',
    },
    256: {
      name: 'Tournesol de Nuit',
      floweringPeriod: 'Juillet — Octobre',
      habitat: 'Plaines ouvertes, sols profonds et jardins orientés plein sud.',
      scientificNote: 'Inflorescence à spirales de Fibonacci (34/55) optimisant l’implantation des akènes au cœur du capitule.',
      note: 'Or nocturne veillant sur le jardin endormi.',
    },
    512: {
      name: 'Pivoine Ancienne',
      floweringPeriod: 'Mai — Juin',
      habitat: 'Massifs abrités du vent, terres profondes et fraîches.',
      scientificNote: 'Vivace herbacée à racines tubéreuses longévives ; sécrétion de nectar extrafloral attirant les fourmis protectrices.',
      note: 'Mille replis parfumés de mémoire lente.',
    },
    1024: {
      name: 'Muguet des Bois',
      floweringPeriod: 'Avril — Mai',
      habitat: 'Hêtraies et chênaies fraîches, tapis de feuilles mortes en demi-ombre.',
      scientificNote: 'Géophyte rhizomateux formant de vastes colonies clonales ; grappe unilatérale de clochettes campanulées parfumées.',
      note: 'Clochettes blanches porteuses de sérénité.',
    },
    2048: {
      name: 'Fleur Éternelle',
      floweringPeriod: 'Éclosion rare (cycle complet)',
      habitat: 'Cœur du jardin intérieur, entre patience, silence et mémoire.',
      scientificNote: 'Spécimen symbolique synthétisant onze générations florales pressées sur papier crème d’archives.',
      note: "L'éclosion parfaite — le jardin se souvient de tout.",
    },
  },
  gardens: {
    'jardin-matinal': {
      name: 'Jardin Matinal',
      subtitle: 'Classique · 2 graines douces',
      description: 'Le rythme originel du jardin : deux pousses de départ et une progression sereine.',
    },
    'serre-alpine': {
      name: 'Serre Alpine',
      subtitle: 'Altitude · Pousses de 4 fréquentes',
      description: 'Sous verre clair, les graines de 4 apparaissent plus souvent pour atteindre les hauts sommets.',
    },
    'jardin-nocturne': {
      name: 'Jardin Nocturne',
      subtitle: 'Brume · Départ à 3 fleurs',
      description: 'Une clairière du soir débutant avec trois spécimens déjà éclos (2, 4 et 8).',
    },
    'defi-du-jour': {
      name: 'Défi du Jour',
      subtitle: 'Quotidien · Graine partagée',
      description: 'Une configuration quotidienne identique pour tout le monde avec objectif précis.',
    },
  },
  dailyTitles: {
    'Rosée du Matin': 'Rosée du Matin',
    'Brise des Cimes': 'Brise des Cimes',
    'Floraison Calme': 'Floraison Calme',
  },
  achievements: {
    'premiere-pousse': {
      title: 'Première Pousse',
      description: 'Effectuer un premier assemblage sur le plateau.',
    },
    'collectionneur-5': {
      title: 'Herbier Naissant',
      description: 'Récolter 5 espèces différentes dans l’herbier.',
    },
    'herbier-complet': {
      title: 'Maître Botaniste',
      description: 'Récolter les 11 espèces de 2 à 2048.',
    },
    'fleur-2048': {
      title: 'Éclosion Parfaite',
      description: 'Atteindre la cellule 2048 (Fleur Éternelle).',
    },
    'score-5000': {
      title: 'Mémoire Vive',
      description: 'Dépasser 5 000 points en une seule partie.',
    },
    'defi-du-jour': {
      title: 'Gardien du Jour',
      description: 'Compléter un défi quotidien.',
    },
    'explorateur-jardins': {
      title: 'Promeneur Curieux',
      description: 'Explorer les 3 jardins botaniques.',
    },
  },
};

const VN: AppStrings = {
  languageLabel: 'Ngôn ngữ',
  savedLabel: 'Đã lưu',
  localLabel: 'Nội bộ',
  movesShort: 'bước',
  openGardenHubAria: 'Mở sổ tay khu vườn',
  openGardenHubTitle: 'Khu vườn, thử thách & sao lưu (G)',
  openHerbariumAria: 'Mở bộ sưu tập thực vật',
  openHerbariumTitle: 'Bộ sưu tập hoa (H)',
  muteAria: 'Tắt âm thanh',
  unmuteAria: 'Bật âm thanh',
  muteTitle: 'Tắt âm thanh (M)',
  unmuteTitle: 'Bật âm thanh (M)',
  restartAria: 'Chơi lại từ đầu',
  restartTitle: 'Chơi lại (R)',
  scoreCurrent: 'Hiện tại',
  scoreBest: 'Kỷ lục',
  boardAria: 'Bàn cờ 4 nhân 4',
  winTitle: 'Chúc mừng',
  winSubtitle: 'Khu vườn đã nở rộ đến độ viên mãn nhất.',
  gameOverTitle: 'Hết chu kỳ',
  gameOverSubtitle: 'Mỗi con số rồi cũng tìm thấy sự an yên của riêng mình.',
  continueBtn: 'Chơi tiếp ✦',
  restartBtn: 'Chơi lại',
  newSpecimenPrefix: 'Loài hoa mới ·',
  herbariumSummary: (u, t) => `Thực vật · ${u} / ${t}`,
  achievementsSummary: (u, t) => `Thành tựu · ${u} / ${t}`,
  footerQuote: '« Khu vườn lưu giữ từng bước chân, từng hơi thở nhẹ nhàng. »',
  hintArrows: '⟵ Phím mũi tên',
  hintAutoSave: 'Tự động lưu',
  hintSwipe: 'Vuốt để trượt ⟶',
  dailySuccessToast: (streak) => `Hoàn thành thử thách ngày · Chuỗi ${streak} ngày`,
  achievementToast: (title) => `Mở khóa thành tựu · ${title}`,
  pwaInstallAria: 'Cài đặt ứng dụng',
  pwaInstallTitle: 'Cài đặt ứng dụng',
  iosInstallAria: 'Thêm vào màn hình chính',
  iosInstallTitle: 'Thêm vào màn hình chính',
  iosModalTitle: 'Cài đặt trên iPhone',
  iosStep1Start: '1. Chạm nút',
  iosStep1Share: 'Chia sẻ',
  iosStep1End: 'trong Safari.',
  iosStep2Start: '2. Chọn',
  iosStep2Action: 'Thêm vào MH chính',
  iosConfirm: 'Đã hiểu',
  closeLabel: 'Đóng',
  offlineLabel: 'Chế độ ngoại tuyến · Lưu nội bộ',
  herbarium: {
    titlePrefix: 'Herbier',
    titleAccent: 'thực vật',
    closeAria: 'Đóng bộ sưu tập thực vật',
    collectedCount: (u, t) => `${u} / ${t} loài đã thu thập`,
    backToGrid: 'Quay lại bộ sưu tập',
    prevAria: 'Loài trước',
    nextAria: 'Loài tiếp theo',
    cellLabel: (v) => `Ô số ${v}`,
    hiddenSpecies: 'Loài chưa mở khóa',
    lockedTitle: 'Chờ khám phá trên bàn cờ',
    lockedDetailTitle: 'Mẫu vật chưa thu thập',
    lockedDetailSubtitle: (v) => `Ghép đến ô số ${v} trên bàn cờ`,
    lockedSpotlightHint: (v) => `Hợp nhất các số đến ${v} để ép khô loài hoa này.`,
    lockedFullHint: (h, v) =>
      `Ghép hai ô số ${h} trên bàn cờ để đạt ${v}, mở khóa tranh minh họa, môi trường sống và thông tin khoa học của loài hoa này.`,
    openDetailBtn: 'Chi tiết →',
    labelCollection: 'Bộ sưu tập',
    labelRegion: 'Vùng địa lý',
    labelFlowering: 'Mùa nở hoa',
    labelHabitat: 'Môi trường sống',
    labelScientificNote: 'Ghi chú khoa học',
    filterThemeLabel: 'Chủ đề',
    filterThemeAll: 'Tất cả chủ đề',
    filterSeasonLabel: 'Mùa',
    filterSeasonAll: 'Tất cả các mùa',
    filterRegionLabel: 'Khu vực',
    filterRegionAll: 'Tất cả khu vực',
    filteredCount: (s, t) => `Hiển thị ${s} / ${t} loài`,
    showAllBtn: 'Hiện tất cả',
    emptyFilterMessage: 'Không có loài hoa nào khớp với bộ lọc hiện tại.',
    resetFiltersBtn: 'Đặt lại bộ lọc',
    discoverLabel: 'Chưa mở khóa',
  },
  gardenHub: {
    titlePrefix: 'Sổ tay',
    titleAccent: 'Khu',
    titleSuffix: 'Vườn',
    subtitle: 'Khu vườn · Thử thách · Lưu trữ JSON',
    closeAria: 'Đóng sổ tay khu vườn',
    tabsAria: 'Các mục trong sổ tay',
    tabGardens: 'Khu vườn',
    tabDaily: 'Thử thách & Thành tựu',
    tabBackup: 'Sao lưu',
    activeBtn: 'Đang chơi',
    playGardenBtn: 'Vào vườn',
    bestLabel: 'Kỷ lục',
    fourChanceLabel: 'Tỉ lệ mầm 4',
    dailyHeader: (d) => `Thử thách ngày · ${d}`,
    dailyCompleted: 'Đã hoàn thành ✓',
    dailyPending: 'Đang chờ',
    dailyTargetTile: 'Ô mục tiêu',
    dailyTargetScore: 'Điểm mục tiêu',
    dailyMoveLimit: 'Giới hạn bước',
    dailyStreak: 'Chuỗi ngày',
    dailyStreakValue: (d) => `${d} ngày`,
    playDailyBtn: 'Chơi thử thách hôm nay',
    achievementsHeading: 'Thành tựu thực vật học',
    unlockedLabel: 'Đã mở',
    lockedLabel: 'Chưa mở',
    backupIntro:
      'Xuất toàn bộ dữ liệu (bàn cờ hiện tại, bộ sưu tập hoa, kỷ lục từng vườn, chuỗi thử thách và thành tựu) để chuyển sang thiết bị khác.',
    backupStats: (s, ts, a, ta, r) =>
      `${s} / ${ts} loài · ${a} / ${ta} thành tựu · ${r} kỷ lục`,
    exportHeading: 'Xuất dữ liệu lưu game',
    exportDownloadBtn: 'Tải file (.json)',
    exportCopyBtn: 'Sao chép JSON',
    copiedBtn: 'Đã sao chép',
    copySuccess: 'Đã sao chép bản lưu JSON vào bộ nhớ tạm.',
    copyFallbackError: 'Không thể tự động sao chép — hãy dùng Tải file (.json).',
    importHeading: 'Nhập dữ liệu đã lưu',
    importChooseFileBtn: 'Chọn tệp .json',
    importPasteToggle: 'Dán mã JSON',
    importPasteHide: 'Ẩn ô dán',
    importTextareaLabel: 'Nội dung bản lưu JSON:',
    importRestoreBtn: 'Khôi phục dữ liệu',
    importSuccess: 'Đã khôi phục dữ liệu thành công.',
    importReadError: 'Không thể đọc tệp này.',
  },
  importErrors: {
    empty: 'Tệp sao lưu trống.',
    invalidJson: 'Định dạng JSON không hợp lệ.',
    wrongApp: 'Tệp này không phải bản lưu hợp lệ của Le Jardin de Nombres (v1).',
    corruptedGrid: 'Trạng thái bàn cờ bị hỏng hoặc không hợp lệ.',
  },
  seasons: {
    Printemps: 'Mùa xuân',
    Été: 'Mùa hạ',
    Automne: 'Mùa thu',
    'Toute saison': 'Quanh năm',
  },
  regions: {
    'Sous-bois européens': 'Rừng thưa châu Âu',
    'Prairies tempérées': 'Thảo nguyên ôn đới',
    'Jardins côtiers': 'Vườn ven biển',
    'Montagnes alpines': 'Vùng núi Alpine',
  },
  themes: {
    'Flore des sous-bois': 'Hệ thực vật dưới tán rừng',
    'Fleurs de prairie': 'Hoa đồng nội',
    'Rêves nocturnes': 'Giấc mộng đêm',
  },
  specimens: {
    2: {
      name: 'Hạt Rêu Xanh',
      floweringPeriod: 'Quanh năm (phát tán bào tử vào mùa xuân)',
      habitat: 'Đá ẩm, vỏ cây phủ rêu và ven rừng râm mát có độ ẩm ổn định.',
      scientificNote: 'Thực vật không mạch giữ sương sớm nhờ lực mao dẫn qua lá; loài tiên phong tạo mùn cho đất rừng.',
      note: 'Hơi thở xanh đầu tiên dưới giọt sương mai.',
    },
    4: {
      name: 'Nụ Cúc Dại',
      floweringPeriod: 'Tháng 3 — Tháng 11',
      habitat: 'Bãi cỏ thấp, trảng cỏ đầy nắng và đất thịt thoát nước tốt.',
      scientificNote: 'Cụm hoa hướng sáng có các cánh tia trắng khép lại vào buổi tối (vận động ngủ) để bảo vệ nhị vàng.',
      note: 'Một vầng nắng nhỏ khép mình giữa thảm cỏ êm.',
    },
    8: {
      name: 'Nhánh Bạc Hà',
      floweringPeriod: 'Tháng 7 — Tháng 9',
      habitat: 'Bờ suối mát, vườn thảo mộc khuất gió và đất giàu mùn.',
      scientificNote: 'Thân vuông giàu tinh dầu carvone thơm dịu; lan rộng nhanh bằng thân bò ngầm dưới mặt đất.',
      note: 'Chiếc lá thanh mát hái vội bên lối mòn.',
    },
    16: {
      name: 'Cánh Thạch Nam',
      floweringPeriod: 'Tháng 8 — Tháng 10',
      habitat: 'Vùng đất chua, triền đá granite nhiều gió và đầm lầy vùng cao.',
      scientificNote: 'Cây bụi nhỏ thường xanh với lá vảy xếp lợp sát nhau, thích nghi tốt trên đất nghèo dinh dưỡng.',
      note: 'Sắc tím dịu ép khô giữa hai trang giấy.',
    },
    32: {
      name: 'Tầm Xuân Dại',
      floweringPeriod: 'Tháng 5 — Tháng 6',
      habitat: 'Hàng rào đồng quê, sườn đá vôi và ven rừng nhiều ánh sáng.',
      scientificNote: 'Hoa năm cánh hồng phớt cho quả tầm xuân vào mùa thu, rất giàu vitamin C và carotenoid.',
      note: 'Nét rạng rỡ e ấp nơi hàng rào mùa hạ.',
    },
    64: {
      name: 'Hoa Anh Túc Đỏ',
      floweringPeriod: 'Tháng 5 — Tháng 8',
      habitat: 'Cánh đồng đất vôi, bãi hoang ngập nắng và lớp đất mới xới.',
      scientificNote: 'Cánh hoa mỏng nhàu trong nụ, giàu sắc tố anthocyanin; quả nang mở lỗ rắc hạt theo gió.',
      note: 'Ngọn lửa mỏng manh khiêu vũ trong gió chiều.',
    },
    128: {
      name: 'Hoa Sen Cạn Vàng',
      floweringPeriod: 'Tháng 6 — Tháng 10',
      habitat: 'Sân hiên ấm áp, bờ tường đá đầy nắng và vùng duyên hải ôn hòa.',
      scientificNote: 'Lá hình khiên chống thấm nước theo hiệu ứng lá sen; hoa đối xứng hai bên có cựa mật dài.',
      note: 'Đóa hoa rực rỡ lưu giữ hơi ấm ban ngày.',
    },
    256: {
      name: 'Hướng Dương Đêm',
      floweringPeriod: 'Tháng 7 — Tháng 10',
      habitat: 'Đồng bằng thoáng đãng, đất sâu màu mỡ và khu vườn hướng nam.',
      scientificNote: 'Cụm hoa xếp hạt theo xoắn ốc Fibonacci (34/55) giúp tối ưu mật độ hạt bế ở tâm hoa.',
      note: 'Ánh vàng trong đêm canh giữ khu vườn say ngủ.',
    },
    512: {
      name: 'Mẫu Đơn Cổ',
      floweringPeriod: 'Tháng 5 — Tháng 6',
      habitat: 'Khóm hoa khuất gió, đất sâu giàu ẩm và mát mẻ.',
      scientificNote: 'Cây thân thảo lâu năm có rễ củ bền bỉ; tiết mật ngoài hoa thu hút kiến bảo vệ nụ.',
      note: 'Nghìn lớp cánh thơm lưu ký ức chậm rãi.',
    },
    1024: {
      name: 'Linh Lan Rừng',
      floweringPeriod: 'Tháng 4 — Tháng 5',
      habitat: 'Rừng sồi và rừng dẻ mát, thảm lá mục dưới bóng râm nhẹ.',
      scientificNote: 'Cây thân rễ mọc thành từng vạt lớn; chùm chuông trắng rủ một bên tỏa hương thanh khiết.',
      note: 'Những chiếc chuông trắng mang lại bình yên.',
    },
    2048: {
      name: 'Đóa Hoa Vĩnh Cửu',
      floweringPeriod: 'Khai hoa hiếm gặp (trọn chu kỳ)',
      habitat: 'Trung tâm khu vườn nội tâm, nơi hội tụ kiên nhẫn, tĩnh lặng và ký ức.',
      scientificNote: 'Mẫu vật biểu tượng kết tinh mười một thế hệ hoa được ép lưu trên giấy kem cổ điển.',
      note: 'Khoảnh khắc nở rộ trọn vẹn — khu vườn ghi nhớ mọi điều.',
    },
  },
  gardens: {
    'jardin-matinal': {
      name: 'Vườn Ban Mai',
      subtitle: 'Cổ điển · 2 mầm nhẹ nhàng',
      description: 'Nhịp điệu nguyên bản của khu vườn: khởi đầu với hai mầm non và tiến bước thư thái.',
    },
    'serre-alpine': {
      name: 'Nhà Kính Alpine',
      subtitle: 'Vùng cao · Mầm 4 xuất hiện nhiều',
      description: 'Dưới mái kính trong suốt, ô số 4 nảy mầm thường xuyên hơn để sớm chạm tới đỉnh cao.',
    },
    'jardin-nocturne': {
      name: 'Vườn Đêm Sương',
      subtitle: 'Màn sương · Khởi đầu 3 loài hoa',
      description: 'Khoảng rừng lúc chiều tà mở màn với ba loài hoa đã hé nở sẵn (2, 4 và 8).',
    },
    'defi-du-jour': {
      name: 'Thử Thách Ngày',
      subtitle: 'Hằng ngày · Bàn cờ chung',
      description: 'Cùng một bàn cờ khởi đầu mỗi ngày cho mọi người với mục tiêu rõ ràng.',
    },
  },
  dailyTitles: {
    'Rosée du Matin': 'Sương Sớm Ban Mai',
    'Brise des Cimes': 'Gió Đỉnh Núi Cao',
    'Floraison Calme': 'Mùa Hoa Tĩnh Lặng',
  },
  achievements: {
    'premiere-pousse': {
      title: 'Mầm Xanh Đầu Tiên',
      description: 'Thực hiện lần hợp nhất đầu tiên trên bàn cờ.',
    },
    'collectionneur-5': {
      title: 'Tập Thảo Mộc Non',
      description: 'Thu thập 5 loài hoa khác nhau vào bộ sưu tập.',
    },
    'herbier-complet': {
      title: 'Bậc Thầy Thực Vật',
      description: 'Sưu tầm đủ cả 11 loài hoa từ 2 đến 2048.',
    },
    'fleur-2048': {
      title: 'Nở Rộ Hoàn Mỹ',
      description: 'Đạt tới ô số 2048 (Đóa Hoa Vĩnh Cửu).',
    },
    'score-5000': {
      title: 'Ký Ức Sống Động',
      description: 'Vượt mốc 5.000 điểm trong một ván chơi.',
    },
    'defi-du-jour': {
      title: 'Người Gác Vườn Ngày',
      description: 'Hoàn thành một thử thách hằng ngày.',
    },
    'explorateur-jardins': {
      title: 'Người Dạo Vườn Tò Mò',
      description: 'Khám phá cả 3 khu vườn thực vật.',
    },
  },
};

const RU: AppStrings = {
  languageLabel: 'Язык',
  savedLabel: 'Сохранено',
  localLabel: 'Локально',
  movesShort: 'ходов',
  openGardenHubAria: 'Открыть дневник сада',
  openGardenHubTitle: 'Сады, испытания и копии (G)',
  openHerbariumAria: 'Открыть цифровой гербарий',
  openHerbariumTitle: 'Гербарий (H)',
  muteAria: 'Выключить звук',
  unmuteAria: 'Включить звук',
  muteTitle: 'Выключить звук (M)',
  unmuteTitle: 'Включить звук (M)',
  restartAria: 'Начать заново',
  restartTitle: 'Начать заново (R)',
  scoreCurrent: 'Счёт',
  scoreBest: 'Рекорд',
  boardAria: 'Игровое поле 4 на 4',
  winTitle: 'Поздравляем',
  winSubtitle: 'Сад достиг своего полного расцвета.',
  gameOverTitle: 'Конец цикла',
  gameOverSubtitle: 'Каждое число однажды обретает покой.',
  continueBtn: 'Продолжить ✦',
  restartBtn: 'Начать заново',
  newSpecimenPrefix: 'Новый вид ·',
  herbariumSummary: (u, t) => `Гербарий · ${u} / ${t}`,
  achievementsSummary: (u, t) => `Достижения · ${u} / ${t}`,
  footerQuote: '« Сад, который помнит каждый шаг и каждое дыхание. »',
  hintArrows: '⟵ Стрелки',
  hintAutoSave: 'Автосохранение',
  hintSwipe: 'Свайп ⟶',
  dailySuccessToast: (streak) => `Дневной вызов пройден · Серия ${streak} дн.`,
  achievementToast: (title) => `Достижение · ${title}`,
  pwaInstallAria: 'Установить приложение',
  pwaInstallTitle: 'Установить приложение',
  iosInstallAria: 'Добавить на экран «Домой»',
  iosInstallTitle: 'Добавить на экран «Домой»',
  iosModalTitle: 'Установка на iPhone',
  iosStep1Start: '1. Нажмите кнопку',
  iosStep1Share: 'Поделиться',
  iosStep1End: 'в Safari.',
  iosStep2Start: '2. Выберите',
  iosStep2Action: 'На экран «Домой»',
  iosConfirm: 'Понятно',
  closeLabel: 'Закрыть',
  offlineLabel: 'Офлайн-режим · Локальный архив',
  herbarium: {
    titlePrefix: 'Цифровой',
    titleAccent: 'гербарий',
    closeAria: 'Закрыть гербарий',
    collectedCount: (u, t) => `Собрано образцов: ${u} / ${t}`,
    backToGrid: 'Назад в гербарий',
    prevAria: 'Предыдущий вид',
    nextAria: 'Следующий вид',
    cellLabel: (v) => `Клетка ${v}`,
    hiddenSpecies: 'Скрытый вид',
    lockedTitle: 'Откроется на игровом поле',
    lockedDetailTitle: 'Образец не собран',
    lockedDetailSubtitle: (v) => `Соберите клетку ${v} на поле`,
    lockedSpotlightHint: (v) => `Объединяйте числа до ${v}, чтобы засушить этот цветок.`,
    lockedFullHint: (h, v) =>
      `Соедините две клетки ${h} на поле, чтобы получить ${v} и открыть ботаническую иллюстрацию, среду обитания и научную заметку.`,
    openDetailBtn: 'Карточка →',
    labelCollection: 'Коллекция',
    labelRegion: 'Регион',
    labelFlowering: 'Цветение',
    labelHabitat: 'Среда обитания',
    labelScientificNote: 'Научная заметка',
    filterThemeLabel: 'Тема',
    filterThemeAll: 'Все темы',
    filterSeasonLabel: 'Сезон',
    filterSeasonAll: 'Все сезоны',
    filterRegionLabel: 'Регион',
    filterRegionAll: 'Все регионы',
    filteredCount: (s, t) => `Показано видов: ${s} / ${t}`,
    showAllBtn: 'Показать все',
    emptyFilterMessage: 'Нет видов, соответствующих выбранным фильтрам.',
    resetFiltersBtn: 'Сбросить фильтры',
    discoverLabel: 'Не открыто',
  },
  gardenHub: {
    titlePrefix: 'Дневник',
    titleAccent: '',
    titleSuffix: 'Сада',
    subtitle: 'Участки · Испытания · Архив JSON',
    closeAria: 'Закрыть дневник сада',
    tabsAria: 'Разделы дневника',
    tabGardens: 'Сады',
    tabDaily: 'Вызов и успехи',
    tabBackup: 'Резерв',
    activeBtn: 'Активен',
    playGardenBtn: 'Выбрать',
    bestLabel: 'Рекорд',
    fourChanceLabel: 'Шанс «4»',
    dailyHeader: (d) => `Испытание дня · ${d}`,
    dailyCompleted: 'Пройдено ✓',
    dailyPending: 'В ожидании',
    dailyTargetTile: 'Цель (клетка)',
    dailyTargetScore: 'Цель (очки)',
    dailyMoveLimit: 'Лимит ходов',
    dailyStreak: 'Серия',
    dailyStreakValue: (d) => `${d} дн.`,
    playDailyBtn: 'Играть в испытание дня',
    achievementsHeading: 'Ботанические достижения',
    unlockedLabel: 'Открыто',
    lockedLabel: 'Закрыто',
    backupIntro:
      'Экспортируйте полный архив (текущее поле, гербарий, рекорды садов, серию испытаний дня и достижения), чтобы перенести прогресс на другое устройство.',
    backupStats: (s, ts, a, ta, r) =>
      `${s} / ${ts} видов · ${a} / ${ta} достижений · ${r} рекордов`,
    exportHeading: 'Экспорт сохранения',
    exportDownloadBtn: 'Скачать (.json)',
    exportCopyBtn: 'Копировать JSON',
    copiedBtn: 'Скопировано',
    copySuccess: 'JSON-архив скопирован в буфер обмена.',
    copyFallbackError: 'Автокопирование недоступно — нажмите «Скачать (.json)».',
    importHeading: 'Импорт сохранения',
    importChooseFileBtn: 'Выбрать файл .json',
    importPasteToggle: 'Вставить JSON',
    importPasteHide: 'Скрыть поле',
    importTextareaLabel: 'Содержимое JSON-архива:',
    importRestoreBtn: 'Восстановить архив',
    importSuccess: 'Сохранение успешно восстановлено.',
    importReadError: 'Не удалось прочитать этот файл.',
  },
  importErrors: {
    empty: 'Файл сохранения пуст.',
    invalidJson: 'Неверный формат JSON.',
    wrongApp: 'Этот файл не является архивом Le Jardin de Nombres (v1).',
    corruptedGrid: 'Состояние игрового поля повреждено или некорректно.',
  },
  seasons: {
    Printemps: 'Весна',
    Été: 'Лето',
    Automne: 'Осень',
    'Toute saison': 'Круглый год',
  },
  regions: {
    'Sous-bois européens': 'Европейские леса',
    'Prairies tempérées': 'Умеренные луга',
    'Jardins côtiers': 'Прибрежные сады',
    'Montagnes alpines': 'Альпийские горы',
  },
  themes: {
    'Flore des sous-bois': 'Лесная флора',
    'Fleurs de prairie': 'Луговые цветы',
    'Rêves nocturnes': 'Ночные грёзы',
  },
  specimens: {
    2: {
      name: 'Росток Мха',
      floweringPeriod: 'Круглый год (весеннее спороношение)',
      habitat: 'Влажные камни, мшистая кора и тенистые лесные опушки с постоянной влажностью.',
      scientificNote: 'Несосудистое растение, удерживающее утреннюю влагу капиллярным путём; пионер лесных почв.',
      note: 'Первое зелёное дыхание под утренней росой.',
    },
    4: {
      name: 'Бутон Маргаритки',
      floweringPeriod: 'Март — Ноябрь',
      habitat: 'Низкие лужайки, солнечные поляны и хорошо дренированные суглинки.',
      scientificNote: 'Гелиотропное соцветие, белые язычки которого закрываются вечером (никтинастия), защищая сердцевину.',
      note: 'Маленькое солнце, свернувшееся в тихой траве.',
    },
    8: {
      name: 'Веточка Мяты',
      floweringPeriod: 'Июль — Сентябрь',
      habitat: 'Прохладные берега, укрытые сады и богатые гумусом почвы.',
      scientificNote: 'Четырёхгранный ароматный стебель с высоким содержанием карвона; быстро разрастается подземными столонами.',
      note: 'Свежий лист, сорванный у края тропинки.',
    },
    16: {
      name: 'Лепесток Вереска',
      floweringPeriod: 'Август — Октябрь',
      habitat: 'Кислые пустоши, ветреные гранитные склоны и горные торфяники.',
      scientificNote: 'Вечнозелёный кустарничек с черепитчатыми чешуевидными листьями, приспособленный к бедным кремнистым почвам.',
      note: 'Сиреневая нежность, засушенная между страниц.',
    },
    32: {
      name: 'Дикий Шиповник',
      floweringPeriod: 'Май — Июнь',
      habitat: 'Полевые живые изгороди, известняковые склоны и светлые опушки.',
      scientificNote: 'Пятилепестковый розовый венчик, сменяющийся осенним плодом, богатым аскорбиновой кислотой и каротиноидами.',
      note: 'Робкое сияние летних изгородей.',
    },
    64: {
      name: 'Красный Мак',
      floweringPeriod: 'Май — Август',
      habitat: 'Известняковые поля, солнечные пустыри и свежевспаханные почвы.',
      scientificNote: 'Смятые в бутоне лепестки богаты антоцианами; коробочка рассеивает семена по ветру через поры.',
      note: 'Лёгкое пламя, танцующее на полуденном ветру.',
    },
    128: {
      name: 'Золотая Настурция',
      floweringPeriod: 'Июнь — Октябрь',
      habitat: 'Тёплые террасы, солнечные стены и мягкие приморские сады.',
      scientificNote: 'Щитовидные водоотталкивающие листья с эффектом лотоса; зигоморфный цветок с длинным нектарным шпорцем.',
      note: 'Яркий венчик, хранящий тепло уходящего дня.',
    },
    256: {
      name: 'Ночной Подсолнух',
      floweringPeriod: 'Июль — Октябрь',
      habitat: 'Открытые равнины, глубокие почвы и южные сады.',
      scientificNote: 'Соцветие со спиралями Фибоначчи (34/55), оптимизирующими плотность семянок в корзинке.',
      note: 'Ночное золото на страже спящего сада.',
    },
    512: {
      name: 'Старинный Пион',
      floweringPeriod: 'Май — Июнь',
      habitat: 'Защищённые от ветра цветники, глубокие прохладные почвы.',
      scientificNote: 'Травянистый многолетник с долговечными клубневидными корнями; внецветковый нектар привлекает защитных муравьёв.',
      note: 'Тысяча ароматных складок неспешной памяти.',
    },
    1024: {
      name: 'Лесной Ландыш',
      floweringPeriod: 'Апрель — Май',
      habitat: 'Прохладные буковые и дубовые рощи, лесная подстилка в полутени.',
      scientificNote: 'Корневищный геофит, образующий крупные клональные колонии; односторонняя кисть душистых колокольчиков.',
      note: 'Белые колокольчики, дарящие тихую ясность.',
    },
    2048: {
      name: 'Вечный Цветок',
      floweringPeriod: 'Редкое цветение (полный цикл)',
      habitat: 'Сердце внутреннего сада — между терпением, тишиной и памятью.',
      scientificNote: 'Символический образец, объединяющий одиннадцать поколений цветов на архивной кремовой бумаге.',
      note: 'Совершенное цветение — сад помнит всё.',
    },
  },
  gardens: {
    'jardin-matinal': {
      name: 'Утренний Сад',
      subtitle: 'Классика · 2 мягких ростка',
      description: 'Изначальный ритм сада: два стартовых побега и спокойное развитие.',
    },
    'serre-alpine': {
      name: 'Альпийская Оранжерея',
      subtitle: 'Высота · Частые ростки «4»',
      description: 'Под прозрачным стеклом клетки «4» появляются чаще, ускоряя путь к вершинам.',
    },
    'jardin-nocturne': {
      name: 'Ночной Сад',
      subtitle: 'Туман · Старт с 3 цветов',
      description: 'Вечерняя поляна, начинающаяся сразу с трёх распустившихся видов (2, 4 и 8).',
    },
    'defi-du-jour': {
      name: 'Испытание Дня',
      subtitle: 'Ежедневно · Общий старт',
      description: 'Единая ежедневная раскладка для всех игроков с конкретной целью.',
    },
  },
  dailyTitles: {
    'Rosée du Matin': 'Утренняя Роса',
    'Brise des Cimes': 'Горный Бриз',
    'Floraison Calme': 'Тихое Цветение',
  },
  achievements: {
    'premiere-pousse': {
      title: 'Первый Росток',
      description: 'Совершить первое слияние на игровом поле.',
    },
    'collectionneur-5': {
      title: 'Растущий Гербарий',
      description: 'Собрать 5 разных видов в гербарии.',
    },
    'herbier-complet': {
      title: 'Мастер Ботаники',
      description: 'Собрать все 11 видов от 2 до 2048.',
    },
    'fleur-2048': {
      title: 'Идеальный Расцвет',
      description: 'Достичь клетки 2048 (Вечный Цветок).',
    },
    'score-5000': {
      title: 'Живая Память',
      description: 'Превысить 5 000 очков за одну партию.',
    },
    'defi-du-jour': {
      title: 'Хранитель Дня',
      description: 'Завершить ежедневное испытание.',
    },
    'explorateur-jardins': {
      title: 'Любознательный Гуляка',
      description: 'Посетить все 3 ботанических сада.',
    },
  },
};

const EN: AppStrings = {
  languageLabel: 'Language',
  savedLabel: 'Saved',
  localLabel: 'Local',
  movesShort: 'moves',
  openGardenHubAria: 'Open garden journal',
  openGardenHubTitle: 'Gardens, challenges & backup (G)',
  openHerbariumAria: 'Open digital herbarium',
  openHerbariumTitle: 'Herbarium (H)',
  muteAria: 'Mute audio',
  unmuteAria: 'Enable audio',
  muteTitle: 'Mute audio (M)',
  unmuteTitle: 'Enable audio (M)',
  restartAria: 'Restart game',
  restartTitle: 'Restart (R)',
  scoreCurrent: 'Current',
  scoreBest: 'Best',
  boardAria: '4 by 4 game board',
  winTitle: 'Congratulations',
  winSubtitle: 'The garden has reached its peak bloom.',
  gameOverTitle: 'End of Cycle',
  gameOverSubtitle: 'Every number finds its peace eventually.',
  continueBtn: 'Continue ✦',
  restartBtn: 'Restart',
  newSpecimenPrefix: 'New specimen ·',
  herbariumSummary: (u, t) => `Herbarium · ${u} / ${t}`,
  achievementsSummary: (u, t) => `Achievements · ${u} / ${t}`,
  footerQuote: '“A garden that remembers every step, every quiet breath.”',
  hintArrows: '⟵ Arrow keys',
  hintAutoSave: 'Auto-save',
  hintSwipe: 'Swipe ⟶',
  dailySuccessToast: (streak) => `Daily challenge cleared · ${streak}d streak`,
  achievementToast: (title) => `Achievement unlocked · ${title}`,
  pwaInstallAria: 'Install application',
  pwaInstallTitle: 'Install application',
  iosInstallAria: 'Add to Home Screen',
  iosInstallTitle: 'Add to Home Screen',
  iosModalTitle: 'Install on iPhone',
  iosStep1Start: '1. Tap the',
  iosStep1Share: 'Share',
  iosStep1End: 'button in Safari.',
  iosStep2Start: '2. Choose',
  iosStep2Action: 'Add to Home Screen',
  iosConfirm: 'Got it',
  closeLabel: 'Close',
  offlineLabel: 'Offline mode · Local archive',
  herbarium: {
    titlePrefix: 'Digital',
    titleAccent: 'herbarium',
    closeAria: 'Close herbarium',
    collectedCount: (u, t) => `${u} / ${t} specimens collected`,
    backToGrid: 'Back to herbarium',
    prevAria: 'Previous species',
    nextAria: 'Next species',
    cellLabel: (v) => `Tile ${v}`,
    hiddenSpecies: 'Hidden species',
    lockedTitle: 'Waiting to bloom on the board',
    lockedDetailTitle: 'Uncollected specimen',
    lockedDetailSubtitle: (v) => `Merge tiles up to ${v} on the board`,
    lockedSpotlightHint: (v) => `Combine tiles up to ${v} to press this flower.`,
    lockedFullHint: (h, v) =>
      `Merge two ${h} tiles on the board to reach ${v} and unlock this species' botanical illustration, natural habitat, and scientific notes.`,
    openDetailBtn: 'Details →',
    labelCollection: 'Collection',
    labelRegion: 'Region',
    labelFlowering: 'Flowering',
    labelHabitat: 'Natural Habitat',
    labelScientificNote: 'Botanical Note',
    filterThemeLabel: 'Theme',
    filterThemeAll: 'All themes',
    filterSeasonLabel: 'Season',
    filterSeasonAll: 'All seasons',
    filterRegionLabel: 'Region',
    filterRegionAll: 'All regions',
    filteredCount: (s, t) => `Showing ${s} / ${t} species`,
    showAllBtn: 'Show all',
    emptyFilterMessage: 'No species match this filter combination.',
    resetFiltersBtn: 'Reset filters',
    discoverLabel: 'Undiscovered',
  },
  gardenHub: {
    titlePrefix: 'Garden',
    titleAccent: '',
    titleSuffix: 'Journal',
    subtitle: 'Gardens · Daily Challenge · JSON Backup',
    closeAria: 'Close garden journal',
    tabsAria: 'Journal sections',
    tabGardens: 'Gardens',
    tabDaily: 'Daily & Awards',
    tabBackup: 'Backup',
    activeBtn: 'Active',
    playGardenBtn: 'Cultivate',
    bestLabel: 'Best',
    fourChanceLabel: '4-tile rate',
    dailyHeader: (d) => `Daily Challenge · ${d}`,
    dailyCompleted: 'Completed ✓',
    dailyPending: 'In progress',
    dailyTargetTile: 'Target tile',
    dailyTargetScore: 'Target score',
    dailyMoveLimit: 'Move limit',
    dailyStreak: 'Streak',
    dailyStreakValue: (d) => `${d} d`,
    playDailyBtn: 'Play Daily Challenge',
    achievementsHeading: 'Botanical Achievements',
    unlockedLabel: 'Unlocked',
    lockedLabel: 'Locked',
    backupIntro:
      'Export your full archive (active board, herbarium specimens, garden best scores, daily streak, and achievements) to move safely between devices.',
    backupStats: (s, ts, a, ta, r) =>
      `${s} / ${ts} species · ${a} / ${ta} achievements · ${r} records`,
    exportHeading: 'Export Save',
    exportDownloadBtn: 'Download (.json)',
    exportCopyBtn: 'Copy JSON',
    copiedBtn: 'Copied',
    copySuccess: 'JSON archive copied to clipboard.',
    copyFallbackError: 'Clipboard unavailable — use Download (.json).',
    importHeading: 'Import Save',
    importChooseFileBtn: 'Choose .json file',
    importPasteToggle: 'Paste JSON',
    importPasteHide: 'Hide text box',
    importTextareaLabel: 'Archive JSON contents:',
    importRestoreBtn: 'Restore archive',
    importSuccess: 'Save archive restored successfully.',
    importReadError: 'Unable to read this file.',
  },
  importErrors: {
    empty: 'Backup file is empty.',
    invalidJson: 'Invalid JSON format.',
    wrongApp: 'This file is not a valid Le Jardin de Nombres (v1) archive.',
    corruptedGrid: 'Board state is corrupted or invalid.',
  },
  seasons: {
    Printemps: 'Spring',
    Été: 'Summer',
    Automne: 'Autumn',
    'Toute saison': 'All-season',
  },
  regions: {
    'Sous-bois européens': 'European Woodlands',
    'Prairies tempérées': 'Temperate Meadows',
    'Jardins côtiers': 'Coastal Gardens',
    'Montagnes alpines': 'Alpine Mountains',
  },
  themes: {
    'Flore des sous-bois': 'Woodland Flora',
    'Fleurs de prairie': 'Meadow Blooms',
    'Rêves nocturnes': 'Nocturnal Dreams',
  },
  specimens: {
    2: {
      name: 'Moss Seed',
      floweringPeriod: 'Year-round (spring sporulation)',
      habitat: 'Damp stones, mossy bark, and shaded forest edges with steady humidity.',
      scientificNote: 'Non-vascular pioneer retaining morning dew via leaf capillarity to enrich early forest soils.',
      note: 'First green breath beneath the morning dew.',
    },
    4: {
      name: 'Daisy Bud',
      floweringPeriod: 'March — November',
      habitat: 'Short lawns, sunlit clearings, and well-drained loamy soils.',
      scientificNote: 'Heliotropic flower head whose white ray florets close at dusk (nyctinasty) to shield the central disc.',
      note: 'A tiny sun folded gently in quiet grass.',
    },
    8: {
      name: 'Mint Sprig',
      floweringPeriod: 'July — September',
      habitat: 'Cool stream banks, sheltered herb beds, and humus-rich soils.',
      scientificNote: 'Square aromatic stem rich in carvone, spreading rapidly through underground stolons.',
      note: 'Cool leaf gathered beside the garden path.',
    },
    16: {
      name: 'Heather Petal',
      floweringPeriod: 'August — October',
      habitat: 'Acidic heathlands, windswept granite slopes, and highland bogs.',
      scientificNote: 'Evergreen subshrub with imbricated scale-like leaves adapted to lean siliceous soils.',
      note: 'Soft mauve pressed between two quiet pages.',
    },
    32: {
      name: 'Wild Eglantine',
      floweringPeriod: 'May — June',
      habitat: 'Country hedgerows, limestone banks, and sunlit woodland borders.',
      scientificNote: 'Five-petaled pink corolla followed by autumn rosehips rich in ascorbic acid and carotenoids.',
      note: 'Shy radiance along the summer hedgerow.',
    },
    64: {
      name: 'Scarlet Poppy',
      floweringPeriod: 'May — August',
      habitat: 'Chalky fields, sunlit meadows, and freshly turned earth.',
      scientificNote: 'Crumpled anthocyanin-rich petals inside the bud; poricidal seed capsule dispersing seeds on the wind.',
      note: 'A gentle flame dancing in the afternoon breeze.',
    },
    128: {
      name: 'Golden Nasturtium',
      floweringPeriod: 'June — October',
      habitat: 'Warm terraces, sunny stone walls, and mild coastal borders.',
      scientificNote: 'Hydrophobic peltate leaves exhibiting the lotus effect; zygomorphic bloom with a long nectar spur.',
      note: 'Vivid corolla holding the warmth of daylight.',
    },
    256: {
      name: 'Night Sunflower',
      floweringPeriod: 'July — October',
      habitat: 'Open plains, deep fertile soils, and south-facing gardens.',
      scientificNote: 'Capitulum arranged in Fibonacci spirals (34/55) optimizing achene packing across the seed head.',
      note: 'Nocturnal gold watching over the sleeping garden.',
    },
    512: {
      name: 'Antique Peony',
      floweringPeriod: 'May — June',
      habitat: 'Wind-sheltered borders with deep, cool, fertile soils.',
      scientificNote: 'Long-lived herbaceous perennial with tuberous roots; extrafloral nectaries recruit protective ants.',
      note: 'A thousand fragrant folds of unhurried memory.',
    },
    1024: {
      name: 'Lily of the Valley',
      floweringPeriod: 'April — May',
      habitat: 'Cool beech and oak groves with rich leaf-litter in dappled shade.',
      scientificNote: 'Rhizomatous geophyte forming broad clonal colonies; one-sided raceme of fragrant nodding bells.',
      note: 'Ivory bells carrying quiet serenity.',
    },
    2048: {
      name: 'Eternal Bloom',
      floweringPeriod: 'Rare bloom (full cycle)',
      habitat: 'Heart of the inner garden — woven from patience, stillness, and memory.',
      scientificNote: 'Symbolic archive specimen uniting eleven floral generations pressed onto archival cream paper.',
      note: 'The perfect bloom — the garden remembers everything.',
    },
  },
  gardens: {
    'jardin-matinal': {
      name: 'Morning Garden',
      subtitle: 'Classic · 2 gentle seeds',
      description: 'The original rhythm of the garden: two starting sprouts and calm progression.',
    },
    'serre-alpine': {
      name: 'Alpine Conservatory',
      subtitle: 'Highland · Frequent 4-tiles',
      description: 'Beneath clear glass, 4-tiles sprout more often to reach high botanical peaks.',
    },
    'jardin-nocturne': {
      name: 'Nocturnal Garden',
      subtitle: 'Mist · Starts with 3 blooms',
      description: 'An evening clearing beginning with three specimens already in bloom (2, 4, and 8).',
    },
    'defi-du-jour': {
      name: 'Daily Challenge',
      subtitle: 'Daily · Shared seed',
      description: 'An identical daily starting board for everyone with a clear botanical target.',
    },
  },
  dailyTitles: {
    'Rosée du Matin': 'Morning Dew',
    'Brise des Cimes': 'Summit Breeze',
    'Floraison Calme': 'Quiet Bloom',
  },
  achievements: {
    'premiere-pousse': {
      title: 'First Sprout',
      description: 'Complete your first merge on the board.',
    },
    'collectionneur-5': {
      title: 'Budding Herbarium',
      description: 'Collect 5 distinct species in the herbarium.',
    },
    'herbier-complet': {
      title: 'Master Botanist',
      description: 'Collect all 11 species from 2 to 2048.',
    },
    'fleur-2048': {
      title: 'Perfect Bloom',
      description: 'Reach the 2048 tile (Eternal Bloom).',
    },
    'score-5000': {
      title: 'Living Memory',
      description: 'Surpass 5,000 points in a single run.',
    },
    'defi-du-jour': {
      title: 'Daily Keeper',
      description: 'Complete a Daily Challenge.',
    },
    'explorateur-jardins': {
      title: 'Curious Wanderer',
      description: 'Explore all 3 botanical gardens.',
    },
  },
};

export const TRANSLATIONS: Record<Locale, AppStrings> = {
  fr: FR,
  vn: VN,
  ru: RU,
  en: EN,
};

export function getStrings(locale: Locale): AppStrings {
  return TRANSLATIONS[locale] ?? TRANSLATIONS.fr;
}
