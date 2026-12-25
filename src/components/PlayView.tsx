import {
  AlertCircle,
  BellRing,
  Check,
  CheckCircle2,
  Clapperboard,
  ClipboardCheck,
  Copy,
  Dices,
  Hash,
  Pause,
  PencilLine,
  Play,
  QrCode,
  Save,
  Timer,
} from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { CHECKLIST_ITEMS, DECK_META, type DeckKey } from '../data/cards';
import { getGenreStyle } from '../data/genreStyles';
import type { CardMode, DrawnCards, FlipCounters, LockedState, TimerOption } from '../types';
import { formatPromptCode } from '../utils/deck';
import { HowToPlay } from './HowToPlay';
import { LoglineCard } from './LoglineCard';
import { QrShareModal } from './QrShareModal';
import { ThaiText } from './ThaiText';
import { CardText } from './CardText';
import { cardToEnglish } from '../data/cardsEn';
import { formatClock, getTimerColor, TimerControl } from './TimerControl';
import { useLang } from '../i18n';

interface PlayViewProps {
  cards: DrawnCards;
  locks: LockedState;
  flipCounters: FlipCounters;
  includeGenre: boolean;
  cardMode: CardMode;
  loglineText: string;
  checklist: Record<string, boolean>;
  timerOption: TimerOption;
  secondsLeft: number;
  isTimerRunning: boolean;
  isTimeUp: boolean;
  isHelpOpen: boolean;
  feedback: { type: 'error' | 'success'; message: string } | null;
  onDrawAll: () => void;
  onRedrawSingle: (deckKey: DeckKey) => void;
  onToggleLock: (deckKey: DeckKey) => void;
  onToggleGenre: () => void;
  onSelectCardMode: (mode: CardMode) => void;
  onApplyPromptCode: (rawCode: string) => string | null;
  onLoglineChange: (text: string) => void;
  onToggleChecklist: (id: string) => void;
  onSelectTimerOption: (option: TimerOption) => void;
  onStartTimer: () => void;
  onPauseTimer: () => void;
  onResetTimer: () => void;
  onSaveLogline: () => void;
  onGoToWorks: () => void;
  onTimerOutOfViewChange: (outOfView: boolean) => void;
  onToggleHelp: () => void;
  onCloseHelp: () => void;
}

