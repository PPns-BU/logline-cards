import { Check, Copy, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useRef, useState } from 'react';
import { useLang } from '../i18n';

interface QrShareModalProps {
  isOpen: boolean;
  promptCode: string;
  onClose: () => void;
  onCopyLink: (url: string) => Promise<boolean>;
}

const SHARE_BASE_URL = 'https://logline-cards.netlify.app/?c=';

export function QrShareModal({
  isOpen,
  promptCode,
  onClose,
  onCopyLink,
}: QrShareModalProps) {
  const { L } = useLang();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [isLinkCopied, setIsLinkCopied] = useState(false);

  const shareUrl = `${SHARE_BASE_URL}${encodeURIComponent(promptCode)}`;

  useEffect(() => {
    if (!isOpen) {
      setIsLinkCopied(false);
      return;
    }

    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleCopy = async () => {
    const ok = await onCopyLink(shareUrl);
    if (ok) {
      setIsLinkCopied(true);
      window.setTimeout(() => {
        setIsLinkCopied(false);
      }, 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#202124]/60 p-[10px] sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-dialog-title"
        className="w-full max-w-[340px] sm:max-w-[500px] rounded-2xl bg-white border-[1.5px] border-[#202124] shadow-[4px_4px_0_#202124] p-[14px] sm:p-6 space-y-4 my-auto"
      >
        <div className="flex items-start justify-between gap-2">
          <h2
            id="qr-dialog-title"
            className="text-lg sm:text-xl font-bold text-[#202124] leading-[1.4]"
          >
            {L("สแกนเพื่อเล่นโจทย์เดียวกัน", "Scan to play the same prompt")}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={L("ปิดหน้าต่าง QR", "Close QR window")}
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#ECEAE5] border border-[#D5D3CD] text-[#202124] hover:bg-[#E2DFD8] transition-colors shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-3">
          <div className="w-full max-w-[260px] md:max-w-[420px] rounded-xl bg-white border border-[#D5D3CD] p-1.5 sm:p-2 flex items-center justify-center">
            <QRCodeSVG
              value={shareUrl}
              size={420}
              bgColor="#FFFFFF"
              fgColor="#000000"
              level="M"
              marginSize={4}
              title={`${L("QR โจทย์", "QR prompt")} ${promptCode}`}
              className="w-full h-auto block"
            />
          </div>

          <div className="text-center">
            <p className="text-xs sm:text-sm font-semibold text-[#60636A]">
              {L("รหัสโจทย์", "Prompt code")}
            </p>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-wider tabular-nums text-[#202124] border-b-[3px] border-[#D6A315] pb-0.5 inline-block">
              {promptCode}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={handleCopy}
            className={`min-h-[44px] min-w-[44px] flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold border transition-colors whitespace-nowrap focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
              isLinkCopied
                ? 'bg-[#202124] text-white border-[#202124]'
                : 'bg-[#ECEAE5] text-[#202124] border-[#D5D3CD] hover:bg-[#E2DFD8]'
            }`}
          >
            {isLinkCopied ? (
              <>
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{L("คัดลอกลิงก์แล้ว", "Link copied")}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{L("คัดลอกลิงก์", "Copy link")}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-[#202124] border border-[#202124] px-5 py-2 text-sm font-bold text-white hover:bg-[#323438] transition-colors whitespace-nowrap focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
          >
            {L("ปิด", "Close")}
          </button>
        </div>
      </div>
    </div>
  );
}
