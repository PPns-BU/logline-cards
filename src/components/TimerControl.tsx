import { BellRing, ChevronDown, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import type { TimerOption } from '../types';
import { useLang } from '../i18n';

interface TimerControlProps {
  timerOption: TimerOption;
  secondsLeft: number;
  isRunning: boolean;
  isTimeUp: boolean;
  onSelectTimerOption: (option: TimerOption) => void;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

export function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getTimerColor(
  secondsLeft: number,
  isTimeUp: boolean,
  timerOption?: TimerOption
): string {
  if (timerOption === 'none') {
    return '#202124';
  }
  if (isTimeUp || secondsLeft <= 10) {
    return '#C93632';
  }
  if (secondsLeft <= 30) {
    return '#A33A00';
  }
  return '#202124';
}

export function TimerControl({
  timerOption,
  secondsLeft,
  isRunning,
  isTimeUp,
  onSelectTimerOption,
  onStart,
  onPause,
  onReset,
}: TimerControlProps) {
  const { L } = useLang();
  const isNoTimer = timerOption === 'none';
  const timerColor = isNoTimer
    ? '#202124'
    : getTimerColor(secondsLeft, isTimeUp, timerOption);
  const totalDuration = timerOption === 'none' ? 1 : timerOption * 60;
  const progressPercent = isNoTimer
    ? 0
    : Math.max(0, Math.min(100, (secondsLeft / totalDuration) * 100));

  return (
    <div className="rounded-2xl bg-white border border-[#D5D3CD] px-2 sm:px-3 py-1.5 sm:py-2 w-full lg:w-auto">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        {/* Mobile (< 640px): Native select (min-h 44px, >=16px font to prevent iOS zoom) */}
        <div className="relative flex sm:hidden items-center shrink-0 max-w-full">
          <select
            aria-label={L("เลือกเวลาจับเวลา", "Choose a timer")}
            value={String(timerOption)}
            onChange={(e) => {
              const val = e.target.value;
              onSelectTimerOption(val === 'none' ? 'none' : (Number(val) as 3 | 5));
            }}
            className="min-h-[44px] appearance-none rounded-xl bg-[#ECEAE5] border border-[#D5D3CD] pl-3 pr-8 py-1.5 text-[max(16px,1rem)] font-semibold text-[#202124] focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
          >
            <option value="none">{L("ไม่จับเวลา", "No timer")}</option>
            <option value="3">{L("3 นาที", "3 min")}</option>
            <option value="5">{L("5 นาที", "5 min")}</option>
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2.5 w-4 h-4 text-[#202124]"
            aria-hidden="true"
          />
        </div>

        {/* Tablet/Desktop (>= 640px): Three duration buttons */}
        <div
          role="group"
          aria-label={L("เลือกเวลาจับเวลา", "Choose a timer")}
          className="hidden sm:flex items-center gap-1 rounded-xl bg-[#ECEAE5] border border-[#D5D3CD] p-1 shrink-0"
        >
          <button
            type="button"
            onClick={() => onSelectTimerOption('none')}
            className={`min-h-[44px] min-w-[44px] px-3 py-1 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
              timerOption === 'none'
                ? 'bg-[#202124] text-white'
                : 'text-[#202124] hover:bg-white'
            }`}
          >
            {L("ไม่จับเวลา", "No timer")}
          </button>
          <button
            type="button"
            onClick={() => onSelectTimerOption(3)}
            className={`min-h-[44px] min-w-[44px] px-3 py-1 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
              timerOption === 3
                ? 'bg-[#202124] text-white'
                : 'text-[#202124] hover:bg-white'
            }`}
          >
            {L("3 นาที", "3 min")}
          </button>
          <button
            type="button"
            onClick={() => onSelectTimerOption(5)}
            className={`min-h-[44px] min-w-[44px] px-3 py-1 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
              timerOption === 5
                ? 'bg-[#202124] text-white'
                : 'text-[#202124] hover:bg-white'
            }`}
          >
            {L("5 นาที", "5 min")}
          </button>
        </div>

        {!isNoTimer && (
          <>
            {/* Countdown Display */}
            <div
              className={`flex items-center justify-center gap-1 px-0.5 min-[375px]:px-1 sm:px-2 font-bold tabular-nums leading-none whitespace-nowrap shrink-0 ${
                isTimeUp
                  ? 'text-[14px] min-[375px]:text-[17px] sm:text-[22px] lg:text-[32px]'
                  : 'text-[20px] min-[375px]:text-[24px] lg:text-[36px] xl:text-[40px]'
              }`}
              style={{ color: timerColor }}
              aria-live="polite"
            >
              {isTimeUp ? (
                <BellRing className="w-3.5 h-3.5 min-[375px]:w-4 min-[375px]:h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
              ) : (
                <Timer
                  className="hidden min-[380px]:block w-4 h-4 sm:w-5 sm:h-5 shrink-0"
                  aria-hidden="true"
                />
              )}
              <span>{isTimeUp ? L("หมดเวลา", "Time's up") : formatClock(secondsLeft)}</span>
            </div>

            {/* Start / Pause & Reset Buttons */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {!isRunning ? (
                <button
                  type="button"
                  onClick={onStart}
                  disabled={isTimeUp && secondsLeft === 0}
                  aria-label={L("เริ่มจับเวลา", "Start timer")}
                  className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl px-2 sm:px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
                    isTimeUp && secondsLeft === 0
                      ? 'bg-[#ECEAE5] text-[#60636A]/60 border border-[#D5D3CD] cursor-not-allowed'
                      : 'bg-[#2466A5] text-white border border-[#202124] hover:bg-[#1e578e]'
                  }`}
                >
                  <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{L("เริ่ม", "Start")}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onPause}
                  aria-label={L("หยุดจับเวลา", "Pause timer")}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#ECEAE5] border border-[#D5D3CD] px-2 sm:px-3.5 py-2 text-sm font-semibold text-[#202124] hover:bg-[#E2DFD8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
                >
                  <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{L("หยุด", "Pause")}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onReset}
                aria-label={L("รีเซ็ตเวลา", "Reset timer")}
                title={L("รีเซ็ตเวลา", "Reset timer")}
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-[#D5D3CD] px-2 sm:px-3 py-2 text-sm font-semibold text-[#202124] hover:bg-[#ECEAE5] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{L("รีเซ็ต", "Reset")}</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* 6px Progress Bar */}
      {!isNoTimer && (
        <div
          aria-hidden="true"
          className="mt-1.5 h-[6px] w-full rounded-full bg-[#ECEAE5] overflow-hidden"
        >
          <div
            className="h-full transition-[width] duration-300"
            style={{
              width: `${progressPercent}%`,
              backgroundColor: timerColor,
            }}
          />
        </div>
      )}
    </div>
  );
}
