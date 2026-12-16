// Hybrid Audio & Native Haptics Engine:
// - Native Capacitor Haptics on Android & iOS (with navigator.vibrate fallback on mobile web)
// - Ultra-low-latency Web Audio API tactile clicks + studio-mastered MP3 celebrations
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

let audioCtx: AudioContext | null = null;
let soundEnabled = true;
let hapticsEnabled = true;

type SampleName =
  | 'win-applause'
  | 'streak-cheer'
  | 'auditorium-applause'
  | 'word-complete'
  | 'bonus-magic'
  | 'patience-chimes';

const SAMPLE_CACHE = new Map<SampleName, HTMLAudioElement>();
const ACTIVE_AUDIOS = new Set<HTMLAudioElement>();
const AUDIO_TIMERS = new Set<number>();

export function stopAllSounds() {
  for (const t of AUDIO_TIMERS) {
    window.clearTimeout(t);
  }
  AUDIO_TIMERS.clear();
  for (const el of ACTIVE_AUDIOS) {
    try {
      el.pause();
      el.currentTime = 0;
    } catch {
      // ignore
    }
  }
  ACTIVE_AUDIOS.clear();
}

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
}

export function setHapticsEnabled(enabled: boolean) {
  hapticsEnabled = enabled;
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

function getCtx(): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getSample(name: SampleName): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  let el = SAMPLE_CACHE.get(name);
  if (!el) {
    el = new Audio(`/sounds/${name}.mp3`);
    el.preload = 'auto';
    SAMPLE_CACHE.set(name, el);
  }
  return el;
}

function playSample(name: SampleName, volume = 0.85, fallback?: () => void) {
  if (!soundEnabled) return;
  const base = getSample(name);
  if (!base) {
    fallback?.();
    return;
  }
  try {
    // Clone node when already playing so overlapping celebrations never cut off awkwardly
    const node = base.paused ? base : (base.cloneNode(true) as HTMLAudioElement);
    node.volume = Math.min(1, Math.max(0, volume));
    node.currentTime = 0;
    ACTIVE_AUDIOS.add(node);
    const cleanup = () => ACTIVE_AUDIOS.delete(node);
    node.addEventListener('ended', cleanup, { once: true });
    node.addEventListener('pause', cleanup, { once: true });
    const p = node.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        ACTIVE_AUDIOS.delete(node);
        fallback?.();
      });
    }
  } catch {
    fallback?.();
  }
}

// Pre-warm key samples quietly on first user interaction for instant mobile playback
let warmed = false;
function warmSamplesOnce() {
  if (warmed || typeof window === 'undefined') return;
  warmed = true;
  (['win-applause', 'streak-cheer', 'word-complete', 'bonus-magic', 'patience-chimes', 'auditorium-applause'] as SampleName[]).forEach(
    (name) => getSample(name)
  );
}

export function haptic(
  kind: 'light' | 'medium' | 'heavy' | 'success' | 'error' | number | number[] = 'light'
) {
  if (!hapticsEnabled) return;

  // 1. Native Capacitor Haptics (works reliably on real Android APK & iOS devices!)
  try {
    if (kind === 'success') {
      Haptics.notification({ type: NotificationType.Success }).catch(() => {});
    } else if (kind === 'error') {
      Haptics.notification({ type: NotificationType.Error }).catch(() => {});
    } else if (kind === 'heavy') {
      Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {});
    } else if (kind === 'medium') {
      Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
    } else if (kind === 'light') {
      Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    } else {
      const duration = Array.isArray(kind) ? kind[0] ?? 25 : kind;
      Haptics.vibrate({ duration }).catch(() => {});
    }
  } catch {
    // fallback below
  }

  // 2. Web Vibration API fallback for mobile browsers
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      const pattern =
        kind === 'success'
          ? [20, 35, 30]
          : kind === 'error'
            ? [40, 30, 40]
            : kind === 'heavy'
              ? 35
              : kind === 'medium'
                ? 18
                : kind === 'light'
                  ? 10
                  : kind;
      navigator.vibrate(pattern);
    } catch {
      // ignore on unsupported devices
    }
  }
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainVal = 0.12,
  delay = 0,
  endFreq?: number
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.014);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

