import { BellRing, Pause, Play, RotateCcw } from 'lucide-react';

interface TimerControlProps {
  durationMinutes: 3 | 5;
  secondsLeft: number;
  isRunning: boolean;
  isTimeUp: boolean;
  onSelectDuration: (minutes: 3 | 5) => void;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

export function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function TimerControl({
  durationMinutes,
  secondsLeft,
  isRunning,
  isTimeUp,
  onSelectDuration,
  onStart,
  onPause,
  onReset,
}: TimerControlProps) {
  return (
    <div className="flex flex-nowrap items-center justify-between gap-1.5 sm:gap-3 rounded-2xl bg-[#222321] border border-[#FAF5E9]/12 px-2 sm:px-3 py-1.5 sm:py-2 w-full lg:w-auto">
      {/* Duration Switch (3 or 5 minutes) */}
      <div
        role="group"
        aria-label="เลือกเวลาจับเวลา"
        className="flex items-center gap-0.5 sm:gap-1 rounded-xl bg-[#171817] p-0.5 sm:p-1 shrink-0"
      >
        <button
          type="button"
          onClick={() => onSelectDuration(3)}
          className={`min-h-[40px] sm:min-h-[38px] px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E8C675] ${
            durationMinutes === 3
              ? 'bg-[#FAF5E9] text-[#171817]'
              : 'text-[#FAF5E9]/70 hover:text-[#FAF5E9]'
          }`}
        >
          3 นาที
        </button>
        <button
          type="button"
          onClick={() => onSelectDuration(5)}
          className={`min-h-[40px] sm:min-h-[38px] px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E8C675] ${
            durationMinutes === 5
              ? 'bg-[#FAF5E9] text-[#171817]'
              : 'text-[#FAF5E9]/70 hover:text-[#FAF5E9]'
          }`}
        >
          5 นาที
        </button>
      </div>

      {/* Countdown Display */}
      <div
        className={`flex items-center justify-center gap-1 px-1.5 sm:px-2.5 py-1 rounded-xl font-bold tabular-nums text-base sm:text-xl whitespace-nowrap shrink-0 ${
          isTimeUp
            ? 'bg-[#ED8C79]/20 text-[#ED8C79]'
            : isRunning
              ? 'text-[#E8C675]'
              : 'text-[#FAF5E9]'
        }`}
        aria-live="polite"
      >
        {isTimeUp && <BellRing className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />}
        <span>{isTimeUp ? 'หมดเวลา' : formatClock(secondsLeft)}</span>
      </div>

      {/* Start / Pause & Reset Buttons */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        {!isRunning ? (
          <button
            type="button"
            onClick={onStart}
            disabled={isTimeUp && secondsLeft === 0}
            aria-label="เริ่มจับเวลา"
            className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl px-2 sm:px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E8C675] ${
              isTimeUp && secondsLeft === 0
                ? 'bg-[#FAF5E9]/10 text-[#FAF5E9]/40 cursor-not-allowed'
                : 'bg-[#75C9B8] text-[#171817] hover:bg-[#86d3c3]'
            }`}
          >
            <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">เริ่ม</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onPause}
            aria-label="หยุดจับเวลา"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FAF5E9]/15 px-2 sm:px-3.5 py-2 text-sm font-semibold text-[#FAF5E9] hover:bg-[#FAF5E9]/25 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E8C675]"
          >
            <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">หยุด</span>
          </button>
        )}

        <button
          type="button"
          onClick={onReset}
          aria-label="รีเซ็ตเวลา"
          title="รีเซ็ตเวลา"
          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FAF5E9]/10 px-2 sm:px-3 py-2 text-sm font-medium text-[#FAF5E9]/90 hover:bg-[#FAF5E9]/20 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E8C675]"
        >
          <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">รีเซ็ต</span>
        </button>
      </div>
    </div>
  );
}
