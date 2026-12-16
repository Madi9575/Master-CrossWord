import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Crown,
  Download,
  Home,
  Infinity as InfinityIcon,
  Play,
  RotateCcw,
  Share,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { GameMode } from '../engine/gameLogic';
import { getPlayerGrade, type SubscriptionPlan } from '../utils/storage';
import {
  CheckGameIcon,
  CloseGameIcon,
  CoinIcon,
  FlameGameIcon,
  GemRankIcon,
  HintGameIcon,
  ShopGameIcon,
  StarGameIcon,
  SwapGameIcon,
  WordGameIcon,
} from './GameIcons';

export type RewardKind = 'hint' | 'shuffle' | 'word' | 'coins';

export type ShopItemId =
  | 'hints_3'
  | 'shuffles_3'
  | 'words_2'
  | 'double_points'
  | 'no_penalty_shield'
  | 'bonus_radar'
  | 'strategist_pack'
  | 'grandmaster_pack';

/* -------------------------------------------------------------------------- */
/*  0A. GRAND CELEBRATION UNLOCK MODAL (Grade Up / Achievement / Trophy!)     */
/* -------------------------------------------------------------------------- */

export interface CelebrationUnlock {
  kind: 'grade' | 'achievement';
  title: string;
  subtitle: string;
  rewardText?: string;
  gemColor?: string;
  gemDark?: string;
  gemLight?: string;
  illustration?: string;
  targetSubView: 'rewards' | 'achievements';
}

interface CelebrationUnlockModalProps {
  unlock: CelebrationUnlock;
  viewRewardsLabel: string;
  keepPlayingLabel: string;
  congratsLabel: string;
  onViewRewards: () => void;
  onKeepPlaying: () => void;
}

