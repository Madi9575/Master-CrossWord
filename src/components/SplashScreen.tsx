import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  subtitle?: string;
  durationMs?: number;
  onComplete: () => void;
}

/**
 * Seamless native-style Launch & Puzzle Transition Loader.
 * Background matches the exact botanical emerald-pine canvas of the Master CrossWord logo (#123D2C).
 */
export const SplashScreen: React.FC<SplashScreenProps> = ({
  subtitle = 'Préparation des grilles…',
  durationMs = 1550,
  onComplete,
}) => {
  const [progress, setProgress] = useState(8);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / (durationMs - 260));
      // Smooth ease-out curve so loading feels responsive & alive
      const eased = 1 - Math.pow(1 - ratio, 2.4);
      setProgress(Math.round(8 + eased * 92));
      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    const fadeTimer = window.setTimeout(() => setFading(true), durationMs - 260);
    const doneTimer = window.setTimeout(() => onComplete(), durationMs);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [durationMs, onComplete]);

  return (
    <div
      style={{
        background: 'radial-gradient(circle at 38% 34%, #214F3B 0%, #123D2C 52%, #0B2D20 100%)',
      }}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between px-8 py-14 pt-safe pb-safe transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div />

      {/* Seamless centered logo melting into the matching forest background */}
      <div className="flex flex-col items-center text-center space-y-5">
        <div
          className="w-40 h-40 rounded-[36px] overflow-hidden flex items-center justify-center"
          style={{
            WebkitMaskImage: 'radial-gradient(circle at center, black 64%, transparent 100%)',
            maskImage: 'radial-gradient(circle at center, black 64%, transparent 100%)',
          }}
        >
          <img
            src="/app-icon-192.png"
            alt="Master CrossWord"
            className="w-full h-full object-cover scale-[1.06]"
          />
        </div>

        <div className="space-y-1">
          <h1 className="text-[24px] font-bold tracking-tight text-[#F6F1E6]">
            Master CrossWord
          </h1>
          <p className="text-[13px] font-medium text-[#A9C6B8]">
            Mots fléchés tactiques
          </p>
        </div>
      </div>

      {/* Slim editorial loading bar */}
      <div className="w-full max-w-[220px] space-y-2.5 text-center">
        <div className="w-full h-[5px] rounded-full bg-white/15 overflow-hidden">
          <div
            style={{ width: `${progress}%`, backgroundColor: '#EFE3C8' }}
            className="h-full rounded-full transition-[width] duration-100 ease-out"
          />
        </div>
        <p className="text-[11.5px] font-medium text-[#A9C6B8]/90 tracking-wide">
          {subtitle}
        </p>
      </div>
    </div>
  );
};
