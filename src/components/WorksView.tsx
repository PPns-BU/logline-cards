import { AlertCircle, Check, Copy, Pencil, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { DECK_META } from '../data/cards';
import type { SavedLogline } from '../types';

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
      setEditError('ลองเขียน Logline ก่อนนะ');
      return;
    }
    const ok = onUpdateWork(id, editDraft.trim());
    if (!ok) {
      setEditError('ไม่สามารถบันทึกการแก้ไขได้ เบราว์เซอร์อาจปิดการใช้งาน localStorage');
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
      setActionError('ไม่สามารถคัดลอกข้อความได้ กรุณาเลือกข้อความเพื่อคัดลอกด้วยตัวเอง');
    }
  };

  const handleConfirmDelete = (id: string) => {
    setActionError(null);
    const ok = onDeleteWork(id);
    if (!ok) {
      setActionError('ไม่สามารถลบข้อมูลใน localStorage ได้');
    }
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#FAF5E9]">
            ผลงานของฉัน
          </h1>
          <p className="text-sm text-[#FAF5E9]/70 mt-1">
            รวม Logline ที่บันทึกไว้ในอุปกรณ์นี้ ({works.length} เรื่อง)
          </p>
        </div>
      </div>

      {!storageAvailable && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl bg-[#ED8C79]/15 border border-[#ED8C79]/45 px-4 py-3 text-sm font-medium text-[#ED8C79]"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            เบราว์เซอร์ไม่สามารถเข้าถึง localStorage ได้ จึงไม่สามารถบันทึกหรือเก็บผลงานถาวรได้
          </span>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl bg-[#ED8C79]/15 border border-[#ED8C79]/45 px-4 py-3 text-sm font-medium text-[#ED8C79]"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{actionError}</span>
        </div>
      )}

      {works.length === 0 ? (
        <div className="rounded-2xl bg-[#222321] border border-[#FAF5E9]/12 px-6 py-12 text-center space-y-4">
          <p className="text-base sm:text-lg font-semibold text-[#FAF5E9]">
            ยังไม่มี Logline ที่บันทึกไว้
          </p>
          <p className="text-sm text-[#FAF5E9]/70 max-w-md mx-auto">
            ลองกลับไปสุ่มการ์ดและเขียนเรื่องสั้น ๆ ด้วยคำของตัวเองดูนะ
          </p>
          <div>
            <button
              type="button"
              onClick={onGoToPlay}
              className="min-h-[48px] inline-flex items-center justify-center rounded-2xl bg-[#E8C675] px-6 py-3 text-base font-bold text-[#171817] hover:bg-[#edd08a] transition-colors whitespace-nowrap"
            >
              ไปหน้าเล่นเพื่อเริ่มเขียน
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {works.map((work) => {
            const isEditing = editingId === work.id;
            const isConfirmingDelete = confirmDeleteId === work.id;
            const isCopied = copiedId === work.id;

            return (
              <article
                key={work.id}
                className="rounded-2xl bg-[#222321] border border-[#FAF5E9]/12 p-4 sm:p-5 space-y-4"
              >
                {/* Metadata (Unboxed text) */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#FAF5E9]/65">
                  <span className="tabular-nums">{work.dateBE}</span>
                  <span className="tabular-nums">
                    {(isEditing ? editDraft : work.text).length} ตัวอักษร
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
                      aria-label="แก้ไขข้อความ Logline"
                      className="w-full rounded-xl bg-[#171817] border border-[#E8C675]/60 px-4 py-3 text-base leading-relaxed text-[#FAF5E9] focus:outline-none focus:ring-2 focus:ring-[#E8C675]/40 resize-y"
                    />
                    {editError && (
                      <p role="alert" className="text-sm font-medium text-[#ED8C79]">
                        {editError}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(work.id)}
                        className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#E8C675] px-4 py-2 text-sm font-bold text-[#171817] hover:bg-[#edd08a] transition-colors whitespace-nowrap"
                      >
                        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>บันทึกการแก้ไข</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FAF5E9]/10 px-4 py-2 text-sm font-semibold text-[#FAF5E9] hover:bg-[#FAF5E9]/20 transition-colors whitespace-nowrap"
                      >
                        <X className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>ยกเลิก</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-base sm:text-lg font-medium leading-relaxed text-[#FAF5E9] whitespace-pre-wrap">
                    {work.text}
                  </p>
                )}

                {/* Cards Used Summary */}
                <div className="border-t border-[#FAF5E9]/10 pt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs sm:text-sm">
                  <div className="flex items-start gap-2 text-[#FAF5E9]/85">
                    <span
                      className="w-2.5 h-2.5 rounded-xs mt-1.5 shrink-0"
                      style={{ backgroundColor: DECK_META.when.color }}
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="font-semibold text-[#FAF5E9]">เมื่อ:</strong>{' '}
                      {work.cards.when}
                    </span>
                  </div>

                  <div className="flex items-start gap-2 text-[#FAF5E9]/85">
                    <span
                      className="w-2.5 h-2.5 rounded-xs mt-1.5 shrink-0"
                      style={{ backgroundColor: DECK_META.must.color }}
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="font-semibold text-[#FAF5E9]">ต้อง:</strong>{' '}
                      {work.cards.must}
                    </span>
                  </div>

                  <div className="flex items-start gap-2 text-[#FAF5E9]/85">
                    <span
                      className="w-2.5 h-2.5 rounded-xs mt-1.5 shrink-0"
                      style={{ backgroundColor: DECK_META.but.color }}
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="font-semibold text-[#FAF5E9]">แต่:</strong>{' '}
                      {work.cards.but}
                    </span>
                  </div>

                  {work.cards.genre && (
                    <div className="flex items-start gap-2 text-[#FAF5E9]/85">
                      <span
                        className="w-2.5 h-2.5 rounded-xs mt-1.5 shrink-0"
                        style={{ backgroundColor: DECK_META.genre.color }}
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-[#FAF5E9]">แนวเรื่อง:</strong>{' '}
                        {work.cards.genre}
                      </span>
                    </div>
                  )}
                </div>

                {/* Actions Row */}
                {!isEditing && (
                  <div className="border-t border-[#FAF5E9]/10 pt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(work)}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FAF5E9]/10 px-4 py-2 text-sm font-semibold text-[#FAF5E9] hover:bg-[#FAF5E9]/18 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Pencil className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>แก้ไข</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopy(work)}
                      className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isCopied
                          ? 'bg-[#75C9B8] text-[#171817]'
                          : 'bg-[#FAF5E9]/10 text-[#FAF5E9] hover:bg-[#FAF5E9]/18'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>คัดลอกแล้ว</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>คัดลอก</span>
                        </>
                      )}
                    </button>

                    <div className="ml-auto flex items-center gap-2">
                      {isConfirmingDelete ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(work.id)}
                            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#ED8C79] px-4 py-2 text-sm font-bold text-[#171817] hover:bg-[#f19f8f] transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>ยืนยันลบ</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#FAF5E9]/10 px-3.5 py-2 text-sm font-semibold text-[#FAF5E9] hover:bg-[#FAF5E9]/18 transition-colors whitespace-nowrap shrink-0"
                          >
                            ยกเลิก
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(work.id)}
                          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#ED8C79]/15 px-4 py-2 text-sm font-semibold text-[#ED8C79] hover:bg-[#ED8C79]/25 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>ลบ</span>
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
