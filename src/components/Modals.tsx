import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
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
import type { DictionaryLang } from '../data/dictionaries';
import type { GameMode } from '../engine/gameLogic';
import { fmt, getStrings } from '../i18n/translations';
import {
  DEFAULT_SETTINGS,
  getPlayerGrade,
  type SubscriptionPlan,
} from '../utils/storage';
import {
  CheckGameIcon,
  ChestGameIcon,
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

/** Shared folded 3D gaming ribbon banner (inspired by classic pro-gamer victory banners) */
function FoldedRibbon({
  label,
  tone,
  compact = false,
}: {
  label: string;
  tone: 'emerald' | 'gold' | 'crimson';
  compact?: boolean;
}) {
  const ribbonCls =
    tone === 'emerald'
      ? 'victory-ribbon-emerald'
      : tone === 'gold'
        ? 'victory-ribbon-gold'
        : 'victory-ribbon-crimson';
  const tailColor =
    tone === 'emerald' ? '#0F5234' : tone === 'gold' ? '#9A5506' : '#851B16';

  return (
    <div className="relative inline-flex items-center justify-center max-w-full">
      {/* Left ribbon fold tail */}
      <svg
        aria-hidden="true"
        viewBox="0 0 22 36"
        className="w-[18px] h-[30px] -mr-[7px] mt-[8px] shrink-0"
        fill={tailColor}
      >
        <path d="M22 0H2L9 18L2 36H22V0Z" />
      </svg>
      <div
        className={`relative z-10 rounded-[14px] font-black tracking-tight uppercase leading-none whitespace-nowrap truncate ${
          compact
            ? 'px-3.5 py-2.5 text-[14.5px] sm:text-[16px] max-w-[288px]'
            : 'px-6 py-2 text-[20px] sm:text-[22px] max-w-[260px]'
        } ${ribbonCls}`}
      >
        {label}
      </div>
      {/* Right ribbon fold tail */}
      <svg
        aria-hidden="true"
        viewBox="0 0 22 36"
        className="w-[18px] h-[30px] -ml-[7px] mt-[8px] shrink-0"
        fill={tailColor}
      >
        <path d="M0 0H20L13 18L20 36H0V0Z" />
      </svg>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  0A. GRAND CELEBRATION UNLOCK MODAL (Grade Up / Achievement / Chest!)      */
/* -------------------------------------------------------------------------- */

export interface CelebrationUnlock {
  kind: 'grade' | 'achievement' | 'chest';
  title: string;
  subtitle: string;
  rewardText?: string;
  gemColor?: string;
  gemDark?: string;
  gemLight?: string;
  illustration?: string;
  targetSubView: 'rewards' | 'achievements' | 'none';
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
          border: '2.5px solid var(--lx-gold)',
        }}
        className="w-full max-w-sm rounded-[30px] shadow-xl overflow-visible animate-sheet-up p-[20px] pt-7 text-center space-y-4 relative"
      >
        <div className="flex justify-center -mt-12">
          <FoldedRibbon label={congratsLabel} tone="gold" />
        </div>

        <div className="relative w-24 h-24 mx-auto flex items-center justify-center animate-bouquet-in">
          <span className="pointer-events-none absolute -top-1 -left-2 text-[#F5B025] text-[16px] animate-twinkle">
            ✦
          </span>
          <span
            className="pointer-events-none absolute top-1 -right-2 text-[#F5B025] text-[13px] animate-twinkle"
            style={{ animationDelay: '0.5s' }}
          >
            ✦
          </span>
          {unlock.kind === 'grade' ? (
            <GemRankIcon
              className="w-24 h-24"
              color={unlock.gemColor}
              dark={unlock.gemDark}
              light={unlock.gemLight}
            />
          ) : unlock.kind === 'chest' ? (
            <ChestGameIcon className="w-24 h-24" />
          ) : unlock.illustration ? (
            <img src={unlock.illustration} alt={unlock.title} className="w-24 h-24 object-contain" />
          ) : (
            <StarGameIcon className="w-24 h-24" active />
          )}
        </div>

        <div className="space-y-1.5">
          <h2 className="text-[24px] font-black tracking-tight leading-tight">{unlock.title}</h2>
          <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[14px] font-semibold leading-snug">
            {unlock.subtitle}
          </p>
          {unlock.rewardText && (
            <div className="pt-1.5">
              <span
                style={{ backgroundColor: 'var(--lx-gold-soft)', color: '#78350F', border: '1.5px solid #F3CF6D' }}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[14px] font-black"
              >
                <CoinIcon className="w-5 h-5" />
                <span>{unlock.rewardText}</span>
              </span>
            </div>
          )}
        </div>

        <div className="space-y-2.5 pt-2">
          {unlock.targetSubView !== 'none' && (
            <button
              type="button"
              onClick={onViewRewards}
              className="w-full py-3.5 rounded-[12px] game-btn-gold font-black text-[15.5px] cursor-pointer"
            >
              {viewRewardsLabel}
            </button>
          )}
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
/*  0B. EXPANDED 3-TAB BOOSTER SHOP MODAL (Fully Localized)                   */
/* -------------------------------------------------------------------------- */

interface BoosterShopModalProps {
  lang: DictionaryLang;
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
  lang,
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
  const t = getStrings(lang);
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
      title: t.shopItems.hints_3.title,
      desc: t.shopItems.hints_3.desc,
      cost: 45,
      icon: <HintGameIcon className="w-8 h-8" />,
      stock: `${t.inStock} : ${freeHints}`,
    },
    {
      id: 'shuffles_3',
      title: t.shopItems.shuffles_3.title,
      desc: t.shopItems.shuffles_3.desc,
      cost: 35,
      icon: <SwapGameIcon className="w-8 h-8" />,
      stock: `${t.inStock} : ${freeShuffles}`,
    },
    {
      id: 'words_2',
      title: t.shopItems.words_2.title,
      desc: t.shopItems.words_2.desc,
      cost: 60,
      icon: <WordGameIcon className="w-8 h-8" />,
      stock: `${t.inStock} : ${freeWordReveals}`,
    },
    {
      id: 'double_points',
      title: t.shopItems.double_points.title,
      desc: t.shopItems.double_points.desc,
      cost: 50,
      icon: <StarGameIcon className="w-8 h-8" active />,
      stock: `${t.inStock} : ${doublePointsBoosts}`,
    },
    {
      id: 'no_penalty_shield',
      title: t.shopItems.no_penalty_shield.title,
      desc: t.shopItems.no_penalty_shield.desc,
      cost: 40,
      icon: <GemRankIcon className="w-8 h-8" color="#3B82F6" dark="#1D4ED8" light="#BFDBFE" />,
      stock: `${t.inStock} : ${noPenaltyShields}`,
    },
    {
      id: 'bonus_radar',
      title: t.shopItems.bonus_radar.title,
      desc: t.shopItems.bonus_radar.desc,
      cost: 35,
      icon: <FlameGameIcon className="w-8 h-8" />,
      stock: `${t.inStock} : ${bonusRadarBoosts}`,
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
      title: t.shopItems.strategist_pack.title,
      desc: t.shopItems.strategist_pack.desc,
      cost: 110,
      icon: <ShopGameIcon className="w-9 h-9" />,
      badge: t.shopItems.strategist_pack.badge,
    },
    {
      id: 'grandmaster_pack',
      title: t.shopItems.grandmaster_pack.title,
      desc: t.shopItems.grandmaster_pack.desc,
      cost: 220,
      icon: (
        <img
          src="/illustrations/trophies/trophy-12.png"
          alt={t.shopItems.grandmaster_pack.title}
          className="w-9 h-9 object-contain"
        />
      ),
      badge: t.shopItems.grandmaster_pack.badge,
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
            <h2 className="text-[20px] font-black tracking-tight">{t.shop}</h2>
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
              aria-label={t.close}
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
                className={`py-2 px-1 rounded-[12px] text-[12.5px] font-black transition cursor-pointer truncate ${
                  tab === k ? 'game-btn-emerald' : 'opacity-70'
                }`}
              >
                {k === 'boosters' ? t.shopTabBoosters : k === 'packs' ? t.shopTabPacks : t.shopTabCoins}
              </button>
            ))}
          </div>
        </div>

        <div className="p-[18px] space-y-3 overflow-y-auto">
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
                  <div className="truncate">
                    {t.scoreX2Short} ({doublePointsBoosts})
                  </div>
                  <div className="text-[10px] opacity-80 truncate">
                    {doublePointsArmed ? t.armedCheck : t.arm}
                  </div>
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
                  <div className="truncate">
                    {t.shieldShort} ({noPenaltyShields})
                  </div>
                  <div className="text-[10px] opacity-80 truncate">
                    {noPenaltyArmed ? t.armedCheck : t.arm}
                  </div>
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
                  <div className="truncate">
                    {t.radarShort} ({bonusRadarBoosts})
                  </div>
                  <div className="text-[10px] opacity-80 truncate">
                    {bonusRadarArmed ? t.armedCheck : t.arm}
                  </div>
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
                      <span>{fmt(t.unlockForCoins, { cost: pack.cost })}</span>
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
                className="w-full py-4 px-4 rounded-[14px] game-btn-emerald flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="flex items-center gap-2 text-[14.5px] font-black text-left">
                  <Play className="w-4.5 h-4.5 fill-current shrink-0" />
                  <span>{t.earnCoinsAd}</span>
                </span>
                <CoinIcon className="w-7 h-7 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onOpenSubscribe}
                className="w-full py-4 px-4 rounded-[14px] game-btn-gold text-[14.5px] font-black flex items-center justify-center gap-2 cursor-pointer"
              >
                <Crown className="w-5 h-5 shrink-0" />
                <span>{t.upgradePlusUnlimited}</span>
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
  lang: DictionaryLang;
  kind: RewardKind;
  onWatchAd: () => void;
  onOpenShop: () => void;
  onOpenSubscribe: () => void;
  onClose: () => void;
}

