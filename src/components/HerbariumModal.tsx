import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  BOTANICAL_REGIONS,
  BOTANICAL_SEASONS,
  BOTANICAL_THEMES,
  filterSpecimens,
  getSpecimenByValue,
  SPECIMENS,
  type BotanicalRegion,
  type BotanicalSeason,
  type BotanicalTheme,
  type HerbariumFilter,
} from '../game/herbarium';
import { getStrings, type Locale } from '../game/i18n';
import { BotanicalIllustration } from './BotanicalIllustration';

interface HerbariumModalProps {
  open: boolean;
  locale: Locale;
  unlockedValues: number[];
  initialSelectedValue?: number | null;
  onClose: () => void;
}

const DEFAULT_FILTER: HerbariumFilter = {
  season: 'Toutes',
  region: 'Toutes',
  theme: 'Tous',
};

export function HerbariumModal({
  open,
  locale,
  unlockedValues,
  initialSelectedValue,
  onClose,
}: HerbariumModalProps) {
  const t = getStrings(locale);
  const h = t.herbarium;

  const unlockedSet = useMemo(() => new Set(unlockedValues), [unlockedValues]);
  const highestUnlocked =
    unlockedValues.length > 0 ? unlockedValues[unlockedValues.length - 1] : 2;

  const [selectedValue, setSelectedValue] = useState<number>(
    initialSelectedValue ?? highestUnlocked,
  );
  const [detailValue, setDetailValue] = useState<number | null>(null);
  const [filter, setFilter] = useState<HerbariumFilter>(DEFAULT_FILTER);

  useEffect(() => {
    if (!open) return;
    setSelectedValue(initialSelectedValue ?? highestUnlocked);
    setDetailValue(initialSelectedValue ?? null);
  }, [open, initialSelectedValue, highestUnlocked]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (detailValue !== null) {
          setDetailValue(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, detailValue, onClose]);

  const filteredSpecimens = useMemo(
    () => filterSpecimens(SPECIMENS, filter),
    [filter],
  );

  if (!open) return null;

  const selectedSpecimen = getSpecimenByValue(selectedValue);
  const selectedCopy = selectedSpecimen
    ? t.specimens[selectedSpecimen.value]
    : undefined;
  const isSelectedUnlocked = unlockedSet.has(selectedValue);
  const unlockedCount = unlockedValues.length;
  const progressPct = Math.round((unlockedCount / SPECIMENS.length) * 100);

  const hasActiveFilter =
    filter.season !== 'Toutes' ||
    filter.region !== 'Toutes' ||
    filter.theme !== 'Tous';

  const detailSpecimen =
    detailValue !== null ? getSpecimenByValue(detailValue) : undefined;
  const detailCopy = detailSpecimen
    ? t.specimens[detailSpecimen.value]
    : undefined;
  const detailIndex = detailSpecimen
    ? SPECIMENS.findIndex((s) => s.value === detailSpecimen.value)
    : -1;
  const isDetailUnlocked = detailSpecimen
    ? unlockedSet.has(detailSpecimen.value)
    : false;

  const openDetail = (value: number) => {
    setSelectedValue(value);
    setDetailValue(value);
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
        aria-labelledby="herbarium-title"
        data-testid="herbarium-modal"
        className="relative w-full max-w-[580px] max-h-[90dvh] overflow-y-auto rounded-[32px] border-[3px] border-double border-[#321E14]/22 bg-[#FAF0DC] shadow-2xl p-6 sm:p-7 text-[#321E14]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2
              id="herbarium-title"
              className="font-editorial text-[1.7rem] leading-tight text-[#321E14]"
            >
              {h.titlePrefix}{' '}
              <em className="font-script text-[1.35rem] text-[#F15F57] not-italic">
                {h.titleAccent}
              </em>
            </h2>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#321E14]/65 mt-1 tabular-nums">
              {h.collectedCount(unlockedCount, SPECIMENS.length)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={h.closeAria}
            data-testid="btn-close-herbarium"
            className="w-10 h-10 rounded-full border border-[#321E14]/15 bg-[#FAF0DC] flex items-center justify-center text-[#321E14] hover:bg-[#FAB4B4]/55 cursor-pointer transition-colors duration-200 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Collection progress bar */}
        <div
          className="h-1.5 w-full rounded-full bg-[#321E14]/10 overflow-hidden mb-5"
          aria-hidden="true"
        >
          <div
            className="h-full bg-[#F15F57] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {detailSpecimen && detailCopy ? (
          /* ================= SPECIES DETAIL VIEW ================= */
          <section data-testid="specimen-detail-view">
            <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[#321E14]/12">
              <button
                type="button"
                onClick={() => setDetailValue(null)}
                data-testid="btn-back-herbarium"
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full border border-[#321E14]/15 bg-[#FAF0DC] text-[11px] uppercase tracking-[0.14em] text-[#321E14] hover:bg-[#E8EFCF]/60 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{h.backToGrid}</span>
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={detailIndex <= 0}
                  onClick={() => {
                    if (detailIndex > 0) {
                      openDetail(SPECIMENS[detailIndex - 1].value);
                    }
                  }}
                  aria-label={h.prevAria}
                  data-testid="btn-prev-specimen"
                  className="w-10 h-10 rounded-full border border-[#321E14]/15 bg-[#FAF0DC] flex items-center justify-center text-[#321E14] hover:bg-[#E8EFCF]/60 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={detailIndex < 0 || detailIndex >= SPECIMENS.length - 1}
                  onClick={() => {
                    if (detailIndex >= 0 && detailIndex < SPECIMENS.length - 1) {
                      openDetail(SPECIMENS[detailIndex + 1].value);
                    }
                  }}
                  aria-label={h.nextAria}
                  data-testid="btn-next-specimen"
                  className="w-10 h-10 rounded-full border border-[#321E14]/15 bg-[#FAF0DC] flex items-center justify-center text-[#321E14] hover:bg-[#E8EFCF]/60 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Framed pressed-herbarium botanical plate */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 mb-5">
              <div
                className="w-36 h-36 rounded-[24px] border border-[#321E14]/15 flex items-center justify-center shrink-0 shadow-sm p-2"
                style={{
                  backgroundColor: isDetailUnlocked
                    ? detailSpecimen.plateBg
                    : '#FAF0DC',
                }}
              >
                <BotanicalIllustration
                  value={detailSpecimen.value}
                  locked={!isDetailUnlocked}
                  className="w-32 h-32"
                />
              </div>

              <div className="min-w-0 flex-1 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-0.5 text-[11px] uppercase tracking-[0.16em] text-[#321E14]/65 tabular-nums mb-1">
                  <span>{detailSpecimen.catalogCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>{h.cellLabel(detailSpecimen.value)}</span>
                  {isDetailUnlocked && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{detailSpecimen.family}</span>
                    </>
                  )}
                </div>

                <h3 className="font-editorial text-[1.65rem] leading-tight text-[#321E14]">
                  {isDetailUnlocked ? detailCopy.name : h.lockedDetailTitle}
                </h3>

                <p className="font-editorial italic text-[1rem] text-[#321E14]/75 mt-0.5">
                  {isDetailUnlocked
                    ? detailSpecimen.latinName
                    : h.lockedDetailSubtitle(detailSpecimen.value)}
                </p>

                {isDetailUnlocked && (
                  <p className="font-editorial italic text-[0.92rem] text-[#321E14]/80 mt-2.5 leading-relaxed">
                    &ldquo;{detailCopy.note}&rdquo;
                  </p>
                )}
              </div>
            </div>

            {/* Scientific sheet */}
            {isDetailUnlocked ? (
              <dl className="divide-y divide-[#321E14]/10 border-t border-b border-[#321E14]/12 text-[13px]">
                <div className="py-2.5 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1">
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-[#321E14]/60">
                    {h.labelCollection}
                  </dt>
                  <dd className="text-[#321E14]">
                    {t.themes[detailSpecimen.theme]} · {t.seasons[detailSpecimen.season]}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1">
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-[#321E14]/60">
                    {h.labelRegion}
                  </dt>
                  <dd className="text-[#321E14]">
                    {t.regions[detailSpecimen.region]}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1">
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-[#321E14]/60">
                    {h.labelFlowering}
                  </dt>
                  <dd className="text-[#321E14]">{detailCopy.floweringPeriod}</dd>
                </div>
                <div className="py-2.5 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1">
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-[#321E14]/60">
                    {h.labelHabitat}
                  </dt>
                  <dd className="text-[#321E14]/90 leading-relaxed">
                    {detailCopy.habitat}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1">
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-[#321E14]/60">
                    {h.labelScientificNote}
                  </dt>
                  <dd className="text-[#321E14]/90 leading-relaxed">
                    {detailCopy.scientificNote}
                  </dd>
                </div>
              </dl>
            ) : (
              <div className="rounded-[20px] border border-dashed border-[#321E14]/20 bg-[#321E14]/[0.02] p-5 text-center">
                <p className="text-[13px] text-[#321E14]/80 leading-relaxed tabular-nums">
                  {h.lockedFullHint(detailSpecimen.value / 2, detailSpecimen.value)}
                </p>
              </div>
            )}
          </section>
        ) : (
          /* ================= COLLECTION GRID VIEW ================= */
          <>
            {/* Selected specimen spotlight */}
            {selectedSpecimen && selectedCopy && (
              <div
                data-testid="specimen-spotlight"
                className="flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4 rounded-[22px] border border-[#321E14]/12 bg-[#E8EFCF]/45 p-4 mb-5"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-[18px] border border-[#321E14]/12 flex items-center justify-center shrink-0 p-1.5"
                    style={{
                      backgroundColor: isSelectedUnlocked
                        ? selectedSpecimen.plateBg
                        : '#FAF0DC',
                    }}
                  >
                    <BotanicalIllustration
                      value={selectedSpecimen.value}
                      locked={!isSelectedUnlocked}
                      className="w-13 h-13 sm:w-16 sm:h-16"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[11px] uppercase tracking-[0.14em] text-[#321E14]/65 mb-0.5 tabular-nums">
                      <span className="whitespace-nowrap">
                        {h.cellLabel(selectedSpecimen.value)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="italic normal-case tracking-normal font-editorial text-[0.9rem]">
                        {isSelectedUnlocked
                          ? selectedSpecimen.latinName
                          : h.hiddenSpecies}
                      </span>
                    </div>
                    <h3 className="font-editorial text-[1.18rem] text-[#321E14] leading-snug">
                      {isSelectedUnlocked ? selectedCopy.name : h.lockedTitle}
                    </h3>
                    <p className="font-editorial italic text-[0.86rem] text-[#321E14]/70 mt-0.5 leading-snug">
                      {isSelectedUnlocked
                        ? selectedCopy.note
                        : h.lockedSpotlightHint(selectedSpecimen.value)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openDetail(selectedSpecimen.value)}
                  data-testid="btn-open-detail"
                  className="w-full sm:w-auto min-h-[40px] px-4 py-2 rounded-full border border-[#321E14]/20 bg-[#FAF0DC] text-[11px] uppercase tracking-[0.14em] text-[#321E14] hover:bg-[#321E14] hover:text-[#FAF0DC] transition-colors shrink-0 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
                >
                  {h.openDetailBtn}
                </button>
              </div>
            )}

            {/* Botanical Collection Filters */}
            <div className="mb-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <label className="flex flex-col gap-1 text-[10px] uppercase tracking-[0.16em] text-[#321E14]/70">
                  <span>{h.filterThemeLabel}</span>
                  <select
                    aria-label={h.filterThemeLabel}
                    data-testid="filter-theme"
                    value={filter.theme}
                    onChange={(e) =>
                      setFilter((prev) => ({
                        ...prev,
                        theme: e.target.value as BotanicalTheme | 'Tous',
                      }))
                    }
                    className="min-h-[40px] rounded-[12px] border border-[#321E14]/18 bg-white/60 px-2.5 text-[12px] normal-case tracking-normal text-[#321E14] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
                  >
                    <option value="Tous">{h.filterThemeAll}</option>
                    {BOTANICAL_THEMES.map((theme) => (
                      <option key={theme} value={theme}>
                        {t.themes[theme]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-[10px] uppercase tracking-[0.16em] text-[#321E14]/70">
                  <span>{h.filterSeasonLabel}</span>
                  <select
                    aria-label={h.filterSeasonLabel}
                    data-testid="filter-season"
                    value={filter.season}
                    onChange={(e) =>
                      setFilter((prev) => ({
                        ...prev,
                        season: e.target.value as BotanicalSeason | 'Toutes',
                      }))
                    }
                    className="min-h-[40px] rounded-[12px] border border-[#321E14]/18 bg-white/60 px-2.5 text-[12px] normal-case tracking-normal text-[#321E14] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
                  >
                    <option value="Toutes">{h.filterSeasonAll}</option>
                    {BOTANICAL_SEASONS.map((season) => (
                      <option key={season} value={season}>
                        {t.seasons[season]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-[10px] uppercase tracking-[0.16em] text-[#321E14]/70">
                  <span>{h.filterRegionLabel}</span>
                  <select
                    aria-label={h.filterRegionLabel}
                    data-testid="filter-region"
                    value={filter.region}
                    onChange={(e) =>
                      setFilter((prev) => ({
                        ...prev,
                        region: e.target.value as BotanicalRegion | 'Toutes',
                      }))
                    }
                    className="min-h-[40px] rounded-[12px] border border-[#321E14]/18 bg-white/60 px-2.5 text-[12px] normal-case tracking-normal text-[#321E14] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
                  >
                    <option value="Toutes">{h.filterRegionAll}</option>
                    {BOTANICAL_REGIONS.map((region) => (
                      <option key={region} value={region}>
                        {t.regions[region]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex items-center justify-between gap-2 mt-2.5 text-[11px] text-[#321E14]/65 tabular-nums">
                <span data-testid="filter-count">
                  {h.filteredCount(filteredSpecimens.length, SPECIMENS.length)}
                </span>
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={() => setFilter(DEFAULT_FILTER)}
                    data-testid="btn-reset-filters"
                    className="underline decoration-[#F15F57] underline-offset-4 text-[#321E14] hover:opacity-80 cursor-pointer"
                  >
                    {h.showAllBtn}
                  </button>
                )}
              </div>
            </div>

            {/* Specimens grid */}
            {filteredSpecimens.length === 0 ? (
              <div
                data-testid="herbarium-empty"
                className="rounded-[20px] border border-dashed border-[#321E14]/20 bg-[#321E14]/[0.02] p-6 text-center"
              >
                <p className="text-[13px] text-[#321E14]/75 mb-3">
                  {h.emptyFilterMessage}
                </p>
                <button
                  type="button"
                  onClick={() => setFilter(DEFAULT_FILTER)}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-[#321E14] text-[#FAF0DC] text-[11px] uppercase tracking-[0.16em] cursor-pointer hover:bg-[#F15F57] hover:text-[#321E14] transition-colors"
                >
                  {h.resetFiltersBtn}
                </button>
              </div>
            ) : (
              <div
                className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
                data-testid="herbarium-grid"
              >
                {filteredSpecimens.map((specimen) => {
                  const unlocked = unlockedSet.has(specimen.value);
                  const active = selectedValue === specimen.value;
                  const specimenCopy = t.specimens[specimen.value];

                  return (
                    <button
                      key={specimen.value}
                      type="button"
                      onClick={() => openDetail(specimen.value)}
                      data-testid={`specimen-card-${specimen.value}`}
                      data-unlocked={unlocked}
                      className={`group flex flex-col items-center justify-start text-center rounded-[18px] px-2.5 py-3 border transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14] ${
                        active
                          ? 'border-[#F15F57] bg-[#FAD282]/25'
                          : unlocked
                            ? 'border-[#321E14]/14 bg-white/45 hover:bg-[#E8EFCF]/45'
                            : 'border-dashed border-[#321E14]/15 bg-[#321E14]/[0.02] hover:bg-[#321E14]/[0.04]'
                      }`}
                    >
                      <div
                        className="w-16 h-16 rounded-[14px] border border-[#321E14]/10 flex items-center justify-center mb-2 p-1"
                        style={{
                          backgroundColor: unlocked ? specimen.plateBg : '#FAF0DC',
                        }}
                      >
                        <BotanicalIllustration
                          value={specimen.value}
                          locked={!unlocked}
                          className="w-14 h-14"
                        />
                      </div>
                      <span className="font-editorial italic text-[0.95rem] text-[#321E14] tabular-nums leading-none mb-1">
                        {specimen.value}
                      </span>
                      <span className="text-[11px] text-[#321E14]/85 leading-snug">
                        {unlocked ? specimenCopy.name : h.discoverLabel}
                      </span>
                      <span className="text-[10px] text-[#321E14]/55 mt-0.5 leading-tight">
                        {t.seasons[specimen.season]}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
