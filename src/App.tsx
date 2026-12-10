import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Flower2, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { GameBoard } from './components/GameBoard';
import { GardenHubModal, type GardenHubTab } from './components/GardenHubModal';
import { HerbariumModal } from './components/HerbariumModal';
import { OfflineIndicator, PWAInstallButton } from './components/PWAControls';
import { ScoreCards } from './components/ScoreCards';
import {
  playGameOverChime,
  playMoveSound,
  playWinFanfare,
} from './game/audio';
import {
  continueAfterWin,
  moveBoard,
  parseSavedState,
  SAVE_KEY,
  serializeState,
  shouldShowOverlay,
} from './game/engine';
import {
  ACHIEVEMENTS,
  ACHIEVEMENTS_KEY,
  createGardenInitialState,
  DAILY_KEY,
  evaluateAchievements,
  GARDEN_BESTS_KEY,
  GARDEN_ID_KEY,
  GARDENS,
  getDailyChallenge,
  getLocalDateKey,
  isDailyChallengeSatisfied,
  parseDailyProgress,
  VISITED_GARDENS_KEY,
  type DailyProgress,
} from './game/gardens';
import {
  getSpecimenByValue,
  HERBARIUM_KEY,
  mergeUnlockedValues,
  parseHerbarium,
  serializeHerbarium,
  SPECIMENS,
} from './game/herbarium';
import {
  getLocaleMeta,
  getStrings,
  LOCALE_KEY,
  parseLocale,
  SUPPORTED_LOCALES,
  type Locale,
} from './game/i18n';
import { createExportBundle, parseImportBundle } from './game/storage';
import type { BoardGrid, Direction, GameState, GardenId } from './game/types';

const MUTE_KEY = 'leJardin_muted_v1';
const VALID_GARDENS = new Set<string>(GARDENS.map((g) => g.id));
const VALID_ACHIEVEMENTS = new Set<string>(ACHIEVEMENTS.map((a) => a.id));

function getGardenSaveKey(gardenId: GardenId, dateKey: string): string {
  if (gardenId === 'defi-du-jour') {
    return `leJardin_daily_board_${dateKey}_v1`;
  }
  return `leJardin_garden_board_${gardenId}_v1`;
}

function getYesterdayDateKey(date: Date = new Date()): string {
  const prev = new Date(date);
  prev.setDate(prev.getDate() - 1);
  return getLocalDateKey(prev);
}

const KEY_TO_DIR: Record<string, Direction> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
  a: 'left',
  A: 'left',
  d: 'right',
  D: 'right',
  w: 'up',
  W: 'up',
  s: 'down',
  S: 'down',
};

function loadInitialLocale(): Locale {
  try {
    return parseLocale(localStorage.getItem(LOCALE_KEY));
  } catch {
    return 'fr';
  }
}

