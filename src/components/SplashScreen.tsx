import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  tagline?: string;
  loadingLabel?: string;
  subtitle?: string;
  durationMs?: number;
  onComplete: () => void;
}

/**
 * Seamless pro-gamer Launch & Puzzle Transition Screen.
 * Built around the exact deep botanical emerald-pine identity of Master CrossWord (#123D2C),
 * with subtle vertical emerald stripes, floating botanical sparkles, sculpted title, and
 * a glossy animated diagonal-striped golden loading bar.
 */
export const SplashScreen: React.FC<SplashScreenProps> = ({
  tagline = 'Mots fléchés tactiques',
  loadingLabel = 'Chargement…',
  subtitle,
  durationMs = 1500,
  onComplete,
}) => {
  const [progress, setProgress] = useState(10);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const start = performance.now();
    let rafId = 0;
    const fillWindow = Math.max(400, durationMs - 260);

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / fillWindow);
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      setProgress(Math.round(10 + eased * 90));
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
      className={`mc-emerald-backdrop fixed inset-0 z-[120] overflow-hidden flex flex-col items-center justify-between px-8 py-12 pt-safe pb-safe transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle ambient botanical leaf silhouettes & golden sparkles */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 120"
        className="pointer-events-none absolute -top-4 -left-6 w-36 h-36 text-[#3EA376]/15 rotate-[18deg]"
        fill="currentColor"
      >
        <path d="M18 102C20 56 54 22 104 18C98 68 64 100 18 102Z" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 120 120"
        className="pointer-events-none absolute top-14 -right-8 w-32 h-32 text-[#3EA376]/12 -rotate-[70deg]"
        fill="currentColor"
      >
        <path d="M18 102C20 56 54 22 104 18C98 68 64 100 18 102Z" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 120 120"
        className="pointer-events-none absolute bottom-12 -left-8 w-28 h-28 text-[#3EA376]/12 rotate-[62deg]"
        fill="currentColor"
      >
        <path d="M18 102C20 56 54 22 104 18C98 68 64 100 18 102Z" />
      </svg>

      {/* Top decorative subtle golden stars */}
      <div className="w-full max-w-xs flex justify-between opacity-70 pointer-events-none pt-2">
        <span className="text-[#F5D26B] text-[14px] animate-twinkle">✦</span>
        <span className="text-[#9FD8BC] text-[10px] animate-twinkle" style={{ animationDelay: '0.7s' }}>✦</span>
        <span className="text-[#F5D26B] text-[12px] animate-twinkle" style={{ animationDelay: '1.3s' }}>✦</span>
      </div>

      {/* Centered Emblem & Sculpted Title */}
      <div className="flex flex-col items-center text-center space-y-4">
        <div className="relative animate-float-slow">
          {/* Warm soft halo behind emblem */}
          <div
            className="absolute inset-0 -m-6 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(243,207,109,0.22) 0%, rgba(67,201,132,0.12) 45%, transparent 72%)',
            }}
          />
          <div className="relative w-44 h-44 flex items-center justify-center">
            <img
              src="/splash-emblem.png"
              alt="Master CrossWord"
              className="w-full h-full object-contain drop-shadow-[0_12px_22px_rgba(0,0,0,0.42)]"
            />
          </div>
          <span
            className="pointer-events-none absolute -top-1 right-2 text-[#FFE17D] text-[18px] animate-twinkle"
            style={{ animationDelay: '0.4s' }}
          >
            ✦
          </span>
          <span
            className="pointer-events-none absolute bottom-3 -left-1 text-[#FFE17D] text-[13px] animate-twinkle"
            style={{ animationDelay: '1.1s' }}
          >
            ✦
          </span>
        </div>

        <div className="space-y-1.5">
          <h1
            className="text-[31px] font-black tracking-tight text-[#FFF8E7] leading-none"
            style={{
              textShadow: '0 3px 0 #0A251A, 0 8px 20px rgba(0,0,0,0.42)',
            }}
          >
            Master CrossWord
          </h1>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-[#F3CF6D]/35">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F5D26B]" />
            <p className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#D8EDE2]">
              {tagline}
            </p>
            <span className="w-1.5 h-1.5 rounded-full bg-[#F5D26B]" />
          </div>
        </div>
      </div>

      {/* Glossy Striped Pro-Gamer Loading Bar */}
      <div className="w-full max-w-[270px] space-y-2.5 text-center pb-2">
        <div className="flex items-center justify-between px-1">
          <span
            className="text-[12.5px] font-black uppercase tracking-[0.12em] text-[#FFE8A3]"
            style={{ textShadow: '0 1.5px 0 rgba(0,0,0,0.45)' }}
          >
            {loadingLabel}
          </span>
          <span className="text-[12px] font-black tabular-nums text-[#E5F4EC]">
            {progress}%
          </span>
        </div>

        <div className="game-bar-track-dark w-full h-[18px] p-[2px]">
          <div
            style={{ width: `${Math.max(10, progress)}%` }}
            className="game-bar-fill-gold game-bar-animated transition-[width] duration-100 ease-out overflow-hidden"
          >
            <div className="pointer-events-none absolute top-[1.5px] left-1.5 right-1.5 h-[4px] rounded-full bg-white/45" />
          </div>
        </div>

        {subtitle && (
          <p className="text-[11.5px] font-semibold text-[#B6D5C6]/90 tracking-wide truncate">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};
