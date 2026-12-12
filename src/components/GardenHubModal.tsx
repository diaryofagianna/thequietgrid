import { useEffect, useState, type ChangeEvent } from 'react';
import {
  Check,
  CircleDashed,
  Copy,
  Download,
  Upload,
  X,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  GARDENS,
  type DailyChallengeSpec,
  type DailyProgress,
} from '../game/gardens';
import { SPECIMENS } from '../game/herbarium';
import { getLocaleMeta, getStrings, type Locale } from '../game/i18n';
import type { GardenId, GameState } from '../game/types';

export type GardenHubTab = 'gardens' | 'daily' | 'backup';

interface GardenHubModalProps {
  open: boolean;
  locale: Locale;
  initialTab?: GardenHubTab;
  activeGarden: GardenId;
  gameState: GameState;
  gardenBests: Partial<Record<GardenId, number>>;
  dailyChallenge: DailyChallengeSpec;
  dailyProgress: DailyProgress;
  unlockedAchievements: string[];
  unlockedSpecimensCount: number;
  onSelectGarden: (gardenId: GardenId) => void;
  onExportJson: () => string;
  onDownloadBackup: () => void;
  onImportJson: (raw: string) => { ok: true } | { ok: false; error: string };
  onClose: () => void;
}

export function GardenHubModal({
  open,
  locale,
  initialTab = 'gardens',
  activeGarden,
  gameState,
  gardenBests,
  dailyChallenge,
  dailyProgress,
  unlockedAchievements,
  unlockedSpecimensCount,
  onSelectGarden,
  onExportJson,
  onDownloadBackup,
  onImportJson,
  onClose,
}: GardenHubModalProps) {
  const t = getStrings(locale);
  const g = t.gardenHub;
  const numLocale = getLocaleMeta(locale).numberLocale;

  const [tab, setTab] = useState<GardenHubTab>(initialTab);
  const [copied, setCopied] = useState(false);
  const [pasteMode, setPasteMode] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    setFeedback(null);
    setCopied(false);
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const achievementSet = new Set(unlockedAchievements);

  const handleCopyJson = async () => {
    const raw = onExportJson();
    try {
      await navigator.clipboard.writeText(raw);
      setCopied(true);
      setFeedback({
        type: 'success',
        message: g.copySuccess,
      });
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setFeedback({
        type: 'error',
        message: g.copyFallbackError,
      });
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const result = onImportJson(text);
      if (result.ok) {
        setFeedback({
          type: 'success',
          message: g.importSuccess,
        });
      } else {
        setFeedback({ type: 'error', message: result.error });
      }
    } catch {
      setFeedback({
        type: 'error',
        message: g.importReadError,
      });
    }
  };

  const handlePasteImport = () => {
    const result = onImportJson(pasteText.trim());
    if (result.ok) {
      setPasteText('');
      setPasteMode(false);
      setFeedback({
        type: 'success',
        message: g.importSuccess,
      });
    } else {
      setFeedback({ type: 'error', message: result.error });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#321E14]/40 p-4 overflow-y-auto"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="garden-hub-title"
        data-testid="garden-hub-modal"
        className="relative w-full max-w-[580px] max-h-[90dvh] overflow-y-auto rounded-[32px] border-[3px] border-double border-[#321E14]/22 bg-[#FAF0DC] shadow-2xl p-6 sm:p-7 text-[#321E14]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2
              id="garden-hub-title"
              className="font-editorial text-[1.7rem] leading-tight text-[#321E14]"
            >
              {g.titlePrefix}{' '}
              {g.titleAccent && (
                <>
                  <em className="font-script text-[1.35rem] text-[#F15F57] not-italic">
                    {g.titleAccent}
                  </em>{' '}
                </>
              )}
              {g.titleSuffix}
            </h2>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#321E14]/65 mt-1">
              {g.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={g.closeAria}
            data-testid="btn-close-garden-hub"
            className="w-10 h-10 rounded-full border border-[#321E14]/15 bg-[#FAF0DC] flex items-center justify-center text-[#321E14] hover:bg-[#FAB4B4]/55 cursor-pointer transition-colors duration-200 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label={g.tabsAria}
          className="grid grid-cols-3 gap-1.5 p-1 rounded-[16px] bg-[#321E14]/[0.06] mb-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'gardens'}
            data-testid="tab-gardens"
            onClick={() => setTab('gardens')}
            className={`min-h-[42px] px-2 py-1.5 rounded-[12px] text-[10px] sm:text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.12em] leading-tight text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14] ${
              tab === 'gardens'
                ? 'bg-[#FAF0DC] text-[#321E14] shadow-sm font-medium'
                : 'text-[#321E14]/70 hover:text-[#321E14]'
            }`}
          >
            {g.tabGardens}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'daily'}
            data-testid="tab-daily"
            onClick={() => setTab('daily')}
            className={`min-h-[42px] px-2 py-1.5 rounded-[12px] text-[10px] sm:text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.12em] leading-tight text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14] ${
              tab === 'daily'
                ? 'bg-[#FAF0DC] text-[#321E14] shadow-sm font-medium'
                : 'text-[#321E14]/70 hover:text-[#321E14]'
            }`}
          >
            {g.tabDaily}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'backup'}
            data-testid="tab-backup"
            onClick={() => setTab('backup')}
            className={`min-h-[42px] px-2 py-1.5 rounded-[12px] text-[10px] sm:text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.12em] leading-tight text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14] ${
              tab === 'backup'
                ? 'bg-[#FAF0DC] text-[#321E14] shadow-sm font-medium'
                : 'text-[#321E14]/70 hover:text-[#321E14]'
            }`}
          >
            {g.tabBackup}
          </button>
        </div>

        {/* ================= TAB 1: GARDENS ================= */}
        {tab === 'gardens' && (
          <div className="space-y-3" data-testid="panel-gardens">
            {GARDENS.map((garden) => {
              const isActive = activeGarden === garden.id;
              const best =
                isActive
                  ? Math.max(gameState.bestScore, gardenBests[garden.id] ?? 0)
                  : gardenBests[garden.id] ?? 0;
              const gardenCopy = t.gardens[garden.id];

              return (
                <div
                  key={garden.id}
                  data-testid={`garden-card-${garden.id}`}
                  className={`rounded-[20px] border p-4 transition-colors ${
                    isActive
                      ? 'border-[#F15F57] bg-[#FAD282]/22'
                      : 'border-[#321E14]/14 bg-white/45'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 sm:gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#321E14]/65">
                        {gardenCopy.subtitle}
                      </p>
                      <h3 className="font-editorial text-[1.25rem] text-[#321E14] leading-snug mt-0.5">
                        {gardenCopy.name}
                      </h3>
                    </div>

                    <button
                      type="button"
                      disabled={isActive}
                      onClick={() => {
                        onSelectGarden(garden.id);
                        onClose();
                      }}
                      data-testid={`btn-select-garden-${garden.id}`}
                      className={`self-start min-h-[40px] px-4 py-2 rounded-full text-[11px] uppercase tracking-[0.16em] shrink-0 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14] ${
                        isActive
                          ? 'border border-[#321E14]/20 bg-[#FAF0DC] text-[#321E14]/70 cursor-default'
                          : 'bg-[#321E14] text-[#FAF0DC] hover:bg-[#F15F57] hover:text-[#321E14] cursor-pointer'
                      }`}
                    >
                      {isActive ? g.activeBtn : g.playGardenBtn}
                    </button>
                  </div>

                  <p className="text-[13px] text-[#321E14]/80 mt-2 leading-relaxed">
                    {gardenCopy.description}
                  </p>

                  <div className="mt-2.5 pt-2 border-t border-[#321E14]/10 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.14em] text-[#321E14]/65 tabular-nums">
                    <span>
                      {g.bestLabel} : {best.toLocaleString(numLocale)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {g.fourChanceLabel} : {Math.round(garden.spawnFourChance * 100)} %
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ================= TAB 2: DAILY CHALLENGE & ACHIEVEMENTS ================= */}
        {tab === 'daily' && (
          <div className="space-y-6" data-testid="panel-daily">
            {/* Daily Challenge Card */}
            <section className="rounded-[22px] border border-[#321E14]/15 bg-[#E8EFCF]/45 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#321E14]/65 tabular-nums">
                    {g.dailyHeader(dailyChallenge.dateKey)}
                  </p>
                  <h3 className="font-editorial text-[1.35rem] text-[#321E14] leading-snug mt-0.5">
                    {t.dailyTitles[dailyChallenge.title] ?? dailyChallenge.title}
                  </h3>
                </div>
                <span
                  data-testid="daily-status"
                  className="text-[11px] uppercase tracking-[0.15em] text-[#321E14] whitespace-nowrap pt-1"
                >
                  {dailyProgress.completed ? g.dailyCompleted : g.dailyPending}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 py-3 border-t border-b border-[#321E14]/10 text-[12px] tabular-nums">
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.14em] text-[#321E14]/60">
                    {g.dailyTargetTile}
                  </span>
                  <strong className="font-editorial italic text-[1.15rem] text-[#321E14]">
                    {dailyChallenge.targetTile}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.14em] text-[#321E14]/60">
                    {g.dailyTargetScore}
                  </span>
                  <strong className="font-editorial italic text-[1.15rem] text-[#321E14]">
                    {dailyChallenge.targetScore.toLocaleString(numLocale)}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.14em] text-[#321E14]/60">
                    {g.dailyMoveLimit}
                  </span>
                  <strong className="font-editorial italic text-[1.15rem] text-[#321E14]">
                    {activeGarden === 'defi-du-jour'
                      ? `${gameState.moves} / ${dailyChallenge.maxMoves}`
                      : `≤ ${dailyChallenge.maxMoves}`}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.14em] text-[#321E14]/60">
                    {g.dailyStreak}
                  </span>
                  <strong className="font-editorial italic text-[1.15rem] text-[#321E14]">
                    {g.dailyStreakValue(dailyProgress.streak)}
                  </strong>
                </div>
              </div>

              {activeGarden !== 'defi-du-jour' && (
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectGarden('defi-du-jour');
                      onClose();
                    }}
                    data-testid="btn-play-daily"
                    className="min-h-[40px] px-4 py-2 rounded-full bg-[#321E14] text-[#FAF0DC] text-[11px] uppercase tracking-[0.16em] cursor-pointer hover:bg-[#F15F57] hover:text-[#321E14] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
                  >
                    {g.playDailyBtn}
                  </button>
                </div>
              )}
            </section>

            {/* Achievements List */}
            <section>
              <div className="flex items-baseline justify-between mb-3">
                <h3 className="font-editorial text-[1.25rem] text-[#321E14]">
                  {g.achievementsHeading}
                </h3>
                <span
                  data-testid="achievements-count"
                  className="text-[11px] uppercase tracking-[0.15em] text-[#321E14]/65 tabular-nums"
                >
                  {unlockedAchievements.length} / {ACHIEVEMENTS.length}
                </span>
              </div>

              <ul
                className="divide-y divide-[#321E14]/10 border-t border-b border-[#321E14]/12"
                data-testid="achievements-list"
              >
                {ACHIEVEMENTS.map((ach) => {
                  const unlocked = achievementSet.has(ach.id);
                  const achCopy = t.achievements[ach.id];
                  return (
                    <li
                      key={ach.id}
                      data-testid={`achievement-${ach.id}`}
                      data-unlocked={unlocked}
                      className="py-2.5 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className={`mt-0.5 shrink-0 ${
                            unlocked ? 'text-[#F15F57]' : 'text-[#321E14]/35'
                          }`}
                          aria-hidden="true"
                        >
                          {unlocked ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <CircleDashed className="w-4 h-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-[13px] font-medium ${
                              unlocked ? 'text-[#321E14]' : 'text-[#321E14]/60'
                            }`}
                          >
                            {achCopy?.title ?? ach.title}
                          </p>
                          <p className="text-[12px] text-[#321E14]/65 leading-snug">
                            {achCopy?.description ?? ach.description}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[#321E14]/60 shrink-0 whitespace-nowrap pt-0.5">
                        {unlocked ? g.unlockedLabel : g.lockedLabel}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        )}

        {/* ================= TAB 3: EXPORT / IMPORT BACKUP ================= */}
        {tab === 'backup' && (
          <div className="space-y-5" data-testid="panel-backup">
            <div className="rounded-[20px] border border-[#321E14]/12 bg-white/45 p-4 text-[13px] text-[#321E14]/85 leading-relaxed">
              <p className="mb-2">{g.backupIntro}</p>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#321E14]/65 tabular-nums">
                {g.backupStats(
                  unlockedSpecimensCount,
                  SPECIMENS.length,
                  unlockedAchievements.length,
                  ACHIEVEMENTS.length,
                  Object.keys(gardenBests).length,
                )}
              </p>
            </div>

            {feedback && (
              <div
                role={feedback.type === 'error' ? 'alert' : 'status'}
                data-testid="import-feedback"
                className={`rounded-[16px] border px-4 py-3 text-[13px] ${
                  feedback.type === 'error'
                    ? 'border-[#F15F57] bg-[#FAB4B4]/40 text-[#321E14]'
                    : 'border-[#321E14]/20 bg-[#C3DCCA]/50 text-[#321E14]'
                }`}
              >
                {feedback.message}
              </div>
            )}

            {/* Export actions */}
            <section className="space-y-2.5">
              <h3 className="text-[11px] uppercase tracking-[0.18em] text-[#321E14]/70">
                {g.exportHeading}
              </h3>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={onDownloadBackup}
                  data-testid="btn-export-download"
                  className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full bg-[#321E14] text-[#FAF0DC] text-[11px] uppercase tracking-[0.16em] cursor-pointer hover:bg-[#F15F57] hover:text-[#321E14] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{g.exportDownloadBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopyJson()}
                  data-testid="btn-export-copy"
                  className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full border border-[#321E14]/20 bg-[#FAF0DC] text-[#321E14] text-[11px] uppercase tracking-[0.16em] cursor-pointer hover:bg-[#FAD282]/50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
                >
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copied ? g.copiedBtn : g.exportCopyBtn}</span>
                </button>
              </div>
            </section>

            {/* Import actions */}
            <section className="pt-4 border-t border-[#321E14]/12 space-y-3">
              <h3 className="text-[11px] uppercase tracking-[0.18em] text-[#321E14]/70">
                {g.importHeading}
              </h3>
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full border border-[#321E14]/20 bg-[#FAF0DC] text-[#321E14] text-[11px] uppercase tracking-[0.16em] cursor-pointer hover:bg-[#C3DCCA]/55 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#321E14]">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{g.importChooseFileBtn}</span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={(e) => void handleFileChange(e)}
                    data-testid="input-import-file"
                    className="sr-only"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setPasteMode((prev) => !prev)}
                  data-testid="btn-toggle-paste-import"
                  className="min-h-[42px] px-3 text-[11px] uppercase tracking-[0.14em] text-[#321E14]/75 underline decoration-[#F15F57] underline-offset-4 cursor-pointer hover:text-[#321E14]"
                >
                  {pasteMode ? g.importPasteHide : g.importPasteToggle}
                </button>
              </div>

              {pasteMode && (
                <div className="space-y-2.5">
                  <label className="block text-[11px] text-[#321E14]/70">
                    {g.importTextareaLabel}
                    <textarea
                      rows={4}
                      value={pasteText}
                      onChange={(e) => setPasteText(e.target.value)}
                      data-testid="textarea-import-json"
                      placeholder='{"app":"le-jardin-de-nombres","version":1,...}'
                      className="mt-1.5 w-full rounded-[14px] border border-[#321E14]/20 bg-white/70 p-3 text-[12px] text-[#321E14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handlePasteImport}
                    data-testid="btn-confirm-paste-import"
                    className="min-h-[40px] px-4 py-2 rounded-full bg-[#321E14] text-[#FAF0DC] text-[11px] uppercase tracking-[0.16em] cursor-pointer hover:bg-[#F15F57] hover:text-[#321E14] transition-colors"
                  >
                    {g.importRestoreBtn}
                  </button>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