function loadInitialActiveGarden(): GardenId {
  try {
    const raw = localStorage.getItem(GARDEN_ID_KEY);
    if (raw && VALID_GARDENS.has(raw)) {
      return raw as GardenId;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'jardin-matinal';
}

function loadInitialGardenBests(
  fallbackBest: number,
  activeGarden: GardenId,
): Partial<Record<GardenId, number>> {
  const result: Partial<Record<GardenId, number>> = {};
  try {
    const raw = localStorage.getItem(GARDEN_BESTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      for (const [k, v] of Object.entries(parsed)) {
        if (VALID_GARDENS.has(k) && typeof v === 'number' && Number.isInteger(v) && v >= 0) {
          result[k as GardenId] = v;
        }
      }
    }
  } catch {
    // Ignore storage read errors
  }
  if (fallbackBest > (result[activeGarden] ?? 0)) {
    result[activeGarden] = fallbackBest;
  }
  return result;
}

function loadInitialVisitedGardens(activeGarden: GardenId): GardenId[] {
  try {
    const raw = localStorage.getItem(VISITED_GARDENS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const clean = Array.from(
          new Set(
            parsed.filter(
              (id): id is GardenId => typeof id === 'string' && VALID_GARDENS.has(id),
            ),
          ),
        );
        if (!clean.includes(activeGarden)) clean.push(activeGarden);
        return clean;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return [activeGarden];
}

function loadInitialAchievements(): string[] {
  try {
    const raw = localStorage.getItem(ACHIEVEMENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed.filter(
          (id): id is string => typeof id === 'string' && VALID_ACHIEVEMENTS.has(id),
        ),
      ),
    );
  } catch {
    return [];
  }
}

function loadInitialGameState(activeGarden: GardenId, todayKey: string): GameState {
  try {
    const gardenRaw = localStorage.getItem(getGardenSaveKey(activeGarden, todayKey));
    const gardenRestored = parseSavedState(gardenRaw);
    if (gardenRestored) return gardenRestored;

    if (activeGarden !== 'defi-du-jour') {
      const legacyRestored = parseSavedState(localStorage.getItem(SAVE_KEY));
      if (legacyRestored) return legacyRestored;
    }
  } catch {
    // Ignore storage errors and fall back to a fresh board
  }
  return createGardenInitialState(activeGarden, 0, todayKey);
}

function loadInitialMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadInitialHerbarium(initialGrid: BoardGrid): number[] {
  let saved: number[] = [];
  try {
    saved = parseHerbarium(localStorage.getItem(HERBARIUM_KEY));
  } catch {
    // Ignore storage read errors
  }
  const { unlocked, newlyUnlocked } = mergeUnlockedValues(saved, initialGrid);
  if (newlyUnlocked.length > 0) {
    try {
      localStorage.setItem(HERBARIUM_KEY, serializeHerbarium(unlocked));
    } catch {
      // Ignore storage write errors
    }
  }
  return unlocked;
}

type HubNotice =
  | { kind: 'daily'; streak: number; tab: GardenHubTab }
  | { kind: 'achievement'; achievementId: string; tab: GardenHubTab };

export default function App() {
  const todayKey = useMemo(() => getLocalDateKey(), []);
  const dailyChallenge = useMemo(() => getDailyChallenge(todayKey), [todayKey]);

  const [locale, setLocale] = useState<Locale>(loadInitialLocale);
  const t = useMemo(() => getStrings(locale), [locale]);

  const [activeGarden, setActiveGarden] = useState<GardenId>(loadInitialActiveGarden);
  const [gameState, setGameState] = useState<GameState>(() =>
    loadInitialGameState(activeGarden, todayKey),
  );
  const [gardenBests, setGardenBests] = useState<Partial<Record<GardenId, number>>>(() =>
    loadInitialGardenBests(gameState.bestScore, activeGarden),
  );
  const [visitedGardens, setVisitedGardens] = useState<GardenId[]>(() =>
    loadInitialVisitedGardens(activeGarden),
  );
  const [dailyProgress, setDailyProgress] = useState<DailyProgress>(() => {
    try {
      return parseDailyProgress(localStorage.getItem(DAILY_KEY), todayKey);
    } catch {
      return parseDailyProgress(null, todayKey);
    }
  });

  const [unlockedSpecimens, setUnlockedSpecimens] = useState<number[]>(() =>
    loadInitialHerbarium(gameState.grid),
  );
  const unlockedRef = useRef<number[]>(unlockedSpecimens);
  unlockedRef.current = unlockedSpecimens;

  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>(
    loadInitialAchievements,
  );
  const achievementsRef = useRef<string[]>(unlockedAchievements);
  achievementsRef.current = unlockedAchievements;

  const [herbariumOpen, setHerbariumOpen] = useState<boolean>(false);
  const [herbariumFocusValue, setHerbariumFocusValue] = useState<number | null>(
    null,
  );
  const [gardenHubOpen, setGardenHubOpen] = useState<boolean>(false);
  const [gardenHubTab, setGardenHubTab] = useState<GardenHubTab>('gardens');

  const [discoveryNoticeValue, setDiscoveryNoticeValue] = useState<number | null>(null);
  const [hubNotice, setHubNotice] = useState<HubNotice | null>(null);

  const discoveryTimerRef = useRef<number | null>(null);
  const hubTimerRef = useRef<number | null>(null);

  const [muted, setMuted] = useState<boolean>(loadInitialMuted);
  const [recentlySaved, setRecentlySaved] = useState<boolean>(false);
  const saveTimerRef = useRef<number | null>(null);

  const activePreset = useMemo(
    () => GARDENS.find((g) => g.id === activeGarden) ?? GARDENS[0],
    [activeGarden],
  );
  const activeGardenName = t.gardens[activeGarden].name;

  useEffect(() => {
    document.documentElement.lang = getLocaleMeta(locale).htmlLang;
  }, [locale]);

  const handleChangeLocale = useCallback((nextLocale: Locale) => {
    setLocale(nextLocale);
    try {
      localStorage.setItem(LOCALE_KEY, nextLocale);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const persistBoard = useCallback(
    (next: GameState, gardenId: GardenId) => {
      try {
        const serialized = serializeState(next);
        localStorage.setItem(SAVE_KEY, serialized);
        localStorage.setItem(getGardenSaveKey(gardenId, todayKey), serialized);
        setRecentlySaved(true);
        if (saveTimerRef.current !== null) {
          window.clearTimeout(saveTimerRef.current);
        }
        saveTimerRef.current = window.setTimeout(() => {
          setRecentlySaved(false);
        }, 650);
      } catch {
        // Ignore quota / private browsing storage exceptions
      }
    },
    [todayKey],
  );

  const showHubNotice = useCallback((notice: HubNotice) => {
    setHubNotice(notice);
    if (hubTimerRef.current !== null) {
      window.clearTimeout(hubTimerRef.current);
    }
    hubTimerRef.current = window.setTimeout(() => {
      setHubNotice(null);
    }, 3800);
  }, []);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
      if (discoveryTimerRef.current !== null) {
        window.clearTimeout(discoveryTimerRef.current);
      }
      if (hubTimerRef.current !== null) {
        window.clearTimeout(hubTimerRef.current);
      }
    };
  }, []);

  // Sync garden best scores
  useEffect(() => {
    setGardenBests((prev) => {
      const currentBest = prev[activeGarden] ?? 0;
      if (gameState.bestScore <= currentBest) return prev;
      const next = { ...prev, [activeGarden]: gameState.bestScore };
      try {
        localStorage.setItem(GARDEN_BESTS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, [activeGarden, gameState.bestScore]);

  // Unlock herbarium specimens when new tile values appear
  useEffect(() => {
    const { unlocked, newlyUnlocked } = mergeUnlockedValues(
      unlockedRef.current,
      gameState.grid,
    );
    if (newlyUnlocked.length === 0) return;

    unlockedRef.current = unlocked;
    setUnlockedSpecimens(unlocked);
    try {
      localStorage.setItem(HERBARIUM_KEY, serializeHerbarium(unlocked));
    } catch {
      // Ignore storage write errors
    }

    const latestVal = newlyUnlocked[newlyUnlocked.length - 1];
    const spec = getSpecimenByValue(latestVal);
    if (spec) {
      setDiscoveryNoticeValue(spec.value);
      if (discoveryTimerRef.current !== null) {
        window.clearTimeout(discoveryTimerRef.current);
      }
      discoveryTimerRef.current = window.setTimeout(() => {
        setDiscoveryNoticeValue(null);
      }, 3600);
    }
  }, [gameState.grid]);

  // Evaluate Daily Challenge completion & progress
  useEffect(() => {
    if (activeGarden !== 'defi-du-jour') return;
    if (gameState.score === 0 && gameState.moves === 0) return;

    const satisfied = isDailyChallengeSatisfied(gameState, dailyChallenge);
    setDailyProgress((prev) => {
      const nextBestScore = Math.max(prev.bestScore, gameState.score);
      let nextCompleted = prev.completed;
      let nextBestMoves = prev.bestMoves;
      let nextStreak = prev.streak;
      let nextLastDate = prev.lastCompletedDate;
      let justCompletedToday = false;

      if (satisfied) {
        if (!prev.completed) {
          justCompletedToday = true;
          nextCompleted = true;
          const yesterdayKey = getYesterdayDateKey();
          nextStreak = prev.lastCompletedDate === yesterdayKey ? prev.streak + 1 : 1;
          nextLastDate = todayKey;
        }
        nextBestMoves =
          prev.bestMoves === null
            ? gameState.moves
            : Math.min(prev.bestMoves, gameState.moves);
      }

      if (
        nextBestScore === prev.bestScore &&
        nextCompleted === prev.completed &&
        nextBestMoves === prev.bestMoves &&
        nextStreak === prev.streak &&
        nextLastDate === prev.lastCompletedDate
      ) {
        return prev;
      }

      const updated: DailyProgress = {
        dateKey: todayKey,
        completed: nextCompleted,
        bestScore: nextBestScore,
        bestMoves: nextBestMoves,
        streak: nextStreak,
        lastCompletedDate: nextLastDate,
      };
      try {
        localStorage.setItem(DAILY_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      if (justCompletedToday) {
        playWinFanfare(muted);
        showHubNotice({ kind: 'daily', streak: updated.streak, tab: 'daily' });
      }
      return updated;
    });
  }, [
    activeGarden,
    dailyChallenge,
    gameState,
    muted,
    showHubNotice,
    todayKey,
  ]);

  // Evaluate Achievements cleanly in effect
  useEffect(() => {
    const botanicalVisitedCount = visitedGardens.filter(
      (id) => id !== 'defi-du-jour',
    ).length;

    const { achievements, newlyUnlocked } = evaluateAchievements({
      existing: achievementsRef.current,
      state: gameState,
      unlockedSpecimensCount: unlockedSpecimens.length,
      dailyCompleted: dailyProgress.completed,
      visitedGardensCount: botanicalVisitedCount,
    });
    if (newlyUnlocked.length === 0) return;

    achievementsRef.current = achievements;
    setUnlockedAchievements(achievements);
    try {
      localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(achievements));
    } catch {
      // Ignore storage write errors
    }

    const latest = newlyUnlocked[newlyUnlocked.length - 1];
    showHubNotice({ kind: 'achievement', achievementId: latest.id, tab: 'daily' });
  }, [
    dailyProgress.completed,
    gameState,
    showHubNotice,
    unlockedSpecimens.length,
    visitedGardens,
  ]);

  useEffect(() => {
    document.body.dataset.state = gameState.gameOver ? 'gameover' : 'playing';
  }, [gameState.gameOver]);

  const handleMove = useCallback(
    (dir: Direction) => {
      setGameState((prev) => {
        const result = moveBoard(
          prev,
          dir,
          Math.random,
          activePreset.spawnFourChance,
        );
        if (!result.moved) return prev;

        const next = result.state;
        persistBoard(next, activeGarden);

        if (!prev.won && next.won) {
          playWinFanfare(muted);
        } else if (!prev.gameOver && next.gameOver) {
          playGameOverChime(muted);
        } else {
          playMoveSound(next.lastMergedValues, muted);
        }

        return next;
      });
    },
    [activeGarden, activePreset.spawnFourChance, muted, persistBoard],
  );

  const handleRestart = useCallback(() => {
    setGameState((prev) => {
      const bestForGarden = Math.max(
        prev.bestScore,
        gardenBests[activeGarden] ?? 0,
      );
      const fresh = createGardenInitialState(
        activeGarden,
        bestForGarden,
        todayKey,
      );
      persistBoard(fresh, activeGarden);
      return fresh;
    });
  }, [activeGarden, gardenBests, persistBoard, todayKey]);

  const handleContinue = useCallback(() => {
    setGameState((prev) => {
      const next = continueAfterWin(prev);
      persistBoard(next, activeGarden);
      return next;
    });
  }, [activeGarden, persistBoard]);

  const handleSelectGarden = useCallback(
    (nextGardenId: GardenId) => {
      if (nextGardenId === activeGarden) return;

      persistBoard(gameState, activeGarden);

      let nextState: GameState | null = null;
      try {
        nextState = parseSavedState(
          localStorage.getItem(getGardenSaveKey(nextGardenId, todayKey)),
        );
      } catch {
        nextState = null;
      }

      const bestForNext = gardenBests[nextGardenId] ?? 0;
      if (!nextState) {
        nextState = createGardenInitialState(nextGardenId, bestForNext, todayKey);
      } else if (nextState.bestScore < bestForNext) {
        nextState = { ...nextState, bestScore: bestForNext };
      }

      setActiveGarden(nextGardenId);
      setGameState(nextState);
      persistBoard(nextState, nextGardenId);

      try {
        localStorage.setItem(GARDEN_ID_KEY, nextGardenId);
      } catch {
        // Ignore storage write errors
      }

      setVisitedGardens((prev) => {
        if (prev.includes(nextGardenId)) return prev;
        const updated = [...prev, nextGardenId];
        try {
          localStorage.setItem(VISITED_GARDENS_KEY, JSON.stringify(updated));
        } catch {
          // Ignore storage write errors
        }
        return updated;
      });
    },
    [activeGarden, gameState, gardenBests, persistBoard, todayKey],
  );

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(MUTE_KEY, String(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  }, []);

  const handleExportJson = useCallback(() => {
    const bundle = createExportBundle({
      locale,
      activeGarden,
      visitedGardens,
      gardenBests: {
        ...gardenBests,
        [activeGarden]: Math.max(
          gameState.bestScore,
          gardenBests[activeGarden] ?? 0,
        ),
      },
      muted,
      gameState,
      herbarium: unlockedSpecimens,
      achievements: unlockedAchievements,
      daily: dailyProgress,
    });
    return JSON.stringify(bundle, null, 2);
  }, [
    activeGarden,
    dailyProgress,
    gameState,
    gardenBests,
    locale,
    muted,
    unlockedAchievements,
    unlockedSpecimens,
    visitedGardens,
  ]);

  const handleDownloadBackup = useCallback(() => {
    const json = handleExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `le-jardin-de-nombres-${todayKey}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 500);
  }, [handleExportJson, todayKey]);

  const handleImportJson = useCallback(
    (raw: string): { ok: true } | { ok: false; error: string } => {
      const result = parseImportBundle(raw, todayKey, locale);
      if (!result.ok) {
        return result;
      }

      const { data } = result;
      const mergedHerbarium = mergeUnlockedValues(
        data.herbarium,
        data.gameState.grid,
      ).unlocked;

      if (data.locale) {
        setLocale(data.locale);
        try {
          localStorage.setItem(LOCALE_KEY, data.locale);
        } catch {
          // Ignore storage write errors
        }
      }

      setActiveGarden(data.activeGarden);
      setVisitedGardens(data.visitedGardens);
      setGardenBests(data.gardenBests);
      setMuted(data.muted);
      setGameState(data.gameState);
      unlockedRef.current = mergedHerbarium;
      setUnlockedSpecimens(mergedHerbarium);
      achievementsRef.current = data.achievements;
      setUnlockedAchievements(data.achievements);
      setDailyProgress(data.daily);

      try {
        localStorage.setItem(GARDEN_ID_KEY, data.activeGarden);
        localStorage.setItem(
          VISITED_GARDENS_KEY,
          JSON.stringify(data.visitedGardens),
        );
        localStorage.setItem(
          GARDEN_BESTS_KEY,
          JSON.stringify(data.gardenBests),
        );
        localStorage.setItem(MUTE_KEY, String(data.muted));
        localStorage.setItem(HERBARIUM_KEY, serializeHerbarium(mergedHerbarium));
        localStorage.setItem(
          ACHIEVEMENTS_KEY,
          JSON.stringify(data.achievements),
        );
        localStorage.setItem(DAILY_KEY, JSON.stringify(data.daily));
      } catch {
        // Ignore storage write errors
      }
      persistBoard(data.gameState, data.activeGarden);

      return { ok: true };
    },
    [locale, persistBoard, todayKey],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setGardenHubOpen(false);
        setHerbariumFocusValue(null);
        setHerbariumOpen((prev) => !prev);
        return;
      }

      if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        setHerbariumOpen(false);
        setGardenHubTab('gardens');
        setGardenHubOpen((prev) => !prev);
        return;
      }

      if (herbariumOpen || gardenHubOpen) return;

      const dir = KEY_TO_DIR[e.key];
      if (dir) {
        e.preventDefault();
        handleMove(dir);
        return;
      }

      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleRestart();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleMute();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    gardenHubOpen,
    handleMove,
    handleRestart,
    handleToggleMute,
    herbariumOpen,
  ]);

  const overlay = shouldShowOverlay(gameState);
  const discoverySpecimenName =
    discoveryNoticeValue !== null
      ? t.specimens[discoveryNoticeValue]?.name ?? ''
      : '';
  const hubNoticeText =
    hubNotice?.kind === 'daily'
      ? t.dailySuccessToast(hubNotice.streak)
      : hubNotice?.kind === 'achievement'
        ? t.achievementToast(t.achievements[hubNotice.achievementId]?.title ?? '')
        : '';

  return (
    <div className="jardin-atmosphere relative min-h-dvh w-full flex flex-col items-center justify-center px-4 py-6 overflow-x-hidden">
      <main className="jardin-card relative z-10 w-full max-w-[420px] rounded-[40px] max-[400px]:rounded-[28px] p-8 max-[400px]:p-5">
        {/* Header */}
        <header className="mb-6 sm:mb-7">
          <div className="flex justify-between items-start gap-2.5">
            <h1
              lang="fr"
              className="font-editorial text-[1.95rem] max-[400px]:text-[1.5rem] text-[#321E14] leading-none"
            >
              Le Jardin{' '}
              <em className="font-script text-[1.45rem] max-[400px]:text-[1.2rem] text-[#F15F57] not-italic">
                de
              </em>{' '}
              Nombres
            </h1>

            <div className="flex items-center gap-1.5 shrink-0">
              <PWAInstallButton locale={locale} />
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setGardenHubTab('gardens');
                  setGardenHubOpen(true);
                }}
                aria-label={t.openGardenHubAria}
                title={t.openGardenHubTitle}
                data-testid="btn-garden-hub"
                className="w-[40px] h-[40px] bg-[#FAF0DC]/80 border border-[#321E14]/15 rounded-full cursor-pointer flex items-center justify-center text-[#321E14] transition-colors duration-200 hover:bg-[#C3DCCA]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
              >
                <Compass className="w-[16px] h-[16px]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setHerbariumFocusValue(null);
                  setHerbariumOpen(true);
                }}
                aria-label={t.openHerbariumAria}
                title={t.openHerbariumTitle}
                data-testid="btn-herbarium"
                className="w-[40px] h-[40px] bg-[#FAF0DC]/80 border border-[#321E14]/15 rounded-full cursor-pointer flex items-center justify-center text-[#321E14] transition-colors duration-200 hover:bg-[#F5CAD9]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
              >
                <Flower2 className="w-[16px] h-[16px]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleToggleMute();
                }}
                aria-label={muted ? t.unmuteAria : t.muteAria}
                aria-pressed={muted}
                title={muted ? t.unmuteTitle : t.muteTitle}
                className="w-[40px] h-[40px] bg-[#FAF0DC]/80 border border-[#321E14]/15 rounded-full cursor-pointer flex items-center justify-center text-[#321E14] transition-colors duration-200 hover:bg-[#FAD282]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
              >
                {muted ? (
                  <VolumeX className="w-[16px] h-[16px]" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-[16px] h-[16px]" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleRestart();
                }}
                aria-label={t.restartAria}
                title={t.restartTitle}
                data-testid="btn-reset"
                className="w-[40px] h-[40px] bg-[#FAF0DC]/80 border border-[#321E14]/15 rounded-full cursor-pointer flex items-center justify-center text-[#321E14] transition-colors duration-200 hover:bg-[#FAB4B4]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
              >
                <RotateCcw className="w-[16px] h-[16px]" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setGardenHubTab(activeGarden === 'defi-du-jour' ? 'daily' : 'gardens');
                setGardenHubOpen(true);
              }}
              data-testid="active-garden-summary"
              className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] uppercase tracking-[0.14em] text-[#321E14]/75 hover:text-[#321E14] cursor-pointer text-left tabular-nums min-w-0"
            >
              <span aria-hidden="true" className="text-[#F15F57]">
                ◈
              </span>
              <span className="truncate">{activeGardenName}</span>
              <span aria-hidden="true">·</span>
              {activeGarden === 'defi-du-jour' ? (
                <span className="whitespace-nowrap">
                  {gameState.moves}/{dailyChallenge.maxMoves} {t.movesShort}
                </span>
              ) : (
                <span
                  className="inline-block whitespace-nowrap transition-opacity duration-300"
                  data-testid="save-status"
                >
                  {recentlySaved ? t.savedLabel : t.localLabel}
                </span>
              )}
            </button>

            <select
              aria-label={t.languageLabel}
              data-testid="select-locale"
              value={locale}
              onChange={(e) => {
                e.currentTarget.blur();
                handleChangeLocale(e.target.value as Locale);
              }}
              className="h-[34px] sm:h-[30px] rounded-full border border-[#321E14]/18 bg-[#FAF0DC]/80 px-2.5 text-[10px] uppercase tracking-[0.14em] text-[#321E14] cursor-pointer shrink-0 hover:bg-[#E8EFCF]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc.code} value={loc.code}>
                  {loc.shortLabel}
                </option>
              ))}
            </select>
          </div>
        </header>

        {/* Score cards */}
        <ScoreCards
          score={gameState.score}
          bestScore={gameState.bestScore}
          locale={locale}
        />

        {/* Interactive 4x4 game board */}
        <GameBoard
          tiles={gameState.tiles}
          overlay={overlay}
          locale={locale}
          onMove={handleMove}
          onContinue={handleContinue}
          onRestart={handleRestart}
        />

        {/* Poetic footer, herbarium progress & input hints */}
        <footer className="mt-6 pt-4 border-t border-[#321E14]/10 flex flex-col items-center text-center">
          <div className="min-h-[24px] mb-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
            {discoveryNoticeValue !== null ? (
              <button
                type="button"
                data-testid="discovery-notice"
                onClick={() => {
                  setHerbariumFocusValue(discoveryNoticeValue);
                  setHerbariumOpen(true);
                }}
                className="text-[11px] uppercase tracking-[0.14em] text-[#321E14] underline decoration-[#F15F57] underline-offset-4 cursor-pointer hover:opacity-80 whitespace-nowrap"
              >
                <span className="text-[#F15F57] mr-1.5" aria-hidden="true">
                  ✿
                </span>
                {t.newSpecimenPrefix} {discoveryNoticeValue} {discoverySpecimenName}
              </button>
            ) : hubNotice ? (
              <button
                type="button"
                data-testid="hub-notice"
                onClick={() => {
                  setGardenHubTab(hubNotice.tab);
                  setGardenHubOpen(true);
                }}
                className="text-[11px] uppercase tracking-[0.14em] text-[#321E14] underline decoration-[#F15F57] underline-offset-4 cursor-pointer hover:opacity-80 whitespace-nowrap"
              >
                <span className="text-[#F15F57] mr-1.5" aria-hidden="true">
                  ◈
                </span>
                {hubNoticeText}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  data-testid="herbarium-summary-link"
                  onClick={() => {
                    setHerbariumFocusValue(null);
                    setHerbariumOpen(true);
                  }}
                  className="text-[11px] uppercase tracking-[0.14em] text-[#321E14]/75 hover:text-[#321E14] hover:underline underline-offset-4 decoration-[#F15F57] cursor-pointer transition-colors tabular-nums whitespace-nowrap"
                >
                  <span className="text-[#F15F57] mr-1.5" aria-hidden="true">
                    ✿
                  </span>
                  {t.herbariumSummary(unlockedSpecimens.length, SPECIMENS.length)}
                </button>
                <span aria-hidden="true" className="text-[#321E14]/35 text-[11px]">
                  ·
                </span>
                <button
                  type="button"
                  data-testid="achievements-summary-link"
                  onClick={() => {
                    setGardenHubTab('daily');
                    setGardenHubOpen(true);
                  }}
                  className="text-[11px] uppercase tracking-[0.14em] text-[#321E14]/75 hover:text-[#321E14] hover:underline underline-offset-4 decoration-[#F15F57] cursor-pointer transition-colors tabular-nums whitespace-nowrap"
                >
                  {t.achievementsSummary(unlockedAchievements.length, ACHIEVEMENTS.length)}
                </button>
              </>
            )}
          </div>

          <p className="font-editorial italic text-[0.85rem] text-[#321E14]/65 max-w-[330px] text-balance mb-3 leading-relaxed">
            {t.footerQuote}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[#321E14]/60 text-[10px] uppercase tracking-[0.16em]">
            <span>{t.hintArrows}</span>
            <span aria-hidden="true">·</span>
            <span>{t.hintAutoSave}</span>
            <span aria-hidden="true">·</span>
            <span>{t.hintSwipe}</span>
          </div>
        </footer>
      </main>

      <div className="relative z-10 mt-6 font-script text-[1.1rem] text-[#321E14]/55">
        © 2026 diaryofagianna. All rights reserved.
      </div>
      <HerbariumModal
        open={herbariumOpen}
        locale={locale}
        unlockedValues={unlockedSpecimens}
        initialSelectedValue={herbariumFocusValue}
        onClose={() => setHerbariumOpen(false)}
      />
      <GardenHubModal
        open={gardenHubOpen}
        locale={locale}
        initialTab={gardenHubTab}
        activeGarden={activeGarden}
        gameState={gameState}
        gardenBests={gardenBests}
        dailyChallenge={dailyChallenge}
        dailyProgress={dailyProgress}
        unlockedAchievements={unlockedAchievements}
        unlockedSpecimensCount={unlockedSpecimens.length}
        onSelectGarden={handleSelectGarden}
        onExportJson={handleExportJson}
        onDownloadBackup={handleDownloadBackup}
        onImportJson={handleImportJson}
        onClose={() => setGardenHubOpen(false)}
      />
      <OfflineIndicator locale={locale} />
    </div>
  );
}
