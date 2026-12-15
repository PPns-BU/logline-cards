import {
  AlertCircle,
  BellRing,
  Check,
  CheckCircle2,
  Clock,
  Dices,
  Pause,
  Play,
  Save,
  Sparkles,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CHECKLIST_ITEMS, DECK_META, type DeckKey } from '../data/cards';
import type { DrawnCards, FlipCounters, LockedState } from '../types';
import { LoglineCard } from './LoglineCard';
import { ThaiText } from './ThaiText';
import { formatClock, TimerControl } from './TimerControl';

interface PlayViewProps {
  cards: DrawnCards;
  locks: LockedState;
  flipCounters: FlipCounters;
  includeGenre: boolean;
  loglineText: string;
  checklist: Record<string, boolean>;
  durationMinutes: 3 | 5;
  secondsLeft: number;
  isTimerRunning: boolean;
  isTimeUp: boolean;
  feedback: { type: 'error' | 'success'; message: string } | null;
  onDrawAll: () => void;
  onRedrawSingle: (deckKey: DeckKey) => void;
  onToggleLock: (deckKey: DeckKey) => void;
  onToggleGenre: () => void;
  onLoglineChange: (text: string) => void;
  onToggleChecklist: (id: string) => void;
  onSelectDuration: (minutes: 3 | 5) => void;
  onStartTimer: () => void;
  onPauseTimer: () => void;
  onResetTimer: () => void;
  onSaveLogline: () => void;
  onGoToWorks: () => void;
  onTimerOutOfViewChange: (outOfView: boolean) => void;
}

