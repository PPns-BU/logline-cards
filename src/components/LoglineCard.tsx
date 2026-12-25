import { Lock, LockOpen, RefreshCw, Target, UserRound, Zap } from 'lucide-react';
import { DECK_META, type DeckKey } from '../data/cards';
import { getGenreStyle } from '../data/genreStyles';
import { C4Pattern } from './C4Pattern';
import { CardText } from './CardText';
import { useLang } from '../i18n';

interface LoglineCardProps {
  deckKey: DeckKey;
  text: string;
  isLocked: boolean;
  flipCount: number;
  variant?: 'card' | 'genre-bar';
  onToggleLock: (deckKey: DeckKey) => void;
  onRedrawSingle: (deckKey: DeckKey) => void;
}

const MAIN_CARD_META: Record<
  'when' | 'must' | 'but',
  { num: string; enLabel: string; Icon: typeof UserRound }
> = {
  when: { num: '01', enLabel: 'CHARACTER', Icon: UserRound },
  must: { num: '02', enLabel: 'GOAL', Icon: Target },
  but: { num: '03', enLabel: 'OBSTACLE', Icon: Zap },
};

export function LoglineCard({
  deckKey,
  text,
  isLocked,
  flipCount,
  variant = 'card',
  onToggleLock,
  onRedrawSingle,
}: LoglineCardProps) {
  const { L, deckTitle } = useLang();
  const meta = DECK_META[deckKey];
  const title = deckTitle(deckKey);
  const isGenreBar = variant === 'genre-bar';

  const genreStyle = deckKey === 'genre' ? getGenreStyle(text) : null;
  const cardColor = genreStyle ? genreStyle.color : meta.color;
  const onColor = genreStyle ? genreStyle.onColor : meta.onColor;

  const mainInfo = deckKey !== 'genre' ? MAIN_CARD_META[deckKey] : null;
  const HeaderIcon = genreStyle ? genreStyle.Icon : mainInfo!.Icon;

  const isLightHeader = onColor === '#202124';

  return (
    <div className={`relative h-full ${isGenreBar ? '' : 'pb-2'}`}>
      {/* Peeking deck edges behind main cards */}
      {!isGenreBar && (
        <>
          <div
            aria-hidden="true"
            className="absolute top-3 bottom-0 left-3.5 right-3.5 rounded-[20px] bg-[#ECEAE5] border-[1.5px] border-[#202124] pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute top-1.5 bottom-1 left-2 right-2 rounded-[20px] bg-white border-[1.5px] border-[#202124] pointer-events-none"
          />
        </>
      )}

      <div
        className={`card-perspective relative h-full ${
          !isLocked ? 'card-hover-unlocked' : ''
        }`}
      >
        <div
          key={flipCount}
          className={`card-flip-stage h-full ${flipCount > 0 ? 'animate-flip-3d' : ''}`}
        >
          {/* Front Face */}
          <article
            className={`card-face flex h-full flex-col overflow-hidden rounded-[20px] bg-white text-[#202124] shadow-[4px_4px_0_#202124] ${
              isGenreBar
                ? 'min-h-[88px] sm:min-h-0 sm:flex-row sm:items-stretch'
                : 'min-h-[92px] sm:min-h-[225px] lg:min-h-[256px]'
            } ${isLocked ? 'border-[3px]' : 'border-[1.5px] border-[#202124]'}`}
            style={isLocked ? { borderColor: cardColor } : undefined}
          >
            {/* Colored Deck Header Bar */}
            <header
              className={`flex items-center justify-between gap-2 px-2.5 py-0.5 sm:px-4 sm:py-3 shrink-0 ${
                isGenreBar ? 'sm:w-52 lg:w-60' : ''
              }`}
              style={{ backgroundColor: cardColor, color: onColor }}
            >
              <div className="flex items-center gap-2 min-w-0">
                {mainInfo ? (
                  <span className="text-xs font-bold tabular-nums opacity-85 shrink-0">
                    {mainInfo.num}
                  </span>
                ) : (
                  <span
                    className={`text-[11px] font-bold tracking-wider px-1.5 py-0.5 rounded border shrink-0 ${
                      isLightHeader ? 'border-[#202124]/45' : 'border-white/55'
                    }`}
                  >
                    BONUS
                  </span>
                )}

                <HeaderIcon className="w-4 h-4 shrink-0" aria-hidden="true" />

                <h2 className="text-base sm:text-lg lg:text-xl font-bold whitespace-nowrap shrink-0">
                  {title}
                </h2>

                {mainInfo && (
                  <span className="hidden sm:inline text-[11px] font-bold tracking-wider opacity-85 truncate">
                    {mainInfo.enLabel}
                  </span>
                )}

                {isLocked && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-xs font-bold whitespace-nowrap shrink-0 ml-auto">
                    <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{L("ล็อก", "Lock")}</span>
                  </span>
                )}
              </div>

              {/* Mobile (< 640px): Icon-only buttons inside top colored bar */}
              <div className="flex sm:hidden items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleLock(deckKey)}
                  aria-pressed={isLocked}
                  aria-label={isLocked ? L(`ปลดล็อกการ์ด${title}`, `Unlock ${title} card`) : L(`ล็อกการ์ด${title}`, `Lock ${title} card`)}
                  className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl transition-colors focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
                    isLocked
                      ? 'bg-[#202124] text-white'
                      : isLightHeader
                        ? 'bg-[#202124]/12 text-[#202124] active:bg-[#202124]/20'
                        : 'bg-white/20 text-white active:bg-white/30'
                  }`}
                >
                  {isLocked ? (
                    <Lock className="w-5 h-5 shrink-0" aria-hidden="true" />
                  ) : (
                    <LockOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onRedrawSingle(deckKey)}
                  disabled={isLocked}
                  aria-label={L(`สุ่มการ์ด${title}ใบใหม่`, `Redraw ${title} card`)}
                  className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl transition-colors focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
                    isLocked
                      ? isLightHeader
                        ? 'bg-[#202124]/8 text-[#202124]/35 cursor-not-allowed'
                        : 'bg-white/10 text-white/40 cursor-not-allowed'
                      : isLightHeader
                        ? 'bg-[#202124]/12 text-[#202124] active:bg-[#202124]/20'
                        : 'bg-white/20 text-white active:bg-white/30'
                  }`}
                >
                  <RefreshCw className="w-5 h-5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </header>

            {/* Card Prompt Content */}
            <div
              className={`flex flex-1 items-center px-3.5 py-2.5 sm:px-5 ${
                isGenreBar
                  ? 'justify-center sm:justify-start sm:py-3 text-center sm:text-left'
                  : 'justify-center sm:py-6 lg:py-7 text-center'
              }`}
            >
              <p
                className={`font-semibold text-[#202124] ${
                  isGenreBar
                    ? 'text-[1.125rem] sm:text-[1.1875rem] lg:text-[1.5rem] leading-[1.5]'
                    : 'text-[1.125rem] md:text-[1.1875rem] lg:text-[1.625rem] xl:text-[1.75rem] leading-[1.55]'
                }`}
              >
                <CardText text={text} />
              </p>
            </div>

            {/* Desktop & Tablet (>= 640px): Action Footer / Right Bar */}
            <footer
              className={`hidden sm:flex items-center gap-2 bg-white shrink-0 ${
                isGenreBar
                  ? 'px-3 py-2 border-l border-[#D5D3CD]'
                  : 'justify-between border-t border-[#D5D3CD] px-3 py-2.5'
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleLock(deckKey)}
                aria-pressed={isLocked}
                aria-label={isLocked ? L(`ปลดล็อกการ์ด${title}`, `Unlock ${title} card`) : L(`ล็อกการ์ด${title}`, `Lock ${title} card`)}
                className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
                  isGenreBar ? '' : 'flex-1'
                } ${
                  isLocked
                    ? 'bg-[#202124] text-white border border-[#202124]'
                    : 'bg-[#ECEAE5] text-[#202124] border border-[#D5D3CD] hover:bg-[#E2DFD8]'
                }`}
              >
                {isLocked ? (
                  <>
                    <Lock className="w-4 h-4 shrink-0 text-white" aria-hidden="true" />
                    <span>{L("ล็อกแล้ว", "Locked")}</span>
                  </>
                ) : (
                  <>
                    <LockOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{L("ล็อก", "Lock")}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onRedrawSingle(deckKey)}
                disabled={isLocked}
                aria-label={L(`สุ่มการ์ด${title}ใบใหม่`, `Redraw ${title} card`)}
                title={
                  isLocked
                    ? L("ปลดล็อกก่อนจึงจะสุ่มใบนี้ใหม่ได้", "Unlock first to redraw this card")
                    : L(`สุ่มการ์ด "${title}" ใบใหม่`, `Redraw the "${title}" card`)
                }
                className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
                  isGenreBar ? '' : 'flex-1'
                } ${
                  isLocked
                    ? 'bg-[#ECEAE5]/70 text-[#60636A]/60 border border-[#D5D3CD] cursor-not-allowed'
                    : 'bg-white text-[#202124] border border-[#D5D3CD] hover:bg-[#ECEAE5]'
                }`}
              >
                <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{L("สุ่มใบนี้", "Redraw")}</span>
              </button>
            </footer>
          </article>

          {/* Back Face (Visible mid-deal) */}
          <div
            aria-hidden="true"
            className="card-face card-face-back absolute inset-0 flex flex-col items-center justify-center rounded-[20px] border-[1.5px] border-[#202124] p-4 shadow-[4px_4px_0_#202124]"
            style={{ backgroundColor: cardColor, color: onColor }}
          >
            <span className="text-xl sm:text-2xl font-bold">{title}</span>
            <div className="mt-2 rounded-lg bg-white border border-[#202124] px-2.5 py-1">
              <C4Pattern className="w-20 h-6" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
