import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Crown,
  Download,
  Flame,
  Home,
  Infinity as InfinityIcon,
  Play,
  RotateCcw,
  Share,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { GameMode } from '../engine/gameLogic';
import type { SubscriptionPlan } from '../utils/storage';

export type RewardKind = 'hint' | 'shuffle' | 'word';

/* -------------------------------------------------------------------------- */
/*  1. REWARD GATE SHEET (Watch Ad OR Subscribe to Master CrossWord Plus)     */
/* -------------------------------------------------------------------------- */

interface RewardGateSheetProps {
  kind: RewardKind;
  onWatchAd: () => void;
  onOpenSubscribe: () => void;
  onClose: () => void;
}

export const RewardGateSheet: React.FC<RewardGateSheetProps> = ({
  kind,
  onWatchAd,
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
      ? 'Regardez une courte publicité pour placer gratuitement une lettre juste, ou profitez d’indices illimités avec Master CrossWord Plus.'
      : kind === 'word'
        ? 'Regardez une courte publicité pour dévoiler un mot complet sur la grille, ou passez à Plus pour un accès illimité.'
        : 'Regardez une courte publicité pour renouveler votre chevalet, ou passez à Plus pour échanger sans limite.';

  const imgSrc =
    kind === 'hint'
      ? '/illustrations/lampe.png'
      : kind === 'word'
        ? '/illustrations/cadeau.png'
        : '/illustrations/cle.png';

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        style={{ backgroundColor: 'var(--lx-surface)', color: 'var(--lx-text)' }}
        className="w-full max-w-md rounded-t-[30px] sm:rounded-[30px] shadow-lg overflow-hidden animate-sheet-up pb-safe"
      >
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
          <div style={{ backgroundColor: 'var(--lx-border)' }} className="w-9 h-1 rounded-full" />
        </div>

        <div className="p-[18px] text-center space-y-4">
          <div className="flex justify-end -mb-4">
            <button
              type="button"
              onClick={onClose}
              style={{ backgroundColor: 'var(--lx-surface-muted)', color: 'var(--lx-text-secondary)' }}
              className="w-8 h-8 rounded-[12px] flex items-center justify-center cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <img src={imgSrc} alt={title} className="w-20 h-20 mx-auto object-contain" />

          <div className="space-y-1">
            <h2 className="text-[20px] font-bold tracking-tight">{title}</h2>
            <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[14px] leading-relaxed">
              {desc}
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={onWatchAd}
              style={{ backgroundColor: 'var(--lx-accent)' }}
              className="w-full py-3.5 rounded-[12px] text-white font-semibold text-[15px] flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Regarder une publicité (Gratuit)</span>
            </button>

            <button
              type="button"
              onClick={onOpenSubscribe}
              style={{ backgroundColor: 'var(--lx-surface-muted)', color: 'var(--lx-text)' }}
              className="w-full py-3.5 rounded-[12px] font-semibold text-[15px] flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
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
/*  2. REWARDED VIDEO AD MODAL (5-second calm countdown)                      */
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
    <div className="fixed inset-0 z-50 bg-[#101413]/92 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#1A201E] text-white rounded-[28px] overflow-hidden shadow-lg border border-white/10 animate-sheet-up">
        <div className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-white/10">
          <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] font-semibold text-white/80 tracking-wide">
            PUBLICITÉ RÉCOMPENSÉE
          </span>
          {done ? (
            <button
              type="button"
              onClick={onRewardEarned}
              className="px-3 py-1 rounded-full bg-[#249A75] text-white text-[12px] font-semibold cursor-pointer"
            >
              Récupérer
            </button>
          ) : (
            <button
              type="button"
              onClick={onCancel}
              className="text-[12px] text-white/50 hover:text-white/80 font-medium cursor-pointer"
            >
              Annuler
            </button>
          )}
        </div>

        <div className="p-6 text-center space-y-5">
          <div className="w-24 h-24 mx-auto rounded-3xl bg-white/8 border border-white/10 flex items-center justify-center p-4">
            <img
              src={kind === 'hint' ? '/illustrations/soleil.png' : '/illustrations/cadeau.png'}
              alt="Aperçu sponsorisé"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="space-y-1">
            <p className="text-[17px] font-bold tracking-tight">
              {done ? 'Récompense prête !' : 'Publicité en cours…'}
            </p>
            <p className="text-[13px] text-white/65 leading-relaxed">
              {done
                ? kind === 'hint'
                  ? 'Votre indice gratuit est débloqué.'
                  : kind === 'word'
                    ? 'Votre révélation de mot est débloquée.'
                    : 'Votre échange de lettres gratuit est débloqué.'
                : `Récompense accordée dans ${secondsLeft} seconde${secondsLeft > 1 ? 's' : ''}.`}
            </p>
          </div>

          <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-[#45B08E] transition-all duration-1000 ease-linear rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>

          <button
            type="button"
            disabled={!done}
            onClick={onRewardEarned}
            className={`w-full py-3.5 rounded-2xl font-semibold text-[15px] transition cursor-pointer ${
              done ? 'bg-[#249A75] text-white active:scale-[0.98]' : 'bg-white/10 text-white/40 cursor-not-allowed'
            }`}
          >
            {done
              ? kind === 'hint'
                ? 'Utiliser mon indice gratuit'
                : kind === 'word'
                  ? 'Révéler le mot maintenant'
                  : 'Échanger mes lettres maintenant'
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
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        style={{ backgroundColor: 'var(--lx-surface)', color: 'var(--lx-text)' }}
        className="w-full max-w-md rounded-t-[30px] sm:rounded-[30px] shadow-lg overflow-hidden animate-sheet-up pb-safe max-h-[92dvh] overflow-y-auto"
      >
        <div className="p-[18px] space-y-5">
          <div className="flex items-center justify-between">
            <span
              style={{ backgroundColor: 'var(--lx-gold-soft)', color: 'var(--lx-gold)' }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-semibold"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Master CrossWord Plus</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              style={{ backgroundColor: 'var(--lx-surface-muted)', color: 'var(--lx-text-secondary)' }}
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="text-center space-y-1.5">
            <img
              src="/illustrations/trophies/trophy-12.png"
              alt="Master CrossWord Plus"
              className="w-18 h-18 mx-auto object-contain"
            />
            <h2 className="text-[21px] font-bold tracking-tight">Master CrossWord Plus</h2>
            <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13.5px]">
              Sans publicité, avec toutes les aides en illimité.
            </p>
          </div>

          <div
            style={{ backgroundColor: 'var(--lx-bg)', border: '1px solid var(--lx-border)' }}
            className="rounded-2xl p-4 space-y-2.5"
          >
            {[
              'Indices, Mots et Échanges illimités (∞)',
              'Aucune publicité ni bannière à l’écran',
              'Accès illimité aux 5 dictionnaires & 12 coupes',
              'Thèmes de confort dont Nuit Sereine',
            ].map((benefit) => (
              <div key={benefit} className="flex items-center gap-2.5 text-[14px]">
                <span
                  style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
                  className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                </span>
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
                border: plan === 'annual' ? '2px solid var(--lx-accent)' : '1px solid var(--lx-border)',
              }}
              className="relative rounded-2xl p-3.5 text-left transition cursor-pointer"
            >
              <span
                style={{ backgroundColor: 'var(--lx-accent)' }}
                className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full text-white text-[10px] font-bold"
              >
                -50 %
              </span>
              <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px] font-semibold">
                Annuel
              </p>
              <p className="text-[19px] font-bold mt-0.5">29,99 €</p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11px] mt-0.5">
                soit 2,50 € / mois
              </p>
            </button>

            <button
              type="button"
              onClick={() => setPlan('monthly')}
              style={{
                backgroundColor: plan === 'monthly' ? 'var(--lx-accent-soft)' : 'var(--lx-surface)',
                border: plan === 'monthly' ? '2px solid var(--lx-accent)' : '1px solid var(--lx-border)',
              }}
              className="rounded-2xl p-3.5 text-left transition cursor-pointer"
            >
              <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px] font-semibold">
                Mensuel
              </p>
              <p className="text-[19px] font-bold mt-0.5">4,99 €</p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11px] mt-0.5">
                sans engagement
              </p>
            </button>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onSubscribe(plan)}
              style={{ backgroundColor: 'var(--lx-accent)' }}
              className="w-full py-3.5 rounded-[12px] text-white font-semibold text-[15px] flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition cursor-pointer"
            >
              <InfinityIcon className="w-4 h-4" />
              <span>Essai gratuit 7 jours — Activer Plus</span>
            </button>

            {/* Real production trust badge with prominent shield matching text block height */}
            <div className="flex items-stretch justify-center gap-2.5 px-2">
              <div
                style={{
                  backgroundColor: 'var(--lx-accent-soft)',
                  color: 'var(--lx-accent)',
                }}
                className="w-9 self-stretch rounded-[10px] flex items-center justify-center shrink-0"
              >
                <ShieldCheck className="w-6 h-6 stroke-[2]" />
              </div>
              <div className="text-left flex flex-col justify-center leading-tight">
                <p className="text-[12px] font-semibold whitespace-nowrap">
                  Paiement sécurisé via le Store
                </p>
                <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11px] whitespace-nowrap mt-0.5">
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
  'La patience paie toujours ! Prendre un instant de recul révèle souvent l’ouverture idéale au tour suivant.',
  'Savoir passer son tour est la marque des grands stratèges. Laissez la grille s’éclairer avec de nouvelles lettres !',
  'La patience est votre meilleure alliée : chaque lettre révélée par l’adversaire rapproche votre prochain coup gagnant.',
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
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ backgroundColor: 'var(--lx-surface)', color: 'var(--lx-text)' }}
        className="w-full max-w-xs rounded-[30px] shadow-lg overflow-hidden animate-sheet-up p-[18px] text-center space-y-4"
      >
        <div className="flex justify-end -mb-3">
          <button
            type="button"
            onClick={onCancel}
            style={{ backgroundColor: 'var(--lx-surface-muted)', color: 'var(--lx-text-secondary)' }}
            className="w-8 h-8 rounded-[12px] flex items-center justify-center cursor-pointer"
            aria-label="Revenir à mon tour"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          style={{ backgroundColor: 'var(--lx-accent-soft)' }}
          className="w-20 h-20 mx-auto rounded-full flex items-center justify-center p-3"
        >
          <img src="/illustrations/lavande.png" alt="Patience" className="w-full h-full object-contain" />
        </div>

        <div className="space-y-1.5 px-1">
          <h2 className="text-[20px] font-bold tracking-tight">La patience paie toujours</h2>
          <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13.5px] leading-relaxed">
            {message}
          </p>
        </div>

        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={onConfirm}
            style={{ backgroundColor: 'var(--lx-accent)' }}
            className="w-full py-3 rounded-[12px] text-white font-semibold text-[15px] active:scale-[0.98] transition cursor-pointer"
          >
            Laisser jouer {aiName}
          </button>
          <button
            type="button"
            onClick={onCancel}
            style={{ backgroundColor: 'var(--lx-surface-muted)', color: 'var(--lx-text)' }}
            className="w-full py-3 rounded-[12px] font-semibold text-[14px] active:scale-[0.98] transition cursor-pointer"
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
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        style={{ backgroundColor: 'var(--lx-surface)', color: 'var(--lx-text)' }}
        className="w-full max-w-md rounded-t-[28px] sm:rounded-[28px] shadow-lg overflow-hidden animate-sheet-up pb-safe"
      >
        <div
          style={{ borderBottom: '1px solid var(--lx-border)' }}
          className="px-6 pt-5 pb-4 flex items-center justify-between"
        >
          <h2 className="text-[18px] font-bold">Règles du jeu</h2>
          <button
            type="button"
            onClick={onClose}
            style={{ backgroundColor: 'var(--lx-surface-muted)', color: 'var(--lx-text-secondary)' }}
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-[14px] max-h-[70dvh] overflow-y-auto">
          {[
            {
              n: '1',
              title: 'Définitions, illustrations & mots partiels',
              body: 'Touchez une case pastel pour afficher la définition et les lettres du mot en grand. Certains indices vous invitent à compléter le début, le milieu ou la fin d’un mot.',
            },
            {
              n: '2',
              title: 'Cases Bonus ★ (+3 pts)',
              body: 'Chaque grille cache deux intersections étoilées. Soyez le premier à y poser la bonne lettre pour décrocher +3 points bonus avant votre adversaire.',
            },
            {
              n: '3',
              title: 'Série de Précision (jusqu’à ×2)',
              body: 'Enchaînez les tours sans aucune erreur pour activer le multiplicateur ×1.25, ×1.5 puis ×2 sur tous vos bonus de mots terminés !',
            },
            {
              n: '4',
              title: 'Carnet de Mots & 12 Coupes',
              body: 'Chaque mot complété enrichit votre Carnet personnel, et chaque mois possède sa propre coupe sculptée à débloquer.',
            },
          ].map((step) => (
            <div key={step.n} className="flex gap-3.5">
              <span
                style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
                className="w-7 h-7 rounded-full font-bold text-[13px] flex items-center justify-center shrink-0"
              >
                {step.n}
              </span>
              <div>
                <p className="font-semibold">{step.title}</p>
                <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px] mt-0.5 leading-relaxed">
                  {step.body}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 pb-5 pt-2">
          <button
            type="button"
            onClick={onClose}
            style={{ backgroundColor: 'var(--lx-accent)' }}
            className="w-full py-3.5 rounded-2xl text-white font-semibold text-[15px] active:scale-[0.98] transition cursor-pointer"
          >
            C’est noté
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  7. EXPLODING BOUQUET VICTORY / SUMMARY MODAL                              */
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
  xpEarned: number;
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
  xpEarned,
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
        : 'Belle partie, retentez votre chance sur la prochaine grille.';

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div
        style={{
          backgroundColor: 'var(--lx-surface)',
          color: 'var(--lx-text)',
          border: '1px solid var(--lx-border)',
        }}
        className="w-full max-w-sm rounded-[30px] overflow-hidden animate-sheet-up"
      >
        <div className="px-[18px] pt-6 pb-4 text-center space-y-2">
          <div className="w-24 h-24 mx-auto flex items-center justify-center">
            <img
              src="/illustrations/bouquet.png"
              alt="Bouquet"
              className="w-24 h-24 object-contain animate-bouquet-in"
            />
          </div>

          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            {isDaily && (
              <span
                style={{ backgroundColor: 'var(--lx-gold-soft)', color: 'var(--lx-gold)' }}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
              >
                <Sparkles className="w-3 h-3" />
                <span>Défi du jour validé</span>
              </span>
            )}
            {consecutiveWins >= 2 && playerWon && (
              <span
                style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
              >
                <Flame className="w-3 h-3" />
                <span>{consecutiveWins} victoires de suite</span>
              </span>
            )}
          </div>

          <h2 className="text-[23px] font-bold tracking-tight">{headline}</h2>
          <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px] leading-snug">
            {motivation}
          </p>
          <p style={{ color: 'var(--lx-accent)' }} className="text-[12.5px] font-semibold">
            +{xpEarned} points d’expérience
          </p>
        </div>

        <div className="px-[18px] pb-[18px] space-y-4">
          {isDuel ? (
            <div className="grid grid-cols-2 gap-3">
              <div
                style={{
                  backgroundColor: playerWon ? 'var(--lx-accent-soft)' : 'var(--lx-bg)',
                  border: playerWon ? '1.5px solid var(--lx-accent)' : '1px solid var(--lx-border)',
                }}
                className="rounded-[12px] p-3.5 text-center"
              >
                <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12px] font-semibold">
                  Vous
                </p>
                <p className="text-[30px] font-bold tabular-nums leading-tight mt-0.5">{playerScore}</p>
              </div>
              <div
                style={{
                  backgroundColor: !playerWon && !isDraw ? 'var(--lx-gold-soft)' : 'var(--lx-bg)',
                  border: !playerWon && !isDraw ? '1.5px solid var(--lx-gold)' : '1px solid var(--lx-border)',
                }}
                className="rounded-[12px] p-3.5 text-center"
              >
                <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12px] font-semibold">
                  {aiName}
                </p>
                <p className="text-[30px] font-bold tabular-nums leading-tight mt-0.5">{aiScore}</p>
              </div>
            </div>
          ) : (
            <div
              style={{ backgroundColor: 'var(--lx-accent-soft)', border: '1px solid var(--lx-accent-ring)' }}
              className="rounded-[12px] p-4 text-center"
            >
              <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12px] font-semibold">
                Score final
              </p>
              <p className="text-[34px] font-bold tabular-nums">{playerScore} pts</p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 text-center">
            <div
              style={{ backgroundColor: 'var(--lx-bg)', border: '1px solid var(--lx-border)' }}
              className="rounded-[12px] py-2.5 px-1 flex flex-col items-center justify-center"
            >
              <p className="text-[16px] font-bold leading-tight">
                {wordsCompletedByPlayer}/{totalWords}
              </p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[10.5px] whitespace-nowrap mt-1">
                Mots
              </p>
            </div>
            <div
              style={{ backgroundColor: 'var(--lx-bg)', border: '1px solid var(--lx-border)' }}
              className="rounded-[12px] py-2.5 px-1 flex flex-col items-center justify-center"
            >
              <p style={{ color: 'var(--lx-accent)' }} className="text-[16px] font-bold leading-tight">
                +{bestTurn}
              </p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[10.5px] whitespace-nowrap mt-1">
                Meilleur tour
              </p>
            </div>
            <div
              style={{ backgroundColor: 'var(--lx-bg)', border: '1px solid var(--lx-border)' }}
              className="rounded-[12px] py-2.5 px-1 flex flex-col items-center justify-center"
            >
              <p className="text-[16px] font-bold leading-tight">{fullRacks}</p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[10.5px] whitespace-nowrap mt-1">
                Mains pleines
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            {hasNextPuzzle && (
              <button
                type="button"
                onClick={onNextPuzzle}
                style={{ backgroundColor: 'var(--lx-accent)' }}
                className="w-full py-3.5 rounded-[12px] text-white font-semibold text-[15px] flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
              >
                <span>Grille suivante</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onReplay}
                style={{ backgroundColor: 'var(--lx-surface-muted)', color: 'var(--lx-text)' }}
                className="py-3 rounded-[12px] font-semibold text-[14px] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Rejouer</span>
              </button>
              <button
                type="button"
                onClick={onHome}
                style={{ backgroundColor: 'var(--lx-surface-muted)', color: 'var(--lx-text)' }}
                className="py-3 rounded-[12px] font-semibold text-[14px] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Home className="w-4 h-4" />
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
/*  8. INSTALL PWA MODAL                                                      */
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
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        style={{ backgroundColor: 'var(--lx-surface)', color: 'var(--lx-text)' }}
        className="w-full max-w-md rounded-t-[28px] sm:rounded-[28px] shadow-lg overflow-hidden animate-sheet-up pb-safe"
      >
        <div
          style={{ borderBottom: '1px solid var(--lx-border)' }}
          className="px-6 pt-5 pb-4 flex items-center justify-between"
        >
          <h2 className="text-[18px] font-bold">Installer Master CrossWord</h2>
          <button
            type="button"
            onClick={onClose}
            style={{ backgroundColor: 'var(--lx-surface-muted)', color: 'var(--lx-text-secondary)' }}
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-[14px]">
          <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px] leading-relaxed">
            Ajoutez Master CrossWord sur votre écran d’accueil pour jouer en plein écran comme une vraie application iOS ou Android, même hors-ligne.
          </p>

          {canPromptInstall && (
            <button
              type="button"
              onClick={onTriggerInstall}
              style={{ backgroundColor: 'var(--lx-accent)' }}
              className="w-full py-3.5 rounded-2xl text-white font-semibold text-[15px] flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Installer maintenant</span>
            </button>
          )}

          <div
            style={{ backgroundColor: 'var(--lx-bg)', border: '1px solid var(--lx-border)' }}
            className="rounded-2xl p-4 space-y-1.5"
          >
            <p className="font-semibold">Sur iPhone / iPad (Safari)</p>
            <ol style={{ color: 'var(--lx-text-secondary)' }} className="list-decimal list-inside space-y-1 text-[13px]">
              <li>
                Touchez <strong>Partager</strong>{' '}
                <Share style={{ color: 'var(--lx-accent)' }} className="inline w-3.5 h-3.5 -mt-0.5" /> en bas de l’écran.
              </li>
              <li>
                Choisissez <strong>« Sur l’écran d’accueil »</strong> puis <strong>Ajouter</strong>.
              </li>
            </ol>
          </div>

          <div
            style={{ backgroundColor: 'var(--lx-bg)', border: '1px solid var(--lx-border)' }}
            className="rounded-2xl p-4 space-y-1.5"
          >
            <p className="font-semibold">Sur Android (Chrome)</p>
            <ol style={{ color: 'var(--lx-text-secondary)' }} className="list-decimal list-inside space-y-1 text-[13px]">
              <li>Touchez le menu <strong>⋮</strong> en haut à droite.</li>
              <li>Choisissez <strong>« Installer l’application »</strong>.</li>
            </ol>
          </div>
        </div>

        <div className="px-6 pb-5">
          <button
            type="button"
            onClick={onClose}
            style={{ backgroundColor: 'var(--lx-surface-muted)', color: 'var(--lx-text)' }}
            className="w-full py-3 rounded-2xl font-semibold text-[14px] cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
