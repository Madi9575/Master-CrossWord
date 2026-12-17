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

/** Chunky 3D glossy golden star */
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

/** Faceted 3D Rank Gem */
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

/** Chunky 3D glossy golden swap double arrows */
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

/** Chunky 3D emerald directional arrow */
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
    <path d="M9 15H20V9.5L32.5 20L20 30.5V25H9V15Z" transform="translate(0 1.8)" fill="#14532D" />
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

/** Sculpted 3D Crossed Swords (Duel IA) */
export const SwordsGameIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <path d="M9 9L28 28M31 9L12 28" stroke="#475569" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M9 9L26 26M31 9L14 26" stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M23 29L30 22M17 29L10 22" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="31" cy="31" r="3" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
    <circle cx="9" cy="31" r="3" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
  </svg>
);

/** Sculpted 3D Player Shield/Avatar (Mode Solo & Profil Tab) */
export const UserGameIcon: React.FC<IconProps & { active?: boolean }> = ({
  className = 'w-7 h-7',
  active = true,
}) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <circle
      cx="20"
      cy="14"
      r="7"
      fill={active ? 'url(#usrGrn)' : '#CBD5E1'}
      stroke={active ? '#14532D' : '#64748B'}
      strokeWidth="1.8"
    />
    <path
      d="M8.5 33C9.5 26 14 23 20 23C26 23 30.5 26 31.5 33H8.5Z"
      fill={active ? 'url(#usrGrn)' : '#CBD5E1'}
      stroke={active ? '#14532D' : '#64748B'}
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <defs>
      <linearGradient id="usrGrn" x1="10" y1="8" x2="30" y2="33" gradientUnits="userSpaceOnUse">
        <stop stopColor="#6EE7B7" />
        <stop offset="1" stopColor="#15803D" />
      </linearGradient>
    </defs>
  </svg>
);

/** Sculpted 3D Royal Crown */
export const CrownGameIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <path
      d="M6 28L9 13L16 19L20 9L24 19L31 13L34 28H6Z"
      fill="url(#crnGold)"
      stroke="#78350F"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <rect x="6" y="28" width="28" height="5" rx="2.5" fill="#D97706" stroke="#78350F" strokeWidth="1.6" />
    <circle cx="20" cy="22" r="2.2" fill="#EF4444" />
    <circle cx="13" cy="23.5" r="1.8" fill="#3B82F6" />
    <circle cx="27" cy="23.5" r="1.8" fill="#3B82F6" />
    <defs>
      <linearGradient id="crnGold" x1="8" y1="10" x2="32" y2="30" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="0.6" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#B45309" />
      </linearGradient>
    </defs>
  </svg>
);

/** Sculpted 3D Sound Speaker */
export const SoundGameIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <path
      d="M7 15.5H13.5L23 8.5V31.5L13.5 24.5H7C5.9 24.5 5 23.6 5 22.5V17.5C5 16.4 5.9 15.5 7 15.5Z"
      fill="url(#sndBlue)"
      stroke="#1E3A8A"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M27.5 15C29.5 17 29.5 23 27.5 25" stroke="#3B82F6" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M31.5 11.5C35 15.5 35 24.5 31.5 28.5" stroke="#60A5FA" strokeWidth="2.8" strokeLinecap="round" />
    <defs>
      <linearGradient id="sndBlue" x1="6" y1="9" x2="24" y2="31" gradientUnits="userSpaceOnUse">
        <stop stopColor="#93C5FD" />
        <stop offset="1" stopColor="#1D4ED8" />
      </linearGradient>
    </defs>
  </svg>
);

/** Sculpted 3D Vibrate Phone */
export const VibrateGameIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <rect x="13" y="6" width="14" height="28" rx="4" fill="url(#vibPurp)" stroke="#4C1D95" strokeWidth="1.8" />
    <rect x="16" y="10" width="8" height="17" rx="1.5" fill="#F5F3FF" />
    <circle cx="20" cy="30.5" r="1.4" fill="#EDE9FE" />
    <path d="M8.5 13L6.5 16.5L8.5 20L6.5 23.5L8.5 27" stroke="#8B5CF6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M31.5 13L33.5 16.5L31.5 20L33.5 23.5L31.5 27" stroke="#8B5CF6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <defs>
      <linearGradient id="vibPurp" x1="13" y1="6" x2="27" y2="34" gradientUnits="userSpaceOnUse">
        <stop stopColor="#C4B5FD" />
        <stop offset="1" stopColor="#6D28D9" />
      </linearGradient>
    </defs>
  </svg>
);

