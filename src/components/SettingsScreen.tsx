import React from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  HelpCircle,
  Moon,
  Palette,
  Smartphone,
  Sparkles,
  Swords,
  User,
  Vibrate,
  Volume2,
} from 'lucide-react';
import {
  DIFFICULTY_MODE_GROUPS,
  DIFFICULTY_MODES,
  type DifficultyModeId,
  type GameMode,
} from '../engine/gameLogic';
import { playTap } from '../utils/sound';
import type { AppTheme, UserSettings } from '../utils/storage';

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
  { id: 'ivoire', label: 'Papier Ivoire', desc: 'Doux et chaleureux', swatch: '#F6F3EC', accent: '#1D6F5A' },
  { id: 'brume', label: 'Brume Nordique', desc: 'Frais et équilibré', swatch: '#F1F4F8', accent: '#2B6291' },
  { id: 'nuit', label: 'Nuit Sereine', desc: 'Sombre anti-reflet', swatch: '#141918', accent: '#45B08E' },
];

function IosToggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => {
        playTap();
        onChange();
      }}
      style={{ backgroundColor: checked ? 'var(--lx-accent)' : 'var(--lx-border)' }}
      className="relative w-[51px] h-[31px] rounded-full transition-colors duration-200 cursor-pointer shrink-0"
    >
      <span
        className={`absolute top-[2px] left-[2px] w-[27px] h-[27px] rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,0.2)] transition-transform duration-200 ${
          checked ? 'translate-x-[20px]' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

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
    <div style={{ backgroundColor: 'var(--lx-bg)', color: 'var(--lx-text)' }} className="min-h-dvh pt-safe pb-safe">
      <header
        style={{
          backgroundColor: 'color-mix(in srgb, var(--lx-bg) 90%, transparent)',
          borderBottom: '1px solid var(--lx-border)',
        }}
        className="sticky top-0 z-30 backdrop-blur-md"
      >
        <div className="w-full max-w-md mx-auto h-12 px-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              playTap();
              onBack();
            }}
            style={{ color: 'var(--lx-accent)' }}
            className="flex items-center gap-0.5 px-2 py-1.5 font-medium text-[16px] active:opacity-60 transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 -ml-1 stroke-[2.2]" />
            <span>Retour</span>
          </button>
          <h1 className="text-[17px] font-semibold tracking-tight">Paramètres</h1>
          <div className="w-[74px]" />
        </div>
      </header>

      <main className="w-full max-w-md mx-auto px-4 pt-5 pb-10 space-y-6">
        {/* Section 1: 6 Permanent Difficulty Modes */}
        <section>
          <p
            style={{ color: 'var(--lx-text-secondary)' }}
            className="px-4 pb-1.5 text-[12px] font-semibold uppercase tracking-wide"
          >
            Niveau de difficulté (6 modes)
          </p>

          <div className="space-y-3">
            {DIFFICULTY_MODE_GROUPS.map((group) => (
              <div
                key={group.tier}
                style={{
                  backgroundColor: 'var(--lx-surface)',
                  border: '1px solid var(--lx-border)',
                }}
                className="rounded-2xl overflow-hidden"
              >
                <div
                  style={{
                    backgroundColor: 'var(--lx-surface-muted)',
                    borderBottom: '1px solid var(--lx-border)',
                  }}
                  className="px-4 py-2 flex items-center justify-between"
                >
                  <span
                    style={{ color: 'var(--lx-text-secondary)' }}
                    className="text-[12px] font-semibold uppercase tracking-wide"
                  >
                    {group.tier}
                  </span>
                  <span style={{ color: 'var(--lx-text-muted)' }} className="text-[11px] font-medium">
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
                        borderTop: idx > 0 ? '1px solid var(--lx-border)' : undefined,
                      }}
                      className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className={`text-[15px] leading-snug ${selected ? 'font-semibold' : 'font-medium'}`}>
                          {cfg.label}
                        </p>
                        <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12px] mt-0.5 leading-snug">
                          {cfg.description}
                        </p>
                      </div>
                      <div className="w-6 flex items-center justify-center shrink-0">
                        {selected && (
                          <Check style={{ color: 'var(--lx-accent)' }} className="w-5 h-5 stroke-[2.5]" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <p style={{ color: 'var(--lx-text-muted)' }} className="px-4 pt-2 text-[12px] leading-relaxed">
            Ce choix reste définitif pour toutes vos parties jusqu’à ce que vous le modifiiez dans les paramètres.
          </p>
        </section>

        {/* Section 2: Eye-Comfort Themes (Papier Ivoire / Brume / Nuit Sereine) */}
        <section>
          <p
            style={{ color: 'var(--lx-text-secondary)' }}
            className="px-4 pb-1.5 text-[12px] font-semibold uppercase tracking-wide flex items-center gap-1.5"
          >
            <Palette className="w-3.5 h-3.5" />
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
                    backgroundColor: 'var(--lx-surface)',
                    border: active ? '2px solid var(--lx-accent)' : '1px solid var(--lx-border)',
                  }}
                  className="rounded-[20px] p-[10px] text-center space-y-2 transition active:scale-95 cursor-pointer"
                >
                  <div
                    style={{ backgroundColor: t.swatch, border: '1px solid var(--lx-border)' }}
                    className="w-10 h-10 mx-auto rounded-[10px] flex items-center justify-center shadow-inner"
                  >
                    {t.id === 'nuit' ? (
                      <Moon style={{ color: t.accent }} className="w-4 h-4" />
                    ) : (
                      <span style={{ backgroundColor: t.accent }} className="w-4 h-4 rounded-full" />
                    )}
                  </div>
                  <div>
                    <p className="text-[12px] font-bold leading-tight">{t.label}</p>
                    <p style={{ color: 'var(--lx-text-muted)' }} className="text-[10px] mt-0.5 leading-tight">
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
            className="px-4 pb-1.5 text-[12px] font-semibold uppercase tracking-wide"
          >
            Mode de partie
          </p>
          <div
            style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
            className="rounded-2xl overflow-hidden"
          >
            <button
              type="button"
              onClick={() => {
                playTap();
                onChangeGameMode('duel');
              }}
              className="w-full px-4 py-3 flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Swords style={{ color: 'var(--lx-accent)' }} className="w-5 h-5 stroke-[1.7] shrink-0" />
                <div className="text-left">
                  <p className="text-[15px] font-medium">Duel contre l’IA</p>
                  <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12px]">
                    Tour par tour face à l’adversaire
                  </p>
                </div>
              </div>
              {settings.mode === 'duel' && (
                <Check style={{ color: 'var(--lx-accent)' }} className="w-5 h-5 stroke-[2.5]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                playTap();
                onChangeGameMode('solo');
              }}
              style={{ borderTop: '1px solid var(--lx-border)' }}
              className="w-full px-4 py-3 flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <User style={{ color: 'var(--lx-text-secondary)' }} className="w-5 h-5 stroke-[1.7] shrink-0" />
                <div className="text-left">
                  <p className="text-[15px] font-medium">Mode Solo</p>
                  <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12px]">
                    Complétez chaque grille à votre rythme
                  </p>
                </div>
              </div>
              {settings.mode === 'solo' && (
                <Check style={{ color: 'var(--lx-accent)' }} className="w-5 h-5 stroke-[2.5]" />
              )}
            </button>
          </div>
        </section>

        {/* Section 4: Abonnement Master CrossWord Plus */}
        <section>
          <p
            style={{ color: 'var(--lx-text-secondary)' }}
            className="px-4 pb-1.5 text-[12px] font-semibold uppercase tracking-wide"
          >
            Abonnement Master CrossWord Plus
          </p>
          <div
            style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
            className="rounded-2xl overflow-hidden"
          >
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  style={{
                    backgroundColor: settings.isSubscribed ? 'var(--lx-accent-soft)' : 'var(--lx-gold-soft)',
                    color: settings.isSubscribed ? 'var(--lx-accent)' : 'var(--lx-gold)',
                  }}
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                >
                  <Crown className="w-5 h-5 stroke-[1.8]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold">
                    {settings.isSubscribed ? 'Master CrossWord Plus actif' : 'Formule Gratuite'}
                  </p>
                  <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12px] truncate">
                    {settings.isSubscribed
                      ? 'Indices, Mots & Échanges illimités • Sans pub'
                      : `${settings.freeHints} indices • ${settings.freeWordReveals} mot • ${settings.freeShuffles} échange`}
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
                  style={{ backgroundColor: 'var(--lx-accent)' }}
                  className="px-3.5 py-1.5 rounded-full text-white text-[13px] font-semibold shrink-0 active:opacity-80 transition cursor-pointer"
                >
                  Passer Plus
                </button>
              ) : (
                <span
                  style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
                  className="px-2.5 py-1 rounded-full text-[12px] font-semibold shrink-0"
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
                style={{ borderTop: '1px solid var(--lx-border)' }}
                className="w-full px-4 py-3 text-left text-[14px] font-medium text-[#DC2626] cursor-pointer"
              >
                Revenir à la version gratuite (avec publicités)
              </button>
            )}
          </div>
        </section>

        {/* Section 5: Audio & Retour haptique */}
        <section>
          <p
            style={{ color: 'var(--lx-text-secondary)' }}
            className="px-4 pb-1.5 text-[12px] font-semibold uppercase tracking-wide"
          >
            Audio & Sensations
          </p>
          <div
            style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
            className="rounded-2xl overflow-hidden"
          >
            <div className="px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Volume2 style={{ color: 'var(--lx-text-secondary)' }} className="w-5 h-5 stroke-[1.75]" />
                <span className="text-[15px] font-medium">Effets sonores</span>
              </div>
              <IosToggle checked={settings.soundEnabled} onChange={onToggleSound} label="Effets sonores" />
            </div>

            <div
              style={{ borderTop: '1px solid var(--lx-border)' }}
              className="px-4 py-3 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Vibrate style={{ color: 'var(--lx-text-secondary)' }} className="w-5 h-5 stroke-[1.75]" />
                <span className="text-[15px] font-medium">Vibrations tactiles</span>
              </div>
              <IosToggle checked={settings.hapticsEnabled} onChange={onToggleHaptics} label="Vibrations tactiles" />
            </div>

            <div
              style={{ borderTop: '1px solid var(--lx-border)' }}
              className="px-4 py-3 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Sparkles style={{ color: 'var(--lx-text-secondary)' }} className="w-5 h-5 stroke-[1.75]" />
                <div>
                  <span className="text-[15px] font-medium block leading-tight">Réactions animées</span>
                  <span style={{ color: 'var(--lx-text-muted)' }} className="text-[11.5px]">
                    Messages de score et séries
                  </span>
                </div>
              </div>
              <IosToggle
                checked={settings.animatedReactions}
                onChange={onToggleReactions}
                label="Réactions animées"
              />
            </div>
          </div>
        </section>

        {/* Section 6: Aide & Installation */}
        <section>
          <p
            style={{ color: 'var(--lx-text-secondary)' }}
            className="px-4 pb-1.5 text-[12px] font-semibold uppercase tracking-wide"
          >
            Aide & Application
          </p>
          <div
            style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
            className="rounded-2xl overflow-hidden"
          >
            <button
              type="button"
              onClick={() => {
                playTap();
                onOpenRules();
              }}
              className="w-full px-4 py-3 flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <HelpCircle style={{ color: 'var(--lx-accent)' }} className="w-5 h-5 stroke-[1.75]" />
                <span className="text-[15px] font-medium">Règles & Bonus</span>
              </div>
              <ChevronRight style={{ color: 'var(--lx-text-muted)' }} className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                playTap();
                onOpenInstall();
              }}
              style={{ borderTop: '1px solid var(--lx-border)' }}
              className="w-full px-4 py-3 flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Smartphone style={{ color: 'var(--lx-accent)' }} className="w-5 h-5 stroke-[1.75]" />
                <span className="text-[15px] font-medium">Installer sur iPhone / Android</span>
              </div>
              <ChevronRight style={{ color: 'var(--lx-text-muted)' }} className="w-4 h-4" />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
