import React from 'react';
import { CalendarDays, Compass, User } from 'lucide-react';
import { playTap } from '../utils/sound';

export type MainTab = 'home' | 'daily' | 'profile';

interface TabBarProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
}

export const TabBar: React.FC<TabBarProps> = ({ activeTab, onSelectTab }) => {
  const items: { id: MainTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Jouer', icon: Compass },
    { id: 'daily', label: 'Quotidien', icon: CalendarDays },
    { id: 'profile', label: 'Profil', icon: User },
  ];

  return (
    <nav
      style={{
        backgroundColor: 'color-mix(in srgb, var(--lx-surface) 92%, transparent)',
        borderTop: '1px solid var(--lx-border)',
      }}
      className="fixed bottom-0 inset-x-0 z-40 backdrop-blur-md pb-safe"
    >
      <div className="w-full max-w-md mx-auto h-[56px] grid grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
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
              className="flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer"
            >
              <Icon className={`w-[21px] h-[21px] ${active ? 'stroke-[2.2]' : 'stroke-[1.7]'}`} />
              <span className="text-[10.5px] font-semibold tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
