import React from 'react';
import { Moon, Palette } from 'lucide-react';
import {
  DIFFICULTY_MODE_GROUPS,
  type DifficultyModeId,
  type GameMode,
} from '../engine/gameLogic';
import { fmt, getStrings } from '../i18n/translations';
import { playTap } from '../utils/sound';
import type { AppTheme, UserSettings } from '../utils/storage';
import {
  ArrowGameIcon,
  CheckGameIcon,
  CrownGameIcon,
  GameToggle3D,
  HelpGameIcon,
  PhoneGameIcon,
  SoundGameIcon,
  StarGameIcon,
  SwordsGameIcon,
  UserGameIcon,
  VibrateGameIcon,
} from './GameIcons';

interface SettingsScreenProps {
  settings: UserSettings;
  onChangeDifficultyMode: (mode: DifficultyModeId) => void;
  onChangeGameMode: (mode: GameMode) => void;
  onChangeTheme: (theme: AppTheme) => void;
  onToggleSound: () => void;
  onToggleHaptics: () => void;
  onToggleReactions: () => void;
  onOpenSubscription: () => void;
  onCancelSubscription: () => void;
  onOpenRules: () => void;
  onOpenInstall: () => void;
  onBack: () => void;
}

const THEME_SWATCHES: { id: AppTheme; swatch: string; accent: string }[] = [
  { id: 'ivoire', swatch: '#F3EFE6', accent: '#1E7E5D' },
  { id: 'brume', swatch: '#EEF2F7', accent: '#276AA3' },
  { id: 'nuit', swatch: '#131918', accent: '#38B58D' },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onChangeDifficultyMode,
  onChangeGameMode,
  onChangeTheme,
  onToggleSound,
  onToggleHaptics,
  onToggleReactions,
  onOpenSubscription,
  onCancelSubscription,
  onOpenRules,
  onOpenInstall,
  onBack,
}) => {
  const t = getStrings(settings.language);

  return (
    <div style={{ backgroundColor: 'var(--lx-bg)', color: 'var(--lx-text)' }} className="min-h-dvh pb-safe">
      <header
        style={{
          backgroundColor: 'color-mix(in srgb, var(--lx-bg) 94%, transparent)',
          borderBottom: '2px solid var(--lx-border)',
        }}
        className="sticky top-0 z-30 backdrop-blur-md pt-safe"
      >
        <div className="w-full max-w-md mx-auto h-14 px-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              playTap();
              onBack();
            }}
            className="w-10 h-10 rounded-full game-btn-circle flex items-center justify-center cursor-pointer"
            aria-label={t.back}
          >
            <ArrowGameIcon dir="left" className="w-6 h-6" />
          </button>
          <h1 className="text-[20px] font-black tracking-tight">{t.settings}</h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="w-full max-w-md mx-auto px-4 pt-5 pb-10 space-y-6">
        {/* Section 1: 6 Permanent Difficulty Modes */}
        <section>
          <p
            style={{ color: 'var(--lx-text-secondary)' }}
            className="px-2 pb-2 text-[12.5px] font-extrabold uppercase tracking-wide"
          >
            {t.difficultySection}
          </p>

          <div className="space-y-3.5">
            {DIFFICULTY_MODE_GROUPS.map((group) => (
              <div key={group.tier} className="rounded-[20px] overflow-hidden game-card-3d">
                <div
                  style={{
                    backgroundColor: 'var(--lx-surface-muted)',
                    borderBottom: '1.5px solid var(--lx-border)',
                  }}
                  className="px-4 py-2 flex items-center justify-between"
                >
                  <span
                    style={{ color: 'var(--lx-text-secondary)' }}
                    className="text-[12.5px] font-extrabold uppercase tracking-wide"
                  >
                    {t.tierLabels[group.tier]}
                  </span>
                  <span style={{ color: 'var(--lx-text-muted)' }} className="text-[11.5px] font-bold">
                    {t.twoModes}
                  </span>
                </div>

                {group.modes.map((modeId, idx) => {
                  const loc = t.difficultyModes[modeId];
                  const selected = settings.difficultyMode === modeId;
                  return (
                    <button
                      key={modeId}
                      type="button"
                      onClick={() => {
                        playTap();
                        onChangeDifficultyMode(modeId);
                      }}
                      style={{
                        borderTop: idx > 0 ? '1.5px solid var(--lx-border)' : undefined,
                        backgroundColor: selected ? 'var(--lx-accent-soft)' : undefined,
                      }}
                      className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 transition cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-[15.5px] font-extrabold leading-snug">{loc.label}</p>
                        <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px] mt-0.5 leading-snug">
                          {loc.description}
                        </p>
                      </div>
                      <div className="w-7 flex items-center justify-center shrink-0">
                        {selected && <CheckGameIcon className="w-6 h-6" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <p style={{ color: 'var(--lx-text-muted)' }} className="px-2 pt-2 text-[12.5px] leading-relaxed">
            {t.difficultyNote}
          </p>
        </section>

        {/* Section 2: Eye-Comfort Themes */}
        <section>
          <p
            style={{ color: 'var(--lx-text-secondary)' }}
            className="px-2 pb-2 text-[12.5px] font-extrabold uppercase tracking-wide flex items-center gap-1.5"
          >
            <Palette className="w-4 h-4" />
            <span>{t.themeSection}</span>
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {THEME_SWATCHES.map((themeItem) => {
              const active = settings.theme === themeItem.id;
              const loc = t.themes[themeItem.id];
              return (
                <button
                  key={themeItem.id}
                  type="button"
                  onClick={() => {
                    playTap();
                    onChangeTheme(themeItem.id);
                  }}
                  style={{
                    borderColor: active ? 'var(--lx-accent)' : undefined,
                  }}
                  className="rounded-[20px] p-[10px] text-center space-y-2 transition active:translate-y-[2px] cursor-pointer game-card-3d"
                >
                  <div
                    style={{ backgroundColor: themeItem.swatch, border: '2px solid var(--lx-border)' }}
                    className="w-11 h-11 mx-auto rounded-[10px] flex items-center justify-center"
                  >
                    {themeItem.id === 'nuit' ? (
                      <Moon style={{ color: themeItem.accent }} className="w-5 h-5" />
                    ) : (
                      <span style={{ backgroundColor: themeItem.accent }} className="w-5 h-5 rounded-full" />
                    )}
                  </div>
                  <div>
                    <p className="text-[12.5px] font-extrabold leading-tight">{loc.label}</p>
                    <p style={{ color: 'var(--lx-text-muted)' }} className="text-[10.5px] mt-0.5 leading-tight">
                      {loc.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 3: Game Mode */}
        <section>
          <p
            style={{ color: 'var(--lx-text-secondary)' }}
            className="px-2 pb-2 text-[12.5px] font-extrabold uppercase tracking-wide"
          >
            {t.gameModeSection}
          </p>
          <div className="rounded-[20px] overflow-hidden game-card-3d">
            <button
              type="button"
              onClick={() => {
                playTap();
                onChangeGameMode('duel');
              }}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-2 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <SwordsGameIcon className="w-8 h-8 shrink-0" />
                <div className="text-left min-w-0">
                  <p className="text-[15.5px] font-extrabold truncate">{t.duelMode}</p>
                  <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px] truncate">
                    {t.duelDesc}
                  </p>
                </div>
              </div>
              {settings.mode === 'duel' && <CheckGameIcon className="w-6 h-6 shrink-0" />}
            </button>

            <button
              type="button"
              onClick={() => {
                playTap();
                onChangeGameMode('solo');
              }}
              style={{ borderTop: '1.5px solid var(--lx-border)' }}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-2 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <UserGameIcon className="w-8 h-8 shrink-0" active />
                <div className="text-left min-w-0">
                  <p className="text-[15.5px] font-extrabold truncate">{t.soloMode}</p>
                  <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px] truncate">
                    {t.soloDesc}
                  </p>
                </div>
              </div>
              {settings.mode === 'solo' && <CheckGameIcon className="w-6 h-6 shrink-0" />}
            </button>
          </div>
        </section>

        {/* Section 4: Subscription */}
        <section>
          <p
            style={{ color: 'var(--lx-text-secondary)' }}
            className="px-2 pb-2 text-[12.5px] font-extrabold uppercase tracking-wide"
          >
            {t.subscriptionSection}
          </p>
          <div className="rounded-[20px] overflow-hidden game-card-3d">
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <CrownGameIcon className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[15.5px] font-extrabold truncate">
                    {settings.isSubscribed ? t.plusActive : t.freePlan}
                  </p>
                  <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12px] truncate">
                    {settings.isSubscribed
                      ? t.plusBenefits[1]
                      : fmt(t.freeStockSummary, {
                          h: settings.freeHints,
                          w: settings.freeWordReveals,
                          s: settings.freeShuffles,
                        })}
                  </p>
                </div>
              </div>

              {!settings.isSubscribed ? (
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    onOpenSubscription();
                  }}
                  className="px-3.5 py-2 rounded-[12px] game-btn-emerald text-[13px] font-black shrink-0 cursor-pointer"
                >
                  {t.goPlusBtn}
                </button>
              ) : (
                <span
                  style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
                  className="px-3 py-1 rounded-full text-[12px] font-extrabold shrink-0"
                >
                  {t.activeBadge}
                </span>
              )}
            </div>

            {settings.isSubscribed && (
              <button
                type="button"
                onClick={() => {
                  playTap();
                  onCancelSubscription();
                }}
                style={{ borderTop: '1.5px solid var(--lx-border)' }}
                className="w-full px-4 py-3 text-left text-[14px] font-bold text-[#DC2626] cursor-pointer"
              >
                {t.revertFree}
              </button>
            )}
          </div>
        </section>

        {/* Section 5: Audio & Haptics */}
        <section>
          <p
            style={{ color: 'var(--lx-text-secondary)' }}
            className="px-2 pb-2 text-[12.5px] font-extrabold uppercase tracking-wide"
          >
            {t.audioSection}
          </p>
          <div className="rounded-[20px] overflow-hidden game-card-3d">
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <SoundGameIcon className="w-8 h-8 shrink-0" />
                <span className="text-[15.5px] font-extrabold truncate">{t.sounds}</span>
              </div>
              <GameToggle3D
                checked={settings.soundEnabled}
                onChange={() => {
                  playTap();
                  onToggleSound();
                }}
                label={t.sounds}
              />
            </div>

            <div
              style={{ borderTop: '1.5px solid var(--lx-border)' }}
              className="px-4 py-3.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <VibrateGameIcon className="w-8 h-8 shrink-0" />
                <span className="text-[15.5px] font-extrabold truncate">{t.haptics}</span>
              </div>
              <GameToggle3D
                checked={settings.hapticsEnabled}
                onChange={() => {
                  playTap();
                  onToggleHaptics();
                }}
                label={t.haptics}
              />
            </div>

            <div
              style={{ borderTop: '1.5px solid var(--lx-border)' }}
              className="px-4 py-3.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <StarGameIcon className="w-8 h-8 shrink-0" active />
                <div className="min-w-0">
                  <span className="text-[15.5px] font-extrabold block leading-tight truncate">{t.reactions}</span>
                  <span style={{ color: 'var(--lx-text-secondary)' }} className="text-[12px] block truncate">
                    {t.reactionsDesc}
                  </span>
                </div>
              </div>
              <GameToggle3D
                checked={settings.animatedReactions}
                onChange={() => {
                  playTap();
                  onToggleReactions();
                }}
                label={t.reactions}
              />
            </div>
          </div>
        </section>

        {/* Section 6: Help & Installation */}
        <section>
          <p
            style={{ color: 'var(--lx-text-secondary)' }}
            className="px-2 pb-2 text-[12.5px] font-extrabold uppercase tracking-wide"
          >
            {t.helpSection}
          </p>
          <div className="rounded-[20px] overflow-hidden game-card-3d">
            <button
              type="button"
              onClick={() => {
                playTap();
                onOpenRules();
              }}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-2 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <HelpGameIcon className="w-8 h-8 shrink-0" />
                <span className="text-[15.5px] font-extrabold truncate">{t.rules}</span>
              </div>
              <ArrowGameIcon dir="right" className="w-5 h-5 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                playTap();
                onOpenInstall();
              }}
              style={{ borderTop: '1.5px solid var(--lx-border)' }}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-2 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <PhoneGameIcon className="w-8 h-8 shrink-0" />
                <span className="text-[15.5px] font-extrabold truncate">{t.installAppLong}</span>
              </div>
              <ArrowGameIcon dir="right" className="w-5 h-5 shrink-0" />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
