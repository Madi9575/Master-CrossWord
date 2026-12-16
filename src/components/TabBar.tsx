import React from 'react';
import { playTap } from '../utils/sound';
import { CalendarTabGameIcon, PlayTabGameIcon, UserGameIcon } from './GameIcons';

export type MainTab = 'home' | 'daily' | 'profile';

interface TabBarProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
}

export const TabBar: React.FC<TabBarProps> = ({ activeTab, onSelectTab }) => {
  const items: {
    id: MainTab;
    label: string;
    renderIcon: (active: boolean) => React.ReactNode;
  }[] = [
    { id: 'home', label: 'Jouer', renderIcon: (a) => <PlayTabGameIcon className="w-7 h-7" active={a} /> },
    { id: 'daily', label: 'Quotidien', renderIcon: (a) => <CalendarTabGameIcon className="w-7 h-7" active={a} /> },
    { id: 'profile', label: 'Profil', renderIcon: (a) => <UserGameIcon className="w-7 h-7" active={a} /> },
  ];

  return (
    <nav
      style={{
        backgroundColor: 'color-mix(in srgb, var(--lx-surface) 95%, transparent)',
        borderTop: '2px solid var(--lx-border)',
      }}
      className="fixed bottom-0 inset-x-0 z-40 backdrop-blur-md pb-safe"
    >
      <div className="w-full max-w-md mx-auto h-[62px] grid grid-cols-3">
        {items.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playTap();
                onSelectTab(item.id);
              }}
              style={{ color: active ? 'var(--lx-accent)' : 'var(--lx-text-muted)' }}
              className="flex flex-col items-center justify-center gap-0.5 transition-transform active:scale-95 cursor-pointer"
            >
              {item.renderIcon(active)}
              <span className="text-[11.5px] font-extrabold tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