/** Sculpted 3D Book (Carnet de mots) */
export const BookGameIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <path d="M6 10C6 8.5 7.5 7.5 9.5 7.5H19V31.5H9.5C7.5 31.5 6 30.5 6 29V10Z" fill="url(#bkGrn)" stroke="#14532D" strokeWidth="1.8" />
    <path d="M34 10C34 8.5 32.5 7.5 30.5 7.5H21V31.5H30.5C32.5 31.5 34 30.5 34 29V10Z" fill="url(#bkGrn)" stroke="#14532D" strokeWidth="1.8" />
    <path d="M9 11H16.5V27.5H9V11Z" fill="#FFFBEB" />
    <path d="M23.5 11H31V27.5H23.5V11Z" fill="#FFFBEB" />
    <defs>
      <linearGradient id="bkGrn" x1="6" y1="8" x2="34" y2="32" gradientUnits="userSpaceOnUse">
        <stop stopColor="#6EE7B7" />
        <stop offset="1" stopColor="#15803D" />
      </linearGradient>
    </defs>
  </svg>
);

/** Sculpted 3D Ribbon Medal (Réussites) */
export const MedalGameIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <path d="M13 24L10 35L17 31.5L20 35V24" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M27 24L30 35L23 31.5L20 35V24" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="20" cy="16" r="10.5" fill="url(#medGold)" stroke="#92400E" strokeWidth="1.8" />
    <path d="M20 10.5L21.7 14L25.6 14.5L22.8 17.2L23.5 21L20 19.2L16.5 21L17.2 17.2L14.4 14.5L18.3 14L20 10.5Z" fill="#FFFBEB" />
    <defs>
      <linearGradient id="medGold" x1="10" y1="6" x2="30" y2="26" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
    </defs>
  </svg>
);

/** Sculpted 3D Globe (Dictionnaires) */
export const GlobeGameIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <circle cx="20" cy="20" r="14" fill="url(#glbBlue)" stroke="#1E3A8A" strokeWidth="1.8" />
    <ellipse cx="20" cy="20" rx="6.5" ry="14" stroke="#DBEAFE" strokeWidth="1.6" />
    <path d="M6.5 20H33.5M8.5 13H31.5M8.5 27H31.5" stroke="#DBEAFE" strokeWidth="1.6" />
    <ellipse cx="14.5" cy="11.5" rx="3.5" ry="1.8" transform="rotate(-28 14.5 11.5)" fill="#FFFFFF" opacity="0.6" />
    <defs>
      <linearGradient id="glbBlue" x1="8" y1="6" x2="32" y2="34" gradientUnits="userSpaceOnUse">
        <stop stopColor="#60A5FA" />
        <stop offset="1" stopColor="#1D4ED8" />
      </linearGradient>
    </defs>
  </svg>
);

/** Sculpted 3D Help Question Badge */
export const HelpGameIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <circle cx="20" cy="20" r="14" fill="url(#hlpGrn)" stroke="#14532D" strokeWidth="1.8" />
    <path d="M16 15.5C16 13 17.8 11.5 20.2 11.5C22.6 11.5 24.3 13 24.3 15.2C24.3 17.2 22.8 18.2 21.3 19.2C20.3 19.9 19.8 20.6 19.8 22" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    <circle cx="19.8" cy="27" r="2" fill="#FFFFFF" />
    <defs>
      <linearGradient id="hlpGrn" x1="8" y1="6" x2="32" y2="34" gradientUnits="userSpaceOnUse">
        <stop stopColor="#6EE7B7" />
        <stop offset="1" stopColor="#15803D" />
      </linearGradient>
    </defs>
  </svg>
);

