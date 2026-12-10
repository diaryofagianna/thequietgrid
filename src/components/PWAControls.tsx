import { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.currentTarget.blur();
          void install();
        }}
        aria-label="Installer l'application"
        title="Installer l'application"
        data-testid="btn-pwa-install"
        className="w-[42px] h-[42px] bg-[#FAF0DC]/80 border border-[#321E14]/15 rounded-full cursor-pointer flex items-center justify-center text-[#321E14] transition-colors duration-200 hover:bg-[#C3DCCA]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
      >
        <Download className="w-[17px] h-[17px]" aria-hidden="true" />
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            setShowIOSGuide(true);
          }}
          aria-label="Ajouter à l'écran d'accueil"
          title="Ajouter à l'écran d'accueil"
          data-testid="btn-ios-install"
          className="w-[42px] h-[42px] bg-[#FAF0DC]/80 border border-[#321E14]/15 rounded-full cursor-pointer flex items-center justify-center text-[#321E14] transition-colors duration-200 hover:bg-[#C3DCCA]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#321E14]"
        >
          <Download className="w-[17px] h-[17px]" aria-hidden="true" />
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#321E14]/35 p-4"
          >
            <div className="w-full max-w-[340px] rounded-[28px] border-2 border-[#321E14]/20 bg-[#FAF0DC] p-6 shadow-xl text-[#321E14]">
              <div className="flex items-start justify-between gap-3 mb-3">
                <h2
                  id="ios-install-title"
                  className="font-editorial text-[1.4rem] leading-tight"
                >
                  Installer sur iPhone
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Fermer"
                  className="w-9 h-9 rounded-full border border-[#321E14]/15 flex items-center justify-center hover:bg-[#FAB4B4]/50 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="space-y-2.5 text-[13px] leading-relaxed text-[#321E14]/85 mb-5">
                <li className="flex items-center gap-2">
                  <span>1. Touchez le bouton</span>
                  <Share className="w-4 h-4 inline shrink-0 text-[#F15F57]" aria-hidden="true" />
                  <strong>Partager</strong>
                  <span>dans Safari.</span>
                </li>
                <li>
                  2. Choisissez <strong>Sur l&apos;écran d&apos;accueil</strong>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[42px] rounded-full bg-[#321E14] text-[#FAF0DC] text-[11px] uppercase tracking-[0.2em] cursor-pointer hover:bg-[#F15F57] hover:text-[#321E14] transition-colors duration-200"
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-indicator"
      className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-[16px] border border-[#321E14]/20 bg-[#FAD282] px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] text-[#321E14] shadow-md"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Mode hors ligne · Archive locale</span>
    </div>
  );
}
