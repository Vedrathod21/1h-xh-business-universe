import { useEffect, useState } from 'react';
import { BookmarkPlus } from 'lucide-react';
import type { UniverseNavTab } from '../model/universeData';
import { CloudDynastyEmblem } from './CloudDynastyEmblem';

interface TopBarProps {
  activeView: UniverseNavTab;
  onSelectView: (view: UniverseNavTab) => void;
  onSaveSnapshot: () => void;
}

const NAV_ITEMS: Array<{ id: UniverseNavTab; label: string }> = [
  { id: 'universe', label: 'Universe' },
  { id: 'journey', label: 'Journey' },
  { id: 'dna', label: 'DNA & Synergy' },
  { id: 'timemachine', label: 'Time Machine' },
  { id: 'intelligence', label: 'Intelligence' },
];

export function TopBar({ activeView, onSelectView, onSaveSnapshot }: TopBarProps) {
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = Math.max(1, doc.scrollHeight - doc.clientHeight);
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-[#252F3D]/80 bg-[#030509]/95">
      {/* Subtle celestial scroll progress indicator */}
      <div
        aria-hidden="true"
        className="h-[1.5px] w-full bg-[#080F1D] overflow-hidden"
      >
        <div
          className="h-full transition-[width] duration-150 ease-out"
          style={{
            width: `${Math.max(4, scrollPct)}%`,
            background: 'linear-gradient(90deg, #315D91 0%, #AAB7C8 50%, #C8A96B 100%)',
          }}
        />
      </div>

      <div className="max-w-[1440px] mx-auto px-4 md:px-7 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onSelectView('universe')}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 text-left group focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C8A96B] rounded-md"
        >
          <CloudDynastyEmblem size={32} />
          <div className="flex flex-col leading-none">
            <span className="font-nav text-[13px] font-semibold tracking-[0.22em] text-[#F4F3EF] transition-colors group-hover:text-[#D9E0E8]">
              CLOUD DYNASTY
            </span>
            <span className="mt-1 font-mono text-[9.5px] tracking-[0.16em] text-[#929CAB]">
              1H <span className="text-[#C8A96B]">→</span> XH ARCHITECTURE
            </span>
          </div>
        </button>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-1 md:gap-2 overflow-x-auto no-scrollbar"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative font-nav px-3 py-2 text-[12px] tracking-[0.06em] uppercase whitespace-nowrap shrink-0 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C8A96B] rounded-sm ${
                  isActive ? 'text-[#F4F3EF]' : 'text-[#929CAB] hover:text-[#D9E0E8]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-3 right-3 bottom-0 h-[1px] transition-all duration-300 ${
                    isActive
                      ? 'bg-[#C8A96B] opacity-100'
                      : 'bg-[#AAB7C8] opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onSaveSnapshot}
          className="cd-btn-metal inline-flex items-center gap-2 px-3.5 py-2 font-nav text-[11px] font-medium tracking-[0.08em] uppercase whitespace-nowrap shrink-0"
        >
          <BookmarkPlus className="w-3.5 h-3.5 text-[#C8A96B]" />
          <span className="hidden sm:inline">Save Snapshot</span>
          <span className="sm:hidden">Save</span>
        </button>
      </div>
    </header>
  );
}