export const RewardGateSheet: React.FC<RewardGateSheetProps> = ({
  lang,
  kind,
  onWatchAd,
  onOpenShop,
  onOpenSubscribe,
  onClose,
}) => {
  const t = getStrings(lang);
  const title =
    kind === 'hint' ? t.gateHintTitle : kind === 'word' ? t.gateWordTitle : t.gateSwapTitle;
  const desc =
    kind === 'hint' ? t.gateHintDesc : kind === 'word' ? t.gateWordDesc : t.gateSwapDesc;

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
              aria-label={t.close}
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
              className="w-full py-3.5 rounded-[12px] game-btn-emerald font-extrabold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span>{t.watchAdFree}</span>
            </button>

            <button
              type="button"
              onClick={onOpenShop}
              className="w-full py-3.5 rounded-[12px] game-btn-gold font-extrabold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <CoinIcon className="w-5 h-5 shrink-0" />
              <span>{t.buyInShop}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSubscribe}
              className="w-full py-3 rounded-[12px] game-btn-cream font-bold text-[14.5px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Crown style={{ color: 'var(--lx-gold)' }} className="w-4 h-4 shrink-0" />
              <span>{t.goToPlus}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  2. REWARDED VIDEO AD MODAL (5-second countdown, +30 coins synced!)        */
