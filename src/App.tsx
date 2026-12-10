import { useCallback, useEffect, useRef, useState } from 'react';
import { Flower2, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { GameBoard } from './components/GameBoard';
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
  createInitialState,
  moveBoard,
  parseSavedState,
  SAVE_KEY,
  serializeState,
  shouldShowOverlay,
} from './game/engine';
import {
  getSpecimenByValue,
  HERBARIUM_KEY,
  mergeUnlockedValues,
  parseHerbarium,
  serializeHerbarium,
  SPECIMENS,
} from './game/herbarium';
import type { BoardGrid, Direction, GameState } from './game/types';

const MUTE_KEY = 'leJardin_muted_v1';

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

function loadInitialGameState(): GameState {
  try {
    const restored = parseSavedState(localStorage.getItem(SAVE_KEY));
    if (restored) return restored;
  } catch {
    // Ignore storage errors and fall back to a fresh board
  }
  return createInitialState();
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

export default function App() {
  const [gameState, setGameState] = useState<GameState>(loadInitialGameState);
  const [unlockedSpecimens, setUnlockedSpecimens] = useState<number[]>(() =>
    loadInitialHerbarium(gameState.grid),
  );
  const unlockedRef = useRef<number[]>(unlockedSpecimens);
  unlockedRef.current = unlockedSpecimens;

  const [herbariumOpen, setHerbariumOpen] = useState<boolean>(false);
  const [herbariumFocusValue, setHerbariumFocusValue] = useState<number | null>(
    null,
  );
  const [discoveryNotice, setDiscoveryNotice] = useState<{
    value: number;
    frenchName: string;
  } | null>(null);
  const discoveryTimerRef = useRef<number | null>(null);

  const [muted, setMuted] = useState<boolean>(loadInitialMuted);
  const [recentlySaved, setRecentlySaved] = useState<boolean>(false);
  const saveTimerRef = useRef<number | null>(null);

  const persist = useCallback((next: GameState) => {
    try {
      localStorage.setItem(SAVE_KEY, serializeState(next));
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
  }, []);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
      if (discoveryTimerRef.current !== null) {
        window.clearTimeout(discoveryTimerRef.current);
      }
    };
  }, []);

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
      setDiscoveryNotice({ value: spec.value, frenchName: spec.frenchName });
      if (discoveryTimerRef.current !== null) {
        window.clearTimeout(discoveryTimerRef.current);
      }
      discoveryTimerRef.current = window.setTimeout(() => {
        setDiscoveryNotice(null);
      }, 3600);
    }
  }, [gameState.grid]);

  useEffect(() => {
    document.body.dataset.state = gameState.gameOver ? 'gameover' : 'playing';
  }, [gameState.gameOver]);

  const handleMove = useCallback(
    (dir: Direction) => {
      setGameState((prev) => {
        const result = moveBoard(prev, dir);
        if (!result.moved) return prev;

        const next = result.state;
        persist(next);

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
    [muted, persist],
  );

  const handleRestart = useCallback(() => {
    setGameState((prev) => {
      const fresh = createInitialState(prev.bestScore);
      persist(fresh);
      return fresh;
    });
  }, [persist]);

  const handleContinue = useCallback(() => {
    setGameState((prev) => {
      const next = continueAfterWin(prev);
      persist(next);
      return next;
    });
  }, [persist]);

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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setHerbariumFocusValue(null);
        setHerbariumOpen((prev) => !prev);
        return;
      }

      if (herbariumOpen) return;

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
  }, [handleMove, handleRestart, handleToggleMute, herbariumOpen]);

  const overlay = shouldShowOverlay(gameState);

  return (
    <div className="jardin-atmosphere relative min-h-dvh w-full flex flex-col items-center justify-center px-4 py-6 overflow-x-hidden">
      <main className="jardin-card relative z-10 w-full max-w-[420px] rounded-[40px] max-[400px]:rounded-[28px] p-8 max-[400px]:p-5">
        {/* Header */}
        <header className="flex justify-between items-start gap-3 mb-7 sm:mb-8">
          <div className="min-w-0">
            <h1 className="font-editorial text-[2rem] max-[400px]:text-[1.55rem] text-[#321E14] leading-none mb-1.5">
              Le Jardin{' '}
              <em className="font-script text-[1.45rem] max-[400px]:text-[1.2rem] text-[#F15F57] not-italic">
                de
              </em>{' '}
              Nombres
            </h1>
            <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#321E14]/70">
              <span aria-hidden="true" className="text-[#F15F57]">
                ◈
              </span>
              <span>Archive</span>
              <span aria-hidden="true">·</span>
              <span
                className="inline-block min-w-[7ch] transition-opacity duration-300"
                data-testid="save-status"
              >
                {recentlySaved ? 'Enregistré' : 'Local'}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                setHerbariumFocusValue(null);
                setHerbariumOpen(true);
              }}
              aria-label="Ouvrir l'herbier numérique"
              title="Herbier (H)"
              data-testid="btn-herbarium"
              className="w-[42px] h-[42px] bg-[#FAF0DC]/80 border border-[#321E14]/15 rounded-full cursor-pointer flex items-center justify-center text-[#321E14] transition-colors duration-200 hover:bg-[#F5CAD9]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
            >
              <Flower2 className="w-[17px] h-[17px]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                handleToggleMute();
              }}
              aria-label={muted ? 'Activer le son' : 'Couper le son'}
              aria-pressed={muted}
              title={muted ? 'Activer le son (M)' : 'Couper le son (M)'}
              className="w-[42px] h-[42px] bg-[#FAF0DC]/80 border border-[#321E14]/15 rounded-full cursor-pointer flex items-center justify-center text-[#321E14] transition-colors duration-200 hover:bg-[#FAD282]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
            >
              {muted ? (
                <VolumeX className="w-[17px] h-[17px]" aria-hidden="true" />
              ) : (
                <Volume2 className="w-[17px] h-[17px]" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                handleRestart();
              }}
              aria-label="Recommencer la partie"
              title="Recommencer (R)"
              data-testid="btn-reset"
              className="w-[42px] h-[42px] bg-[#FAF0DC]/80 border border-[#321E14]/15 rounded-full cursor-pointer flex items-center justify-center text-[#321E14] transition-colors duration-200 hover:bg-[#FAB4B4]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
            >
              <RotateCcw className="w-[17px] h-[17px]" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Score cards */}
        <ScoreCards score={gameState.score} bestScore={gameState.bestScore} />

        {/* Interactive 4x4 game board */}
        <GameBoard
          tiles={gameState.tiles}
          overlay={overlay}
          onMove={handleMove}
          onContinue={handleContinue}
          onRestart={handleRestart}
        />

        {/* Poetic footer, herbarium progress & input hints */}
        <footer className="mt-6 pt-4 border-t border-[#321E14]/10 flex flex-col items-center text-center">
          <div className="min-h-[24px] mb-3 flex items-center justify-center">
            {discoveryNotice ? (
              <button
                type="button"
                data-testid="discovery-notice"
                onClick={() => {
                  setHerbariumFocusValue(discoveryNotice.value);
                  setHerbariumOpen(true);
                }}
                className="text-[11px] uppercase tracking-[0.16em] text-[#321E14] underline decoration-[#F15F57] underline-offset-4 cursor-pointer hover:opacity-80 whitespace-nowrap"
              >
                <span className="text-[#F15F57] mr-1.5" aria-hidden="true">
                  ✿
                </span>
                Nouveau spécimen · {discoveryNotice.value}{' '}
                {discoveryNotice.frenchName}
              </button>
            ) : (
              <button
                type="button"
                data-testid="herbarium-summary-link"
                onClick={() => {
                  setHerbariumFocusValue(null);
                  setHerbariumOpen(true);
                }}
                className="text-[11px] uppercase tracking-[0.18em] text-[#321E14]/75 hover:text-[#321E14] hover:underline underline-offset-4 decoration-[#F15F57] cursor-pointer transition-colors tabular-nums whitespace-nowrap"
              >
                <span className="text-[#F15F57] mr-1.5" aria-hidden="true">
                  ✿
                </span>
                Herbier · {unlockedSpecimens.length} / {SPECIMENS.length} spécimens
              </button>
            )}
          </div>

          <p className="font-editorial italic text-[0.85rem] text-[#321E14]/65 max-w-[280px] mb-3 leading-relaxed">
            &ldquo;Un jardin qui se souvient de chaque pas, de chaque souffle.&rdquo;
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[#321E14]/60 text-[10px] uppercase tracking-[0.18em]">
            <span>⟵ Flèches</span>
            <span aria-hidden="true">·</span>
            <span>Sauvegarde auto</span>
            <span aria-hidden="true">·</span>
            <span>Glisser ⟶</span>
          </div>
        </footer>
      </main>

      <div className="relative z-10 mt-6 font-script text-[1.1rem] text-[#321E14]/55">
        © 2026 diaryofagianna. All rights reserved.
      </div>
      <HerbariumModal
        open={herbariumOpen}
        unlockedValues={unlockedSpecimens}
        initialSelectedValue={herbariumFocusValue}
        onClose={() => setHerbariumOpen(false)}
      />
      <OfflineIndicator />
    </div>
  );
}
