import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, Search, ShieldAlert, X } from 'lucide-react';
import { filterCountries, findCountry, getAllCountries } from '../data/countries';
import { LANGUAGES, type DictionaryLang } from '../data/dictionaries';
import { fmt, getStrings } from '../i18n/translations';
import {
  isFirebaseConfigured,
  signInOrSignUpWithEmail,
  signInWithSocialProvider,
  type SocialAuthProviderId,
} from '../utils/authService';
import { playTap } from '../utils/sound';
import {
  getLocalizedLanguageName,
  hasAcceptedLegal,
  markLegalAccepted,
  type AuthProviderId,
} from '../utils/storage';
import { CoinIcon, GemRankIcon, PlayGameIcon, StarGameIcon } from './GameIcons';
import { LegalModal } from './Modals';

const WELCOME_EYEBROW: Record<DictionaryLang, string> = {
  fr: 'Bienvenue',
  en: 'Welcome',
  es: 'Bienvenido',
  it: 'Benvenuto',
  de: 'Willkommen',
};

export interface AccountSignInPayload {
  uid?: string;
  username: string;
  email?: string;
  photoUrl?: string;
  authProvider?: AuthProviderId;
  country: string;
  countryExplicit?: boolean;
  isGuest: boolean;
}

const PROVIDER_LABELS: Record<SocialAuthProviderId, string> = {
  google: 'Google',
  play_games: 'Play Games',
  apple: 'Apple',
  facebook: 'Facebook',
};

