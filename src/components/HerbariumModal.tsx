import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { getSpecimenByValue, SPECIMENS } from '../game/herbarium';
import { BotanicalIllustration } from './BotanicalIllustration';

interface HerbariumModalProps {
  open: boolean;
  unlockedValues: number[];
  initialSelectedValue?: number | null;
  onClose: () => void;
}

export function HerbariumModal({
  open,
  unlockedValues,
  initialSelectedValue,
  onClose,
}: HerbariumModalProps) {
  const unlockedSet = new Set(unlockedValues);
  const highestUnlocked =
    unlockedValues.length > 0 ? unlockedValues[unlockedValues.length - 1] : 2;
  const [selectedValue, setSelectedValue] = useState<number>(
    initialSelectedValue ?? highestUnlocked,
  );

  useEffect(() => {
    if (!open) return;
    setSelectedValue(initialSelectedValue ?? highestUnlocked);
  }, [open, initialSelectedValue, highestUnlocked]);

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

  const selectedSpecimen = getSpecimenByValue(selectedValue);
  const isSelectedUnlocked = unlockedSet.has(selectedValue);
  const unlockedCount = unlockedValues.length;
  const progressPct = Math.round((unlockedCount / SPECIMENS.length) * 100);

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
        className="relative w-full max-w-[540px] max-h-[90dvh] overflow-y-auto rounded-[32px] border-[3px] border-double border-[#321E14]/22 bg-[#FAF0DC] shadow-2xl p-6 sm:p-7 text-[#321E14]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2
              id="herbarium-title"
              className="font-editorial text-[1.7rem] leading-tight text-[#321E14]"
            >
              Herbier{' '}
              <em className="font-script text-[1.35rem] text-[#F15F57] not-italic">
                numérique
              </em>
            </h2>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#321E14]/65 mt-1 tabular-nums">
              {unlockedCount} / {SPECIMENS.length} spécimens récoltés
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer l'herbier"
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

        {/* Selected specimen spotlight */}
        {selectedSpecimen && (
          <div
            data-testid="specimen-spotlight"
            className="flex items-center gap-4 rounded-[22px] border border-[#321E14]/12 bg-[#E8EFCF]/45 p-4 mb-5"
          >
            <div
              className="w-16 h-16 rounded-[16px] border border-[#321E14]/12 flex items-center justify-center shrink-0"
              style={{
                backgroundColor: isSelectedUnlocked
                  ? selectedSpecimen.swatchBg
                  : '#FAF0DC',
              }}
            >
              <BotanicalIllustration
                value={selectedSpecimen.value}
                locked={!isSelectedUnlocked}
                className="w-12 h-12"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[11px] uppercase tracking-[0.16em] text-[#321E14]/65 mb-0.5 tabular-nums">
                <span className="whitespace-nowrap">
                  Cellule {selectedSpecimen.value}
                </span>
                <span aria-hidden="true">·</span>
                <span className="italic normal-case tracking-normal font-editorial text-[0.88rem] whitespace-nowrap">
                  {isSelectedUnlocked
                    ? selectedSpecimen.latinName
                    : 'Espèce cachée'}
                </span>
              </div>
              <h3 className="font-editorial text-[1.2rem] text-[#321E14] leading-snug">
                {isSelectedUnlocked
                  ? selectedSpecimen.frenchName
                  : 'À découvrir sur le plateau'}
              </h3>
              <p className="font-editorial italic text-[0.85rem] text-[#321E14]/70 mt-0.5 leading-snug">
                {isSelectedUnlocked
                  ? selectedSpecimen.note
                  : `Assemblez les nombres jusqu'à ${selectedSpecimen.value} pour presser cette fleur.`}
              </p>
            </div>
          </div>
        )}

        {/* Specimens grid */}
        <div
          className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
          data-testid="herbarium-grid"
        >
          {SPECIMENS.map((specimen) => {
            const unlocked = unlockedSet.has(specimen.value);
            const active = selectedValue === specimen.value;

            return (
              <button
                key={specimen.value}
                type="button"
                onClick={() => setSelectedValue(specimen.value)}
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
                  className="w-11 h-11 rounded-[12px] border border-[#321E14]/10 flex items-center justify-center mb-2"
                  style={{
                    backgroundColor: unlocked ? specimen.swatchBg : '#FAF0DC',
                  }}
                >
                  <BotanicalIllustration
                    value={specimen.value}
                    locked={!unlocked}
                    className="w-9 h-9"
                  />
                </div>
                <span className="font-editorial italic text-[0.95rem] text-[#321E14] tabular-nums leading-none mb-1">
                  {specimen.value}
                </span>
                <span className="text-[11px] text-[#321E14]/80 leading-snug">
                  {unlocked ? specimen.frenchName : 'À découvrir'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
