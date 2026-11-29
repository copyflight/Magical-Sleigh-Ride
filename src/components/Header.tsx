import React from 'react';

export type AppView = 'story' | 'map' | 'keepsakes' | 'bookmarks' | 'original';

interface HeaderProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  hasStarted: boolean;
  onPrimaryAction: () => void;
  onGoCover: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onSelectView,
  hasStarted,
  onPrimaryAction,
  onGoCover,
}) => {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'story', label: 'Story' },
    { id: 'map', label: 'Story Map' },
    { id: 'keepsakes', label: 'Keepsakes' },
    { id: 'bookmarks', label: 'Bookmarks' },
    { id: 'original', label: 'Original Essay' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 dark:border-slate-800/90 bg-[#FBF9F5]/95 dark:bg-[#0E141B]/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={onGoCover}
          className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap shrink-0 hover:text-red-800 dark:hover:text-red-400 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800 rounded"
        >
          The Magical Ride
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800 rounded ${
                  isActive
                    ? 'text-red-800 dark:text-red-400 font-semibold'
                    : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-red-800 dark:bg-red-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-red-800 hover:bg-red-900 dark:bg-red-700 dark:hover:bg-red-600 text-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-800"
          >
            {hasStarted ? 'Restart Story' : 'Begin Story'}
          </button>
        </div>
      </div>

      {/* Mobile compact secondary nav row */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-stone-200/70 dark:border-slate-800/80 px-4 flex items-center justify-between gap-2 overflow-x-auto"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`py-2.5 px-2 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'border-red-800 dark:border-red-400 text-red-800 dark:text-red-400'
                  : 'border-transparent text-stone-600 dark:text-stone-300'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
