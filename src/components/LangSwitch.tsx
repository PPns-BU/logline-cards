import { Languages } from 'lucide-react';
import { useLang, type Lang } from '../i18n';

const OPTIONS: Array<{ value: Lang; label: string }> = [
  { value: 'th', label: 'TH' },
  { value: 'en', label: 'EN' },
  { value: 'bi', label: 'TH+EN' },
];

export function LangSwitch({ className = '' }: { className?: string }) {
  const { lang, setLang, L } = useLang();
  const idx = OPTIONS.findIndex((o) => o.value === lang);
  const next = OPTIONS[(idx + 1) % OPTIONS.length];
  return (
    <>
    {/* Phone: one button that cycles TH → EN → TH+EN */}
    <button
      type="button"
      onClick={() => setLang(next.value)}
      aria-label={L(`ภาษา: ${OPTIONS[idx].label} (แตะเพื่อเปลี่ยนเป็น ${next.label})`, `Language: ${OPTIONS[idx].label} (tap for ${next.label})`)}
      className={`sm:hidden min-h-[44px] min-w-[52px] px-2.5 inline-flex items-center justify-center gap-1 rounded-xl bg-[#ECEAE5] border border-[#D5D3CD] text-xs font-bold text-[#202124] whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${className}`}
    >
      <Languages className="w-4 h-4 shrink-0" aria-hidden="true" />
      {OPTIONS[idx].label}
    </button>
    <div
      role="group"
      aria-label={L('เลือกภาษา', 'Language')}
      className={`hidden sm:inline-flex items-center rounded-xl bg-[#ECEAE5] border border-[#D5D3CD] p-[2px] shrink-0 ${className}`}
    >
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => setLang(opt.value)}
          aria-pressed={lang === opt.value}
          className={`min-h-[40px] min-w-[44px] px-2 sm:px-3 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
            lang === opt.value ? 'bg-[#202124] text-white' : 'text-[#202124] hover:bg-white'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
    </>
  );
}
