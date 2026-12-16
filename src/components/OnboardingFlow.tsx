import React, { useState } from 'react';
import { LANGUAGES, type DictionaryLang } from '../data/dictionaries';
import { getStrings } from '../i18n/translations';
import { playTap } from '../utils/sound';
import { CoinIcon, GemRankIcon, PlayGameIcon, StarGameIcon } from './GameIcons';

export interface AccountSignInPayload {
  username: string;
  email?: string;
  country: string;
  isGuest: boolean;
}

const COUNTRIES = [
  { code: 'FR', label: 'France' },
  { code: 'US', label: 'United States' },
  { code: 'GB', label: 'United Kingdom' },
  { code: 'CA', label: 'Canada' },
  { code: 'BE', label: 'Belgique' },
  { code: 'CH', label: 'Suisse' },
  { code: 'ES', label: 'España' },
  { code: 'IT', label: 'Italia' },
  { code: 'DE', label: 'Deutschland' },
  { code: 'SN', label: 'Sénégal' },
  { code: 'CI', label: 'Côte d’Ivoire' },
  { code: 'MA', label: 'Maroc' },
];

interface OnboardingFlowProps {
  initialStep?: 'language' | 'account';
  currentLang: DictionaryLang;
  onSelectLanguage: (lang: DictionaryLang) => void;
  onCompleteAccount: (payload: AccountSignInPayload) => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialStep = 'language',
  currentLang,
  onSelectLanguage,
  onCompleteAccount,
}) => {
  const [step, setStep] = useState<'language' | 'account'>(initialStep);
  const [pickedLang, setPickedLang] = useState<DictionaryLang>(currentLang);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState(
    currentLang === 'fr' ? 'FR' : currentLang === 'es' ? 'ES' : currentLang === 'it' ? 'IT' : currentLang === 'de' ? 'DE' : 'US'
  );

  const t = getStrings(pickedLang);

  // STEP 1: FIRST LAUNCH — ALWAYS PRESENTED IN ENGLISH SO ANY PLAYER WORLDWIDE UNDERSTANDS IMMEDIATELY!
  if (step === 'language') {
    return (
      <div
        style={{
          background: 'radial-gradient(circle at 38% 22%, #235540 0%, #123D2C 55%, #0A291D 100%)',
        }}
        className="min-h-dvh text-[#F6F2E8] pt-safe pb-safe px-5 flex flex-col justify-between"
      >
        <div className="w-full max-w-md mx-auto flex-1 flex flex-col justify-center py-6 space-y-6">
          {/* Seamless Hero Logo */}
          <div className="text-center space-y-3">
            <div
              className="w-28 h-28 mx-auto rounded-[28px] overflow-hidden"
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
              <p className="text-[12px] font-extrabold uppercase tracking-[0.2em] text-[#9ED1BA]">
                Welcome
              </p>
              <h1 className="text-[28px] font-black tracking-tight text-white">
                Master CrossWord
              </h1>
              <p className="text-[14.5px] text-[#C6E0D3] leading-snug max-w-xs mx-auto">
                Choose your language. Both the game interface and crossword dictionaries will adapt immediately.
              </p>
            </div>
          </div>

          {/* 5 Sculpted 3D Language Selection Cards */}
          <div className="space-y-2.5">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  playTap();
                  setPickedLang(lang.code);
                  onSelectLanguage(lang.code);
                  setCountry(
                    lang.code === 'fr' ? 'FR' : lang.code === 'es' ? 'ES' : lang.code === 'it' ? 'IT' : lang.code === 'de' ? 'DE' : 'US'
                  );
                  setStep('account');
                }}
                className="w-full px-4 py-3.5 rounded-[16px] game-btn-cream flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <span className="w-10 h-8 rounded-[9px] bg-[#1C6B56] text-white text-[13px] font-black flex items-center justify-center">
                    {lang.badge}
                  </span>
                  <div className="text-left">
                    <p className="text-[17px] font-black text-[#1A231F] leading-tight">
                      {lang.nativeName}
                    </p>
                    <p className="text-[12px] font-semibold text-[#5C6660]">{lang.name}</p>
                  </div>
                </div>
                <PlayGameIcon className="w-5 h-5 text-[#1C6B56]" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // STEP 2: ACCOUNT SIGN-IN OR GUEST MODE (localized immediately in the player's chosen language!)
  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    playTap();
    const cleanName = username.trim() || 'MasterPlayer';
    onCompleteAccount({
      username: cleanName,
      email: email.trim() || undefined,
      country,
      isGuest: false,
    });
  };

  return (
    <div
      style={{
        background: 'radial-gradient(circle at 38% 20%, #235540 0%, #123D2C 55%, #0A291D 100%)',
      }}
      className="min-h-dvh text-[#F6F2E8] pt-safe pb-safe px-5 flex flex-col justify-center"
    >
      <div className="w-full max-w-md mx-auto py-6 space-y-5">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <GemRankIcon className="w-9 h-9" />
            <StarGameIcon className="w-10 h-10" active />
            <CoinIcon className="w-9 h-9" />
          </div>
          <h1 className="text-[24px] font-black tracking-tight text-white">{t.onbHeadline}</h1>
          <p className="text-[13.5px] text-[#C6E0D3] leading-relaxed">{t.onbSub}</p>
        </div>

        <form
          onSubmit={handleCreateAccount}
          style={{ backgroundColor: 'var(--lx-surface)', color: 'var(--lx-text)' }}
          className="rounded-[26px] p-[18px] space-y-3.5 game-card-3d"
        >
          <div className="space-y-1">
            <label className="text-[12.5px] font-extrabold uppercase tracking-wide opacity-70">
              {t.onbUsername}
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ex: AlexMaster"
              maxLength={20}
              style={{
                backgroundColor: 'var(--lx-bg)',
                border: '2px solid var(--lx-border)',
                color: 'var(--lx-text)',
              }}
              className="w-full h-12 px-3.5 rounded-[12px] text-[15px] font-bold focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[12.5px] font-extrabold uppercase tracking-wide opacity-70">
              {t.onbEmail}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@exemple.com"
              style={{
                backgroundColor: 'var(--lx-bg)',
                border: '2px solid var(--lx-border)',
                color: 'var(--lx-text)',
              }}
              className="w-full h-12 px-3.5 rounded-[12px] text-[15px] font-semibold focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[12.5px] font-extrabold uppercase tracking-wide opacity-70">
              {t.onbCountry}
            </label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              style={{
                backgroundColor: 'var(--lx-bg)',
                border: '2px solid var(--lx-border)',
                color: 'var(--lx-text)',
              }}
              className="w-full h-12 px-3.5 rounded-[12px] text-[15px] font-bold focus:outline-none"
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label} ({c.code})
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full h-13 rounded-[12px] game-btn-emerald font-black text-[16px] flex items-center justify-center gap-2 cursor-pointer mt-1"
          >
            <PlayGameIcon className="w-4.5 h-4.5" />
            <span>{t.onbCreateBtn}</span>
          </button>

          <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11.5px] text-center font-semibold">
            {t.onbAccountNote}
          </p>
        </form>

        <button
          type="button"
          onClick={() => {
            playTap();
            onCompleteAccount({
              username: t.guestMode,
              country,
              isGuest: true,
            });
          }}
          className="w-full py-3.5 rounded-[14px] game-btn-cream font-extrabold text-[15px] cursor-pointer"
        >
          {t.onbGuestBtn}
        </button>
      </div>
    </div>
  );
};
