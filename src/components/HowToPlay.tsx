import {
  Check,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Dices,
  Lock,
  PencilLine,
  RefreshCw,
} from 'lucide-react';
import { DECK_META } from '../data/cards';

interface HowToPlayProps {
  isOpen: boolean;
  onToggle: () => void;
  onStartPlay: () => void;
}

export function HowToPlay({ isOpen, onToggle, onStartPlay }: HowToPlayProps) {
  return (
    <section
      aria-label="วิธีเล่นและตัวอย่าง"
      className="rounded-2xl bg-white border border-[#D5D3CD] overflow-hidden"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls="how-to-play-content"
        className="w-full min-h-[44px] flex items-center justify-between gap-3 px-4 py-2.5 text-left text-sm sm:text-base font-bold text-[#202124] hover:bg-[#ECEAE5]/60 transition-colors focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-[#2466A5]"
      >
        <span>วิธีเล่นและตัวอย่าง</span>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 shrink-0 text-[#202124]" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-5 h-5 shrink-0 text-[#202124]" aria-hidden="true" />
        )}
      </button>

      {isOpen && (
        <div
          id="how-to-play-content"
          className="border-t border-[#D5D3CD] px-4 py-4 sm:px-5 sm:py-5 space-y-5"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6">
            {/* Left column on desktop: How to play + Card buttons */}
            <div className="space-y-5 min-w-0">
              <div className="space-y-2.5">
                <h2 className="text-base sm:text-lg font-bold text-[#202124]">
                  วิธีเล่น
                </h2>
                <ol className="space-y-2 text-sm sm:text-base text-[#202124]">
                  <li className="flex items-start gap-2.5">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#F2C33C]/35 border border-[#202124]/25 text-[#202124] shrink-0 mt-0.5">
                      <Dices className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 leading-[1.5]">
                      <span className="font-bold">1. สุ่มการ์ด</span>
                      <span className="text-[#60636A]">
                        {' '}
                        — ได้ 3 ใบ: ใคร ต้องทำอะไร และอะไรขวาง
                      </span>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#2466A5]/15 border border-[#2466A5]/30 text-[#2466A5] shrink-0 mt-0.5">
                      <PencilLine className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 leading-[1.5]">
                      <span className="font-bold">2. เขียน 1 ประโยค</span>
                      <span className="text-[#60636A]">
                        {' '}
                        — ใช้คำของตัวเอง ไม่ต้องลอกการ์ดตรง ๆ
                      </span>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#1E6B45]/15 border border-[#1E6B45]/30 text-[#1E6B45] shrink-0 mt-0.5">
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 leading-[1.5]">
                      <span className="font-bold">3. ตรวจสอบ แล้วบันทึก</span>
                      <span className="text-[#60636A]">
                        {' '}
                        — เก็บไว้ในเครื่องนี้ กลับมาแก้ได้
                      </span>
                    </div>
                  </li>
                </ol>
                <p className="text-xs sm:text-sm text-[#60636A] leading-[1.5]">
                  ได้การ์ดเหมือนกัน เรื่องก็ไม่ซ้ำกัน เพราะรายละเอียดเป็นของเรา
                </p>
              </div>

              <div className="space-y-2 border-t border-[#D5D3CD] pt-4">
                <h2 className="text-base sm:text-lg font-bold text-[#202124]">
                  ปุ่มบนการ์ด
                </h2>
                <ul className="space-y-1.5 text-sm text-[#202124]">
                  <li className="flex items-start gap-2 leading-[1.5]">
                    <Lock className="w-4 h-4 shrink-0 mt-1 text-[#202124]" aria-hidden="true" />
                    <span>ล็อก: เก็บใบนี้ไว้ตอนสุ่มใหม่</span>
                  </li>
                  <li className="flex items-start gap-2 leading-[1.5]">
                    <RefreshCw className="w-4 h-4 shrink-0 mt-1 text-[#202124]" aria-hidden="true" />
                    <span>สุ่มใบนี้: เปลี่ยนเฉพาะใบเดียว</span>
                  </li>
                  <li className="flex items-start gap-2 leading-[1.5]">
                    <Clapperboard className="w-4 h-4 shrink-0 mt-1 text-[#202124]" aria-hidden="true" />
                    <span>แนวเรื่อง: เพิ่มการ์ดแนวหนัง ถ้าอยากท้าทาย</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Right column on desktop: Example */}
            <div className="space-y-3 min-w-0 rounded-xl bg-[#F5F3EE] border border-[#D5D3CD] p-3.5 sm:p-4">
              <h2 className="text-base sm:text-lg font-bold text-[#202124]">
                ตัวอย่าง
              </h2>

              <div className="space-y-1.5 text-sm leading-[1.5]">
                <div className="flex items-start gap-2">
                  <span
                    className="w-3 h-3 rounded-xs mt-1.5 shrink-0 border border-[#202124]/25"
                    style={{ backgroundColor: DECK_META.when.color }}
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-bold">เมื่อ:</strong>{' '}
                    หัวหน้าห้องที่ไม่กล้าพูดคำว่า &quot;ไม่&quot;
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span
                    className="w-3 h-3 rounded-xs mt-1.5 shrink-0 border border-[#202124]/25"
                    style={{ backgroundColor: DECK_META.must.color }}
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-bold">ต้อง:</strong>{' '}
                    หาเจ้าของจดหมายปริศนา ก่อนฉบับสุดท้ายจะมาถึง
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span
                    className="w-3 h-3 rounded-xs mt-1.5 shrink-0 border border-[#202124]/25"
                    style={{ backgroundColor: DECK_META.but.color }}
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-bold">แต่:</strong>{' '}
                    เหลือโอกาสลองแค่ครั้งเดียว
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-white border border-[#D5D3CD] p-3 text-sm sm:text-base leading-[1.7] text-[#202124]">
                <span className="bg-[#F2C33C]/45 text-[#202124] font-bold px-1 rounded">
                  เมื่อ
                </span>
                หัวหน้าห้องที่ไม่กล้าปฏิเสธใครได้รับจดหมายขอความช่วยเหลือที่ไม่ลงชื่อ เธอ
                <span className="bg-[#2466A5]/20 text-[#202124] font-bold px-1 rounded">
                  ต้อง
                </span>
                หาคนเขียนให้เจอก่อนฉบับสุดท้ายจะมาถึงเย็นวันศุกร์{' '}
                <span className="bg-[#C93632]/20 text-[#202124] font-bold px-1 rounded">
                  แต่
                </span>
                เธอถามได้แค่คนเดียว เพราะถ้าถามผิดคน ความลับนี้จะรู้กันทั้งห้อง
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onStartPlay}
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center rounded-[14px] bg-[#F2C33C] px-6 py-2.5 text-base font-bold text-[#202124] border-[1.5px] border-[#202124] shadow-[3px_3px_0_#202124] hover:bg-[#f5cb52] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all whitespace-nowrap focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
            >
              เริ่มเล่นเลย
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
