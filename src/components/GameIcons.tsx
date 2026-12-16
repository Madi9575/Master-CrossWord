import React from 'react';

interface IconProps {
  className?: string;
}

/** Sculpted 3D glossy gold star-coin */
export const CoinIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <circle cx="20" cy="22" r="16" fill="#B45309" />
    <circle cx="20" cy="19" r="16" fill="url(#coinGrad)" stroke="#92400E" strokeWidth="1.5" />
    <circle cx="20" cy="19" r="12" fill="url(#coinInner)" stroke="#D97706" strokeWidth="1.2" />
    <path
      d="M20 11.5L22.3 16.2L27.5 16.9L23.7 20.6L24.6 25.8L20 23.3L15.4 25.8L16.3 20.6L12.5 16.9L17.7 16.2L20 11.5Z"
      fill="#FFFBEB"
      stroke="#B45309"
      strokeWidth="1"
      strokeLinejoin="round"
    />
    <ellipse cx="14.5" cy="10.5" rx="4" ry="2" transform="rotate(-28 14.5 10.5)" fill="#FFFFFF" opacity="0.65" />
    <defs>
      <linearGradient id="coinGrad" x1="8" y1="5" x2="32" y2="33" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="0.5" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
      <linearGradient id="coinInner" x1="12" y1="9" x2="28" y2="29" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FBBF24" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
    </defs>
  </svg>
);

/** Chunky 3D glossy golden star (filled or dim unlit) */
export const StarGameIcon: React.FC<IconProps & { active?: boolean }> = ({
  className = 'w-6 h-6',
  active = true,
}) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <path
      d="M20 6L24.3 14.6L33.8 16L26.9 22.7L28.5 32.2L20 27.7L11.5 32.2L13.1 22.7L6.2 16L15.7 14.6L20 6Z"
      transform="translate(0 2.5)"
      fill={active ? '#B45309' : '#64748B'}
      opacity={active ? 1 : 0.35}
    />
    <path
      d="M20 5L24.3 13.6L33.8 15L26.9 21.7L28.5 31.2L20 26.7L11.5 31.2L13.1 21.7L6.2 15L15.7 13.6L20 5Z"
      fill={active ? 'url(#star3d)' : '#CBD5E1'}
      stroke={active ? '#B45309' : '#94A3B8'}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    {active && (
      <ellipse cx="17" cy="14" rx="3.2" ry="1.6" transform="rotate(-30 17 14)" fill="#FFFFFF" opacity="0.7" />
    )}
    <defs>
      <linearGradient id="star3d" x1="10" y1="6" x2="30" y2="32" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="0.55" stopColor="#FACC15" />
        <stop offset="1" stopColor="#EA580C" />
      </linearGradient>
    </defs>
  </svg>
);

/** Faceted 3D Emerald/Gold Rank Gem */
export const GemRankIcon: React.FC<IconProps & { color?: string; dark?: string; light?: string }> = ({
  className = 'w-7 h-7',
  color = '#10B981',
  dark = '#047857',
  light = '#A7F3D0',
}) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <polygon points="20,4 33,20 20,36 7,20" fill={dark} />
    <polygon points="20,4 33,20 20,20" fill={color} />
    <polygon points="20,4 7,20 20,20" fill={light} />
    <polygon points="20,36 33,20 20,20" fill={dark} />
    <polygon points="20,36 7,20 20,20" fill={color} />
    <polygon points="20,4 33,20 20,36 7,20" stroke="#064E3B" strokeWidth="1.5" strokeLinejoin="round" />
    <polygon points="20,10 26,20 20,30 14,20" fill="#FFFFFF" opacity="0.22" />
  </svg>
);

/** Chunky 3D glossy golden swap/exchange double arrows */
export const SwapGameIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <path
      d="M8 17C9.5 10.5 15 7 22 7.5C25.5 7.8 28.2 9.2 30.2 11.4L33 8.8L32.8 18.8L22.8 18.4L25.6 15.8C24.2 14.3 22.3 13.4 20 13.4C16.6 13.4 14 15.2 13 18.2L8 17Z"
      fill="url(#swapGold)"
      stroke="#78350F"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M32 23C30.5 29.5 25 33 18 32.5C14.5 32.2 11.8 30.8 9.8 28.6L7 31.2L7.2 21.2L17.2 21.6L14.4 24.2C15.8 25.7 17.7 26.6 20 26.6C23.4 26.6 26 24.8 27 21.8L32 23Z"
      fill="url(#swapGold)"
      stroke="#78350F"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <ellipse cx="18" cy="10.2" rx="3.2" ry="1.2" fill="#FFFFFF" opacity="0.7" />
    <defs>
      <linearGradient id="swapGold" x1="8" y1="7" x2="32" y2="33" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="0.55" stopColor="#FBBF24" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
    </defs>
  </svg>
);