export function playTap() {
  warmSamplesOnce();
  playTone(520, 0.055, 'triangle', 0.08, 0, 640);
  haptic('light');
}

// Ascending pentatonic scale for rhythmic Candy Crush–style tile placement!
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0];

export function playPlace(stepIndex = 0) {
  warmSamplesOnce();
  const note = PENTATONIC[Math.min(PENTATONIC.length - 1, Math.max(0, stepIndex))];
  playTone(note * 0.6, 0.07, 'triangle', 0.11, 0, note * 0.48);
  playTone(note, 0.06, 'sine', 0.065, 0.012);
  haptic('medium');
}

export function playRecall() {
  playTone(460, 0.07, 'sine', 0.08, 0, 310);
  haptic('light');
}

export function playCorrect() {
  playTone(587.33, 0.12, 'sine', 0.11, 0);
  playTone(783.99, 0.14, 'sine', 0.11, 0.07);
  haptic('medium');
}

export function playWrong() {
  playTone(210, 0.14, 'sawtooth', 0.07, 0, 165);
  playTone(175, 0.16, 'sawtooth', 0.07, 0.12, 140);
  haptic('error');
}

export function playOpponentPlace() {
  playTone(410, 0.06, 'sine', 0.065, 0, 360);
}

export function playHint() {
  playSample('bonus-magic', 0.65, () => {
    playTone(740, 0.12, 'sine', 0.09, 0);
    playTone(987.77, 0.2, 'sine', 0.1, 0.09);
  });
  haptic(15);
}

export function playBonusMagic() {
  playSample('bonus-magic', 0.8, () => {
    playTone(659.25, 0.14, 'sine', 0.12, 0);
    playTone(987.77, 0.22, 'sine', 0.12, 0.08);
  });
  haptic([15, 25, 20]);
}

export function playWordComplete() {
  playSample('word-complete', 0.85, () => {
    playTone(523.25, 0.14, 'triangle', 0.12, 0);
    playTone(659.25, 0.14, 'triangle', 0.12, 0.08);
    playTone(783.99, 0.16, 'triangle', 0.13, 0.16);
    playTone(1046.5, 0.3, 'sine', 0.14, 0.24);
  });
  haptic([18, 30, 24]);
}

/** Real acoustic wind chimes when clicking Passer ("La patience paie toujours") */
export function playPatienceChime() {
  playSample('patience-chimes', 0.8, () => {
    playTone(392.0, 0.35, 'sine', 0.08, 0);
    playTone(587.33, 0.45, 'sine', 0.09, 0.14);
  });
  haptic(10);
}

/** Real cheering group applause + chimes when finding words successively! */
export function playVictoryChant() {
  playSample('streak-cheer', 0.9, () => {
    playTone(523.25, 0.2, 'triangle', 0.14, 0);
    playTone(659.25, 0.2, 'triangle', 0.14, 0.15);
    playTone(783.99, 0.35, 'triangle', 0.15, 0.3);
    playTone(1046.5, 0.5, 'sine', 0.15, 0.5);
  });
  haptic([25, 35, 25, 35, 55]);
}

/** Grand studio Orchestra Fanfare + Roaring Crowd Applause & Cheering on finishing all words! */
export function playGrandVictoryFanfare(isStreakOrDaily = false) {
  playSample('win-applause', 0.95, () => {
    playTone(523.25, 0.2, 'triangle', 0.16, 0);
    playTone(659.25, 0.2, 'triangle', 0.16, 0.15);
    playTone(783.99, 0.22, 'triangle', 0.16, 0.3);
    playTone(1046.5, 0.65, 'triangle', 0.18, 0.46);
  });
  if (isStreakOrDaily) {
    const tid = window.setTimeout(() => {
      AUDIO_TIMERS.delete(tid);
      playSample('auditorium-applause', 0.7);
    }, 1800);
    AUDIO_TIMERS.add(tid);
  }
  haptic('success');
}

export function playVictory() {
  playGrandVictoryFanfare();
}