async function copyCodeSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function PlayView({
  cards,
  locks,
  flipCounters,
  includeGenre,
  cardMode,
  loglineText,
  checklist,
  timerOption,
  secondsLeft,
  isTimerRunning,
  isTimeUp,
  isHelpOpen,
  feedback,
  onDrawAll,
  onRedrawSingle,
  onToggleLock,
  onToggleGenre,
  onSelectCardMode,
  onApplyPromptCode,
  onLoglineChange,
  onToggleChecklist,
  onSelectTimerOption,
  onStartTimer,
  onPauseTimer,
  onResetTimer,
  onSaveLogline,
  onGoToWorks,
  onTimerOutOfViewChange,
  onToggleHelp,
  onCloseHelp,
}: PlayViewProps) {
  const { L, deckTitle } = useLang();
  const charCount = loglineText.length;
  const drawButtonRef = useRef<HTMLButtonElement | null>(null);
  const shareQrButtonRef = useRef<HTMLButtonElement | null>(null);
  const timerWrapperRef = useRef<HTMLDivElement | null>(null);
  const summaryRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const hasScrolledForFocusRef = useRef(false);
  const focusCleanupRef = useRef<(() => void) | null>(null);

  const [isTimerOutOfView, setIsTimerOutOfView] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);

  // Prompt code bar states
  const [isCodeInputOpen, setIsCodeInputOpen] = useState(false);
  const [codeDraft, setCodeDraft] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [isCodeCopied, setIsCodeCopied] = useState(false);

  const promptCode = formatPromptCode(cards, includeGenre);
  const timerColor = getTimerColor(secondsLeft, isTimeUp, timerOption);

  const handleStartPlayFromHelp = () => {
    onCloseHelp();
    window.requestAnimationFrame(() => {
      drawButtonRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };

  const handleCloseQr = () => {
    setIsQrOpen(false);
    window.requestAnimationFrame(() => {
      shareQrButtonRef.current?.focus();
    });
  };

  const isTimerActive =
    timerOption !== 'none' &&
    (isTimerRunning || isTimeUp || secondsLeft < timerOption * 60);
  const showStickyTimer = isTimerActive && isTimerOutOfView;

  useEffect(() => {
    const el = timerWrapperRef.current;
    if (!el) {
      return;
    }

    const checkPosition = () => {
      const rect = el.getBoundingClientRect();
      const headerHeight = window.innerWidth >= 640 ? 64 : 56;
      const out = rect.bottom <= headerHeight + 2;
      setIsTimerOutOfView(out);
      onTimerOutOfViewChange(out);
    };

    checkPosition();

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        () => {
          checkPosition();
        },
        {
          rootMargin: '-56px 0px 0px 0px',
          threshold: [0, 0.05],
        }
      );
      observer.observe(el);
    }

    window.addEventListener('scroll', checkPosition, { passive: true });
    window.addEventListener('resize', checkPosition, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', checkPosition);
      window.removeEventListener('resize', checkPosition);
      onTimerOutOfViewChange(false);
    };
  }, [onTimerOutOfViewChange]);

  useEffect(() => {
    return () => {
      focusCleanupRef.current?.();
    };
  }, []);

  const handleEditorFocus = () => {
    if (window.innerWidth >= 640) {
      return;
    }

    focusCleanupRef.current?.();
    hasScrolledForFocusRef.current = false;

    let debounceId: number | null = null;
    let fallbackId: number | null = null;

    const cleanup = () => {
      if (debounceId !== null) {
        window.clearTimeout(debounceId);
        debounceId = null;
      }
      if (fallbackId !== null) {
        window.clearTimeout(fallbackId);
        fallbackId = null;
      }
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleViewportResize);
      }
    };

    const performScrollOnce = () => {
      if (hasScrolledForFocusRef.current) {
        return;
      }
      hasScrolledForFocusRef.current = true;
      cleanup();

      const textareaEl = textareaRef.current;
      if (!textareaEl) {
        return;
      }

      const summaryEl = summaryRef.current;
      const headerHeight = 56;
      const vh = window.visualViewport
        ? window.visualViewport.height
        : window.innerHeight;

      const textareaRect = textareaEl.getBoundingClientRect();
      const summaryRect = summaryEl ? summaryEl.getBoundingClientRect() : null;

      let targetScrollY: number;

      if (summaryRect) {
        const summaryToTextareaBottom = textareaRect.bottom - summaryRect.top;
        if (summaryToTextareaBottom <= vh - headerHeight - 16) {
          targetScrollY = window.scrollY + summaryRect.top - headerHeight - 8;
        } else {
          const fitTextareaBottom = window.scrollY + textareaRect.bottom - (vh - 10);
          const keepTextareaTopUnderHeader =
            window.scrollY + textareaRect.top - (headerHeight + 8);
          targetScrollY = Math.min(fitTextareaBottom, keepTextareaTopUnderHeader);
        }
      } else {
        targetScrollY = window.scrollY + textareaRect.top - (headerHeight + 8);
      }

      window.scrollTo({
        top: Math.max(0, targetScrollY),
        behavior: 'smooth',
      });
    };

    const handleViewportResize = () => {
      if (debounceId !== null) {
        window.clearTimeout(debounceId);
      }
      debounceId = window.setTimeout(() => {
        performScrollOnce();
      }, 90);
    };

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportResize);
    }

    fallbackId = window.setTimeout(() => {
      performScrollOnce();
    }, 360);

    focusCleanupRef.current = cleanup;
  };

  const handleEditorBlur = () => {
    focusCleanupRef.current?.();
    focusCleanupRef.current = null;
    hasScrolledForFocusRef.current = false;
  };

  const handleCopyPromptCode = async () => {
    const ok = await copyCodeSafe(promptCode);
    if (ok) {
      setIsCodeCopied(true);
      window.setTimeout(() => {
        setIsCodeCopied(false);
      }, 2000);
    }
  };

  const handleSubmitCode = (e: FormEvent) => {
    e.preventDefault();
    const error = onApplyPromptCode(codeDraft);
    if (error) {
      setCodeError(error);
    } else {
      setCodeError(null);
      setCodeDraft('');
      setIsCodeInputOpen(false);
    }
  };

  const summaryRows: Array<{ key: DeckKey; text: string }> = [
    { key: 'when', text: cards.when },
    { key: 'must', text: cards.must },
    { key: 'but', text: cards.but },
  ];
  if (includeGenre && cards.genre !== null) {
    summaryRows.push({ key: 'genre', text: cards.genre });
  }

  return (
    <div className="space-y-3 sm:space-y-5">
      {/* แถบเวลาย่อสำหรับจอกว้าง (>= 640px เท่านั้น; บนมือถือยกเลิกแถบลอยและย้ายไปไว้ใน header) */}
      {showStickyTimer && (
        <div className="hidden sm:block fixed top-16 left-0 right-0 z-20 pointer-events-none">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 pt-2 flex justify-end">
            <div
              role="region"
              aria-label={L("แถบจับเวลาย่อ", "Compact timer")}
              className="pointer-events-auto inline-flex items-center gap-3 rounded-xl border border-[#D5D3CD] bg-white px-3.5 py-1.5 shadow-[3px_3px_0_#202124]"
            >
              {isTimeUp ? (
                <div
                  className="flex items-center gap-1.5 text-sm font-bold py-1 whitespace-nowrap"
                  style={{ color: '#C93632' }}
                >
                  <BellRing className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{L("หมดเวลา เขียนต่อได้", "Time's up, keep writing")}</span>
                </div>
              ) : (
                <>
                  <div
                    className="flex items-center gap-1.5 text-lg font-bold tabular-nums whitespace-nowrap"
                    style={{ color: timerColor }}
                  >
                    <Timer className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{formatClock(secondsLeft)}</span>
                  </div>

                  {isTimerRunning ? (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={onPauseTimer}
                      aria-label={L("หยุดจับเวลา", "Pause timer")}
                      className="min-h-[38px] inline-flex items-center gap-1 rounded-lg bg-[#ECEAE5] border border-[#D5D3CD] px-2.5 py-1 text-sm font-semibold text-[#202124] hover:bg-[#E2DFD8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
                    >
                      <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{L("หยุด", "Pause")}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={onStartTimer}
                      aria-label={L("เริ่มต่อ", "Resume")}
                      className="min-h-[38px] inline-flex items-center gap-1 rounded-lg bg-[#2466A5] border border-[#202124] px-2.5 py-1 text-sm font-semibold text-white hover:bg-[#1e578e] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
                    >
                      <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{L("เริ่มต่อ", "Resume")}</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* วิธีเล่นแบบพับเก็บได้ */}
      <HowToPlay
        isOpen={isHelpOpen}
        onToggle={onToggleHelp}
        onStartPlay={handleStartPlayFromHelp}
      />

      {/* แถวขั้นตอน 1 — 2 — 3 */}
      <div
        aria-label={L("ขั้นตอนการเล่น", "Steps")}
        className="flex flex-wrap items-center gap-x-2 gap-y-1 py-0.5 text-xs sm:text-sm font-semibold text-[#202124]"
      >
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#F2C33C] text-[#202124] border border-[#202124] text-xs font-bold leading-none shrink-0">
            1
          </span>
          <span>{L("สร้างโจทย์", "Get a prompt")}</span>
        </span>
        <span aria-hidden="true" className="text-[#60636A]">
          —
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#F2C33C] text-[#202124] border border-[#202124] text-xs font-bold leading-none shrink-0">
            2
          </span>
          <span>{L("เขียน", "Write")}</span>
        </span>
        <span aria-hidden="true" className="text-[#60636A]">
          —
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#F2C33C] text-[#202124] border border-[#202124] text-xs font-bold leading-none shrink-0">
            3
          </span>
          <span>{L("ตรวจสอบ", "Check")}</span>
        </span>
      </div>

      {/* 1. สุ่ม + แนวเรื่อง + โหมดการ์ด + ตัวจับเวลา */}
      <section
        aria-label={L("ควบคุมการสุ่มการ์ด โหมด และเวลา", "Draw, mode and timer controls")}
        className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-2.5 sm:gap-3"
      >
        <div className="flex flex-wrap items-start gap-2 sm:gap-2.5 min-w-0">
          <button
            ref={drawButtonRef}
            type="button"
            onClick={onDrawAll}
            className="scroll-mt-20 min-h-[44px] sm:min-h-[48px] inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-[14px] bg-[#F2C33C] px-3.5 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-bold text-[#202124] border-[1.5px] border-[#202124] shadow-[3px_3px_0_#202124] hover:bg-[#f5cb52] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
          >
            <Dices className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
            <span>{L("สุ่มการ์ด", "Draw cards")}</span>
          </button>

          <button
            type="button"
            onClick={onToggleGenre}
            aria-pressed={includeGenre}
            className={`min-h-[44px] sm:min-h-[48px] inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-[14px] px-2.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-base font-semibold border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
              includeGenre
                ? 'bg-[#202124] text-white border-[#202124]'
                : 'bg-white text-[#202124] border-[#D5D3CD] hover:bg-[#ECEAE5]'
            }`}
          >
            <Clapperboard className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">{L("แนวเรื่อง", "Genre")}</span>
            <span className="hidden sm:inline">
              {includeGenre ? L('เปิดแนวเรื่องอยู่', 'Genre on') : L('เพิ่มกองแนวเรื่อง', 'Add genre card')}
            </span>
          </button>

          {/* โหมดการ์ด: อิสระ / สมจริง + คำอธิบายสั้น (บนมือถือวางด้านขวาของสวิตช์และปัดลงเมื่อเหลือน้อยกว่า 110px) */}
          <div className="w-full sm:w-auto flex flex-row flex-wrap sm:flex-col items-center sm:items-start gap-x-2.5 gap-y-1 sm:gap-0 min-w-0 max-w-full">
            <div
              role="group"
              aria-label={L("เลือกโหมดการ์ด", "Choose card mode")}
              className="flex items-center gap-0.5 sm:gap-1 rounded-[14px] bg-[#ECEAE5] border border-[#D5D3CD] p-0.5 sm:p-1 shrink-0"
            >
              <button
                type="button"
                onClick={() => onSelectCardMode('free')}
                aria-pressed={cardMode === 'free'}
                className={`min-h-[44px] min-w-[44px] px-2.5 sm:px-3.5 py-1 rounded-[10px] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
                  cardMode === 'free'
                    ? 'bg-[#202124] text-white'
                    : 'text-[#202124] hover:bg-white'
                }`}
              >
                {L("อิสระ", "Free")}
              </button>
              <button
                type="button"
                onClick={() => onSelectCardMode('realistic')}
                aria-pressed={cardMode === 'realistic'}
                className={`min-h-[44px] min-w-[44px] px-2.5 sm:px-3.5 py-1 rounded-[10px] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
                  cardMode === 'realistic'
                    ? 'bg-[#202124] text-white'
                    : 'text-[#202124] hover:bg-white'
                }`}
              >
                {L("สมจริง", "Realistic")}
              </button>
            </div>
            <p
              aria-live="polite"
              className="flex-1 basis-[110px] min-w-[min(110px,100%)] sm:flex-none sm:basis-auto sm:min-w-0 sm:mt-1 text-xs sm:text-sm text-[#60636A] leading-[1.4] max-w-full"
            >
              <ThaiText
                text={
                  cardMode === 'free'
                    ? L('เปิดจินตนาการ ทุกอย่างเป็นไปได้', 'Let your imagination run: anything goes')
                    : L('เรื่องราวที่อาจเกิดขึ้นในชีวิตจริง', 'Stories that could happen in real life')
                }
              />
            </p>
          </div>
        </div>

        <div ref={timerWrapperRef} className="w-full lg:w-auto">
          <TimerControl
            timerOption={timerOption}
            secondsLeft={secondsLeft}
            isRunning={isTimerRunning}
            isTimeUp={isTimeUp}
            onSelectTimerOption={onSelectTimerOption}
            onStart={onStartTimer}
            onPause={onPauseTimer}
            onReset={onResetTimer}
          />
        </div>
      </section>

      {/* 2. การ์ด 3 ใบหลัก + แถบแนวเรื่อง + รหัสโจทย์ */}
      <section aria-label={L("การ์ดโจทย์ Logline", "Logline prompt cards")} className="space-y-3 sm:space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4 items-stretch">
          <LoglineCard
            deckKey="when"
            text={cards.when}
            isLocked={locks.when}
            flipCount={flipCounters.when}
            onToggleLock={onToggleLock}
            onRedrawSingle={onRedrawSingle}
          />
          <LoglineCard
            deckKey="must"
            text={cards.must}
            isLocked={locks.must}
            flipCount={flipCounters.must}
            onToggleLock={onToggleLock}
            onRedrawSingle={onRedrawSingle}
          />
          <LoglineCard
            deckKey="but"
            text={cards.but}
            isLocked={locks.but}
            flipCount={flipCounters.but}
            onToggleLock={onToggleLock}
            onRedrawSingle={onRedrawSingle}
          />
        </div>

        {includeGenre && cards.genre !== null && (
          <LoglineCard
            deckKey="genre"
            text={cards.genre}
            isLocked={locks.genre}
            flipCount={flipCounters.genre}
            variant="genre-bar"
            onToggleLock={onToggleLock}
            onRedrawSingle={onRedrawSingle}
          />
        )}

        {/* แถบรหัสโจทย์ใต้การ์ด */}
        <div className="rounded-2xl bg-white border border-[#D5D3CD] px-3 sm:px-4 py-2.5 sm:py-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-baseline gap-2.5 min-w-0">
              <span className="text-sm font-semibold text-[#202124] whitespace-nowrap shrink-0">
                {L("รหัสโจทย์", "Prompt code")}
              </span>
              <span className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-wider tabular-nums text-[#202124] border-b-[3px] border-[#D6A315] pb-0.5 whitespace-nowrap">
                {promptCode}
              </span>
            </div>

            <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(5.25rem,1fr))] gap-1.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2">
              <button
                type="button"
                onClick={handleCopyPromptCode}
                aria-label={L("คัดลอกรหัสโจทย์", "Copy prompt code")}
                className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-xl px-1.5 sm:px-3.5 py-2 text-[0.8125rem] sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
                  isCodeCopied
                    ? 'bg-[#202124] text-white border-[#202124]'
                    : 'bg-[#ECEAE5] text-[#202124] border-[#D5D3CD] hover:bg-[#E2DFD8]'
                }`}
              >
                {isCodeCopied ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="sm:hidden">{L("แล้ว", "Copied")}</span>
                    <span className="hidden sm:inline">{L("คัดลอกแล้ว", "Copied")}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="sm:hidden">{L("คัดลอก", "Copy")}</span>
                    <span className="hidden sm:inline">{L("คัดลอกรหัส", "Copy code")}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsCodeInputOpen((prev) => !prev);
                  setCodeError(null);
                }}
                aria-expanded={isCodeInputOpen}
                aria-label={L("ใส่รหัสโจทย์", "Enter prompt code")}
                className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-xl px-1.5 sm:px-3.5 py-2 text-[0.8125rem] sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
                  isCodeInputOpen
                    ? 'bg-[#202124] text-white border-[#202124]'
                    : 'bg-white text-[#202124] border-[#D5D3CD] hover:bg-[#ECEAE5]'
                }`}
              >
                <Hash className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">{L("ใส่รหัส", "Enter code")}</span>
                <span className="hidden sm:inline">{L("ใส่รหัสโจทย์", "Enter prompt code")}</span>
              </button>

              <button
                ref={shareQrButtonRef}
                type="button"
                onClick={() => setIsQrOpen(true)}
                aria-label={L("แชร์โจทย์ด้วย QR", "Share prompt as QR")}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-xl px-1.5 sm:px-3.5 py-2 text-[0.8125rem] sm:text-sm font-semibold border bg-white text-[#202124] border-[#D5D3CD] hover:bg-[#ECEAE5] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
              >
                <QrCode className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{L("แชร์ QR", "Share QR")}</span>
              </button>
            </div>
          </div>

          {isCodeInputOpen && (
            <form onSubmit={handleSubmitCode} className="space-y-2 border-t border-[#D5D3CD] pt-2.5">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  value={codeDraft}
                  onChange={(e) => {
                    setCodeDraft(e.target.value);
                    if (codeError) setCodeError(null);
                  }}
                  placeholder={L("กรอกรหัส เช่น 12-05-20 หรือ 12 05 20 03", "Enter a code, e.g. 12-05-20 or 12 05 20 03")}
                  aria-label={L("กรอกรหัสโจทย์", "Prompt code input")}
                  className="flex-1 min-h-[44px] rounded-xl bg-white border border-[#7B7E84] px-3.5 py-2 text-[16px] text-[#202124] placeholder:text-[#60636A] focus:outline-none focus:border-[#2466A5] focus:ring-2 focus:ring-[#2466A5]/25"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="submit"
                    className="min-h-[44px] min-w-[44px] flex-1 sm:flex-none inline-flex items-center justify-center rounded-xl bg-[#202124] border border-[#202124] px-4 py-2 text-sm font-bold text-white hover:bg-[#323438] transition-colors whitespace-nowrap focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
                  >
                    {L("ใช้รหัส", "Use code")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCodeInputOpen(false);
                      setCodeError(null);
                      setCodeDraft('');
                    }}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-[#ECEAE5] border border-[#D5D3CD] px-3.5 py-2 text-sm font-semibold text-[#202124] hover:bg-[#E2DFD8] transition-colors whitespace-nowrap focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
                  >
                    {L("ยกเลิก", "Cancel")}
                  </button>
                </div>
              </div>

              {codeError && (
                <p role="alert" className="flex items-center gap-1.5 text-sm font-medium text-[#B3261E]">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{codeError}</span>
                </p>
              )}
            </form>
          )}
        </div>

        {/* โครงเปล่า + ข้อความชวนคิด (ซ่อนต่ำกว่า 640px เพราะย้ายไปอยู่ในแผงวิธีเล่นแล้ว) */}
        <div className="hidden sm:flex flex-row items-center justify-between gap-2 rounded-2xl bg-[#ECEAE5] border border-[#D5D3CD] px-4 py-3">
          <p className="text-lg font-bold text-[#2466A5]">
            {L("เมื่อ... ต้อง... แต่...", "When… must… but…")}
          </p>
          <p className="text-sm text-[#202124]">
            {L("การ์ดเป็นแค่จุดเริ่ม เปลี่ยนรายละเอียดและเขียนด้วยคำของตัวเองได้เลย", "The cards are just a starting point. Change the details and write it in your own words.")}
          </p>
        </div>
      </section>

      {/* 3. เขียน > 4. เช็กลิสต์ > 5. บันทึก */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start pt-1 sm:pt-0">
        {/* 3. ช่องเขียน Logline */}
        <section
          aria-label={L("เขียน Logline ของคุณ", "Write your logline")}
          className="lg:col-span-7 rounded-2xl bg-white border border-[#D5D3CD] p-4 sm:p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="logline-editor"
              className="inline-flex items-center gap-2 text-base sm:text-lg font-bold text-[#202124]"
            >
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#F2C33C] text-[#202124] border border-[#202124] text-xs font-bold leading-none shrink-0">
                2
              </span>
              <PencilLine className="w-5 h-5 text-[#2466A5] shrink-0" aria-hidden="true" />
              <span>{L("เขียน Logline ของคุณ", "Write your logline")}</span>
            </label>
            <span className="text-sm font-medium text-[#60636A] tabular-nums whitespace-nowrap shrink-0">
              {charCount} {L('ตัวอักษร', 'characters')}
            </span>
          </div>

          {/* สรุปการ์ดที่สุ่มได้แบบย่อ แยกบรรทัดละกองพร้อมสีประจำกอง */}
          <div
            ref={summaryRef}
            aria-label={L("การ์ดที่สุ่มได้ในรอบนี้", "Cards drawn this round")}
            className="rounded-xl bg-[#F5F3EE] border border-[#D5D3CD] px-3.5 py-2.5 space-y-1.5 text-sm sm:text-base"
          >
            {summaryRows.map(({ key, text }) => {
              const meta = DECK_META[key];
              const swatchColor =
                key === 'genre' ? getGenreStyle(text).color : meta.color;
              return (
                <div key={key} className="flex items-start gap-2 leading-[1.5]">
                  <span
                    className="w-3 h-3 rounded-xs mt-1.5 shrink-0 border border-[#202124]/25"
                    style={{ backgroundColor: swatchColor }}
                    aria-hidden="true"
                  />
                  <span className="font-bold text-[#202124] shrink-0">
                    {deckTitle(key)}:
                  </span>
                  <span className="text-[#202124]">
                    <CardText text={text} />
                  </span>
                </div>
              );
            })}
          </div>

          {/* แถบตัวจับเวลาในกล่องเขียน เหนือช่องเขียน (ซ่อนเมื่อเลือกไม่จับเวลา) */}
          {timerOption !== 'none' && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F5F3EE] border border-[#D5D3CD] px-3 py-1.5">
              {isTimeUp ? (
                <div
                  role="status"
                  className="inline-flex items-center gap-1.5 text-sm sm:text-base font-bold py-1"
                  style={{ color: '#C93632' }}
                >
                  <BellRing className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{L("หมดเวลา", "Time's up")}</span>
                </div>
              ) : (
                <div
                  className="inline-flex items-center gap-1.5 text-base sm:text-lg font-bold tabular-nums"
                  style={{ color: timerColor }}
                >
                  <Timer className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{formatClock(secondsLeft)}</span>
                </div>
              )}

              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={isTimerRunning ? onPauseTimer : onStartTimer}
                disabled={isTimeUp && secondsLeft === 0}
                aria-label={isTimerRunning ? L('หยุดจับเวลา', 'Pause timer') : L('เริ่มจับเวลา', 'Start timer')}
                className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
                  isTimeUp && secondsLeft === 0
                    ? 'bg-[#ECEAE5] text-[#60636A]/60 border border-[#D5D3CD] cursor-not-allowed'
                    : isTimerRunning
                      ? 'bg-[#ECEAE5] border border-[#D5D3CD] text-[#202124] hover:bg-[#E2DFD8]'
                      : 'bg-[#2466A5] border border-[#202124] text-white hover:bg-[#1e578e]'
                }`}
              >
                {isTimerRunning ? (
                  <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {isTimerRunning ? L('หยุด', 'Pause') : L('เริ่ม', 'Start')}
                </span>
              </button>
            </div>
          )}

          {isTimeUp && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl bg-[#C93632]/10 border border-[#C93632] px-3.5 py-2.5 text-sm font-semibold text-[#C93632]"
            >
              <BellRing className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{L("หมดเวลา — ยังเขียนต่อและบันทึกผลงานได้นะ", "Time's up — you can still keep writing and save your work")}</span>
            </div>
          )}

          <textarea
            ref={textareaRef}
            id="logline-editor"
            value={loglineText}
            onChange={(e) => onLoglineChange(e.target.value)}
            onFocus={handleEditorFocus}
            onBlur={handleEditorBlur}
            rows={5}
            placeholder={L("ลองเล่าทั้งเรื่องใน 1 ประโยค เช่น เมื่อ... ต้อง... แต่...", "Tell the whole story in 1 sentence, e.g. When… must… but…")}
            className="w-full scroll-mt-20 rounded-xl bg-white border border-[#7B7E84] px-4 py-3 text-[16px] leading-[1.6] text-[#202124] placeholder:text-[#60636A] focus:outline-none focus:border-[#2466A5] focus:ring-2 focus:ring-[#2466A5]/25 overflow-y-auto h-[120px] min-h-[120px] resize-none sm:h-auto sm:min-h-[150px] sm:resize-y"
          />

          {charCount > 250 && (
            <p className="text-xs sm:text-sm text-[#60636A] leading-[1.5]">
              {L("เริ่มยาวแล้ว ลองเหลือแค่เรื่องหลักใน 1 ประโยค", "Getting long. Try keeping just the main story in 1 sentence.")}
            </p>
          )}
        </section>

        {/* 4. ตรวจสอบ & 5. บันทึก */}
        <div className="lg:col-span-5 space-y-4">
          <section
            aria-label={L("ตรวจสอบก่อนบันทึก", "Check before saving")}
            className="rounded-2xl bg-white border border-[#D5D3CD] p-4 sm:p-5 space-y-3"
          >
            <div>
              <h3 className="inline-flex items-center gap-2 text-base sm:text-lg font-bold text-[#202124]">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#F2C33C] text-[#202124] border border-[#202124] text-xs font-bold leading-none shrink-0">
                  3
                </span>
                <ClipboardCheck className="w-5 h-5 text-[#2466A5] shrink-0" aria-hidden="true" />
                <span>{L("ตรวจสอบก่อนบันทึก", "Check before saving")}</span>
              </h3>
              <p className="text-sm text-[#60636A] mt-0.5">
                {L("ช่วยเช็กความคิด ติ๊กไม่ครบก็บันทึกได้", "A quick self-check. You can save even if not every box is ticked.")}
              </p>
            </div>

            <div className="space-y-2">
              {CHECKLIST_ITEMS.map((item) => {
                const checked = Boolean(checklist[item.id]);
                return (
                  <label
                    key={item.id}
                    className={`flex items-center gap-3 min-h-[44px] rounded-xl px-3 py-2 cursor-pointer transition-colors select-none border ${
                      checked
                        ? 'bg-[#2466A5]/8 border-[#2466A5]/40 text-[#202124]'
                        : 'bg-[#F5F3EE] border-transparent text-[#202124] hover:bg-[#ECEAE5]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleChecklist(item.id)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 border-[1.5px] transition-colors ${
                        checked
                          ? 'bg-[#2466A5] border-[#2466A5] text-white'
                          : 'border-[#7B7E84] bg-white'
                      }`}
                    >
                      {checked && <Check className="w-4 h-4 stroke-[3]" />}
                    </span>
                    <span className="text-sm sm:text-base font-medium leading-[1.5]">
                      {L(item.label, cardToEnglish(item.label))}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* 5. ปุ่มบันทึก + ข้อความแจ้งเตือน */}
          <div className="space-y-3">
            {feedback && (
              <div
                role={feedback.type === 'error' ? 'alert' : 'status'}
                className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-semibold border ${
                  feedback.type === 'error'
                    ? 'bg-[#B3261E]/10 border-[#B3261E] text-[#B3261E]'
                    : 'animate-save-banner bg-[#1E6B45]/10 border-[#1E6B45] text-[#1E6B45]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {feedback.type === 'error' ? (
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2
                      className="w-4 h-4 shrink-0 animate-save-check"
                      aria-hidden="true"
                    />
                  )}
                  <span>{feedback.message}</span>
                </div>
                {feedback.type === 'success' && (
                  <button
                    type="button"
                    onClick={onGoToWorks}
                    className="text-sm font-bold underline underline-offset-4 text-[#202124] hover:text-[#2466A5] whitespace-nowrap shrink-0 min-h-[36px] px-1 rounded focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
                  >
                    {L("ดูผลงาน", "See my work")}
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={onSaveLogline}
              className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#2466A5] px-6 py-3 text-base font-bold text-white border-[1.5px] border-[#202124] shadow-[3px_3px_0_#202124] hover:bg-[#1e578e] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all whitespace-nowrap focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
            >
              <Save className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{L("บันทึก Logline", "Save logline")}</span>
            </button>
          </div>
        </div>
      </div>

      <QrShareModal
        isOpen={isQrOpen}
        promptCode={promptCode}
        onClose={handleCloseQr}
        onCopyLink={copyCodeSafe}
      />
    </div>
  );
}