/* -------------------------------------------------------------------------- */

interface RewardedAdModalProps {
  lang: DictionaryLang;
  kind: RewardKind;
  onRewardEarned: () => void;
  onCancel: () => void;
}

export const RewardedAdModal: React.FC<RewardedAdModalProps> = ({
  lang,
  kind,
  onRewardEarned,
  onCancel,
}) => {
  const t = getStrings(lang);
  const TOTAL = 5;
  const [secondsLeft, setSecondsLeft] = useState(TOTAL);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  const done = secondsLeft === 0;
  const progress = ((TOTAL - secondsLeft) / TOTAL) * 100;

  return (
    <div className="fixed inset-0 z-50 bg-[#101413]/92 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#1A201E] text-white rounded-[30px] overflow-hidden shadow-lg border border-white/15 animate-sheet-up">
        <div className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-white/10">
          <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[10.5px] font-bold text-white/80 tracking-wide uppercase">
            {t.adBadge}
          </span>
          {done ? (
            <button
              type="button"
              onClick={onRewardEarned}
              className="px-3 py-1 rounded-full bg-[#249A75] text-white text-[12px] font-bold cursor-pointer"
            >
              {t.adClaim}
            </button>
          ) : (
            <button
              type="button"
              onClick={onCancel}
              className="text-[12px] text-white/55 hover:text-white/85 font-semibold cursor-pointer"
            >
              {t.adCancel}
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
                alt=""
                className="w-full h-full object-contain"
              />
            )}
          </div>

          <div className="space-y-1">
            <p className="text-[19px] font-extrabold tracking-tight">
              {done ? t.adReady : t.adPlaying}
            </p>
            <p className="text-[13.5px] text-white/70 leading-relaxed">
              {done
                ? kind === 'coins'
                  ? t.adCoinsUnlocked
                  : kind === 'hint'
                    ? t.adHintUnlocked
                    : kind === 'word'
                      ? t.adWordUnlocked
                      : t.adSwapUnlocked
                : fmt(t.adWaitSeconds, { n: secondsLeft })}
            </p>
          </div>

          <div className="game-bar-track-dark w-full h-[14px] p-[2px]">
            <div
              className="game-bar-fill-emerald game-bar-animated transition-[width] duration-1000 ease-linear"
              style={{ width: `${Math.max(8, progress)}%` }}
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
                ? t.adClaimCoinsBtn
                : kind === 'hint'
                  ? t.adUseHintBtn
                  : kind === 'word'
                    ? t.adRevealWordBtn
                    : t.adSwapLettersBtn
              : fmt(t.adPleaseWait, { n: secondsLeft })}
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
  lang: DictionaryLang;
  onSubscribe: (plan: SubscriptionPlan) => void;
  onClose: () => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  lang,
  onSubscribe,
  onClose,
}) => {
  const t = getStrings(lang);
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
              aria-label={t.close}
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
              {t.plusSubtitle}
            </p>
          </div>

          <div
            style={{ backgroundColor: 'var(--lx-bg)', border: '1.5px solid var(--lx-border)' }}
            className="rounded-[12px] p-4 space-y-2.5"
          >
            {t.plusBenefits.map((benefit) => (
              <div key={benefit} className="flex items-center gap-2.5 text-[14px] font-semibold">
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
                {t.planSaveBadge}
              </span>
              <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px] font-bold">
                {t.planAnnual}
              </p>
              <p className="text-[20px] font-black mt-0.5">29,99 €</p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11.5px] mt-0.5">
                {t.planAnnualSub}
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
                {t.planMonthly}
              </p>
              <p className="text-[20px] font-black mt-0.5">4,99 €</p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11.5px] mt-0.5">
                {t.planMonthlySub}
              </p>
            </button>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onSubscribe(plan)}
              className="w-full py-3.5 rounded-[12px] game-btn-emerald font-extrabold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <InfinityIcon className="w-5 h-5 shrink-0" />
              <span>{t.plusCta}</span>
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
              <div className="text-left flex flex-col justify-center leading-tight min-w-0">
                <p className="text-[12.5px] font-bold truncate">{t.plusSecure}</p>
                <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11.5px] truncate mt-0.5">
                  {t.plusCancelAnytime}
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
/*  4. PATIENCE MODAL (When Player Taps "Pass")                               */
/* -------------------------------------------------------------------------- */

