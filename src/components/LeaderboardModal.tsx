import React, { useMemo, useState } from 'react';
import type { DictionaryLang } from '../data/dictionaries';
import { getStrings } from '../i18n/translations';
import { playTap } from '../utils/sound';
import { getPlayerGrade, type PlayerStats, type UserAccount } from '../utils/storage';
import { CloseGameIcon, CrownGameIcon, GemRankIcon, StarGameIcon } from './GameIcons';

interface GlobalPlayer {
  id: string;
  name: string;
  country: string;
  xp: number;
  wins: number;
  isUser?: boolean;
}

const WORLD_SEED_PLAYERS: GlobalPlayer[] = [
  { id: 'w1', name: 'Clara_FR', country: 'FR', xp: 6420, wins: 148 },
  { id: 'w2', name: 'Hiroshi_K', country: 'JP', xp: 5890, wins: 132 },
  { id: 'w3', name: 'Elena_M', country: 'ES', xp: 5340, wins: 119 },
  { id: 'w4', name: 'Marcus_US', country: 'US', xp: 4720, wins: 105 },
  { id: 'w5', name: 'Sofia_IT', country: 'IT', xp: 4180, wins: 94 },
  { id: 'w6', name: 'Lukas_DE', country: 'DE', xp: 3650, wins: 82 },
  { id: 'w7', name: 'Amadou_SN', country: 'SN', xp: 3120, wins: 71 },
  { id: 'w8', name: 'Camille_CA', country: 'CA', xp: 2640, wins: 61 },
  { id: 'w9', name: 'Noah_BE', country: 'BE', xp: 2150, wins: 49 },
  { id: 'w10', name: 'Maya_CH', country: 'CH', xp: 1680, wins: 38 },
  { id: 'w11', name: 'Liam_GB', country: 'GB', xp: 1240, wins: 29 },
  { id: 'w12', name: 'Nadia_MA', country: 'MA', xp: 890, wins: 21 },
  { id: 'w13', name: 'Hugo_FR', country: 'FR', xp: 560, wins: 14 },
  { id: 'w14', name: 'Kofi_CI', country: 'CI', xp: 310, wins: 8 },
  { id: 'w15', name: 'Emma_US', country: 'US', xp: 140, wins: 4 },
];

interface LeaderboardModalProps {
  lang: DictionaryLang;
  account: UserAccount;
  stats: PlayerStats;
  onPromptSignIn: () => void;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  lang,
  account,
  stats,
  onPromptSignIn,
  onClose,
}) => {
  const t = getStrings(lang);
  const [scope, setScope] = useState<'world' | 'country' | 'weekly'>('world');

  const ranked = useMemo(() => {
    const mult = scope === 'weekly' ? 0.25 : 1;
    const base = WORLD_SEED_PLAYERS.map((p) => ({
      ...p,
      xp: Math.round(p.xp * mult),
      wins: Math.max(1, Math.round(p.wins * mult)),
    }));
    const userEntry: GlobalPlayer = {
      id: account.id,
      name: account.isGuest ? t.guestMode : account.username,
      country: account.country || 'FR',
      xp: stats.totalXp,
      wins: stats.gamesWon,
      isUser: true,
    };
    const filtered =
      scope === 'country'
        ? [...base.filter((p) => p.country === userEntry.country), userEntry]
        : [...base, userEntry];
    return filtered.sort((a, b) => b.xp - a.xp || b.wins - a.wins);
  }, [account.country, account.id, account.isGuest, account.username, scope, stats.gamesWon, stats.totalXp, t.guestMode]);

  const userRankIdx = ranked.findIndex((p) => p.isUser);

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
          className="px-[18px] py-4 flex items-center justify-between shrink-0"
        >
          <div className="flex items-center gap-2.5">
            <CrownGameIcon className="w-8 h-8" />
            <div>
              <h2 className="text-[20px] font-black leading-tight">{t.lbTitle}</h2>
              <p style={{ color: 'var(--lx-accent)' }} className="text-[12px] font-extrabold">
                #{userRankIdx + 1} · {account.isGuest ? t.guestMode : account.username}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-[12px] game-btn-circle flex items-center justify-center cursor-pointer"
          >
            <CloseGameIcon className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="p-[18px] space-y-4 overflow-y-auto">
          {/* Guest prompt banner */}
          {account.isGuest && (
            <button
              type="button"
              onClick={() => {
                playTap();
                onPromptSignIn();
              }}
              className="w-full py-3 px-4 rounded-[14px] game-btn-gold text-[13.5px] font-black text-center cursor-pointer"
            >
              {t.signInAccount}
            </button>
          )}

          {/* Scope tabs */}
          <div
            style={{ backgroundColor: 'var(--lx-surface-muted)', border: '2px solid var(--lx-border)' }}
            className="grid grid-cols-3 p-[4px] gap-1 rounded-[16px]"
          >
            {(['world', 'country', 'weekly'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  playTap();
                  setScope(tab);
                }}
                className={`py-2 rounded-[12px] text-[13px] font-black transition cursor-pointer ${
                  scope === tab ? 'game-btn-emerald' : 'opacity-70'
                }`}
              >
                {tab === 'world' ? t.lbWorld : tab === 'country' ? t.lbCountry : t.lbWeekly}
              </button>
            ))}
          </div>

          {/* Ranked List */}
          <div className="space-y-2">
            {ranked.map((player, idx) => {
              const rank = idx + 1;
              const g = getPlayerGrade(player.xp).grade;
              return (
                <div
                  key={player.id}
                  style={{
                    backgroundColor: player.isUser ? 'var(--lx-accent-soft)' : 'var(--lx-bg)',
                    border: player.isUser ? '2px solid var(--lx-accent)' : '1.5px solid var(--lx-border)',
                  }}
                  className="rounded-[14px] px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      style={{
                        backgroundColor:
                          rank === 1
                            ? '#F59E0B'
                            : rank === 2
                              ? '#94A3B8'
                              : rank === 3
                                ? '#C2592B'
                                : 'var(--lx-surface-muted)',
                        color: rank <= 3 ? '#FFFFFF' : 'var(--lx-text-secondary)',
                      }}
                      className="w-8 h-8 rounded-[10px] font-black text-[14px] flex items-center justify-center shrink-0 tabular-nums"
                    >
                      {rank}
                    </span>

                    <GemRankIcon
                      className="w-6 h-6 shrink-0"
                      color={g.gemColor}
                      dark={g.gemDark}
                      light={g.gemLight}
                    />

                    <div className="min-w-0">
                      <p className="text-[15px] font-extrabold truncate">
                        {player.name}{' '}
                        {player.isUser && (
                          <span style={{ color: 'var(--lx-accent)' }} className="text-[12px]">
                            ({t.lbYou})
                          </span>
                        )}
                      </p>
                      <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[11.5px] font-bold">
                        {player.country} · {player.wins} {t.winsPlural}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <StarGameIcon className="w-4 h-4" active />
                    <span className="text-[15px] font-black tabular-nums">{player.xp}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
