import { AlertCircle, Check, Copy, Pencil, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { DECK_META } from '../data/cards';
import { getGenreStyle } from '../data/genreStyles';
import type { SavedLogline } from '../types';
import { CardText } from './CardText';

function formatDateEn(iso: string, fallback: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return fallback;
  const date = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${date} · ${hh}:${mm}`;
}
import { useLang } from '../i18n';

interface WorksViewProps {
  works: SavedLogline[];
  storageAvailable: boolean;
  onUpdateWork: (id: string, nextText: string) => boolean;
  onDeleteWork: (id: string) => boolean;
  onGoToPlay: () => void;
}

async function copyTextSafe(text: string): Promise<boolean> {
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

export function WorksView({
  works,
  storageAvailable,
  onUpdateWork,
  onDeleteWork,
  onGoToPlay,
}: WorksViewProps) {
  const { L, deckTitle, lang } = useLang();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleStartEdit = (work: SavedLogline) => {
    setEditingId(work.id);
    setEditDraft(work.text);
    setEditError(null);
    setConfirmDeleteId(null);
    setActionError(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditDraft('');
    setEditError(null);
  };

  const handleSaveEdit = (id: string) => {
    if (!editDraft.trim()) {
      setEditError(L("ลองเขียน Logline ก่อนนะ", "Write a logline first."));
      return;
    }
    const ok = onUpdateWork(id, editDraft.trim());
    if (!ok) {
      setEditError(L("ไม่สามารถบันทึกการแก้ไขได้ เบราว์เซอร์อาจปิดการใช้งาน localStorage", "Couldn't save your edit. Your browser may have storage turned off."));
      return;
    }
    setEditingId(null);
    setEditDraft('');
    setEditError(null);
  };

  const handleCopy = async (work: SavedLogline) => {
    setActionError(null);
    const ok = await copyTextSafe(work.text);
    if (ok) {
      setCopiedId(work.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === work.id ? null : current));
      }, 2000);
    } else {
      setActionError(L("ไม่สามารถคัดลอกข้อความได้ กรุณาเลือกข้อความเพื่อคัดลอกด้วยตัวเอง", "Couldn't copy. Please select the text and copy it yourself."));
    }
  };

  const handleConfirmDelete = (id: string) => {
    setActionError(null);
    const ok = onDeleteWork(id);
    if (!ok) {
      setActionError(L("ไม่สามารถลบข้อมูลใน localStorage ได้", "Couldn't delete from this browser's storage."));
    }
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#202124]">
            {L("ผลงานของฉัน", "My work")}
          </h1>
          <p className="text-sm text-[#60636A] mt-1">
            {L(`รวม Logline ที่บันทึกไว้ในอุปกรณ์นี้ (${works.length} เรื่อง)`, `Loglines saved on this device (${works.length})`)}
          </p>
        </div>
      </div>

      {!storageAvailable && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl bg-[#B3261E]/10 border border-[#B3261E] px-4 py-3 text-sm font-semibold text-[#B3261E]"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {L("เบราว์เซอร์ไม่สามารถเข้าถึง localStorage ได้ จึงไม่สามารถบันทึกหรือเก็บผลงานถาวรได้", "This browser can't use local storage, so your work can't be saved here.")}
          </span>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl bg-[#B3261E]/10 border border-[#B3261E] px-4 py-3 text-sm font-semibold text-[#B3261E]"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{actionError}</span>
        </div>
      )}

      {works.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#D5D3CD] px-6 py-12 text-center space-y-4">
          <p className="text-lg font-bold text-[#202124]">
            {L("ยังไม่มี Logline ที่บันทึกไว้", "No saved loglines yet")}
          </p>
          <p className="text-sm sm:text-base text-[#60636A] max-w-md mx-auto leading-[1.6]">
            {L("ลองกลับไปสุ่มการ์ดและเขียนเรื่องสั้น ๆ ด้วยคำของตัวเองดูนะ", "Go back, draw some cards and write a short story in your own words.")}
          </p>
          <div>
            <button
              type="button"
              onClick={onGoToPlay}
              className="min-h-[48px] max-w-full inline-flex items-center justify-center rounded-[14px] bg-[#F2C33C] px-5 sm:px-6 py-3 text-base font-bold text-[#202124] border-[1.5px] border-[#202124] shadow-[3px_3px_0_#202124] hover:bg-[#f5cb52] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all text-center leading-snug focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
            >
              {L("ไปหน้าเล่นเพื่อเริ่มเขียน", "Go to Play and start writing")}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {works.map((work) => {
            const isEditing = editingId === work.id;
            const isConfirmingDelete = confirmDeleteId === work.id;
            const isCopied = copiedId === work.id;
            const genreColor = work.cards.genre
              ? getGenreStyle(work.cards.genre).color
              : DECK_META.genre.color;

            return (
              <article
                key={work.id}
                className="rounded-2xl bg-white border border-[#D5D3CD] p-4 sm:p-5 space-y-4"
              >
                {/* Metadata (Unboxed text) */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#60636A]">
                  <span className="tabular-nums">{lang === 'en' ? formatDateEn(work.createdAtIso, work.dateBE) : work.dateBE}</span>
                  <span className="tabular-nums">
                    {(isEditing ? editDraft : work.text).length} {L('ตัวอักษร', 'characters')}
                  </span>
                </div>

                {/* Logline Content or Inline Editor */}
                {isEditing ? (
                  <div className="space-y-3">
                    <textarea
                      value={editDraft}
                      onChange={(e) => {
                        setEditDraft(e.target.value);
                        if (editError) setEditError(null);
                      }}
                      rows={4}
                      aria-label={L("แก้ไขข้อความ Logline", "Edit logline text")}
                      className="w-full rounded-xl bg-white border border-[#7B7E84] px-4 py-3 text-[16px] leading-[1.6] text-[#202124] focus:outline-none focus:border-[#2466A5] focus:ring-2 focus:ring-[#2466A5]/25 resize-y"
                    />
                    {editError && (
                      <p role="alert" className="text-sm font-semibold text-[#B3261E]">
                        {editError}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(work.id)}
                        className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2466A5] border border-[#202124] px-4 py-2 text-sm font-bold text-white hover:bg-[#1e578e] transition-colors whitespace-nowrap focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
                      >
                        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{L("บันทึกการแก้ไข", "Save changes")}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#ECEAE5] border border-[#D5D3CD] px-4 py-2 text-sm font-semibold text-[#202124] hover:bg-[#E2DFD8] transition-colors whitespace-nowrap focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
                      >
                        <X className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{L("ยกเลิก", "Cancel")}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-base sm:text-lg font-medium leading-[1.65] text-[#202124] whitespace-pre-wrap">
                    {work.text}
                  </p>
                )}

                {/* Cards Used Summary */}
                <div className="border-t border-[#D5D3CD] pt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-sm">
                  <div className="flex items-start gap-2 text-[#202124]">
                    <span
                      className="w-3 h-3 rounded-xs mt-1.5 shrink-0 border border-[#202124]/25"
                      style={{ backgroundColor: DECK_META.when.color }}
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="font-bold">{deckTitle('when')}:</strong>{' '}
                      <CardText text={work.cards.when} />
                    </span>
                  </div>

                  <div className="flex items-start gap-2 text-[#202124]">
                    <span
                      className="w-3 h-3 rounded-xs mt-1.5 shrink-0 border border-[#202124]/25"
                      style={{ backgroundColor: DECK_META.must.color }}
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="font-bold">{deckTitle('must')}:</strong>{' '}
                      <CardText text={work.cards.must} />
                    </span>
                  </div>

                  <div className="flex items-start gap-2 text-[#202124]">
                    <span
                      className="w-3 h-3 rounded-xs mt-1.5 shrink-0 border border-[#202124]/25"
                      style={{ backgroundColor: DECK_META.but.color }}
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="font-bold">{deckTitle('but')}:</strong>{' '}
                      <CardText text={work.cards.but} />
                    </span>
                  </div>

                  {work.cards.genre && (
                    <div className="flex items-start gap-2 text-[#202124]">
                      <span
                        className="w-3 h-3 rounded-xs mt-1.5 shrink-0 border border-[#202124]/25"
                        style={{ backgroundColor: genreColor }}
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-bold">{deckTitle('genre')}:</strong>{' '}
                        <CardText text={work.cards.genre} />
                      </span>
                    </div>
                  )}
                </div>

                {/* Actions Row */}
                {!isEditing && (
                  <div className="border-t border-[#D5D3CD] pt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(work)}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#ECEAE5] border border-[#D5D3CD] px-4 py-2 text-sm font-semibold text-[#202124] hover:bg-[#E2DFD8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
                    >
                      <Pencil className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{L("แก้ไข", "Edit")}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopy(work)}
                      className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
                        isCopied
                          ? 'bg-[#1E6B45] text-white border-[#1E6B45]'
                          : 'bg-[#ECEAE5] text-[#202124] border-[#D5D3CD] hover:bg-[#E2DFD8]'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{L("คัดลอกแล้ว", "Copied")}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{L("คัดลอก", "Copy")}</span>
                        </>
                      )}
                    </button>

                    <div className="ml-auto flex flex-wrap items-center gap-2">
                      {isConfirmingDelete ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(work.id)}
                            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#C93632] border border-[#202124] px-4 py-2 text-sm font-bold text-white hover:bg-[#b02d2a] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
                          >
                            <span>{L("ยืนยันลบ", "Confirm delete")}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#ECEAE5] border border-[#D5D3CD] px-3.5 py-2 text-sm font-semibold text-[#202124] hover:bg-[#E2DFD8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
                          >
                            {L("ยกเลิก", "Cancel")}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(work.id)}
                          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-[#C93632]/45 px-4 py-2 text-sm font-semibold text-[#B3261E] hover:bg-[#C93632]/10 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
                        >
                          <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{L("ลบ", "Delete")}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
