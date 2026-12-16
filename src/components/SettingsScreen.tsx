import React from 'react';
import { Moon, Palette } from 'lucide-react';
import {
  DIFFICULTY_MODE_GROUPS,
  DIFFICULTY_MODES,
  type DifficultyModeId,
  type GameMode,
} from '../engine/gameLogic';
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

const THEMES: { id: AppTheme; label: string; desc: string; swatch: string; accent: string }[] = [
  { id: 'ivoire', label: 'Papier Ivoire', desc: 'Doux et chaleureux', swatch: '#F3EFE6', accent: '#1E7E5D' },
  { id: 'brume', label: 'Brume Nordique', desc: 'Frais et équilibré', swatch: '#EEF2F7', accent: '#276AA3' },
  { id: 'nuit', label: 'Nuit Sereine', desc: 'Sombre anti-reflet', swatch: '#131918', accent: '#38B58D' },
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
  return (
    <div style={{ backgroundColor: 'var(--lx-bg)', color: 'var(--lx-text)' }} className="min-h-dvh pb-safe">
      {/* Safe-area top clearance so Android status bar & camera hole NEVER overlap! */}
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
            aria-label="Retour"
          >
            <ArrowGameIcon dir="left" className="w-6 h-6" />
          </button>
          <h1 className="text-[20px] font-black tracking-tight">Paramètres</h1>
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
            Niveau de difficulté (6 modes)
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
                    {group.tier}
                  </span>
                  <span style={{ color: 'var(--lx-text-muted)' }} className="text-[11.5px] font-bold">
                    2 modes
                  </span>
                </div>

                {group.modes.map((modeId, idx) => {
                  const cfg = DIFFICULTY_MODES[modeId];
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
                        <p className="text-[16px] font-extrabold leading-snug">{cfg.label}</p>
                        <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px] mt-0.5 leading-snug">
                          {cfg.description}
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
            Ce choix reste définitif pour toutes vos parties jusqu’à ce que vous le modifiiez ici.
          </p>
        </section>

        {/* Section 2: Eye-Comfort Themes */}
        <section>
          <p
            style={{ color: 'var(--lx-text-secondary)' }}
            className="px-2 pb-2 text-[12.5px] font-extrabold uppercase tracking-wide flex items-center gap-1.5"
          >
            <Palette className="w-4 h-4" />
            <span>Ambiance & Confort visuel</span>
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {THEMES.map((t) => {
              const active = settings.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    playTap();
                    onChangeTheme(t.id);
                  }}
                  style={{
                    borderColor: active ? 'var(--lx-accent)' : undefined,
                  }}
                  className="rounded-[20px] p-[10px] text-center space-y-2 transition active:translate-y-[2px] cursor-pointer game-card-3d"
                >
                  <div
                    style={{ backgroundColor: t.swatch, border: '2px solid var(--lx-border)' }}
                    className="w-11 h-11 mx-auto rounded-[10px] flex items-center justify-center"
                  >
                    {t.id === 'nuit' ? (
                      <Moon style={{ color: t.accent }} className="w-5 h-5" />
                    ) : (
                      <span style={{ backgroundColor: t.accent }} className="w-5 h-5 rounded-full" />
                    )}
                  </div>
                  <div>
                    <p className="text-[13px] font-extrabold leading-tight">{t.label}</p>
                    <p style={{ color: 'var(--lx-text-muted)' }} className="text-[10.5px] mt-0.5 leading-tight">
                      {t.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 3: Mode de jeu */}
        <section>
          <p
            style={{ color: 'var(--lx-text-secondary)' }}
            className="px-2 pb-2 text-[12.5px] font-extrabold uppercase tracking-wide"
          >
            Mode de partie
          </p>
          <div className="rounded-[20px] overflow-hidden game-card-3d">
            <button
              type="button"
              onClick={() => {
                playTap();
                onChangeGameMode('duel');
              }}
              className="w-full px-4 py-3.5 flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <SwordsGameIcon className="w-8 h-8 shrink-0" />
                <div className="text-left">
                  <p className="text-[16px] font-extrabold">Duel contre l’IA</p>
                  <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px]">
                    Tour par tour face à l’adversaire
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
              className="w-full px-4 py-3.5 flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <UserGameIcon className="w-8 h-8 shrink-0" active />
                <div className="text-left">
                  <p className="text-[16px] font-extrabold">Mode Solo</p>
                  <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px]">
                    Complétez chaque grille à votre rythme
                  </p>
                </div>
              </div>
              {settings.mode === 'solo' && <CheckGameIcon className="w-6 h-6 shrink-0" />}
            </button>
          </div>
        </section>

        {/* Section 4: Abonnement Master CrossWord Plus */}
        <section>
          <p
            style={{ color: 'var(--lx-text-secondary)' }}
            className="px-2 pb-2 text-[12.5px] font-extrabold uppercase tracking-wide"
          >
            Abonnement Master CrossWord Plus
          </p>
          <div className="rounded-[20px] overflow-hidden game-card-3d">
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <CrownGameIcon className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[16px] font-extrabold">
                    {settings.isSubscribed ? 'Master CrossWord Plus actif' : 'Formule Gratuite'}
                  </p>
                  <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px] truncate">
                    {settings.isSubscribed
                      ? 'Indices, Mots & Échanges illimités'
                      : `${settings.freeHints} indices · ${settings.freeWordReveals} mot · ${settings.freeShuffles} échange`}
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
                  className="px-4 py-2 rounded-[12px] game-btn-emerald text-[13.5px] font-black shrink-0 cursor-pointer"
                >
                  Passer Plus
                </button>
              ) : (
                <span
                  style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
                  className="px-3 py-1 rounded-full text-[12.5px] font-extrabold shrink-0"
                >
                  Actif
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
                className="w-full px-4 py-3 text-left text-[14.5px] font-bold text-[#DC2626] cursor-pointer"
              >
                Revenir à la version gratuite
              </button>
            )}
          </div>
        </section>

        {/* Section 5: Audio & Sensations with 3D Glossy Game Toggles! */}
        <section>
          <p
            style={{ color: 'var(--lx-text-secondary)' }}
            className="px-2 pb-2 text-[12.5px] font-extrabold uppercase tracking-wide"
          >
            Audio & Sensations
          </p>
          <div className="rounded-[20px] overflow-hidden game-card-3d">
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <SoundGameIcon className="w-8 h-8 shrink-0" />
                <span className="text-[16px] font-extrabold">Effets sonores</span>
              </div>
              <GameToggle3D
                checked={settings.soundEnabled}
                onChange={() => {
                  playTap();
                  onToggleSound();
                }}
                label="Effets sonores"
              />
            </div>

            <div
              style={{ borderTop: '1.5px solid var(--lx-border)' }}
              className="px-4 py-3.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <VibrateGameIcon className="w-8 h-8 shrink-0" />
                <span className="text-[16px] font-extrabold">Vibrations tactiles</span>
              </div>
              <GameToggle3D
                checked={settings.hapticsEnabled}
                onChange={() => {
                  playTap();
                  onToggleHaptics();
                }}
                label="Vibrations tactiles"
              />
            </div>

            <div
              style={{ borderTop: '1.5px solid var(--lx-border)' }}
              className="px-4 py-3.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <StarGameIcon className="w-8 h-8 shrink-0" active />
                <div>
                  <span className="text-[16px] font-extrabold block leading-tight">Réactions animées</span>
                  <span style={{ color: 'var(--lx-text-secondary)' }} className="text-[12px]">
                    Messages de combos et séries
                  </span>
                </div>
              </div>
              <GameToggle3D
                checked={settings.animatedReactions}
                onChange={() => {
                  playTap();
                  onToggleReactions();
                }}
                label="Réactions animées"
              />
            </div>
          </div>
        </section>

        {/* Section 6: Aide & Installation */}
        <section>
          <p
            style={{ color: 'var(--lx-text-secondary)' }}
            className="px-2 pb-2 text-[12.5px] font-extrabold uppercase tracking-wide"
          >
            Aide & Application
          </p>
          <div className="rounded-[20px] overflow-hidden game-card-3d">
            <button
              type="button"
              onClick={() => {
                playTap();
                onOpenRules();
              }}
              className="w-full px-4 py-3.5 flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <HelpGameIcon className="w-8 h-8 shrink-0" />
                <span className="text-[16px] font-extrabold">Règles & Bonus</span>
              </div>
              <ArrowGameIcon dir="right" className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                playTap();
                onOpenInstall();
              }}
              style={{ borderTop: '1.5px solid var(--lx-border)' }}
              className="w-full px-4 py-3.5 flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <PhoneGameIcon className="w-8 h-8 shrink-0" />
                <span className="text-[16px] font-extrabold">Installer sur iPhone / Android</span>
              </div>
              <ArrowGameIcon dir="right" className="w-5 h-5" />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