/** Chunky 3D glossy golden lightbulb hint icon */
export const HintGameIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <path
      d="M20 6C13.5 6 8.5 11 8.5 17.2C8.5 21.2 10.7 24.2 13.5 26.5C14.4 27.3 15 28.5 15 29.8H25C25 28.5 25.6 27.3 26.5 26.5C29.3 24.2 31.5 21.2 31.5 17.2C31.5 11 26.5 6 20 6Z"
      fill="url(#bulbGold)"
      stroke="#78350F"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <rect x="15" y="29.5" width="10" height="4.5" rx="2" fill="#94A3B8" stroke="#334155" strokeWidth="1.6" />
    <path d="M17.5 34.5H22.5" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
    <ellipse cx="15.5" cy="13.5" rx="3" ry="4.5" transform="rotate(-24 15.5 13.5)" fill="#FFFFFF" opacity="0.65" />
    <defs>
      <linearGradient id="bulbGold" x1="10" y1="6" x2="30" y2="30" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF9C3" />
        <stop offset="0.5" stopColor="#FACC15" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
    </defs>
  </svg>
);

/** Sculpted 3D Magnifier Word Reveal Icon */
export const WordGameIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <path d="M26 26L34 34" stroke="#78350F" strokeWidth="5.5" strokeLinecap="round" />
    <path d="M26 26L33.5 33.5" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
    <circle cx="18" cy="18" r="11.5" fill="url(#lens3d)" stroke="#1E3A8A" strokeWidth="2" />
    <path
      d="M12.5 14.5L14.8 22L18 16L21.2 22L23.5 14.5"
      stroke="#FFFFFF"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <ellipse cx="13.5" cy="11.5" rx="3" ry="1.5" transform="rotate(-32 13.5 11.5)" fill="#FFFFFF" opacity="0.65" />
    <defs>
      <linearGradient id="lens3d" x1="8" y1="8" x2="28" y2="28" gradientUnits="userSpaceOnUse">
        <stop stopColor="#60A5FA" />
        <stop offset="1" stopColor="#1D4ED8" />
      </linearGradient>
    </defs>
  </svg>
);

/** Sculpted 3D Recall / Rewind Arrow */
export const RecallGameIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <path
      d="M16 10L6.5 18.5L16 27V21.5C22.5 21.5 26.8 23.8 29.8 29.5C29.4 20.5 24.5 14.8 16 14.5V10Z"
      fill="url(#recallCoral)"
      stroke="#7F1D1D"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <ellipse cx="14" cy="15" rx="2.5" ry="1.1" transform="rotate(-25 14 15)" fill="#FFFFFF" opacity="0.65" />
    <defs>
      <linearGradient id="recallCoral" x1="7" y1="10" x2="29" y2="29" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FCA5A5" />
        <stop offset="0.5" stopColor="#EF4444" />
        <stop offset="1" stopColor="#B91C1C" />
      </linearGradient>
    </defs>
  </svg>
);

/** Chunky 3D glossy green Checkmark */
export const CheckGameIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <path
      d="M8 21.5L16.2 29.5L32.5 11.5"
      stroke="#14532D"
      strokeWidth="7.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8 20.5L16.2 28.5L32.5 10.5"
      stroke="url(#chkGreen)"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <defs>
      <linearGradient id="chkGreen" x1="8" y1="10" x2="32" y2="30" gradientUnits="userSpaceOnUse">
        <stop stopColor="#86EFAC" />
        <stop offset="0.5" stopColor="#22C55E" />
        <stop offset="1" stopColor="#15803D" />
      </linearGradient>
    </defs>
  </svg>
);

/** Chunky 3D glossy coral X close icon */
export const CloseGameIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <path d="M11 11L29 29M29 11L11 29" stroke="#7F1D1D" strokeWidth="7.5" strokeLinecap="round" />
    <path d="M11 10L29 28M29 10L11 28" stroke="url(#xCoral)" strokeWidth="5" strokeLinecap="round" />
    <defs>
      <linearGradient id="xCoral" x1="10" y1="10" x2="30" y2="30" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FCA5A5" />
        <stop offset="0.5" stopColor="#EF4444" />
        <stop offset="1" stopColor="#B91C1C" />
      </linearGradient>
    </defs>
  </svg>
);

