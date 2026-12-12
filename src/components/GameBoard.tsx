import { useRef, type PointerEvent } from 'react';
import { getStrings, type Locale } from '../game/i18n';
import type { Direction, Tile } from '../game/types';

interface GameBoardProps {
  tiles: Tile[];
  overlay: 'win' | 'gameover' | null;
  locale: Locale;
  onMove: (dir: Direction) => void;
  onContinue: () => void;
  onRestart: () => void;
}

function getTileStyleClass(value: number): string {
  switch (value) {
    case 2:
      return 'tile-val-2 text-[1.9rem] max-[400px]:text-[1.45rem]';
    case 4:
      return 'tile-val-4 text-[1.9rem] max-[400px]:text-[1.45rem]';
    case 8:
      return 'tile-val-8 text-[1.9rem] max-[400px]:text-[1.45rem]';
    case 16:
      return 'tile-val-16 text-[1.9rem] max-[400px]:text-[1.45rem]';
    case 32:
      return 'tile-val-32 text-[1.9rem] max-[400px]:text-[1.45rem]';
    case 64:
      return 'tile-val-64 text-[1.9rem] max-[400px]:text-[1.45rem]';
    case 128:
      return 'tile-val-128 text-[1.5rem] max-[400px]:text-[1.15rem]';
    case 256:
      return 'tile-val-256 text-[1.5rem] max-[400px]:text-[1.15rem]';
    case 512:
      return 'tile-val-512 text-[1.5rem] max-[400px]:text-[1.15rem]';
    case 1024:
      return 'tile-val-1024 text-[1.15rem] max-[400px]:text-[0.9rem]';
    case 2048:
      return 'tile-val-2048 text-[1.15rem] max-[400px]:text-[0.9rem]';
    default:
      return 'tile-val-high text-[0.95rem] max-[400px]:text-[0.8rem]';
  }
}

const EMPTY_CELLS = Array.from({ length: 16 }, (_, idx) => idx);
const SWIPE_THRESHOLD_PX = 26;

export function GameBoard({
  tiles,
  overlay,
  locale,
  onMove,
  onContinue,
  onRestart,
}: GameBoardProps) {
  const pointerOriginRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const t = getStrings(locale);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (overlay) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pointerOriginRef.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
    };
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const origin = pointerOriginRef.current;
    if (!origin || origin.id !== e.pointerId) return;
    pointerOriginRef.current = null;

    const dx = e.clientX - origin.x;
    const dy = e.clientY - origin.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD_PX && Math.abs(dy) < SWIPE_THRESHOLD_PX) {
      return;
    }

    if (Math.abs(dx) > Math.abs(dy)) {
      onMove(dx > 0 ? 'right' : 'left');
    } else {
      onMove(dy > 0 ? 'down' : 'up');
    }
  };

  const handlePointerCancel = () => {
    pointerOriginRef.current = null;
  };

  return (
    <div
      className="relative aspect-square w-full bg-[#321E14]/[0.05] border-2 border-[#321E14]/12 rounded-[32px] p-3.5 select-none touch-none"
      data-testid="game-board"
      role="region"
      aria-label={t.boardAria}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
    >
      {/* Inner coordinate frame shared by background cells and sliding tiles */}
      <div className="relative w-full h-full">
        {/* Background grid cells */}
        <div
          className="grid grid-cols-4 grid-rows-4 gap-2.5 w-full h-full"
          aria-hidden="true"
        >
          {EMPTY_CELLS.map((idx) => (
            <div
              key={idx}
              className="rounded-[14px] bg-[#FAF0DC]/75 border border-[#321E14]/[0.06]"
            />
          ))}
        </div>

        {/* Active animated tiles */}
        <div className="absolute inset-0 pointer-events-none" data-testid="tiles-layer">
          {tiles.map((tile) => {
            const tileClass = getTileStyleClass(tile.value);
            const animClass = tile.isMerged
              ? 'animate-tile-merge'
              : tile.isNew
                ? 'animate-tile-spawn'
                : '';

            return (
              <div
                key={tile.id}
                data-testid="game-tile"
                data-val={tile.value}
                data-row={tile.row}
                data-col={tile.col}
                style={{
                  width: 'calc((100% - 3 * 0.625rem) / 4)',
                  height: 'calc((100% - 3 * 0.625rem) / 4)',
                  transform: `translate3d(calc(${tile.col} * (100% + 0.625rem)), calc(${tile.row} * (100% + 0.625rem)), 0)`,
                }}
                className="tile-surface absolute top-0 left-0 rounded-[14px] border-0 bg-transparent will-change-transform"
              >
                <div
                  className={`w-full h-full rounded-[14px] flex items-center justify-center font-editorial italic tabular-nums ${tileClass} ${animClass}`}
                >
                  {tile.value}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Win / Game Over overlay */}
      {overlay && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="overlay-title"
          data-testid="game-overlay"
          className="animate-overlay-in absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#FAF0DC]/95 backdrop-blur-[6px] rounded-[30px] px-6 text-center"
        >
          <h2
            id="overlay-title"
            className="font-editorial text-[1.85rem] text-[#321E14] mb-2.5"
          >
            {overlay === 'win' ? (
              <>
                {t.winTitle} <span className="text-[#F15F57]">✿</span>
              </>
            ) : (
              t.gameOverTitle
            )}
          </h2>
          <p className="font-editorial italic text-[#321E14]/70 text-[0.95rem] max-w-[260px] mb-7 leading-relaxed">
            {overlay === 'win' ? t.winSubtitle : t.gameOverSubtitle}
          </p>

          <div className="flex flex-col items-center gap-2.5">
            {overlay === 'win' && (
              <button
                type="button"
                onClick={onContinue}
                className="min-h-[42px] px-9 py-2.5 bg-[#321E14] text-[#FAF0DC] rounded-full text-[11px] uppercase tracking-[0.2em] cursor-pointer transition-colors duration-200 hover:bg-[#F15F57] hover:text-[#321E14] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
              >
                {t.continueBtn}
              </button>
            )}
            <button
              type="button"
              onClick={onRestart}
              className={`min-h-[42px] px-9 py-2.5 rounded-full text-[11px] uppercase tracking-[0.2em] cursor-pointer transition-colors duration-200 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14] ${
                overlay === 'win'
                  ? 'border border-[#321E14]/30 bg-[#FAF0DC] text-[#321E14] hover:bg-[#FAD282]/60'
                  : 'bg-[#321E14] text-[#FAF0DC] hover:bg-[#F15F57] hover:text-[#321E14]'
              }`}
            >
              {t.restartBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
