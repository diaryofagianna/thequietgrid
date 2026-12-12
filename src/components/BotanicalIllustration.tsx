import { useEffect, useState } from 'react';
import { getSpecimenImagePath } from '../game/herbarium';

interface BotanicalIllustrationProps {
  value: number;
  locked?: boolean;
  alt?: string;
  className?: string;
}

export function BotanicalIllustration({
  value,
  locked = false,
  alt = '',
  className = 'w-12 h-12',
}: BotanicalIllustrationProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [value, locked]);

  if (locked) {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M32 52V20"
          stroke="#321E14"
          strokeOpacity="0.22"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="3 3"
        />
        <path
          d="M32 34C22 33 17 26 19 19C25 19 31 24 32 34Z"
          stroke="#321E14"
          strokeOpacity="0.2"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <path
          d="M32 29C41 28 45 22 44 15C38 15 33 20 32 29Z"
          stroke="#321E14"
          strokeOpacity="0.2"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
      </svg>
    );
  }

  const baseUrl =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  const imageSrc = getSpecimenImagePath(value, baseUrl);

  if (imageSrc && !imgError) {
    return (
      <img
        src={imageSrc}
        alt={alt}
        draggable={false}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${className} object-contain select-none`}
      />
    );
  }

  switch (value) {
    case 2:
      // Graine de Mousse — delicate moss sprout
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 52C32 40 32 30 32 20" stroke="#321E14" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M32 36C24 36 18 30 20 23C27 23 32 28 32 36Z" fill="#C3DCCA" stroke="#321E14" strokeWidth="1.6" />
          <path d="M32 32C40 31 45 25 43 18C36 19 32 24 32 32Z" fill="#E8EFCF" stroke="#321E14" strokeWidth="1.6" />
          <circle cx="32" cy="17" r="2.8" fill="#FAD282" stroke="#321E14" strokeWidth="1.4" />
        </svg>
      );
    case 4:
      // Bouton de Pâquerette — daisy bud
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 53V26" stroke="#321E14" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M32 42C24 41 20 36 22 31C27 31 31 35 32 42Z" fill="#C3DCCA" stroke="#321E14" strokeWidth="1.5" />
          <circle cx="32" cy="21" r="10" fill="#FAF0DC" stroke="#321E14" strokeWidth="1.6" />
          <circle cx="32" cy="21" r="4.5" fill="#FAD282" stroke="#321E14" strokeWidth="1.5" />
          <path d="M32 11V14M32 28V31M22 21H25M39 21H42" stroke="#321E14" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 8:
      // Brin de Menthe — layered mint sprig
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 54V14" stroke="#321E14" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M32 42C22 41 17 34 19 27C26 27 31 33 32 42Z" fill="#C3DCCA" stroke="#321E14" strokeWidth="1.6" />
          <path d="M32 38C42 37 47 30 45 23C38 23 33 29 32 38Z" fill="#E8EFCF" stroke="#321E14" strokeWidth="1.6" />
          <path d="M32 26C24 25 20 19 22 14C27 14 31 19 32 26Z" fill="#C3DCCA" stroke="#321E14" strokeWidth="1.5" />
          <path d="M32 22C39 21 43 16 41 11C36 11 33 16 32 22Z" fill="#E8EFCF" stroke="#321E14" strokeWidth="1.5" />
        </svg>
      );
    case 16:
      // Pétale de Bruyère — heather bells
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M30 53C30 39 33 25 36 12" stroke="#321E14" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="25" cy="36" rx="4.5" ry="6" transform="rotate(-25 25 36)" fill="#F5CAD9" stroke="#321E14" strokeWidth="1.5" />
          <ellipse cx="38" cy="30" rx="4.5" ry="6" transform="rotate(20 38 30)" fill="#FAB4B4" stroke="#321E14" strokeWidth="1.5" />
          <ellipse cx="27" cy="23" rx="4" ry="5.5" transform="rotate(-20 27 23)" fill="#F5CAD9" stroke="#321E14" strokeWidth="1.5" />
          <ellipse cx="38" cy="18" rx="3.5" ry="4.5" transform="rotate(20 38 18)" fill="#FAD282" stroke="#321E14" strokeWidth="1.4" />
        </svg>
      );
    case 32:
      // Églantine Sauvage — five-petal wild rose
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 54V33" stroke="#321E14" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M32 45C24 44 21 39 23 35C27 35 31 39 32 45Z" fill="#C3DCCA" stroke="#321E14" strokeWidth="1.5" />
          <circle cx="32" cy="17" r="6" fill="#FAB4B4" stroke="#321E14" strokeWidth="1.5" />
          <circle cx="40" cy="23" r="6" fill="#F5CAD9" stroke="#321E14" strokeWidth="1.5" />
          <circle cx="37" cy="32" r="6" fill="#FAB4B4" stroke="#321E14" strokeWidth="1.5" />
          <circle cx="27" cy="32" r="6" fill="#F5CAD9" stroke="#321E14" strokeWidth="1.5" />
          <circle cx="24" cy="23" r="6" fill="#FAB4B4" stroke="#321E14" strokeWidth="1.5" />
          <circle cx="32" cy="25" r="4.5" fill="#FAD282" stroke="#321E14" strokeWidth="1.5" />
        </svg>
      );
    case 64:
      // Coquelicot Rouge — coral poppy
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 54C32 42 30 34 32 28" stroke="#321E14" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M32 46C40 45 44 40 42 35C37 35 33 40 32 46Z" fill="#C3DCCA" stroke="#321E14" strokeWidth="1.5" />
          <path d="M18 23C18 14 26 11 32 16C38 11 46 14 46 23C46 31 39 34 32 34C25 34 18 31 18 23Z" fill="#F15F57" stroke="#321E14" strokeWidth="1.7" />
          <circle cx="32" cy="24" r="4" fill="#321E14" />
          <circle cx="32" cy="24" r="1.5" fill="#FAD282" />
        </svg>
      );
    case 128:
      // Capucine d'Or — nasturtium bloom
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 54V32" stroke="#321E14" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="22" cy="42" r="6.5" fill="#E8EFCF" stroke="#321E14" strokeWidth="1.5" />
          <path d="M32 12L37 22L48 22L40 29L43 39L32 33L21 39L24 29L16 22L27 22Z" fill="#FAD282" stroke="#321E14" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="32" cy="26" r="4.5" fill="#F15F57" stroke="#321E14" strokeWidth="1.5" />
        </svg>
      );
    case 256:
      // Tournesol de Nuit — nocturnal sunflower
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 54V34" stroke="#321E14" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="32" cy="24" r="14" fill="#FAD282" stroke="#321E14" strokeWidth="1.6" strokeDasharray="4 2" />
          <circle cx="32" cy="24" r="10.5" fill="#FAD282" stroke="#321E14" strokeWidth="1.6" />
          <circle cx="32" cy="24" r="6" fill="#321E14" />
          <circle cx="30" cy="22.5" r="1" fill="#FAF0DC" />
          <circle cx="34" cy="25" r="1" fill="#FAF0DC" />
        </svg>
      );
    case 512:
      // Pivoine Ancienne — layered antique peony
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 54V34" stroke="#321E14" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M32 45C24 44 20 39 22 34C27 34 31 38 32 45Z" fill="#C3DCCA" stroke="#321E14" strokeWidth="1.5" />
          <circle cx="32" cy="24" r="13" fill="#FAB4B4" stroke="#321E14" strokeWidth="1.6" />
          <circle cx="32" cy="24" r="9" fill="#F5CAD9" stroke="#321E14" strokeWidth="1.5" />
          <path d="M26 24C26 20 30 18 33 20C36 22 35 27 31 27C28 27 27 25 28 23" stroke="#321E14" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 1024:
      // Muguet des Bois — lily of the valley (matches the app icon!)
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M22 52C20 34 26 20 42 14" stroke="#321E14" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M22 52C29 44 37 39 44 38C42 46 33 52 22 52Z" fill="#C3DCCA" stroke="#321E14" strokeWidth="1.5" />
          <path d="M27 27C27 23 33 23 33 27L34 32H26L27 27Z" fill="#FAF0DC" stroke="#321E14" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M33 20C33 16 39 16 39 20L40 25H32L33 20Z" fill="#FAF0DC" stroke="#321E14" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M40 16C40 13 45 13 45 16L46 20H39L40 16Z" fill="#FAF0DC" stroke="#321E14" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case 2048:
    default:
      // Fleur Éternelle — full botanical bloom crown
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 54V33" stroke="#321E14" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M32 46C23 45 19 39 21 34C26 34 31 39 32 46Z" fill="#C3DCCA" stroke="#321E14" strokeWidth="1.5" />
          <path d="M32 46C41 45 45 39 43 34C38 34 33 39 32 46Z" fill="#E8EFCF" stroke="#321E14" strokeWidth="1.5" />
          <circle cx="32" cy="14" r="5.5" fill="#F15F57" stroke="#321E14" strokeWidth="1.5" />
          <circle cx="41" cy="20" r="5.5" fill="#FAB4B4" stroke="#321E14" strokeWidth="1.5" />
          <circle cx="39" cy="30" r="5.5" fill="#FAD282" stroke="#321E14" strokeWidth="1.5" />
          <circle cx="25" cy="30" r="5.5" fill="#F5CAD9" stroke="#321E14" strokeWidth="1.5" />
          <circle cx="23" cy="20" r="5.5" fill="#C3DCCA" stroke="#321E14" strokeWidth="1.5" />
          <circle cx="32" cy="23" r="5" fill="#FAF0DC" stroke="#F15F57" strokeWidth="1.8" />
        </svg>
      );
  }
}