export function PlayView({
  cards,
  locks,
  flipCounters,
  includeGenre,
  loglineText,
  checklist,
  durationMinutes,
  secondsLeft,
  isTimerRunning,
  isTimeUp,
  feedback,
  onDrawAll,
  onRedrawSingle,
  onToggleLock,
  onToggleGenre,
  onLoglineChange,
  onToggleChecklist,
  onSelectDuration,
  onStartTimer,
  onPauseTimer,
  onResetTimer,
  onSaveLogline,
  onGoToWorks,
  onTimerOutOfViewChange,
}: PlayViewProps) {
  const charCount = loglineText.length;
  const timerWrapperRef = useRef<HTMLDivElement | null>(null);
  const summaryRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const hasScrolledForFocusRef = useRef(false);
  const focusCleanupRef = useRef<(() => void) | null>(null);

  const [isTimerOutOfView, setIsTimerOutOfView] = useState(false);
  const [isEditorFocused, setIsEditorFocused] = useState(false);

  const isTimerActive =
    isTimerRunning || isTimeUp || secondsLeft < durationMinutes * 60;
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
    setIsEditorFocused(true);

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
    setIsEditorFocused(false);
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
    <div className="space-y-3 sm:space-y-6">
      {/* แถบเวลาย่อสำหรับจอกว้าง (>= 640px เท่านั้น; บนมือถือยกเลิกแถบลอยและย้ายไปไว้ใน header) */}
      {showStickyTimer && (
        <div className="hidden sm:block fixed top-16 left-0 right-0 z-20 pointer-events-none">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-1.5 flex justify-end">
            <div
              role="region"
              aria-label="แถบจับเวลาย่อ"
              className={`pointer-events-auto inline-flex items-center gap-2.5 rounded-xl border px-3 py-1.5 shadow-lg shadow-black/40 backdrop-blur-md ${
                isTimeUp
                  ? 'bg-[#2a1d1b]/95 border-[#ED8C79]/50 text-[#ED8C79]'
                  : 'bg-[#222321]/95 border-[#FAF5E9]/18 text-[#FAF5E9]'
              }`}
            >
              {isTimeUp ? (
                <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold py-1 whitespace-nowrap">
                  <BellRing className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>หมดเวลา เขียนต่อได้</span>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-1.5 text-sm sm:text-base font-bold tabular-nums whitespace-nowrap">
                    <Clock
                      className={`w-4 h-4 shrink-0 ${
                        isTimerRunning ? 'text-[#E8C675]' : 'text-[#FAF5E9]/70'
                      }`}
                      aria-hidden="true"
                    />
                    <span className={isTimerRunning ? 'text-[#E8C675]' : 'text-[#FAF5E9]'}>
                      {formatClock(secondsLeft)}
                    </span>
                  </div>

                  {isTimerRunning ? (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={onPauseTimer}
                      aria-label="หยุดจับเวลา"
                      className="min-h-[36px] inline-flex items-center gap-1 rounded-lg bg-[#FAF5E9]/15 px-2.5 py-1 text-xs sm:text-sm font-semibold text-[#FAF5E9] hover:bg-[#FAF5E9]/25 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E8C675]"
                    >
                      <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>หยุด</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={onStartTimer}
                      aria-label="เริ่มต่อ"
                      className="min-h-[36px] inline-flex items-center gap-1 rounded-lg bg-[#75C9B8] px-2.5 py-1 text-xs sm:text-sm font-semibold text-[#171817] hover:bg-[#86d3c3] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E8C675]"
                    >
                      <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>เริ่มต่อ</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 1. สุ่ม Controls & Timer */}
      <section
        aria-label="ควบคุมการสุ่มการ์ดและเวลา"
        className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 sm:gap-3"
      >
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onDrawAll}
            className="min-h-[44px] sm:min-h-[48px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E8C675] px-5 sm:px-6 py-2.5 sm:py-3 text-base font-bold text-[#171817] shadow-md shadow-black/25 hover:bg-[#edd08a] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF5E9]"
          >
            <Dices className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>สุ่มการ์ด</span>
          </button>

          <button
            type="button"
            onClick={onToggleGenre}
            aria-pressed={includeGenre}
            className={`min-h-[44px] sm:min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base font-semibold border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C675] ${
              includeGenre
                ? 'bg-[#E7DFCC] text-[#171817] border-[#E7DFCC]'
                : 'bg-[#222321] text-[#FAF5E9] border-[#FAF5E9]/20 hover:border-[#FAF5E9]/40'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{includeGenre ? 'เปิดแนวเรื่องอยู่' : 'เพิ่มกองแนวเรื่อง'}</span>
          </button>
        </div>

        <div ref={timerWrapperRef} className="w-full lg:w-auto">
          <TimerControl
            durationMinutes={durationMinutes}
            secondsLeft={secondsLeft}
            isRunning={isTimerRunning}
            isTimeUp={isTimeUp}
            onSelectDuration={onSelectDuration}
            onStart={onStartTimer}
            onPause={onPauseTimer}
            onReset={onResetTimer}
          />
        </div>
      </section>

      {/* 2. การ์ด 3 ใบหลัก + แถบแนวเรื่อง */}
      <section aria-label="การ์ดโจทย์ Logline" className="space-y-2.5 sm:space-y-4">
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

        {/* โครงเปล่า + ข้อความชวนคิด */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-2 rounded-2xl bg-[#222321] border border-[#FAF5E9]/10 px-4 py-2.5 sm:py-3">
          <p className="text-base sm:text-lg font-semibold text-[#E8C675] tracking-wide">
            เมื่อ... ต้อง... แต่...
          </p>
          <p className="text-xs sm:text-sm text-[#FAF5E9]/80">
            การ์ดเป็นแค่จุดเริ่ม เปลี่ยนรายละเอียดและเขียนด้วยคำของตัวเองได้เลย
          </p>
        </div>
      </section>

      {/* 3. เขียน > 4. เช็กลิสต์ > 5. บันทึก */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start pt-1 sm:pt-0">
        {/* 3. ช่องเขียน Logline */}
        <section
          aria-label="เขียน Logline ของคุณ"
          className="lg:col-span-7 rounded-2xl bg-[#222321] border border-[#FAF5E9]/12 p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="logline-editor"
              className="text-base sm:text-lg font-bold text-[#FAF5E9]"
            >
              เขียน Logline ของคุณ
            </label>
            <span className="text-xs sm:text-sm font-medium text-[#FAF5E9]/70 tabular-nums whitespace-nowrap shrink-0">
              {charCount} ตัวอักษร
            </span>
          </div>

          {/* สรุปการ์ดที่สุ่มได้แบบย่อ แยกบรรทัดละกองพร้อมสีประจำกอง */}
          <div
            ref={summaryRef}
            aria-label="การ์ดที่สุ่มได้ในรอบนี้"
            className="rounded-xl bg-[#171817]/75 border border-[#FAF5E9]/10 px-3.5 py-2.5 space-y-1.5 text-sm"
          >
            {summaryRows.map(({ key, text }) => {
              const meta = DECK_META[key];
              return (
                <div key={key} className="flex items-start gap-2 leading-snug">
                  <span
                    className="w-2.5 h-2.5 rounded-xs mt-1.5 shrink-0"
                    style={{ backgroundColor: meta.color }}
                    aria-hidden="true"
                  />
                  <span
                    className="font-bold shrink-0"
                    style={{ color: meta.color }}
                  >
                    {meta.title}:
                  </span>
                  <span className="text-[#FAF5E9]/90">
                    <ThaiText text={text} />
                  </span>
                </div>
              );
            })}
          </div>

          {isTimeUp && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl bg-[#ED8C79]/15 border border-[#ED8C79]/40 px-3.5 py-2.5 text-sm font-medium text-[#ED8C79]"
            >
              <BellRing className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>หมดเวลา — ยังเขียนต่อและบันทึกผลงานได้นะ</span>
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
            placeholder="ลองเล่าเรื่องให้เห็นภาพใน 1–2 ประโยค เช่น เมื่อ... ต้อง... แต่..."
            className={`w-full scroll-mt-20 rounded-xl bg-[#171817] border border-[#FAF5E9]/18 px-4 py-3 text-[16px] leading-relaxed text-[#FAF5E9] placeholder:text-[#FAF5E9]/40 focus:outline-none focus:border-[#E8C675] focus:ring-2 focus:ring-[#E8C675]/35 overflow-y-auto ${
              isEditorFocused
                ? 'h-[120px] min-h-[120px] resize-none sm:h-auto sm:min-h-[150px] sm:resize-y'
                : 'min-h-[150px] resize-y'
            }`}
          />
        </section>

        {/* 4. เช็กลิสต์ & 5. บันทึก */}
        <div className="lg:col-span-5 space-y-4">
          <section
            aria-label="เช็กลิสต์ก่อนบันทึก"
            className="rounded-2xl bg-[#222321] border border-[#FAF5E9]/12 p-4 sm:p-5 space-y-3"
          >
            <div>
              <h3 className="text-base font-bold text-[#FAF5E9]">
                เช็กลิสต์ก่อนบันทึก
              </h3>
              <p className="text-xs sm:text-sm text-[#FAF5E9]/65 mt-0.5">
                ช่วยเช็กความคิด ติ๊กไม่ครบก็บันทึกได้
              </p>
            </div>

            <div className="space-y-2">
              {CHECKLIST_ITEMS.map((item) => {
                const checked = Boolean(checklist[item.id]);
                return (
                  <label
                    key={item.id}
                    className={`flex items-center gap-3 min-h-[44px] rounded-xl px-3 py-2 cursor-pointer transition-colors select-none ${
                      checked
                        ? 'bg-[#75C9B8]/15 text-[#FAF5E9]'
                        : 'bg-[#171817]/60 text-[#FAF5E9]/85 hover:bg-[#171817]'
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
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                        checked
                          ? 'bg-[#75C9B8] border-[#75C9B8] text-[#171817]'
                          : 'border-[#FAF5E9]/35 bg-transparent'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                    <span className="text-sm sm:text-base font-medium leading-snug">
                      {item.label}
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
                    ? 'bg-[#ED8C79]/15 border-[#ED8C79]/45 text-[#ED8C79]'
                    : 'bg-[#75C9B8]/15 border-[#75C9B8]/45 text-[#75C9B8]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {feedback.type === 'error' ? (
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{feedback.message}</span>
                </div>
                {feedback.type === 'success' && (
                  <button
                    type="button"
                    onClick={onGoToWorks}
                    className="text-xs underline underline-offset-4 text-[#FAF5E9] hover:text-[#E8C675] whitespace-nowrap shrink-0 min-h-[32px] px-1"
                  >
                    ดูผลงาน
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={onSaveLogline}
              className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E8C675] px-6 py-3 text-base font-bold text-[#171817] shadow-md shadow-black/25 hover:bg-[#edd08a] active:scale-[0.98] transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF5E9]"
            >
              <Save className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>บันทึก Logline</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
