import { getStrings, type Locale } from '../game/i18n';

interface ScoreCardsProps {
  score: number;
  bestScore: number;
  locale: Locale;
}

export function ScoreCards({ score, bestScore, locale }: ScoreCardsProps) {
  const t = getStrings(locale);

  return (
    <div className="grid grid-cols-2 gap-4 mb-6 sm:mb-8">
      <div
        className="p-4 rounded-[24px] border border-[#321E14]/12 bg-[#E8EFCF]/60"
        data-testid="score-current-box"
      >
        <span className="block text-[11px] uppercase tracking-[0.18em] text-[#321E14]/70 mb-1">
          {t.scoreCurrent}
        </span>
        <span
          className="font-editorial text-[1.65rem] leading-none tracking-tight text-[#321E14] tabular-nums"
          data-testid="score-current"
          aria-live="polite"
        >
          {score}
        </span>
      </div>
      <div
        className="p-4 rounded-[24px] border border-[#321E14]/12 bg-[#F5CAD9]/45"
        data-testid="score-best-box"
      >
        <span className="block text-[11px] uppercase tracking-[0.18em] text-[#321E14]/70 mb-1">
          {t.scoreBest}
        </span>
        <span
          className="font-editorial text-[1.65rem] leading-none tracking-tight text-[#321E14] tabular-nums"
          data-testid="score-best"
        >
          {bestScore}
        </span>
      </div>
    </div>
  );
}