/** Sculpted 3D Smartphone Install Icon */
export const PhoneGameIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <rect x="11" y="5" width="18" height="30" rx="4.5" fill="url(#phnSky)" stroke="#0369A1" strokeWidth="1.8" />
    <rect x="14" y="9" width="12" height="19" rx="1.5" fill="#F0F9FF" />
    <circle cx="20" cy="31.5" r="1.5" fill="#E0F2FE" />
    <defs>
      <linearGradient id="phnSky" x1="11" y1="5" x2="29" y2="35" gradientUnits="userSpaceOnUse">
        <stop stopColor="#7DD3FC" />
        <stop offset="1" stopColor="#0284C7" />
      </linearGradient>
    </defs>
  </svg>
);

/** Sculpted 3D Play/Compass Tab Icon */
export const PlayTabGameIcon: React.FC<IconProps & { active?: boolean }> = ({
  className = 'w-7 h-7',
  active = true,
}) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <circle
      cx="20"
      cy="20"
      r="14"
      fill={active ? 'url(#tabGrn)' : '#CBD5E1'}
      stroke={active ? '#14532D' : '#64748B'}
      strokeWidth="1.8"
    />
    <path d="M16.5 13.5L27 20L16.5 26.5V13.5Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
    <defs>
      <linearGradient id="tabGrn" x1="8" y1="6" x2="32" y2="34" gradientUnits="userSpaceOnUse">
        <stop stopColor="#6EE7B7" />
        <stop offset="1" stopColor="#15803D" />
      </linearGradient>
    </defs>
  </svg>
);

/** Sculpted 3D Calendar Tab Icon */
export const CalendarTabGameIcon: React.FC<IconProps & { active?: boolean }> = ({
  className = 'w-7 h-7',
  active = true,
}) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <rect
      x="6"
      y="9"
      width="28"
      height="25"
      rx="5"
      fill="#FFFFFF"
      stroke={active ? '#14532D' : '#64748B'}
      strokeWidth="1.8"
    />
    <path
      d="M6 14C6 11.2 8.2 9 11 9H29C31.8 9 34 11.2 34 14V16H6V14Z"
      fill={active ? '#22C55E' : '#94A3B8'}
      stroke={active ? '#14532D' : '#64748B'}
      strokeWidth="1.8"
    />
    <path d="M13 6V11M27 6V11" stroke={active ? '#14532D' : '#64748B'} strokeWidth="2.8" strokeLinecap="round" />
    <path
      d="M20 19.5L21.6 22.8L25.2 23.3L22.6 25.8L23.2 29.3L20 27.6L16.8 29.3L17.4 25.8L14.8 23.3L18.4 22.8L20 19.5Z"
      fill={active ? '#F59E0B' : '#94A3B8'}
    />
  </svg>
);

/** Sculpted 3D Glossy Game Toggle Switch (exact style of user's reference image!) */
export const GameToggle3D: React.FC<{
  checked: boolean;
  onChange: () => void;
  label: string;
}> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className="relative w-[60px] h-[34px] rounded-full transition-colors duration-200 cursor-pointer shrink-0 p-[3px]"
    style={{
      background: 'linear-gradient(180deg, #1E293B 0%, #334155 100%)',
      border: '2px solid #94A3B8',
      boxShadow: 'inset 0 3px 5px rgba(0,0,0,0.45), 0 2px 0 rgba(0,0,0,0.18)',
    }}
  >
    <span
      className={`block w-[24px] h-[24px] rounded-full transition-transform duration-200 relative ${
        checked ? 'translate-x-[26px]' : 'translate-x-0'
      }`}
      style={{
        background: checked
          ? 'linear-gradient(180deg, #6EE7B7 0%, #22C55E 55%, #15803D 100%)'
          : 'linear-gradient(180deg, #FCA5A5 0%, #EF4444 55%, #B91C1C 100%)',
        border: checked ? '1.5px solid #14532D' : '1.5px solid #7F1D1D',
        boxShadow: '0 2px 3px rgba(0,0,0,0.35), inset 0 2px 0 rgba(255,255,255,0.6)',
      }}
    >
      <span className="absolute top-[3px] left-[4px] w-[7px] h-[4px] rounded-full bg-white/70 rotate-[-25deg]" />
    </span>
  </button>
);