interface PatienceModalProps {
  lang: DictionaryLang;
  aiName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const PatienceModal: React.FC<PatienceModalProps> = ({
  lang,
  aiName,
  onConfirm,
  onCancel,
}) => {
  const t = getStrings(lang);
  const [quoteIdx] = useState(() => Math.floor(Math.random() * 3));
  const message = t.patienceQuotes[quoteIdx] ?? t.patienceQuotes[0];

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
            aria-label={t.backToTurn}
          >
            <CloseGameIcon className="w-4.5 h-4.5" />
          </button>
        </div>

        <div
          style={{ backgroundColor: 'var(--lx-accent-soft)' }}
          className="w-20 h-20 mx-auto rounded-full flex items-center justify-center p-3"
        >
          <img src="/illustrations/lavande.png" alt="" className="w-full h-full object-contain" />
        </div>

        <div className="space-y-1.5 px-1">
          <h2 className="text-[20px] font-black tracking-tight">{t.patienceTitle}</h2>
          <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13.5px] leading-relaxed">
            {message}
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={onConfirm}
            className="w-full py-3 rounded-[12px] game-btn-emerald font-extrabold text-[15px] cursor-pointer"
          >
            {fmt(t.letAiPlay, { name: aiName })}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="w-full py-3 rounded-[12px] game-btn-cream font-extrabold text-[14.5px] cursor-pointer"
          >
            {t.backToTurn}
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  5. RULES MODAL (Localized, updated exact integer scoring!)                */
/* -------------------------------------------------------------------------- */

export const RulesModal: React.FC<{ lang: DictionaryLang; onClose: () => void }> = ({
  lang,
  onClose,
}) => {
  const t = getStrings(lang);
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
          <h2 className="text-[20px] font-black">{t.rulesTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-[12px] game-btn-circle flex items-center justify-center cursor-pointer"
            aria-label={t.close}
          >
            <CloseGameIcon className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="p-[18px] space-y-4 text-[14px] max-h-[70dvh] overflow-y-auto">
          {t.rulesSteps.map((step, idx) => (
            <div key={step.title} className="flex gap-3.5">
              <span
                style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
                className="w-8 h-8 rounded-full font-black text-[14px] flex items-center justify-center shrink-0"
              >
                {idx + 1}
              </span>
              <div>
                <p className="font-extrabold">{step.title}</p>
                <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px] mt-0.5 leading-relaxed">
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
            {t.rulesGotIt}
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  6. PRO-GAMER VICTORY / SUMMARY MODAL (Ribbon, Arched Stars, Glossy XP)    */
/* -------------------------------------------------------------------------- */

interface VictoryModalProps {
  lang: DictionaryLang;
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
  animatedReactions?: boolean;
  onReplay: () => void;
  onNextPuzzle: () => void;
  onHome: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  lang,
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
  animatedReactions = true,
  onReplay,
  onNextPuzzle,
  onHome,
}) => {
  const t = getStrings(lang);
  const isDuel = mode === 'duel';
  const playerWon = !isDuel || playerScore > aiScore;
  const isDraw = isDuel && playerScore === aiScore;
  const gradeInfo = getPlayerGrade(totalXpAfter);
  const localizedGradeTitle = t.grades[gradeInfo.grade.rank - 1] ?? gradeInfo.grade.title;

  const [countedScores, setCountedScores] = useState<{ p: number; a: number }>(() =>
    animatedReactions ? { p: 0, a: 0 } : { p: playerScore, a: aiScore }
  );

  useEffect(() => {
    if (!animatedReactions || (playerScore === 0 && aiScore === 0)) return;
    let rafId = 0;
    const duration = 640;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCountedScores({
        p: Math.round(playerScore * eased),
        a: Math.round(aiScore * eased),
      });
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [aiScore, animatedReactions, playerScore]);

  const renderedPlayerScore = animatedReactions && playerScore > 0 ? countedScores.p : playerScore;
  const renderedAiScore = animatedReactions && aiScore > 0 ? countedScores.a : aiScore;

  const ribbonTone: 'emerald' | 'gold' | 'crimson' = playerWon
    ? 'emerald'
    : isDraw
      ? 'gold'
      : 'crimson';

  const headline = !isDuel
    ? t.boardDone
    : playerWon
      ? t.victoryExcl
      : isDraw
        ? t.draw
        : fmt(t.aiWins, { name: aiName });

  const motivation =
    consecutiveWins >= 2 && playerWon
      ? fmt(t.winStreakNote, { n: consecutiveWins })
      : playerWon
        ? t.victorySub
        : isDraw
          ? t.drawSub
          : t.lossSub;

  return (
    <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 overflow-hidden">
      {/* Subtle rotating golden-emerald sunburst rays behind victorious finish card */}
      {playerWon && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <div
            className={`w-[820px] h-[820px] rounded-full opacity-85 ${
              animatedReactions ? 'animate-sunburst-spin' : ''
            }`}
            style={{
              background:
                'repeating-conic-gradient(from 0deg, rgba(251, 191, 36, 0.56) 0deg 14deg, rgba(52, 211, 153, 0.10) 14deg 30deg)',
              maskImage: 'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.82) 52%, transparent 86%)',
              WebkitMaskImage:
                'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.82) 52%, transparent 86%)',
            }}
          />
        </div>
      )}
      <div
        style={{
          backgroundColor: 'var(--lx-surface)',
          color: 'var(--lx-text)',
          border: `2.5px solid ${playerWon ? 'var(--lx-accent)' : isDraw ? 'var(--lx-gold)' : 'var(--lx-border)'}`,
        }}
        className="w-full max-w-sm rounded-[30px] shadow-xl overflow-visible animate-sheet-up relative z-10 pt-5"
      >
        {/* Overlapping 3D Folded Ribbon Header */}
        <div className="flex justify-center -mt-11 px-2">
          <FoldedRibbon label={headline} tone={ribbonTone} />
        </div>

        <div className="px-[18px] pt-3 pb-2 text-center space-y-2">
          {/* Arched 3-Star Trophy Pedestal */}
          <div className="flex items-end justify-center gap-2 pt-1">
            {[1, 2, 3].map((n) => {
              const active = earnedStars >= n;
              const isCenter = n === 2;
              return (
                <div
                  key={n}
                  style={{
                    backgroundColor: 'var(--lx-surface-muted)',
                    border: '2px solid var(--lx-border)',
                  }}
                  className={`rounded-full flex items-center justify-center shadow-inner ${
                    isCenter ? 'w-14 h-14 -translate-y-2' : 'w-11 h-11'
                  }`}
                >
                  <div
                    className={active ? 'animate-star-pop' : 'opacity-45'}
                    style={active ? { animationDelay: `${(n - 1) * 140}ms` } : undefined}
                  >
                    <StarGameIcon className={isCenter ? 'w-10 h-10' : 'w-7 h-7'} active={active} />
                  </div>
                </div>
              );
            })}
          </div>

          <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px] font-semibold leading-snug px-2">
            {motivation}
          </p>

          {/* Rewards Strip: Coins + XP + Grade + Daily / Streak */}
          <div className="flex items-center justify-center gap-1.5 pt-0.5 flex-wrap">
            <span
              style={{ backgroundColor: 'var(--lx-gold-soft)', color: '#78350F', border: '1px solid #F3CF6D' }}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[12.5px] font-black"
            >
              <CoinIcon className="w-4 h-4" />
              <span>+{coinsEarned}</span>
            </span>
            <span
              style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[12.5px] font-extrabold"
            >
              <GemRankIcon
                className="w-4 h-4"
                color={gradeInfo.grade.gemColor}
                dark={gradeInfo.grade.gemDark}
                light={gradeInfo.grade.gemLight}
              />
              <span>
                +{xpEarned} XP · {localizedGradeTitle}
              </span>
            </span>
            {isDaily && (
              <span
                style={{ backgroundColor: 'var(--lx-gold-soft)', color: 'var(--lx-gold)' }}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11.5px] font-bold"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.dailyValidated}</span>
              </span>
            )}
            {consecutiveWins >= 2 && playerWon && (
              <span
                style={{ backgroundColor: 'var(--lx-gold-soft)', color: 'var(--lx-gold)' }}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11.5px] font-bold"
              >
                <FlameGameIcon className="w-3.5 h-3.5" />
                <span>{fmt(t.streakBadge, { n: consecutiveWins })}</span>
              </span>
            )}
          </div>

          {/* Glossy Striped Grade XP Progress Bar */}
          <div className="max-w-[260px] mx-auto pt-1 space-y-1">
            <div className="game-bar-track h-[10px]">
              <div
                style={{ width: `${Math.max(8, gradeInfo.progressPct)}%` }}
                className="game-bar-fill-emerald transition-[width] duration-500"
              />
            </div>
            <p style={{ color: 'var(--lx-text-muted)' }} className="text-[10.5px] font-bold">
              {gradeInfo.nextGrade
                ? `${gradeInfo.xpInGrade} / ${gradeInfo.xpNeeded} XP`
                : t.maxGrade}
            </p>
          </div>
        </div>

        <div className="px-[18px] pb-[18px] pt-1 space-y-3">
          {isDuel ? (
            <div className="grid grid-cols-2 gap-3">
              <div
                style={{
                  backgroundColor: playerWon ? 'var(--lx-accent-soft)' : 'var(--lx-bg)',
                  border: playerWon ? '2px solid var(--lx-accent)' : '1.5px solid var(--lx-border)',
                }}
                className="rounded-[12px] p-2.5 text-center"
              >
                <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px] font-bold">
                  {t.you}
                </p>
                <p className="text-[30px] font-black tabular-nums leading-tight mt-0.5">
                  {renderedPlayerScore}
                </p>
              </div>
              <div
                style={{
                  backgroundColor: !playerWon && !isDraw ? 'var(--lx-gold-soft)' : 'var(--lx-bg)',
                  border: !playerWon && !isDraw ? '2px solid var(--lx-gold)' : '1.5px solid var(--lx-border)',
                }}
                className="rounded-[12px] p-2.5 text-center"
              >
                <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px] font-bold">
                  {aiName}
                </p>
                <p className="text-[30px] font-black tabular-nums leading-tight mt-0.5">
                  {renderedAiScore}
                </p>
              </div>
            </div>
          ) : (
            <div
              style={{ backgroundColor: 'var(--lx-accent-soft)', border: '2px solid var(--lx-accent-ring)' }}
              className="rounded-[12px] p-3 text-center"
            >
              <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px] font-bold">
                {t.finalScore}
              </p>
              <p className="text-[34px] font-black tabular-nums">{renderedPlayerScore} pts</p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 text-center">
            <div
              style={{ backgroundColor: 'var(--lx-bg)', border: '1.5px solid var(--lx-border)' }}
              className="rounded-[12px] py-2 px-1 flex flex-col items-center justify-center"
            >
              <p className="text-[16px] font-black leading-tight">
                {wordsCompletedByPlayer}/{totalWords}
              </p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[10.5px] font-semibold truncate w-full mt-0.5">
                {t.wordsCap}
              </p>
            </div>
            <div
              style={{ backgroundColor: 'var(--lx-bg)', border: '1.5px solid var(--lx-border)' }}
              className="rounded-[12px] py-2 px-1 flex flex-col items-center justify-center"
            >
              <p style={{ color: 'var(--lx-accent)' }} className="text-[16px] font-black leading-tight">
                +{bestTurn}
              </p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[10.5px] font-semibold truncate w-full mt-0.5">
                {t.bestTurn}
              </p>
            </div>
            <div
              style={{ backgroundColor: 'var(--lx-bg)', border: '1.5px solid var(--lx-border)' }}
              className="rounded-[12px] py-2 px-1 flex flex-col items-center justify-center"
            >
              <p className="text-[16px] font-black leading-tight">{fullRacks}</p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[10.5px] font-semibold truncate w-full mt-0.5">
                {t.fullRacks}
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-0.5">
            {hasNextPuzzle ? (
              <>
                <button
                  type="button"
                  onClick={onNextPuzzle}
                  className="w-full py-3.5 rounded-[12px] game-btn-emerald font-black text-[16px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{t.nextGrid}</span>
                  <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={onReplay}
                    className="py-2.5 rounded-[12px] game-btn-cream font-extrabold text-[14px] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 stroke-[2.4]" />
                    <span>{t.replay}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onHome}
                    className="py-2.5 rounded-[12px] game-btn-cream font-extrabold text-[14px] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Home className="w-4 h-4 stroke-[2.4]" />
                    <span>{t.home}</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onReplay}
                  className="w-full py-3.5 rounded-[12px] game-btn-emerald font-black text-[16px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-5 h-5 stroke-[2.5]" />
                  <span>{t.replay}</span>
                </button>
                <button
                  type="button"
                  onClick={onHome}
                  className="w-full py-2.5 rounded-[12px] game-btn-cream font-extrabold text-[14px] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Home className="w-4 h-4 stroke-[2.4]" />
                  <span>{t.home}</span>
                </button>
              </>
            )}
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
  lang: DictionaryLang;
  canPromptInstall: boolean;
  onTriggerInstall: () => void;
  onClose: () => void;
}