/** Chunky 3D emerald directional arrow (left or right) */
export const ArrowGameIcon: React.FC<IconProps & { dir: 'left' | 'right' }> = ({
  className = 'w-6 h-6',
  dir,
}) => (
  <svg
    viewBox="0 0 40 40"
    className={className}
    style={{ transform: dir === 'left' ? 'scaleX(-1)' : undefined }}
    fill="none"
  >
    <path
      d="M9 15H20V9.5L32.5 20L20 30.5V25H9V15Z"
      transform="translate(0 1.8)"
      fill="#14532D"
    />
    <path
      d="M9 14H20V8.5L32.5 19L20 29.5V24H9V14Z"
      fill="url(#arrGrn)"
      stroke="#14532D"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <ellipse cx="18" cy="14" rx="4" ry="1.3" fill="#FFFFFF" opacity="0.55" />
    <defs>
      <linearGradient id="arrGrn" x1="9" y1="8" x2="32" y2="29" gradientUnits="userSpaceOnUse">
        <stop stopColor="#86EFAC" />
        <stop offset="0.5" stopColor="#22C55E" />
        <stop offset="1" stopColor="#15803D" />
      </linearGradient>
    </defs>
  </svg>
);

/** Sculpted 3D Gear Settings Icon */
export const SettingsGameIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <path
      d="M17.2 6H22.8L23.8 10.2C24.9 10.6 25.9 11.2 26.8 11.9L30.8 10.4L33.6 15.2L30.3 18C30.5 19.3 30.5 20.7 30.3 22L33.6 24.8L30.8 29.6L26.8 28.1C25.9 28.8 24.9 29.4 23.8 29.8L22.8 34H17.2L16.2 29.8C15.1 29.4 14.1 28.8 13.2 28.1L9.2 29.6L6.4 24.8L9.7 22C9.5 20.7 9.5 19.3 9.7 18L6.4 15.2L9.2 10.4L13.2 11.9C14.1 11.2 15.1 10.6 16.2 10.2L17.2 6Z"
      fill="url(#gearGrad)"
      stroke="#334155"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle cx="20" cy="20" r="5" fill="#F8FAFC" stroke="#334155" strokeWidth="1.8" />
    <defs>
      <linearGradient id="gearGrad" x1="8" y1="6" x2="32" y2="34" gradientUnits="userSpaceOnUse">
        <stop stopColor="#E2E8F0" />
        <stop offset="0.5" stopColor="#94A3B8" />
        <stop offset="1" stopColor="#64748B" />
      </linearGradient>
    </defs>
  </svg>
);

/** Sculpted 3D Booster Chest / Shop Icon */
export const ShopGameIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <rect x="6" y="15" width="28" height="19" rx="5" fill="url(#chestWood)" stroke="#78350F" strokeWidth="1.8" />
    <path d="M6 17C6 11.5 10.5 8 16 8H24C29.5 8 34 11.5 34 17V19H6V17Z" fill="url(#chestTop)" stroke="#78350F" strokeWidth="1.8" />
    <rect x="6" y="17.5" width="28" height="3.5" fill="#FBBF24" stroke="#78350F" strokeWidth="1.2" />
    <rect x="16.5" y="16" width="7" height="7.5" rx="2" fill="#FEF08A" stroke="#78350F" strokeWidth="1.5" />
    <circle cx="20" cy="19.5" r="1.4" fill="#78350F" />
    <defs>
      <linearGradient id="chestWood" x1="6" y1="15" x2="34" y2="34" gradientUnits="userSpaceOnUse">
        <stop stopColor="#D97706" />
        <stop offset="1" stopColor="#92400E" />
      </linearGradient>
      <linearGradient id="chestTop" x1="6" y1="8" x2="34" y2="19" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F59E0B" />
        <stop offset="1" stopColor="#B45309" />
      </linearGradient>
    </defs>
  </svg>
);

/** Sculpted 3D Play Triangle */
export const PlayGameIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" className={className} fill="none">
    <path
      d="M9 6.5L25.5 16L9 25.5V6.5Z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
  </svg>
);

/** Sculpted 3D Flame Streak Icon */
export const FlameGameIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <path
      d="M21 5C21 5 29.5 12 29.5 21.5C29.5 28.5 25 34 19.5 34C13.5 34 9.5 29 9.5 22.8C9.5 17.5 13 13.5 15 11.5C15 14.5 16.8 16 18 16C17.5 12 19 8 21 5Z"
      fill="url(#flmGrad)"
      stroke="#9A3412"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M20 19C20 19 24.5 22.5 24.5 26.8C24.5 30 22.2 32 19.8 32C17.2 32 15.2 29.8 15.2 27C15.2 23.5 18 21 20 19Z"
      fill="#FEF08A"
    />
    <defs>
      <linearGradient id="flmGrad" x1="12" y1="6" x2="28" y2="34" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FACC15" />
        <stop offset="0.5" stopColor="#F97316" />
        <stop offset="1" stopColor="#DC2626" />
      </linearGradient>
    </defs>
  </svg>
);
