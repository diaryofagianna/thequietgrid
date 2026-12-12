// Gentle procedural botanical chime synthesizer via Web Audio API

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

// Warm pentatonic botanical scale (C5, D5, E5, G5, A5, C6, D6, E6, G6, A6, C7)
const SCALE_FREQS = [
  523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98,
  1760.0, 2093.0,
];

function playTone(
  freq: number,
  durationSec: number,
  volume: number,
  delaySec = 0,
  type: OscillatorType = 'sine',
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function playMoveSound(mergedValues: number[], muted: boolean): void {
  if (muted) return;

  if (mergedValues.length === 0) {
    // Soft paper-rustle / wooden tap for slide
    playTone(260, 0.06, 0.025, 0, 'triangle');
    return;
  }

  // Play ascending botanical bell chimes for merged tiles (cap to 3 notes)
  const uniqueTop = [...mergedValues].sort((a, b) => a - b).slice(-3);
  uniqueTop.forEach((val, idx) => {
    const power = Math.max(1, Math.round(Math.log2(val))) - 1;
    const freq = SCALE_FREQS[Math.min(power, SCALE_FREQS.length - 1)];
    playTone(freq, 0.24, 0.055, idx * 0.045, 'sine');
  });
}

export function playWinFanfare(muted: boolean): void {
  if (muted) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
    playTone(freq, 0.45, 0.065, idx * 0.09, 'sine');
  });
}

export function playGameOverChime(muted: boolean): void {
  if (muted) return;
  [440.0, 392.0, 329.63].forEach((freq, idx) => {
    playTone(freq, 0.35, 0.045, idx * 0.12, 'triangle');
  });
}