export const InstallPwaModal: React.FC<InstallPwaModalProps> = ({
  lang,
  canPromptInstall,
  onTriggerInstall,
  onClose,
}) => {
  const t = getStrings(lang);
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
          <h2 className="text-[20px] font-black">{t.installTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-[12px] game-btn-circle flex items-center justify-center cursor-pointer"
            aria-label={t.close}
          >
            <CloseGameIcon className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="p-[18px] space-y-4 text-[14.5px]">
          <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13.5px] leading-relaxed">
            {t.installIntro}
          </p>

          {canPromptInstall && (
            <button
              type="button"
              onClick={onTriggerInstall}
              className="w-full py-3.5 rounded-[12px] game-btn-emerald font-extrabold text-[15.5px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4.5 h-4.5" />
              <span>{t.installNow}</span>
            </button>
          )}

          <div
            style={{ backgroundColor: 'var(--lx-bg)', border: '1.5px solid var(--lx-border)' }}
            className="rounded-[12px] p-4 space-y-1.5"
          >
            <p className="font-bold">{t.installIosTitle}</p>
            <ol style={{ color: 'var(--lx-text-secondary)' }} className="list-decimal list-inside space-y-1 text-[13.5px]">
              <li>
                {t.installIosStep1Before} <strong>{t.installIosShare}</strong>{' '}
                <Share style={{ color: 'var(--lx-accent)' }} className="inline w-4 h-4 -mt-0.5" />{' '}
                {t.installIosStep1After}
              </li>
              <li>{t.installIosStep2}</li>
            </ol>
          </div>

          <div
            style={{ backgroundColor: 'var(--lx-bg)', border: '1.5px solid var(--lx-border)' }}
            className="rounded-[12px] p-4 space-y-1.5"
          >
            <p className="font-bold">{t.installAndroidTitle}</p>
            <ol style={{ color: 'var(--lx-text-secondary)' }} className="list-decimal list-inside space-y-1 text-[13.5px]">
              <li>{t.installAndroidStep1}</li>
              <li>{t.installAndroidStep2}</li>
            </ol>
          </div>
        </div>

        <div className="px-[18px] pb-[18px]">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-[12px] game-btn-cream font-extrabold text-[14.5px] cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  8. LEGAL MODAL (Terms of Use / Privacy Policy — localized 5 languages)    */
/* -------------------------------------------------------------------------- */

export const LegalModal: React.FC<{
  kind: 'terms' | 'privacy';
  lang: DictionaryLang;
  onClose: () => void;
}> = ({ kind, lang, onClose }) => {
  const t = getStrings(lang);
  const title = kind === 'terms' ? t.legalTermsTitle : t.legalPrivacyTitle;
  const paragraphs = kind === 'terms' ? t.legalTermsBody : t.legalPrivacyBody;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[95] bg-black/60 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'var(--lx-surface)',
          color: 'var(--lx-text)',
          border: '2.5px solid var(--lx-accent)',
        }}
        className="w-full max-w-sm max-h-[82dvh] rounded-[24px] shadow-2xl flex flex-col overflow-hidden animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{ borderBottom: '1.5px solid var(--lx-border)' }}
          className="px-4 py-3.5 flex items-center justify-between gap-2 shrink-0"
        >
          <div className="min-w-0">
            <h2 className="text-[17px] font-black leading-tight truncate">{title}</h2>
            <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11px] font-semibold mt-0.5">
              {t.legalLastUpdated}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-9 h-9 rounded-full game-btn-circle flex items-center justify-center shrink-0 cursor-pointer"
          >
            <CloseGameIcon className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-2.5">
          {paragraphs.map((text, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: 'var(--lx-bg)',
                border: '1px solid var(--lx-border)',
              }}
              className="rounded-[12px] p-3 flex items-start gap-2.5"
            >
              <span
                style={{ backgroundColor: 'var(--lx-accent)', color: '#FFFFFF' }}
                className="w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5"
              >
                {idx + 1}
              </span>
              <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px] font-medium leading-relaxed">
                {text}
              </p>
            </div>
          ))}
        </div>

        <div className="px-4 pb-4 pt-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full h-11.5 rounded-[13px] game-btn-emerald font-black text-[14.5px] cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  9. WELCOME GIFT MODAL (Highlights already-credited starter pack — once!)  */
