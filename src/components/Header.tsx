import { Home, Volume2, VolumeX } from 'lucide-react';
import type { GameState } from '../types/quiz';

interface HeaderProps {
  gameState: GameState;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onGoHome: () => void;
}

export function Header({ gameState, soundEnabled, onToggleSound, onGoHome }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-slate-200/80 bg-[#f6f8fb]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={onGoHome}
          className="font-display flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="24" height="24" rx="6" fill="#2563EB" />
            <path
              d="M6.5 8L10.2 16.5H11.9L15.6 8"
              stroke="white"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M16.2 14.5L18.2 16.5"
              stroke="#93C5FD"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </svg>
          VocabSprint
        </button>

        {/* Zone 2 & 3: Compact controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {gameState !== 'TITLE_MENU' && (
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">หน้าหลัก</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
            title={soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {soundEnabled ? (
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-5 w-5 text-slate-400" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