export const CelebrationUnlockModal: React.FC<CelebrationUnlockModalProps> = ({
  unlock,
  viewRewardsLabel,
  keepPlayingLabel,
  congratsLabel,
  onViewRewards,
  onKeepPlaying,
}) => {
  return (
    <div className="fixed inset-0 z-[70] bg-black/55 flex items-center justify-center p-4">
      <div
        style={{
          backgroundColor: 'var(--lx-surface)',
          color: 'var(--lx-text)',
          border: '2px solid var(--lx-gold)',
        }}
        className="w-full max-w-sm rounded-[30px] shadow-lg overflow-hidden animate-sheet-up p-[20px] text-center space-y-4"
      >
        <div className="w-24 h-24 mx-auto flex items-center justify-center animate-bouquet-in">
          {unlock.kind === 'grade' ? (
            <GemRankIcon
              className="w-24 h-24"
              color={unlock.gemColor}
              dark={unlock.gemDark}
              light={unlock.gemLight}
            />
          ) : unlock.illustration ? (
            <img src={unlock.illustration} alt={unlock.title} className="w-24 h-24 object-contain" />
          ) : (
            <StarGameIcon className="w-24 h-24" active />
          )}
        </div>

        <div className="space-y-1.5">
          <p
            style={{ color: 'var(--lx-gold)' }}
            className="text-[12.5px] font-black uppercase tracking-widest"
          >
            {congratsLabel}
          </p>
          <h2 className="text-[26px] font-black tracking-tight leading-tight">{unlock.title}</h2>
          <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[14.5px] font-semibold">
            {unlock.subtitle}
          </p>
          {unlock.rewardText && (
            <div className="pt-1">
              <span
                style={{ backgroundColor: 'var(--lx-gold-soft)', color: '#78350F' }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[13.5px] font-black"
              >
                <CoinIcon className="w-4.5 h-4.5" />
                <span>{unlock.rewardText}</span>
              </span>
            </div>
          )}
        </div>

        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            onClick={onViewRewards}
            className="w-full py-3.5 rounded-[12px] game-btn-gold font-black text-[15.5px] cursor-pointer"
          >
            {viewRewardsLabel}
          </button>
          <button
            type="button"
            onClick={onKeepPlaying}
            className="w-full py-3.5 rounded-[12px] game-btn-emerald font-black text-[15.5px] cursor-pointer"
          >
            {keepPlayingLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  0B. EXPANDED 3-TAB BOOSTER SHOP MODAL (9 items + Coins & Plus!)           */
/* -------------------------------------------------------------------------- */

interface BoosterShopModalProps {
  coins: number;
  freeHints: number;
  freeShuffles: number;
  freeWordReveals: number;
  doublePointsBoosts: number;
  doublePointsArmed: boolean;
  noPenaltyShields: number;
  noPenaltyArmed: boolean;
  bonusRadarBoosts: number;
  bonusRadarArmed: boolean;
  onBuyItem: (item: ShopItemId, cost: number) => void;
  onToggleArmDoublePoints: () => void;
  onToggleArmNoPenalty: () => void;
  onToggleArmBonusRadar: () => void;
  onWatchAdForCoins: () => void;
  onOpenSubscribe: () => void;
  onClose: () => void;
}

export const BoosterShopModal: React.FC<BoosterShopModalProps> = ({
  coins,
  freeHints,
  freeShuffles,
  freeWordReveals,
  doublePointsBoosts,
  doublePointsArmed,
  noPenaltyShields,
  noPenaltyArmed,
  bonusRadarBoosts,
  bonusRadarArmed,
  onBuyItem,
  onToggleArmDoublePoints,
  onToggleArmNoPenalty,
  onToggleArmBonusRadar,
  onWatchAdForCoins,
  onOpenSubscribe,
  onClose,
}) => {
  const [tab, setTab] = useState<'boosters' | 'packs' | 'coins'>('boosters');

  const boosterItems: {
    id: ShopItemId;
    title: string;
    desc: string;
    cost: number;
    icon: React.ReactNode;
    stock: string;
  }[] = [
    {
      id: 'hints_3',
      title: 'Pack 3 Indices',
      desc: 'Place une lettre exacte sur la grille',
      cost: 45,
      icon: <HintGameIcon className="w-8 h-8" />,
      stock: `Stock : ${freeHints}`,
    },
    {
      id: 'shuffles_3',
      title: 'Pack 3 Échanges',
      desc: 'Renouvelle immédiatement vos 5 tuiles',
      cost: 35,
      icon: <SwapGameIcon className="w-8 h-8" />,
      stock: `Stock : ${freeShuffles}`,
    },
    {
      id: 'words_2',
      title: 'Pack 2 Mots Complets',
      desc: 'Dévoile un mot entier sur la grille',
      cost: 60,
      icon: <WordGameIcon className="w-8 h-8" />,
      stock: `Stock : ${freeWordReveals}`,
    },
    {
      id: 'double_points',
      title: 'Booster Score ×2',
      desc: 'Double tous vos points sur 1 partie',
      cost: 50,
      icon: <StarGameIcon className="w-8 h-8" active />,
      stock: `Stock : ${doublePointsBoosts}`,
    },
    {
      id: 'no_penalty_shield',
      title: 'Bouclier Zéro Pénalité',
      desc: 'Protège contre les −1 pt sur 1 partie',
      cost: 40,
      icon: <GemRankIcon className="w-8 h-8" color="#3B82F6" dark="#1D4ED8" light="#BFDBFE" />,
      stock: `Stock : ${noPenaltyShields}`,
    },
    {
      id: 'bonus_radar',
      title: 'Radar Bonus ★ (+2)',
      desc: 'Ajoute 2 Cases Bonus ★ (+3) sur la grille',
      cost: 35,
      icon: <FlameGameIcon className="w-8 h-8" />,
      stock: `Stock : ${bonusRadarBoosts}`,
    },
  ];

  const packItems: {
    id: ShopItemId;
    title: string;
    desc: string;
    cost: number;
    icon: React.ReactNode;
    badge: string;
  }[] = [
    {
      id: 'strategist_pack',
      title: 'Coffre Stratège',
      desc: '3 Indices + 3 Échanges + 2 Mots + 1 Score ×2',
      cost: 110,
      icon: <ShopGameIcon className="w-9 h-9" />,
      badge: 'Économisez 40 %',
    },
    {
      id: 'grandmaster_pack',
      title: 'Coffre Grand Maître',
      desc: '8 Indices + 6 Échanges + 5 Mots + 2 ×2 + 2 Boucliers',
      cost: 220,
      icon: <img src="/illustrations/trophies/trophy-12.png" alt="Grand Maître" className="w-9 h-9 object-contain" />,
      badge: 'Meilleure offre',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        style={{
          backgroundColor: 'var(--lx-surface)',
          color: 'var(--lx-text)',
          border: '2px solid var(--lx-border)',
        }}
        className="w-full max-w-md rounded-t-[30px] sm:rounded-[30px] shadow-lg overflow-hidden animate-sheet-up pb-safe max-h-[90dvh] flex flex-col"
      >
        <div
          style={{ borderBottom: '2px solid var(--lx-border)' }}
          className="px-[18px] py-4 flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2.5">
            <ShopGameIcon className="w-8 h-8" />
            <h2 className="text-[20px] font-black tracking-tight">Boutique</h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="h-9 px-3 rounded-full game-btn-cream flex items-center gap-1.5">
              <CoinIcon className="w-5 h-5" />
              <span className="text-[14px] font-black tabular-nums text-[#78350F]">{coins}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-[12px] game-btn-circle flex items-center justify-center cursor-pointer"
              aria-label="Fermer"
            >
              <CloseGameIcon className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {/* 3-Tab Shop Navigation */}
        <div className="px-[18px] pt-3 shrink-0">
          <div
            style={{ backgroundColor: 'var(--lx-surface-muted)', border: '2px solid var(--lx-border)' }}
            className="grid grid-cols-3 p-[4px] gap-1 rounded-[16px]"
          >
            {(['boosters', 'packs', 'coins'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`py-2 rounded-[12px] text-[13px] font-black transition cursor-pointer ${
                  tab === k ? 'game-btn-emerald' : 'opacity-70'
                }`}
              >
                {k === 'boosters' ? 'Boosters' : k === 'packs' ? 'Coffres' : 'Pièces & Plus'}
              </button>
            ))}
          </div>
        </div>

        <div className="p-[18px] space-y-3 overflow-y-auto">
          {/* Quick-equip bar for owned match boosters */}
          {tab === 'boosters' && (doublePointsBoosts > 0 || noPenaltyShields > 0 || bonusRadarBoosts > 0) && (
            <div className="grid grid-cols-3 gap-2">
              {doublePointsBoosts > 0 && (
                <button
                  type="button"
                  onClick={onToggleArmDoublePoints}
                  className={`p-2 rounded-[12px] text-center text-[11px] font-black cursor-pointer ${
                    doublePointsArmed ? 'game-btn-gold' : 'game-btn-cream'
                  }`}
                >
                  <div>Score ×2 ({doublePointsBoosts})</div>
                  <div className="text-[10px] opacity-80">{doublePointsArmed ? 'Armé ✓' : 'Activer'}</div>
                </button>
              )}
              {noPenaltyShields > 0 && (
                <button
                  type="button"
                  onClick={onToggleArmNoPenalty}
                  className={`p-2 rounded-[12px] text-center text-[11px] font-black cursor-pointer ${
                    noPenaltyArmed ? 'game-btn-gold' : 'game-btn-cream'
                  }`}
                >
                  <div>Bouclier ({noPenaltyShields})</div>
                  <div className="text-[10px] opacity-80">{noPenaltyArmed ? 'Armé ✓' : 'Activer'}</div>
                </button>
              )}
              {bonusRadarBoosts > 0 && (
                <button
                  type="button"
                  onClick={onToggleArmBonusRadar}
                  className={`p-2 rounded-[12px] text-center text-[11px] font-black cursor-pointer ${
                    bonusRadarArmed ? 'game-btn-gold' : 'game-btn-cream'
                  }`}
                >
                  <div>Radar ★ ({bonusRadarBoosts})</div>
                  <div className="text-[10px] opacity-80">{bonusRadarArmed ? 'Armé ✓' : 'Activer'}</div>
                </button>
              )}
            </div>
          )}

          {tab === 'boosters' && (
            <div className="space-y-2.5">
              {boosterItems.map((item) => {
                const canAfford = coins >= item.cost;
                return (
                  <div
                    key={item.id}
                    style={{ backgroundColor: 'var(--lx-bg)', border: '1.5px solid var(--lx-border)' }}
                    className="rounded-[14px] p-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="shrink-0">{item.icon}</div>
                      <div className="min-w-0">
                        <p className="text-[15px] font-extrabold leading-tight truncate">{item.title}</p>
                        <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12px] leading-snug">
                          {item.desc}
                        </p>
                        <p style={{ color: 'var(--lx-accent)' }} className="text-[11px] font-bold mt-0.5">
                          {item.stock}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyItem(item.id, item.cost)}
                      className={`px-3.5 py-2 rounded-[10px] text-[13.5px] font-black flex items-center gap-1 shrink-0 cursor-pointer ${
                        canAfford ? 'game-btn-gold' : 'opacity-45 bg-slate-300 text-slate-600 cursor-not-allowed'
                      }`}
                    >
                      <CoinIcon className="w-4 h-4" />
                      <span>{item.cost}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'packs' && (
            <div className="space-y-3">
              {packItems.map((pack) => {
                const canAfford = coins >= pack.cost;
                return (
                  <div
                    key={pack.id}
                    style={{ backgroundColor: 'var(--lx-bg)', border: '2px solid var(--lx-border)' }}
                    className="rounded-[16px] p-4 space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      {pack.icon}
                      <div className="min-w-0 flex-1">
                        <span
                          style={{ backgroundColor: 'var(--lx-gold-soft)', color: 'var(--lx-gold)' }}
                          className="inline-block px-2 py-0.5 rounded-[6px] text-[10.5px] font-black mb-0.5"
                        >
                          {pack.badge}
                        </span>
                        <p className="text-[17px] font-black leading-tight">{pack.title}</p>
                        <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px] mt-0.5">
                          {pack.desc}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyItem(pack.id, pack.cost)}
                      className={`w-full py-3 rounded-[12px] text-[15px] font-black flex items-center justify-center gap-1.5 cursor-pointer ${
                        canAfford ? 'game-btn-gold' : 'opacity-45 bg-slate-300 text-slate-600 cursor-not-allowed'
                      }`}
                    >
                      <CoinIcon className="w-5 h-5" />
                      <span>Débloquer pour {pack.cost} pièces</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'coins' && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={onWatchAdForCoins}
                className="w-full py-4 px-4 rounded-[14px] game-btn-emerald flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2 text-[15px] font-black">
                  <Play className="w-4.5 h-4.5 fill-current" />
                  <span>Gagner +30 pièces (Pub 5 s)</span>
                </span>
                <CoinIcon className="w-7 h-7" />
              </button>

              <button
                type="button"
                onClick={onOpenSubscribe}
                className="w-full py-4 px-4 rounded-[14px] game-btn-gold text-[15px] font-black flex items-center justify-center gap-2 cursor-pointer"
              >
                <Crown className="w-5 h-5" />
                <span>Passer à Master CrossWord Plus (∞)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  1. REWARD GATE SHEET (Watch Ad, Buy in Shop, or Subscribe)                */
/* -------------------------------------------------------------------------- */

interface RewardGateSheetProps {
  kind: RewardKind;
  onWatchAd: () => void;
  onOpenShop: () => void;
  onOpenSubscribe: () => void;
  onClose: () => void;
}

export const RewardGateSheet: React.FC<RewardGateSheetProps> = ({
  kind,
  onWatchAd,
  onOpenShop,
  onOpenSubscribe,
  onClose,
}) => {
  const title =
    kind === 'hint'
      ? 'Besoin d’un indice ?'
      : kind === 'word'
        ? 'Révéler un mot entier ?'
        : 'Échanger vos lettres ?';

  const desc =
    kind === 'hint'
      ? 'Regardez une courte pub gratuite, achetez un pack avec vos pièces ou passez à Plus.'
      : kind === 'word'
        ? 'Dévoilez un mot complet grâce à une courte pub, vos pièces d’or ou l’abonnement Plus.'
        : 'Renouvelez votre chevalet via une courte pub, vos pièces d’or ou l’abonnement Plus.';

  const iconEl =
    kind === 'hint' ? (
      <HintGameIcon className="w-16 h-16 mx-auto" />
    ) : kind === 'word' ? (
      <WordGameIcon className="w-16 h-16 mx-auto" />
    ) : (
      <SwapGameIcon className="w-16 h-16 mx-auto" />
    );

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        style={{
          backgroundColor: 'var(--lx-surface)',
          color: 'var(--lx-text)',
          border: '2px solid var(--lx-border)',
        }}
        className="w-full max-w-md rounded-t-[30px] sm:rounded-[30px] shadow-lg overflow-hidden animate-sheet-up pb-safe"
      >
        <div className="p-[18px] text-center space-y-4">
          <div className="flex justify-end -mb-3">
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-[12px] game-btn-circle flex items-center justify-center cursor-pointer"
              aria-label="Fermer"
            >
              <CloseGameIcon className="w-4.5 h-4.5" />
            </button>
          </div>

          {iconEl}

          <div className="space-y-1">
            <h2 className="text-[22px] font-black tracking-tight">{title}</h2>
            <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[14.5px] leading-relaxed">
              {desc}
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={onWatchAd}
              className="w-full py-3.5 rounded-[12px] game-btn-emerald font-extrabold text-[15.5px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Regarder une publicité (Gratuit)</span>
            </button>

            <button
              type="button"
              onClick={onOpenShop}
              className="w-full py-3.5 rounded-[12px] game-btn-gold font-extrabold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <CoinIcon className="w-5 h-5" />
              <span>Acheter dans la Boutique</span>
            </button>

            <button
              type="button"
              onClick={onOpenSubscribe}
              className="w-full py-3 rounded-[12px] game-btn-cream font-bold text-[14.5px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Crown style={{ color: 'var(--lx-gold)' }} className="w-4 h-4" />
              <span>Passer à Master CrossWord Plus</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  2. REWARDED VIDEO AD MODAL (5-second countdown)                           */
/* -------------------------------------------------------------------------- */

interface RewardedAdModalProps {
  kind: RewardKind;
  onRewardEarned: () => void;
  onCancel: () => void;
}

export const RewardedAdModal: React.FC<RewardedAdModalProps> = ({
  kind,
  onRewardEarned,
  onCancel,
}) => {
  const TOTAL = 5;
  const [secondsLeft, setSecondsLeft] = useState(TOTAL);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [secondsLeft]);

  const done = secondsLeft === 0;
  const progress = ((TOTAL - secondsLeft) / TOTAL) * 100;

  return (
    <div className="fixed inset-0 z-50 bg-[#101413]/92 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#1A201E] text-white rounded-[30px] overflow-hidden shadow-lg border border-white/15 animate-sheet-up">
        <div className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-white/10">
          <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] font-bold text-white/80 tracking-wide">
            PUBLICITÉ RÉCOMPENSÉE
          </span>
          {done ? (
            <button
              type="button"
              onClick={onRewardEarned}
              className="px-3 py-1 rounded-full bg-[#249A75] text-white text-[12px] font-bold cursor-pointer"
            >
              Récupérer
            </button>
          ) : (
            <button
              type="button"
              onClick={onCancel}
              className="text-[12px] text-white/55 hover:text-white/85 font-semibold cursor-pointer"
            >
              Annuler
            </button>
          )}
        </div>

        <div className="p-[18px] text-center space-y-5">
          <div className="w-24 h-24 mx-auto rounded-3xl bg-white/8 border border-white/10 flex items-center justify-center p-4">
            {kind === 'coins' ? (
              <CoinIcon className="w-16 h-16" />
            ) : (
              <img
                src={kind === 'hint' ? '/illustrations/soleil.png' : '/illustrations/cadeau.png'}
                alt="Récompense"
                className="w-full h-full object-contain"
              />
            )}
          </div>

          <div className="space-y-1">
            <p className="text-[19px] font-extrabold tracking-tight">
              {done ? 'Récompense prête' : 'Publicité en cours…'}
            </p>
            <p className="text-[13.5px] text-white/70 leading-relaxed">
              {done
                ? kind === 'coins'
                  ? '+25 pièces d’or débloquées.'
                  : kind === 'hint'
                    ? 'Votre indice gratuit est débloqué.'
                    : kind === 'word'
                      ? 'Votre révélation de mot est débloquée.'
                      : 'Votre échange de lettres gratuit est débloqué.'
                : `Récompense accordée dans ${secondsLeft} seconde${secondsLeft > 1 ? 's' : ''}.`}
            </p>
          </div>

          <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-[#43C984] transition-all duration-1000 ease-linear rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>

          <button
            type="button"
            disabled={!done}
            onClick={onRewardEarned}
            className={`w-full py-3.5 rounded-[12px] font-extrabold text-[15.5px] transition cursor-pointer ${
              done ? 'game-btn-emerald' : 'bg-white/10 text-white/40 cursor-not-allowed'
            }`}
          >
            {done
              ? kind === 'coins'
                ? 'Récupérer +25 pièces'
                : kind === 'hint'
                  ? 'Utiliser mon indice'
                  : kind === 'word'
                    ? 'Révéler le mot'
                    : 'Échanger mes lettres'
              : `Patientez ${secondsLeft} s…`}
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  3. MASTER CROSSWORD PLUS SUBSCRIPTION SHEET                               */
/* -------------------------------------------------------------------------- */

interface SubscriptionModalProps {
  onSubscribe: (plan: SubscriptionPlan) => void;
  onClose: () => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ onSubscribe, onClose }) => {
  const [plan, setPlan] = useState<SubscriptionPlan>('annual');

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        style={{
          backgroundColor: 'var(--lx-surface)',
          color: 'var(--lx-text)',
          border: '2px solid var(--lx-border)',
        }}
        className="w-full max-w-md rounded-t-[30px] sm:rounded-[30px] shadow-lg overflow-hidden animate-sheet-up pb-safe max-h-[92dvh] overflow-y-auto"
      >
        <div className="p-[18px] space-y-5">
          <div className="flex items-center justify-between">
            <span
              style={{ backgroundColor: 'var(--lx-gold-soft)', color: 'var(--lx-gold)' }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12.5px] font-bold"
            >
              <Crown className="w-4 h-4" />
              <span>Master CrossWord Plus</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-[12px] game-btn-circle flex items-center justify-center cursor-pointer"
              aria-label="Fermer"
            >
              <CloseGameIcon className="w-4.5 h-4.5" />
            </button>
          </div>

          <div className="text-center space-y-1.5">
            <img
              src="/illustrations/trophies/trophy-12.png"
              alt="Master CrossWord Plus"
              className="w-20 h-20 mx-auto object-contain"
            />
            <h2 className="text-[22px] font-black tracking-tight">Master CrossWord Plus</h2>
            <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[14px]">
              Sans publicité, avec toutes les aides en illimité.
            </p>
          </div>

          <div
            style={{ backgroundColor: 'var(--lx-bg)', border: '1.5px solid var(--lx-border)' }}
            className="rounded-[12px] p-4 space-y-2.5"
          >
            {[
              'Indices, Mots et Échanges illimités (∞)',
              'Aucune publicité à l’écran',
              'Accès complet aux 5 grands dictionnaires & 12 coupes',
              'Bonus quotidien de pièces d’or doublé',
            ].map((benefit) => (
              <div key={benefit} className="flex items-center gap-2.5 text-[14.5px] font-semibold">
                <CheckGameIcon className="w-5 h-5 shrink-0" />
                <span>{benefit}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setPlan('annual')}
              style={{
                backgroundColor: plan === 'annual' ? 'var(--lx-accent-soft)' : 'var(--lx-surface)',
                border: plan === 'annual' ? '2px solid var(--lx-accent)' : '1.5px solid var(--lx-border)',
              }}
              className="relative rounded-[12px] p-3.5 text-left transition cursor-pointer"
            >
              <span
                style={{ backgroundColor: 'var(--lx-accent)' }}
                className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full text-white text-[10.5px] font-extrabold"
              >
                -50 %
              </span>
              <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px] font-bold">
                Annuel
              </p>
              <p className="text-[20px] font-black mt-0.5">29,99 €</p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11.5px] mt-0.5">
                soit 2,50 € / mois
              </p>
            </button>

            <button
              type="button"
              onClick={() => setPlan('monthly')}
              style={{
                backgroundColor: plan === 'monthly' ? 'var(--lx-accent-soft)' : 'var(--lx-surface)',
                border: plan === 'monthly' ? '2px solid var(--lx-accent)' : '1.5px solid var(--lx-border)',
              }}
              className="rounded-[12px] p-3.5 text-left transition cursor-pointer"
            >
              <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px] font-bold">
                Mensuel
              </p>
              <p className="text-[20px] font-black mt-0.5">4,99 €</p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11.5px] mt-0.5">
                sans engagement
              </p>
            </button>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onSubscribe(plan)}
              className="w-full py-3.5 rounded-[12px] game-btn-emerald font-extrabold text-[15.5px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <InfinityIcon className="w-5 h-5" />
              <span>Essai gratuit 7 jours — Activer Plus</span>
            </button>

            <div className="flex items-stretch justify-center gap-2.5 px-2">
              <div
                style={{
                  backgroundColor: 'var(--lx-accent-soft)',
                  color: 'var(--lx-accent)',
                }}
                className="w-10 self-stretch rounded-[10px] flex items-center justify-center shrink-0"
              >
                <ShieldCheck className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div className="text-left flex flex-col justify-center leading-tight">
                <p className="text-[12.5px] font-bold whitespace-nowrap">
                  Paiement sécurisé via le Store
                </p>
                <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11.5px] whitespace-nowrap mt-0.5">
                  Sans engagement • Résiliable à tout moment
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  4. PATIENCE MODAL (When Player Taps "Passer")                             */
/* -------------------------------------------------------------------------- */

const PATIENCE_MESSAGES = [
  'La patience paie toujours : prendre du recul révèle souvent la meilleure ouverture au tour suivant.',
  'Savoir passer son tour est une vraie stratégie. Laissez de nouvelles lettres éclairer la grille.',
  'Chaque lettre posée par l’adversaire vous rapproche de votre prochain combo gagnant.',
];

interface PatienceModalProps {
  aiName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const PatienceModal: React.FC<PatienceModalProps> = ({ aiName, onConfirm, onCancel }) => {
  const [message] = useState(
    () => PATIENCE_MESSAGES[Math.floor(Math.random() * PATIENCE_MESSAGES.length)]
  );

  return (
    <div
      onClick={onCancel}
      className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--lx-surface)',
          color: 'var(--lx-text)',
          border: '2px solid var(--lx-border)',
        }}
        className="w-full max-w-xs rounded-[30px] shadow-lg overflow-hidden animate-sheet-up p-[18px] text-center space-y-4"
      >
        <div className="flex justify-end -mb-3">
          <button
            type="button"
            onClick={onCancel}
            className="w-9 h-9 rounded-[12px] game-btn-circle flex items-center justify-center cursor-pointer"
            aria-label="Revenir à mon tour"
          >
            <CloseGameIcon className="w-4.5 h-4.5" />
          </button>
        </div>

        <div
          style={{ backgroundColor: 'var(--lx-accent-soft)' }}
          className="w-20 h-20 mx-auto rounded-full flex items-center justify-center p-3"
        >
          <img src="/illustrations/lavande.png" alt="Patience" className="w-full h-full object-contain" />
        </div>

        <div className="space-y-1.5 px-1">
          <h2 className="text-[21px] font-black tracking-tight">La patience paie toujours</h2>
          <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[14px] leading-relaxed">
            {message}
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={onConfirm}
            className="w-full py-3 rounded-[12px] game-btn-emerald font-extrabold text-[15.5px] cursor-pointer"
          >
            Laisser jouer {aiName}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="w-full py-3 rounded-[12px] game-btn-cream font-extrabold text-[14.5px] cursor-pointer"
          >
            Revenir à mon tour
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  5. RULES MODAL                                                            */
/* -------------------------------------------------------------------------- */

export const RulesModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        style={{
          backgroundColor: 'var(--lx-surface)',
          color: 'var(--lx-text)',
          border: '2px solid var(--lx-border)',
        }}
        className="w-full max-w-md rounded-t-[30px] sm:rounded-[30px] shadow-lg overflow-hidden animate-sheet-up pb-safe"
      >
        <div
          style={{ borderBottom: '1px solid var(--lx-border)' }}
          className="px-[18px] py-4 flex items-center justify-between"
        >
          <h2 className="text-[20px] font-black">Règles du jeu</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-[12px] game-btn-circle flex items-center justify-center cursor-pointer"
          >
            <CloseGameIcon className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="p-[18px] space-y-4 text-[14.5px] max-h-[70dvh] overflow-y-auto">
          {[
            {
              n: '1',
              title: 'Comptage mathématique précis',
              body: '+1 pt par lettre juste, +3 pts sur une Case Bonus ★, bonus égal à la longueur de chaque mot terminé et +5 pts en Main pleine (5/5). Attention : chaque lettre mal placée retire −1 pt !',
            },
            {
              n: '2',
              title: 'Série de précision (×1.25 → ×2)',
              body: 'Enchaînez les tours sans faute pour multiplier vos bonus de mots terminés jusqu’à ×2.',
            },
            {
              n: '3',
              title: 'Grades, Pièces d’or & Boutique',
              body: 'Chaque partie vous rapporte des XP pour grimper parmi 8 Grades prestigieux et des pièces d’or pour acheter Indices, Échanges, Mots et Boosters ×2.',
            },
          ].map((step) => (
            <div key={step.n} className="flex gap-3.5">
              <span
                style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
                className="w-8 h-8 rounded-full font-black text-[14px] flex items-center justify-center shrink-0"
              >
                {step.n}
              </span>
              <div>
                <p className="font-extrabold">{step.title}</p>
                <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13.5px] mt-0.5 leading-relaxed">
                  {step.body}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="px-[18px] pb-[18px] pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3.5 rounded-[12px] game-btn-emerald font-extrabold text-[15.5px] cursor-pointer"
          >
            C’est compris
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  6. VICTORY / SUMMARY MODAL (with Coins, Stars & Grade!)                   */
/* -------------------------------------------------------------------------- */

interface VictoryModalProps {
  mode: GameMode;
  playerScore: number;
  aiScore: number;
  aiName: string;
  wordsCompletedByPlayer: number;
  totalWords: number;
  bestTurn: number;
  fullRacks: number;
  earnedStars: number;
  xpEarned: number;
  coinsEarned: number;
  totalXpAfter: number;
  consecutiveWins: number;
  isDaily: boolean;
  hasNextPuzzle: boolean;
  onReplay: () => void;
  onNextPuzzle: () => void;
  onHome: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  mode,
  playerScore,
  aiScore,
  aiName,
  wordsCompletedByPlayer,
  totalWords,
  bestTurn,
  fullRacks,
  earnedStars,
  xpEarned,
  coinsEarned,
  totalXpAfter,
  consecutiveWins,
  isDaily,
  hasNextPuzzle,
  onReplay,
  onNextPuzzle,
  onHome,
}) => {
  const isDuel = mode === 'duel';
  const playerWon = !isDuel || playerScore > aiScore;
  const isDraw = isDuel && playerScore === aiScore;
  const gradeInfo = getPlayerGrade(totalXpAfter);

  const headline = !isDuel
    ? 'Grille terminée'
    : playerWon
      ? 'Victoire'
      : isDraw
        ? 'Égalité'
        : `${aiName} l’emporte`;

  const motivation =
    consecutiveWins >= 2 && playerWon
      ? `${consecutiveWins} victoires de suite — continuez sur cette lancée.`
      : playerWon
        ? 'Tous les mots ont été complétés.'
        : 'Belle partie, prenez votre revanche sur la prochaine grille.';

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div
        style={{
          backgroundColor: 'var(--lx-surface)',
          color: 'var(--lx-text)',
          border: '2px solid var(--lx-border)',
        }}
        className="w-full max-w-sm rounded-[30px] shadow-lg overflow-hidden animate-sheet-up"
      >
        <div className="px-[18px] pt-5 pb-3 text-center space-y-2">
          <div className="w-24 h-24 mx-auto flex items-center justify-center">
            <img
              src="/illustrations/bouquet.png"
              alt="Bouquet"
              className="w-24 h-24 object-contain animate-bouquet-in"
            />
          </div>

          {/* 3 Sculpted 3D Stars */}
          <div className="flex items-center justify-center gap-1.5">
            {[1, 2, 3].map((n) => (
              <StarGameIcon key={n} className="w-8 h-8" active={earnedStars >= n} />
            ))}
          </div>

          <h2 className="text-[25px] font-black tracking-tight">{headline}</h2>
          <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13.5px] leading-snug">
            {motivation}
          </p>

          {/* Rewards Strip: Coins + XP + Grade */}
          <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
            <span
              style={{ backgroundColor: 'var(--lx-gold-soft)', color: '#78350F' }}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[13px] font-black"
            >
              <CoinIcon className="w-4.5 h-4.5" />
              <span>+{coinsEarned}</span>
            </span>
            <span
              style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[13px] font-extrabold"
            >
              <GemRankIcon
                className="w-4 h-4"
                color={gradeInfo.grade.gemColor}
                dark={gradeInfo.grade.gemDark}
                light={gradeInfo.grade.gemLight}
              />
              <span>
                +{xpEarned} XP · {gradeInfo.grade.title}
              </span>
            </span>
            {isDaily && (
              <span
                style={{ backgroundColor: 'var(--lx-gold-soft)', color: 'var(--lx-gold)' }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-bold"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Défi validé</span>
              </span>
            )}
            {consecutiveWins >= 2 && playerWon && (
              <span
                style={{ backgroundColor: 'var(--lx-gold-soft)', color: 'var(--lx-gold)' }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-bold"
              >
                <FlameGameIcon className="w-4 h-4" />
                <span>{consecutiveWins} de suite</span>
              </span>
            )}
          </div>
        </div>

        <div className="px-[18px] pb-[18px] space-y-3.5">
          {isDuel ? (
            <div className="grid grid-cols-2 gap-3">
              <div
                style={{
                  backgroundColor: playerWon ? 'var(--lx-accent-soft)' : 'var(--lx-bg)',
                  border: playerWon ? '2px solid var(--lx-accent)' : '1.5px solid var(--lx-border)',
                }}
                className="rounded-[12px] p-3 text-center"
              >
                <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px] font-bold">
                  Vous
                </p>
                <p className="text-[32px] font-black tabular-nums leading-tight mt-0.5">{playerScore}</p>
              </div>
              <div
                style={{
                  backgroundColor: !playerWon && !isDraw ? 'var(--lx-gold-soft)' : 'var(--lx-bg)',
                  border: !playerWon && !isDraw ? '2px solid var(--lx-gold)' : '1.5px solid var(--lx-border)',
                }}
                className="rounded-[12px] p-3 text-center"
              >
                <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px] font-bold">
                  {aiName}
                </p>
                <p className="text-[32px] font-black tabular-nums leading-tight mt-0.5">{aiScore}</p>
              </div>
            </div>
          ) : (
            <div
              style={{ backgroundColor: 'var(--lx-accent-soft)', border: '2px solid var(--lx-accent-ring)' }}
              className="rounded-[12px] p-3.5 text-center"
            >
              <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px] font-bold">
                Score final
              </p>
              <p className="text-[36px] font-black tabular-nums">{playerScore} pts</p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 text-center">
            <div
              style={{ backgroundColor: 'var(--lx-bg)', border: '1.5px solid var(--lx-border)' }}
              className="rounded-[12px] py-2.5 px-1 flex flex-col items-center justify-center"
            >
              <p className="text-[17px] font-black leading-tight">
                {wordsCompletedByPlayer}/{totalWords}
              </p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11px] font-semibold whitespace-nowrap mt-1">
                Mots
              </p>
            </div>
            <div
              style={{ backgroundColor: 'var(--lx-bg)', border: '1.5px solid var(--lx-border)' }}
              className="rounded-[12px] py-2.5 px-1 flex flex-col items-center justify-center"
            >
              <p style={{ color: 'var(--lx-accent)' }} className="text-[17px] font-black leading-tight">
                +{bestTurn}
              </p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11px] font-semibold whitespace-nowrap mt-1">
                Meilleur tour
              </p>
            </div>
            <div
              style={{ backgroundColor: 'var(--lx-bg)', border: '1.5px solid var(--lx-border)' }}
              className="rounded-[12px] py-2.5 px-1 flex flex-col items-center justify-center"
            >
              <p className="text-[17px] font-black leading-tight">{fullRacks}</p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11px] font-semibold whitespace-nowrap mt-1">
                Mains pleines
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            {hasNextPuzzle && (
              <button
                type="button"
                onClick={onNextPuzzle}
                className="w-full py-3.5 rounded-[12px] game-btn-emerald font-black text-[16px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Grille suivante</span>
                <ArrowRight className="w-5 h-5 stroke-[2.5]" />
              </button>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onReplay}
                className="py-3 rounded-[12px] game-btn-cream font-extrabold text-[14.5px] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 stroke-[2.4]" />
                <span>Rejouer</span>
              </button>
              <button
                type="button"
                onClick={onHome}
                className="py-3 rounded-[12px] game-btn-cream font-extrabold text-[14.5px] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Home className="w-4 h-4 stroke-[2.4]" />
                <span>Accueil</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  7. INSTALL PWA MODAL                                                      */
/* -------------------------------------------------------------------------- */

interface InstallPwaModalProps {
  canPromptInstall: boolean;
  onTriggerInstall: () => void;
  onClose: () => void;
}

export const InstallPwaModal: React.FC<InstallPwaModalProps> = ({
  canPromptInstall,
  onTriggerInstall,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        style={{
          backgroundColor: 'var(--lx-surface)',
          color: 'var(--lx-text)',
          border: '2px solid var(--lx-border)',
        }}
        className="w-full max-w-md rounded-t-[30px] sm:rounded-[30px] shadow-lg overflow-hidden animate-sheet-up pb-safe"
      >
        <div
          style={{ borderBottom: '1px solid var(--lx-border)' }}
          className="px-[18px] py-4 flex items-center justify-between"
        >
          <h2 className="text-[20px] font-black">Installer Master CrossWord</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-[12px] game-btn-circle flex items-center justify-center cursor-pointer"
          >
            <CloseGameIcon className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="p-[18px] space-y-4 text-[14.5px]">
          <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13.5px] leading-relaxed">
            Ajoutez Master CrossWord sur votre écran d’accueil pour jouer en plein écran comme une vraie application iOS ou Android, même hors-ligne.
          </p>

          {canPromptInstall && (
            <button
              type="button"
              onClick={onTriggerInstall}
              className="w-full py-3.5 rounded-[12px] game-btn-emerald font-extrabold text-[15.5px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4.5 h-4.5" />
              <span>Installer maintenant</span>
            </button>
          )}

          <div
            style={{ backgroundColor: 'var(--lx-bg)', border: '1.5px solid var(--lx-border)' }}
            className="rounded-[12px] p-4 space-y-1.5"
          >
            <p className="font-bold">Sur iPhone / iPad (Safari)</p>
            <ol style={{ color: 'var(--lx-text-secondary)' }} className="list-decimal list-inside space-y-1 text-[13.5px]">
              <li>
                Touchez <strong>Partager</strong>{' '}
                <Share style={{ color: 'var(--lx-accent)' }} className="inline w-4 h-4 -mt-0.5" /> en bas de l’écran.
              </li>
              <li>
                Choisissez <strong>« Sur l’écran d’accueil »</strong> puis <strong>Ajouter</strong>.
              </li>
            </ol>
          </div>

          <div
            style={{ backgroundColor: 'var(--lx-bg)', border: '1.5px solid var(--lx-border)' }}
            className="rounded-[12px] p-4 space-y-1.5"
          >
            <p className="font-bold">Sur Android (Chrome)</p>
            <ol style={{ color: 'var(--lx-text-secondary)' }} className="list-decimal list-inside space-y-1 text-[13.5px]">
              <li>Touchez le menu <strong>⋮</strong> en haut à droite.</li>
              <li>Choisissez <strong>« Installer l’application »</strong>.</li>
            </ol>
          </div>
        </div>

        <div className="px-[18px] pb-[18px]">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-[12px] game-btn-cream font-extrabold text-[14.5px] cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