/* -------------------------------------------------------------------------- */

export const WelcomeGiftModal: React.FC<{
  lang: DictionaryLang;
  animatedReactions?: boolean;
  onClaim: () => void;
}> = ({ lang, animatedReactions = true, onClaim }) => {
  const t = getStrings(lang);
  const starterItems = [
    {
      label: t.welcomeGiftCoins,
      qty: `${DEFAULT_SETTINGS.coins}`,
      icon: <CoinIcon className="w-6 h-6" />,
      highlight: true,
    },
    {
      label: t.welcomeGiftHints,
      qty: `×${DEFAULT_SETTINGS.freeHints}`,
      icon: <HintGameIcon className="w-6 h-6" />,
    },
    {
      label: t.welcomeGiftSwaps,
      qty: `×${DEFAULT_SETTINGS.freeShuffles}`,
      icon: <SwapGameIcon className="w-6 h-6" />,
    },
    {
      label: t.welcomeGiftWords,
      qty: `×${DEFAULT_SETTINGS.freeWordReveals}`,
      icon: <WordGameIcon className="w-6 h-6" />,
    },
    {
      label: t.welcomeGiftDouble,
      qty: `×${DEFAULT_SETTINGS.doublePointsBoosts}`,
      icon: <Sparkles className="w-5 h-5 text-[#D97706]" />,
    },
    {
      label: t.welcomeGiftShield,
      qty: `×${DEFAULT_SETTINGS.noPenaltyShields}`,
      icon: <ShieldCheck className="w-5 h-5 text-[#1D6F5A]" />,
    },
    {
      label: t.welcomeGiftRadar,
      qty: `×${DEFAULT_SETTINGS.bonusRadarBoosts}`,
      icon: <StarGameIcon className="w-6 h-6" active />,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.welcomeGiftTitle}
      className="fixed inset-0 z-[85] bg-black/58 flex items-center justify-center p-4 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <div
          className={`w-[780px] h-[780px] rounded-full opacity-75 ${
            animatedReactions ? 'animate-sunburst-spin' : ''
          }`}
          style={{
            background:
              'repeating-conic-gradient(from 0deg, rgba(251, 191, 36, 0.52) 0deg 15deg, rgba(29, 111, 90, 0.08) 15deg 30deg)',
            maskImage: 'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.75) 50%, transparent 84%)',
            WebkitMaskImage:
              'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.75) 50%, transparent 84%)',
          }}
        />
      </div>

      <div
        style={{
          backgroundColor: 'var(--lx-surface)',
          color: 'var(--lx-text)',
          border: '2.5px solid var(--lx-gold)',
        }}
        className="w-full max-w-sm rounded-[28px] shadow-2xl overflow-visible relative z-10 pt-5 animate-sheet-up"
      >
        <div className="flex justify-center -mt-11 px-1">
          <FoldedRibbon label={t.welcomeGiftTitle} tone="gold" compact />
        </div>

        <div className="px-4 pt-3 pb-4 text-center space-y-3">
          <div className="flex flex-col items-center gap-1.5">
            <div
              style={{
                background: 'radial-gradient(circle, #FEF3C7 0%, var(--lx-surface-muted) 72%)',
                border: '2px solid #F3CF6D',
              }}
              className="w-24 h-24 rounded-full flex items-center justify-center shadow-inner"
            >
              <img
                src="/illustrations/cadeau.png"
                alt={t.welcomeGiftTitle}
                className={`w-18 h-18 object-contain drop-shadow-md ${
                  animatedReactions ? 'animate-gift-float' : ''
                }`}
              />
            </div>

            <span
              style={{
                backgroundColor: 'var(--lx-accent-soft)',
                color: 'var(--lx-accent)',
                border: '1px solid var(--lx-accent-ring)',
              }}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold"
            >
              <CheckGameIcon className="w-3.5 h-3.5" />
              <span>{t.welcomeGiftIncluded}</span>
            </span>

            <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px] font-semibold leading-snug px-1">
              {t.welcomeGiftSub}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {starterItems.map((item, idx) => (
              <div
                key={item.label}
                style={{
                  backgroundColor: item.highlight ? 'var(--lx-gold-soft)' : 'var(--lx-bg)',
                  border: item.highlight ? '1.5px solid #F3CF6D' : '1px solid var(--lx-border)',
                }}
                className={`rounded-[12px] px-2 py-2 flex flex-col items-center justify-center gap-0.5 ${
                  idx === 0 ? 'col-span-3 flex-row gap-2.5 py-2' : ''
                }`}
              >
                {item.icon}
                <span className="text-[14px] font-black leading-none tabular-nums">{item.qty}</span>
                <span
                  style={{ color: 'var(--lx-text-secondary)' }}
                  className="text-[10.5px] font-bold leading-tight truncate max-w-full"
                >
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onClaim}
            className="w-full h-12 rounded-[14px] game-btn-emerald font-black text-[16px] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Check className="w-5 h-5 text-white" strokeWidth={3} />
            <span>{t.welcomeGiftClaim}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
