import { Lock, LockOpen, RefreshCw } from 'lucide-react';
import { DECK_META, type DeckKey } from '../data/cards';
import { ThaiText } from './ThaiText';

interface LoglineCardProps {
  deckKey: DeckKey;
  text: string;
  isLocked: boolean;
  flipCount: number;
  variant?: 'card' | 'genre-bar';
  onToggleLock: (deckKey: DeckKey) => void;
  onRedrawSingle: (deckKey: DeckKey) => void;
}

export function LoglineCard({
  deckKey,
  text,
  isLocked,
  flipCount,
  variant = 'card',
  onToggleLock,
  onRedrawSingle,
}: LoglineCardProps) {
  const meta = DECK_META[deckKey];
  const isGenreBar = variant === 'genre-bar';

  return (
    <div className="card-perspective h-full">
      <div
        key={flipCount}
        className={`card-flip-stage h-full ${flipCount > 0 ? 'animate-flip-3d' : ''}`}
      >
        {/* Front Face */}
        <article
          className={`card-face flex h-full flex-col overflow-hidden rounded-2xl bg-[#FAF5E9] text-[#171817] transition-shadow duration-150 ${
            isGenreBar
              ? 'min-h-[112px] sm:min-h-0 sm:flex-row sm:items-stretch'
              : 'min-h-[116px] sm:min-h-[225px] lg:min-h-[260px]'
          }`}
          style={{
            border: `2px solid ${isLocked ? meta.color : 'rgba(250, 245, 233, 0.16)'}`,
            boxShadow: isLocked
              ? `0 0 0 2px ${meta.color}, 0 10px 24px -8px rgba(0, 0, 0, 0.55)`
              : '0 6px 16px -6px rgba(0, 0, 0, 0.45)',
          }}
        >
          {/* Colored Deck Header Bar */}
          <header
            className={`flex items-center justify-between gap-2 px-3 py-1 sm:px-4 sm:py-3 shrink-0 ${
              isGenreBar ? 'sm:w-44 lg:w-56' : ''
            }`}
            style={{ backgroundColor: meta.color }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-base sm:text-lg lg:text-xl font-bold tracking-tight text-[#171817] whitespace-nowrap shrink-0">
                {meta.title}
              </h2>
              {!isGenreBar && (
                <span className="hidden lg:inline text-xs font-medium text-[#171817]/75 truncate">
                  {meta.subtitle}
                </span>
              )}
              {isLocked && (
                <span className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-[#171817] whitespace-nowrap shrink-0">
                  <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>ล็อก</span>
                </span>
              )}
            </div>

            {/* Mobile (< 640px): Icon-only buttons inside top colored bar */}
            <div className="flex sm:hidden items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onToggleLock(deckKey)}
                aria-pressed={isLocked}
                aria-label={isLocked ? `ปลดล็อกการ์ด${meta.title}` : `ล็อกการ์ด${meta.title}`}
                className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171817] ${
                  isLocked
                    ? 'bg-[#171817] text-[#FAF5E9]'
                    : 'bg-[#171817]/12 text-[#171817] active:bg-[#171817]/20'
                }`}
              >
                {isLocked ? (
                  <Lock
                    className="w-5 h-5 shrink-0"
                    style={{ color: meta.color }}
                    aria-hidden="true"
                  />
                ) : (
                  <LockOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onRedrawSingle(deckKey)}
                disabled={isLocked}
                aria-label={`สุ่มการ์ด${meta.title}ใบใหม่`}
                className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171817] ${
                  isLocked
                    ? 'bg-[#171817]/8 text-[#171817]/30 cursor-not-allowed'
                    : 'bg-[#171817]/12 text-[#171817] active:bg-[#171817]/20'
                }`}
              >
                <RefreshCw className="w-5 h-5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Card Prompt Content */}
          <div
            className={`flex flex-1 items-center px-4 py-2.5 sm:px-5 ${
              isGenreBar
                ? 'justify-center sm:justify-start sm:py-3 text-center sm:text-left'
                : 'justify-center sm:py-5 lg:py-6 text-center'
            }`}
          >
            <p
              className={`font-semibold text-[#171817] ${
                isGenreBar
                  ? 'text-[15px] sm:text-lg lg:text-2xl leading-snug sm:leading-normal'
                  : 'text-[15px] sm:text-lg lg:text-2xl xl:text-[26px] leading-snug sm:leading-relaxed'
              }`}
            >
              <ThaiText text={text} />
            </p>
          </div>

          {/* Desktop & Tablet (>= 640px): Action Footer / Right Bar */}
          <footer
            className={`hidden sm:flex items-center gap-2 bg-[#FAF5E9] shrink-0 ${
              isGenreBar
                ? 'px-3 py-2 border-l border-[#171817]/10'
                : 'justify-between border-t border-[#171817]/10 px-3 py-2.5'
            }`}
          >
            <button
              type="button"
              onClick={() => onToggleLock(deckKey)}
              aria-pressed={isLocked}
              aria-label={isLocked ? `ปลดล็อกการ์ด${meta.title}` : `ล็อกการ์ด${meta.title}`}
              className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171817] ${
                isGenreBar ? '' : 'flex-1'
              } ${
                isLocked
                  ? 'bg-[#171817] text-[#FAF5E9] hover:bg-[#272826]'
                  : 'bg-[#171817]/8 text-[#171817] hover:bg-[#171817]/15'
              }`}
            >
              {isLocked ? (
                <>
                  <Lock
                    className="w-4 h-4 shrink-0"
                    style={{ color: meta.color }}
                    aria-hidden="true"
                  />
                  <span>ล็อกแล้ว</span>
                </>
              ) : (
                <>
                  <LockOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>ล็อก</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onRedrawSingle(deckKey)}
              disabled={isLocked}
              aria-label={`สุ่มการ์ด${meta.title}ใบใหม่`}
              title={
                isLocked
                  ? 'ปลดล็อกก่อนจึงจะสุ่มใบนี้ใหม่ได้'
                  : `สุ่มการ์ด "${meta.title}" ใบใหม่`
              }
              className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171817] ${
                isGenreBar ? '' : 'flex-1'
              } ${
                isLocked
                  ? 'bg-[#171817]/5 text-[#171817]/35 cursor-not-allowed'
                  : 'bg-[#171817]/8 text-[#171817] hover:bg-[#171817]/15 active:scale-[0.98]'
              }`}
            >
              <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>สุ่มใบนี้</span>
            </button>
          </footer>
        </article>

        {/* Back Face (Visible mid-flip) */}
        <div
          aria-hidden="true"
          className="card-face card-face-back absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-4 border-[#FAF5E9] shadow-lg"
          style={{ backgroundColor: meta.color }}
        >
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-[#171817]/25 px-6 py-3">
            <span className="text-xl sm:text-2xl font-bold text-[#171817]">{meta.title}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