/** Sculpted 3D Lock icon for upcoming locked stages */
export const LockGameIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" className={className} fill="none">
    <path
      d="M10.5 14V10.5C10.5 7.46 12.96 5 16 5C19.04 5 21.5 7.46 21.5 10.5V14"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <rect x="6.5" y="13.5" width="19" height="14" rx="4" fill="currentColor" opacity="0.88" />
    <circle cx="16" cy="19.5" r="2.1" fill="#F8F5EE" />
    <path d="M16 20.5V23.5" stroke="#F8F5EE" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** Sculpted 3D Closed Treasure Chest icon for chapter rewards */
export const ChestGameIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <path
      d="M7 18C7 11.8 11.5 8 20 8C28.5 8 33 11.8 33 18H7Z"
      fill="#D97706"
      stroke="#78350F"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M10 15C11.5 11.2 15 10 20 10C25 10 28.5 11.2 30 15" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
    <rect x="6" y="17.5" width="28" height="15.5" rx="4.5" fill="#B45309" stroke="#78350F" strokeWidth="1.8" />
    <rect x="6" y="16" width="28" height="4" rx="1.5" fill="#FBBF24" stroke="#78350F" strokeWidth="1.4" />
    <rect x="11" y="10" width="3.5" height="22" fill="#FBBF24" stroke="#78350F" strokeWidth="1" />
    <rect x="25.5" y="10" width="3.5" height="22" fill="#FBBF24" stroke="#78350F" strokeWidth="1" />
    <rect x="16" y="14.5" width="8" height="9" rx="2.5" fill="#FEF08A" stroke="#78350F" strokeWidth="1.6" />
    <circle cx="20" cy="18.6" r="1.4" fill="#78350F" />
    <path d="M20 19.6V21.5" stroke="#78350F" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

/** Sculpted 3D Opened Chest icon for claimed chapter rewards */
export const OpenedChestIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none">
    <path d="M7 15L10 7H30L33 15H7Z" fill="#B45309" stroke="#78350F" strokeWidth="1.6" strokeLinejoin="round" />
    <rect x="9" y="11" width="22" height="5" rx="1.5" fill="#451A03" opacity="0.65" />
    <rect x="6" y="16" width="28" height="17" rx="4.5" fill="#D97706" stroke="#78350F" strokeWidth="1.8" />
    <rect x="6" y="16" width="28" height="3.5" fill="#FBBF24" stroke="#78350F" strokeWidth="1.2" />
    <rect x="16.5" y="15" width="7" height="6" rx="1.8" fill="#FEF08A" stroke="#78350F" strokeWidth="1.4" />
  </svg>
);

/** Crisp hand-inked pointing hand indicator for the interactive first-game tutorial (no system emoji) */
export const PointerHandIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 36 36"
    className={className}
    fill="none"
    aria-hidden="true"
    style={{ filter: 'drop-shadow(0 3px 4px rgba(10, 38, 26, 0.42))' }}
  >
    <path
      d="M11 4.5C11 3.12 12.12 2 13.5 2C14.88 2 16 3.12 16 4.5V14.2C16.52 13.85 17.15 13.65 17.85 13.65C18.92 13.65 19.86 14.16 20.44 14.95C21.02 14.5 21.74 14.25 22.52 14.25C23.62 14.25 24.58 14.8 25.15 15.65C25.68 15.32 26.3 15.12 26.98 15.12C28.82 15.12 30.25 16.58 30.25 18.42V23.2C30.25 28.65 25.95 33 20.5 33H16.8C13.65 33 10.75 31.32 9.15 28.6L6.05 23.3C5.28 21.98 5.68 20.28 6.95 19.44C8.16 18.64 9.78 18.92 10.62 20.06L11 20.58V4.5Z"
      fill="#FFFDF7"
      stroke="#113828"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 14.2V19M20.44 14.95V19.6M25.15 15.65V20.2"
      stroke="#113828"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    <circle cx="13.5" cy="5.2" r="1.2" fill="#F59E0B" />
  </svg>
);