function ProviderIcon({ id }: { id: SocialAuthProviderId }) {
  if (id === 'google') {
    return (
      <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 shrink-0" aria-hidden="true">
        <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z" />
      </svg>
    );
  }
  if (id === 'play_games') {
    return (
      <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 shrink-0" aria-hidden="true">
        <path fill="#34A853" d="M4.2 3.3c-.4.4-.7 1-.7 1.8v13.8c0 .8.3 1.4.7 1.8l.1.1 7.7-7.7v-.2L4.3 3.2l-.1.1z" />
        <path fill="#FBBC05" d="M14.6 15.7L12 13.1v-.2l2.6-2.6.1.1 3 1.7c.9.5.9 1.3 0 1.8l-3 1.7-.1.1z" />
        <path fill="#EA4335" d="M14.7 15.6L12 12.9 4.2 20.7c.3.3.8.3 1.4 0l9.1-5.1z" />
        <path fill="#4285F4" d="M14.7 10.4L5.6 5.3c-.6-.3-1.1-.3-1.4 0L12 13.1l2.7-2.7z" />
      </svg>
    );
  }
  if (id === 'apple') {
    return (
      <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 shrink-0 fill-current" aria-hidden="true">
        <path d="M16.4 12.7c0-2 1.6-3 1.7-3.1-.9-1.4-2.4-1.6-2.9-1.6-1.2-.1-2.4.7-3 .7s-1.6-.7-2.6-.7c-1.3 0-2.6.8-3.3 2-1.4 2.4-.4 6 1 8 .7 1 1.4 2 2.5 2 1 0 1.4-.6 2.6-.6 1.2 0 1.5.6 2.6.6 1.1 0 1.8-1 2.4-2 .8-1.1 1.1-2.2 1.1-2.2 0 0-2.1-.8-2.1-3.1zM14.4 6.7c.5-.7.9-1.6.8-2.5-.8 0-1.7.5-2.3 1.2-.5.6-.9 1.5-.8 2.4.9.1 1.8-.4 2.3-1.1z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 shrink-0" aria-hidden="true">
      <path fill="#1877F2" d="M22 12c0-5.5-4.5-10-10-10S2 6.5 2 12c0 5 3.7 9.1 8.4 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7C18.3 21.1 22 17 22 12z" />
    </svg>
  );
}

interface OnboardingFlowProps {
  step?: 'language' | 'account';
  currentLang: DictionaryLang;
  onStepChange?: (step: 'language' | 'account') => void;
  onSelectLanguage: (lang: DictionaryLang) => void;
  onCompleteAccount: (payload: AccountSignInPayload) => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  step: controlledStep = 'language',
  currentLang,
  onStepChange,
  onSelectLanguage,
  onCompleteAccount,
}) => {
  const [localStep, setLocalStep] = useState<'language' | 'account'>(controlledStep);
  const step = onStepChange ? controlledStep : localStep;
  const setStep = (next: 'language' | 'account') => {
    if (onStepChange) onStepChange(next);
    else setLocalStep(next);
  };
  const [pickedLang, setPickedLang] = useState<DictionaryLang>(currentLang);
  const [userPickedLang, setUserPickedLang] = useState<boolean>(() => hasAcceptedLegal());
  const [legalModalKind, setLegalModalKind] = useState<'terms' | 'privacy' | null>(null);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signup' | 'signin'>('signup');
  const [country, setCountry] = useState(
    currentLang === 'fr' ? 'FR' : currentLang === 'es' ? 'ES' : currentLang === 'it' ? 'IT' : currentLang === 'de' ? 'DE' : 'US'
  );
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [countryQuery, setCountryQuery] = useState('');
  const [busyProvider, setBusyProvider] = useState<SocialAuthProviderId | 'email' | null>(null);
  const [configNoticeProvider, setConfigNoticeProvider] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const firebaseReady = isFirebaseConfigured();
  const t = getStrings(pickedLang);

  const allCountries = useMemo(() => getAllCountries(pickedLang), [pickedLang]);
  const filteredCountries = useMemo(
    () => filterCountries(allCountries, countryQuery),
    [allCountries, countryQuery]
  );
  const selectedCountry = useMemo(
    () => findCountry(country, pickedLang),
    [country, pickedLang]
  );

  // STEP 1: FIRST LAUNCH — STARTS IN ENGLISH FOR WORLDWIDE CLARITY, ADAPTS LIVE WHEN A LANGUAGE IS TAPPED,
  // AND MERGES TERMS OF USE / PRIVACY POLICY ACCEPTANCE CLEANLY WITH ZERO EXTRA SCREEN.
  if (step === 'language') {
    const langUi = userPickedLang ? t : getStrings('en');
    const alreadyAccepted = hasAcceptedLegal();
    return (
      <div className="mc-emerald-backdrop min-h-dvh text-[#F6F2E8] pt-safe pb-safe px-5 flex flex-col justify-between overflow-y-auto">
        <div className="w-full max-w-md mx-auto flex-1 flex flex-col justify-center py-4 space-y-4">
          <div className="text-center space-y-2">
            <div className="w-24 h-24 mx-auto flex items-center justify-center">
              <img
                src="/splash-emblem.png"
                alt="Master CrossWord"
                className="w-full h-full object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.38)]"
              />
            </div>

            <div className="space-y-0.5">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#9ED1BA]">
                {userPickedLang ? WELCOME_EYEBROW[pickedLang] : 'Welcome'}
              </p>
              <h1 className="text-[25px] font-black tracking-tight text-white leading-tight">
                Master CrossWord
              </h1>
              <p className="text-[13px] text-[#C6E0D3] leading-snug max-w-xs mx-auto">
                {langUi.onbLangSubtitle}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {LANGUAGES.map((lang) => {
              const selected = pickedLang === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    playTap();
                    setPickedLang(lang.code);
                    setUserPickedLang(true);
                    onSelectLanguage(lang.code);
                    setCountry(
                      lang.code === 'fr'
                        ? 'FR'
                        : lang.code === 'es'
                          ? 'ES'
                          : lang.code === 'it'
                            ? 'IT'
                            : lang.code === 'de'
                              ? 'DE'
                              : 'US'
                    );
                  }}
                  style={
                    selected
                      ? {
                          boxShadow:
                            '0 0 0 2.5px #FBBF24, 0 4px 0 #124E32, inset 0 2px 0 rgba(255,255,255,0.85)',
                        }
                      : undefined
                  }
                  className="w-full px-3.5 py-2.5 rounded-[14px] game-btn-cream flex items-center justify-between cursor-pointer transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-7 rounded-[8px] bg-[#1C6B56] text-white text-[12px] font-black flex items-center justify-center shrink-0">
                      {lang.badge}
                    </span>
                    <div className="text-left">
                      <p className="text-[15.5px] font-black text-[#1A231F] leading-tight">
                        {lang.nativeName}
                      </p>
                      <p className="text-[11px] font-semibold text-[#5C6660] leading-tight">
                        {getLocalizedLanguageName(lang.code, 'en')}
                      </p>
                    </div>
                  </div>
                  {selected ? (
                    <span className="w-7 h-7 rounded-full bg-[#1C6B56] text-white flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4 text-white" strokeWidth={3} />
                    </span>
                  ) : (
                    <PlayGameIcon className="w-4.5 h-4.5 text-[#1C6B56]/60 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-1 space-y-2.5 text-center">
            <p className="text-[11.5px] text-[#C6E0D3] leading-relaxed px-2">
              {langUi.legalLead}
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setLegalModalKind('terms');
                }}
                className="font-extrabold text-[#FDE68A] underline underline-offset-2 cursor-pointer"
              >
                {langUi.legalTerms}
              </button>
              {langUi.legalMid}
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setLegalModalKind('privacy');
                }}
                className="font-extrabold text-[#FDE68A] underline underline-offset-2 cursor-pointer"
              >
                {langUi.legalPrivacy}
              </button>
              {langUi.legalTail}
            </p>

            <button
              type="button"
              onClick={() => {
                playTap();
                onSelectLanguage(pickedLang);
                markLegalAccepted();
                setStep('account');
              }}
              className="w-full h-12 rounded-[14px] game-btn-emerald font-black text-[15.5px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-5 h-5 text-white" strokeWidth={3} />
              <span>{alreadyAccepted ? langUi.continue : langUi.legalAcceptContinue}</span>
            </button>
          </div>
        </div>

        {legalModalKind && (
          <LegalModal
            kind={legalModalKind}
            lang={userPickedLang ? pickedLang : 'en'}
            onClose={() => {
              playTap();
              setLegalModalKind(null);
            }}
          />
        )}
      </div>
    );
  }

  // STEP 2: ACCOUNT SIGN-IN (Firebase OAuth / Email / Local Profile / Guest + All World Countries)
  const handleSocialClick = async (providerId: SocialAuthProviderId) => {
    playTap();
    setAuthError(null);
    setConfigNoticeProvider(null);
    setBusyProvider(providerId);
    const outcome = await signInWithSocialProvider(providerId);
    setBusyProvider(null);

    if (outcome.ok) {
      onCompleteAccount({
        uid: outcome.uid,
        username: outcome.displayName,
        email: outcome.email,
        photoUrl: outcome.photoUrl,
        authProvider: outcome.provider,
        country,
        countryExplicit: true,
        isGuest: false,
      });
    } else if (outcome.reason === 'not_configured') {
      setConfigNoticeProvider(PROVIDER_LABELS[providerId]);
    } else if (outcome.reason === 'error') {
      setAuthError(outcome.message || t.authErrorGeneric);
    }
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    playTap();
    setAuthError(null);
    setConfigNoticeProvider(null);

    const cleanName = username.trim() || 'MasterPlayer';
    const cleanEmail = email.trim();

    if (firebaseReady && cleanEmail && password.length >= 6) {
      setBusyProvider('email');
      const outcome = await signInOrSignUpWithEmail(cleanEmail, password, cleanName, authMode);
      setBusyProvider(null);
      if (outcome.ok) {
        onCompleteAccount({
          uid: outcome.uid,
          username: outcome.displayName,
          email: outcome.email,
          photoUrl: outcome.photoUrl,
          authProvider: 'email',
          country,
          countryExplicit: true,
          isGuest: false,
        });
      } else if (outcome.reason === 'error') {
        setAuthError(outcome.message || t.authErrorGeneric);
      }
      return;
    }

    onCompleteAccount({
      username: cleanName,
      email: cleanEmail || undefined,
      authProvider: 'local',
      country,
      countryExplicit: true,
      isGuest: false,
    });
  };

  return (
    <div className="mc-emerald-backdrop min-h-dvh text-[#F6F2E8] pt-safe pb-safe px-5 flex flex-col justify-center">
      <div className="w-full max-w-md mx-auto py-5 space-y-4">
        <div className="text-center space-y-1.5">
          <div className="flex items-center justify-center gap-2">
            <GemRankIcon className="w-8 h-8" />
            <StarGameIcon className="w-9 h-9" active />
            <CoinIcon className="w-8 h-8" />
          </div>
          <h1 className="text-[20px] sm:text-[23px] font-black tracking-tight text-white text-balance">
            {t.onbHeadline.replace(' ?', '\u00A0?')}
          </h1>
          <p className="text-[13px] text-[#C6E0D3] leading-snug">{t.onbSub}</p>
        </div>

        <div
          style={{ backgroundColor: 'var(--lx-surface)', color: 'var(--lx-text)' }}
          className="rounded-[24px] p-[16px] space-y-3 game-card-3d"
        >
          {/* Quick Social Auth Grid (2x2): Google, Play Games, Apple, Facebook */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[11.5px] font-extrabold uppercase tracking-wide opacity-70">
                {t.authSocialTitle}
              </p>
              {!firebaseReady && (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
                  Firebase · {t.authConfigBadge}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['google', 'play_games', 'apple', 'facebook'] as SocialAuthProviderId[]).map((pid) => (
                <button
                  key={pid}
                  type="button"
                  disabled={busyProvider !== null}
                  onClick={() => handleSocialClick(pid)}
                  style={{
                    backgroundColor: 'var(--lx-bg)',
                    border: '1.5px solid var(--lx-border)',
                    color: 'var(--lx-text)',
                  }}
                  className="h-10.5 px-3 rounded-[12px] flex items-center justify-center gap-2 text-[13px] font-extrabold hover:brightness-[0.97] active:translate-y-[1px] transition cursor-pointer disabled:opacity-55"
                >
                  <ProviderIcon id={pid} />
                  <span className="truncate">
                    {busyProvider === pid ? '…' : PROVIDER_LABELS[pid]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {configNoticeProvider && (
            <div className="rounded-[12px] p-2.5 bg-amber-500/12 border border-amber-500/35 text-[12px] leading-snug space-y-1">
              <div className="flex items-center gap-1.5 font-black text-amber-800 dark:text-amber-300">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{t.authNotConfiguredTitle}</span>
              </div>
              <p style={{ color: 'var(--lx-text-secondary)' }} className="font-semibold">
                {fmt(t.authNotConfiguredBody, { provider: configNoticeProvider })}
              </p>
            </div>
          )}

          {authError && (
            <div className="rounded-[12px] px-3 py-2 bg-red-500/12 border border-red-500/35 text-[12px] font-bold text-red-700 dark:text-red-300">
              {authError}
            </div>
          )}

          {/* Divider */}
          <div className="flex items-center gap-2.5">
            <span className="h-[1px] flex-1" style={{ backgroundColor: 'var(--lx-border)' }} />
            <span style={{ color: 'var(--lx-text-muted)' }} className="text-[11px] font-extrabold uppercase tracking-wider">
              {t.authOrDivider}
            </span>
            <span className="h-[1px] flex-1" style={{ backgroundColor: 'var(--lx-border)' }} />
          </div>

          {/* Profile / Email Form */}
          <form onSubmit={handleSubmitForm} className="space-y-2.5">
            {firebaseReady && (
              <div
                style={{ backgroundColor: 'var(--lx-bg)', border: '1px solid var(--lx-border)' }}
                className="grid grid-cols-2 p-1 rounded-[10px] gap-1"
              >
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className={`py-1.5 rounded-[7px] text-[12px] font-extrabold cursor-pointer transition ${
                    authMode === 'signup' ? 'bg-[#1C6B56] text-white' : 'opacity-70'
                  }`}
                >
                  {t.authModeSignup}
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('signin')}
                  className={`py-1.5 rounded-[7px] text-[12px] font-extrabold cursor-pointer transition ${
                    authMode === 'signin' ? 'bg-[#1C6B56] text-white' : 'opacity-70'
                  }`}
                >
                  {t.authModeSignin}
                </button>
              </div>
            )}

            {(!firebaseReady || authMode === 'signup') && (
              <div className="space-y-1">
                <label className="text-[11.5px] font-extrabold uppercase tracking-wide opacity-70">
                  {t.onbUsername}
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={t.onbUsernamePlaceholder}
                  maxLength={20}
                  style={{
                    backgroundColor: 'var(--lx-bg)',
                    border: '2px solid var(--lx-border)',
                    color: 'var(--lx-text)',
                  }}
                  className="w-full h-11 px-3.5 rounded-[12px] text-[14.5px] font-bold focus:outline-none"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[11.5px] font-extrabold uppercase tracking-wide opacity-70">
                {t.onbEmail}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.onbEmailPlaceholder}
                style={{
                  backgroundColor: 'var(--lx-bg)',
                  border: '2px solid var(--lx-border)',
                  color: 'var(--lx-text)',
                }}
                className="w-full h-11 px-3.5 rounded-[12px] text-[14.5px] font-semibold focus:outline-none"
              />
            </div>

            {firebaseReady && (
              <div className="space-y-1">
                <label className="text-[11.5px] font-extrabold uppercase tracking-wide opacity-70">
                  {t.authPassword}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.authPasswordPlaceholder}
                  minLength={email.trim() ? 6 : undefined}
                  style={{
                    backgroundColor: 'var(--lx-bg)',
                    border: '2px solid var(--lx-border)',
                    color: 'var(--lx-text)',
                  }}
                  className="w-full h-11 px-3.5 rounded-[12px] text-[14.5px] font-semibold focus:outline-none"
                />
              </div>
            )}

            {/* Searchable All-Countries Picker Trigger */}
            <div className="space-y-1">
              <label className="text-[11.5px] font-extrabold uppercase tracking-wide opacity-70">
                {t.onbCountry}
              </label>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setCountryQuery('');
                  setShowCountryPicker(true);
                }}
                style={{
                  backgroundColor: 'var(--lx-bg)',
                  border: '2px solid var(--lx-border)',
                  color: 'var(--lx-text)',
                }}
                className="w-full h-11 px-3.5 rounded-[12px] text-[14.5px] font-bold flex items-center justify-between gap-2 cursor-pointer"
                aria-label={t.onbCountry}
              >
                <span className="truncate flex items-center gap-2">
                  <span className="text-[18px] leading-none">{selectedCountry.flag}</span>
                  <span className="truncate">{selectedCountry.name}</span>
                  <span className="opacity-55 text-[12px]">({selectedCountry.code})</span>
                </span>
                <ChevronDown className="w-4.5 h-4.5 opacity-60 shrink-0" />
              </button>
            </div>

            <button
              type="submit"
              disabled={busyProvider !== null}
              className="w-full h-12 rounded-[12px] game-btn-emerald font-black text-[15.5px] flex items-center justify-center gap-2 cursor-pointer mt-1 disabled:opacity-60"
            >
              <PlayGameIcon className="w-4.5 h-4.5" />
              <span>
                {busyProvider === 'email'
                  ? t.authLoading
                  : firebaseReady && authMode === 'signin'
                    ? t.authSigninBtn
                    : t.onbCreateBtn}
              </span>
            </button>

            <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11px] text-center font-semibold">
              {t.onbAccountNote}
            </p>
          </form>
        </div>

        <button
          type="button"
          onClick={() => {
            playTap();
            onCompleteAccount({
              username: t.guestMode,
              authProvider: 'guest',
              country,
              countryExplicit: false,
              isGuest: true,
            });
          }}
          className="w-full py-3 rounded-[14px] game-btn-cream font-extrabold text-[14.5px] cursor-pointer"
        >
          {t.onbGuestBtn}
        </button>
      </div>

      {/* Full-World Searchable Country Picker Sheet */}
      {showCountryPicker && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowCountryPicker(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: 'var(--lx-surface)',
              color: 'var(--lx-text)',
              border: '2px solid var(--lx-border)',
            }}
            className="w-full max-w-md h-[78dvh] max-h-[600px] rounded-t-[26px] sm:rounded-[26px] flex flex-col overflow-hidden pb-safe shadow-xl"
          >
            <div
              style={{ borderBottom: '1px solid var(--lx-border)' }}
              className="px-4 py-3.5 flex items-center justify-between gap-2 shrink-0"
            >
              <h2 className="text-[17px] font-black">
                {fmt(t.countrySearchTitle, { n: allCountries.length })}
              </h2>
              <button
                type="button"
                onClick={() => setShowCountryPicker(false)}
                className="w-8.5 h-8.5 rounded-full game-btn-circle flex items-center justify-center cursor-pointer"
                aria-label={t.close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 py-2.5 shrink-0">
              <div className="relative">
                <Search className="w-4 h-4 opacity-55 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  autoFocus
                  value={countryQuery}
                  onChange={(e) => setCountryQuery(e.target.value)}
                  placeholder={t.countrySearchPlaceholder}
                  style={{
                    backgroundColor: 'var(--lx-bg)',
                    border: '1.5px solid var(--lx-border)',
                    color: 'var(--lx-text)',
                  }}
                  className="w-full h-10.5 pl-9 pr-3 rounded-[11px] text-[14px] font-semibold focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-1">
              {filteredCountries.length === 0 ? (
                <p style={{ color: 'var(--lx-text-muted)' }} className="text-center text-[13.5px] font-semibold py-8">
                  {t.countryNoResults}
                </p>
              ) : (
                filteredCountries.map((c) => {
                  const active = c.code === country;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        playTap();
                        setCountry(c.code);
                        setShowCountryPicker(false);
                      }}
                      style={{
                        backgroundColor: active ? 'var(--lx-accent-soft)' : 'transparent',
                        color: 'var(--lx-text)',
                      }}
                      className="w-full px-3 py-2.5 rounded-[11px] flex items-center justify-between gap-2 text-left hover:bg-black/5 cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="text-[20px] leading-none shrink-0">{c.flag}</span>
                        <span className="text-[14.5px] font-bold truncate">{c.name}</span>
                      </span>
                      <span
                        style={{ color: active ? 'var(--lx-accent)' : 'var(--lx-text-muted)' }}
                        className="text-[12px] font-extrabold shrink-0"
                      >
                        {c.code}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
