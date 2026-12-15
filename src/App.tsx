/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BellRing, Clock, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PlayView } from './components/PlayView';
import { formatClock } from './components/TimerControl';
import { WorksView } from './components/WorksView';
import type { DeckKey } from './data/cards';
import type { DrawnCards, FlipCounters, LockedState, PageTab, SavedLogline } from './types';
import { createDeckBag, drawFromBag, type DeckBags } from './utils/deck';
import { playTimeUpChime, prepareTimerAudio } from './utils/sound';
import { formatThaiDateBE, loadSavedWorks, saveWorksToStorage } from './utils/storage';

function createInitialGame() {
  const whenBag = createDeckBag('when');
  const mustBag = createDeckBag('must');
  const butBag = createDeckBag('but');
  const genreBag = createDeckBag('genre');

  const whenDraw = drawFromBag('when', whenBag);
  const mustDraw = drawFromBag('must', mustBag);
  const butDraw = drawFromBag('but', butBag);

  const bags: DeckBags = {
    when: whenDraw.nextBag,
    must: mustDraw.nextBag,
    but: butDraw.nextBag,
    genre: genreBag,
  };

  const cards: DrawnCards = {
    when: whenDraw.card,
    must: mustDraw.card,
    but: butDraw.card,
    genre: null,
  };

  return { bags, cards };
}

export default function App() {
  const initialRef = useRef<ReturnType<typeof createInitialGame> | null>(null);
  if (!initialRef.current) {
    initialRef.current = createInitialGame();
  }

  const bagsRef = useRef<DeckBags>(initialRef.current.bags);

  const [activeTab, setActiveTab] = useState<PageTab>('play');
  const [cards, setCards] = useState<DrawnCards>(initialRef.current.cards);
  const [includeGenre, setIncludeGenre] = useState(false);

  const [locks, setLocks] = useState<LockedState>({
    when: false,
    must: false,
    but: false,
    genre: false,
  });

  const [flipCounters, setFlipCounters] = useState<FlipCounters>({
    when: 0,
    must: 0,
    but: 0,
    genre: 0,
  });

  const [loglineText, setLoglineText] = useState('');
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(
    null
  );

  // Timer state
  const [durationMinutes, setDurationMinutes] = useState<3 | 5>(3);
  const [secondsLeft, setSecondsLeft] = useState<number>(180);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const [isTimerOutOfView, setIsTimerOutOfView] = useState(false);

  const isTimerActive =
    isTimerRunning || isTimeUp || secondsLeft < durationMinutes * 60;
  const showMobileHeaderTimer =
    activeTab === 'play' && isTimerActive && isTimerOutOfView;

  // Saved works state
  const [initialStorage] = useState(() => loadSavedWorks());
  const [works, setWorks] = useState<SavedLogline[]>(initialStorage.works);
  const [storageAvailable, setStorageAvailable] = useState<boolean>(initialStorage.available);

  useEffect(() => {
    if (!isTimerRunning) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(intervalId);
          setIsTimerRunning(false);
          setIsTimeUp(true);
          playTimeUpChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isTimerRunning]);

  const handleDrawAll = () => {
    setFeedback(null);
    const nextCards = { ...cards };
    const nextFlips = { ...flipCounters };

    const activeDecks: DeckKey[] = includeGenre
      ? ['when', 'must', 'but', 'genre']
      : ['when', 'must', 'but'];

    for (const key of activeDecks) {
      if (!locks[key]) {
        const result = drawFromBag(key, bagsRef.current[key], cards[key]);
        bagsRef.current[key] = result.nextBag;
        nextCards[key] = result.card;
        nextFlips[key] += 1;
      }
    }

    setCards(nextCards);
    setFlipCounters(nextFlips);
  };

  const handleRedrawSingle = (deckKey: DeckKey) => {
    if (locks[deckKey]) {
      return;
    }
    setFeedback(null);

    const result = drawFromBag(deckKey, bagsRef.current[deckKey], cards[deckKey]);
    bagsRef.current[deckKey] = result.nextBag;

    setCards((prev) => ({
      ...prev,
      [deckKey]: result.card,
    }));
    setFlipCounters((prev) => ({
      ...prev,
      [deckKey]: prev[deckKey] + 1,
    }));
  };

  const handleToggleLock = (deckKey: DeckKey) => {
    setLocks((prev) => ({
      ...prev,
      [deckKey]: !prev[deckKey],
    }));
  };

  const handleToggleGenre = () => {
    setFeedback(null);
    if (!includeGenre) {
      const result = drawFromBag('genre', bagsRef.current.genre, cards.genre);
      bagsRef.current.genre = result.nextBag;
      setCards((prev) => ({
        ...prev,
        genre: result.card,
      }));
      setFlipCounters((prev) => ({
        ...prev,
        genre: prev.genre + 1,
      }));
      setIncludeGenre(true);
    } else {
      setIncludeGenre(false);
      setLocks((prev) => ({ ...prev, genre: false }));
      setCards((prev) => ({ ...prev, genre: null }));
    }
  };

  const handleLoglineChange = (text: string) => {
    setLoglineText(text);
    if (feedback) {
      setFeedback(null);
    }
  };

  const handleToggleChecklist = (id: string) => {
    setChecklist((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleSelectDuration = (minutes: 3 | 5) => {
    setDurationMinutes(minutes);
    setSecondsLeft(minutes * 60);
    setIsTimerRunning(false);
    setIsTimeUp(false);
  };

  const handleStartTimer = () => {
    if (secondsLeft <= 0) {
      return;
    }
    prepareTimerAudio();
    setIsTimeUp(false);
    setIsTimerRunning(true);
  };

  const handlePauseTimer = () => {
    setIsTimerRunning(false);
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setIsTimeUp(false);
    setSecondsLeft(durationMinutes * 60);
  };

  const handleSaveLogline = () => {
    const trimmed = loglineText.trim();
    if (!trimmed) {
      setFeedback({
        type: 'error',
        message: 'ลองเขียน Logline ก่อนนะ',
      });
      return;
    }

    const now = new Date();
    const newEntry: SavedLogline = {
      id: `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
      text: trimmed,
      cards: {
        when: cards.when,
        must: cards.must,
        but: cards.but,
        genre: includeGenre ? cards.genre : null,
      },
      dateBE: formatThaiDateBE(now),
      createdAtIso: now.toISOString(),
    };

    const nextWorks = [newEntry, ...works];
    const saved = saveWorksToStorage(nextWorks);
    if (!saved) {
      setStorageAvailable(false);
      setFeedback({
        type: 'error',
        message: 'ไม่สามารถบันทึกได้ เบราว์เซอร์อาจปิดการใช้งาน localStorage',
      });
      return;
    }

    setStorageAvailable(true);
    setWorks(nextWorks);
    setLoglineText('');
    setChecklist({});
    setFeedback({
      type: 'success',
      message: 'บันทึกผลงานเรียบร้อยแล้ว',
    });
  };

  const handleUpdateWork = (id: string, nextText: string): boolean => {
    const nextWorks = works.map((item) =>
      item.id === id ? { ...item, text: nextText } : item
    );
    const saved = saveWorksToStorage(nextWorks);
    if (!saved) {
      setStorageAvailable(false);
      return false;
    }
    setStorageAvailable(true);
    setWorks(nextWorks);
    return true;
  };

  const handleDeleteWork = (id: string): boolean => {
    const nextWorks = works.filter((item) => item.id !== id);
    const saved = saveWorksToStorage(nextWorks);
    if (!saved) {
      setStorageAvailable(false);
      return false;
    }
    setStorageAvailable(true);
    setWorks(nextWorks);
    return true;
  };

  return (
    <div className="min-h-screen bg-[#171817] text-[#FAF5E9] flex flex-col">
      {/* Sticky Single-Row Top Header */}
      <header className="sticky top-0 z-30 bg-[#171817]/95 backdrop-blur-sm border-b border-[#FAF5E9]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand title (always shown on >= 640px, and on mobile when mini timer is inactive) */}
          <span
            className={`text-lg sm:text-xl font-bold tracking-tight text-[#FAF5E9] whitespace-nowrap shrink-0 ${
              showMobileHeaderTimer ? 'hidden sm:inline' : 'inline'
            }`}
          >
            สุ่มการ์ด Logline
          </span>

          {/* Mobile Header Mini Timer (< 640px only, replaces title temporarily without changing header height) */}
          {showMobileHeaderTimer && (
            <div
              role="region"
              aria-label="ตัวจับเวลาในแถบหัวเรื่อง"
              className="flex sm:hidden items-center gap-1.5 min-w-0 shrink-0"
            >
              {isTimeUp ? (
                <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#ED8C79] whitespace-nowrap">
                  <BellRing className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>หมดเวลา</span>
                </div>
              ) : (
                <>
                  <div className="inline-flex items-center gap-1 text-base font-bold tabular-nums whitespace-nowrap">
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
                      onClick={handlePauseTimer}
                      aria-label="หยุดจับเวลา"
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#FAF5E9]/15 text-[#FAF5E9] active:bg-[#FAF5E9]/25 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#E8C675]"
                    >
                      <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={handleStartTimer}
                      aria-label="เริ่มต่อ"
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#75C9B8] text-[#171817] active:bg-[#86d3c3] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#E8C675]"
                    >
                      <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          <nav aria-label="เมนูหลัก" className="flex items-center gap-1 sm:gap-1.5 rounded-xl bg-[#222321] p-1 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('play')}
              aria-current={activeTab === 'play' ? 'page' : undefined}
              className={`min-h-[38px] sm:min-h-[40px] px-3 sm:px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E8C675] ${
                activeTab === 'play'
                  ? 'bg-[#E8C675] text-[#171817]'
                  : 'text-[#FAF5E9]/80 hover:text-[#FAF5E9]'
              }`}
            >
              เล่น
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('works')}
              aria-current={activeTab === 'works' ? 'page' : undefined}
              className={`min-h-[38px] sm:min-h-[40px] px-3 sm:px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-2 focus-visible:outline-[#E8C675] ${
                activeTab === 'works'
                  ? 'bg-[#E8C675] text-[#171817]'
                  : 'text-[#FAF5E9]/80 hover:text-[#FAF5E9]'
              }`}
            >
              {works.length > 0 ? `ผลงานของฉัน (${works.length})` : 'ผลงานของฉัน'}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
        {activeTab === 'play' ? (
          <PlayView
            cards={cards}
            locks={locks}
            flipCounters={flipCounters}
            includeGenre={includeGenre}
            loglineText={loglineText}
            checklist={checklist}
            durationMinutes={durationMinutes}
            secondsLeft={secondsLeft}
            isTimerRunning={isTimerRunning}
            isTimeUp={isTimeUp}
            feedback={feedback}
            onDrawAll={handleDrawAll}
            onRedrawSingle={handleRedrawSingle}
            onToggleLock={handleToggleLock}
            onToggleGenre={handleToggleGenre}
            onLoglineChange={handleLoglineChange}
            onToggleChecklist={handleToggleChecklist}
            onSelectDuration={handleSelectDuration}
            onStartTimer={handleStartTimer}
            onPauseTimer={handlePauseTimer}
            onResetTimer={handleResetTimer}
            onSaveLogline={handleSaveLogline}
            onGoToWorks={() => setActiveTab('works')}
            onTimerOutOfViewChange={setIsTimerOutOfView}
          />
        ) : (
          <WorksView
            works={works}
            storageAvailable={storageAvailable}
            onUpdateWork={handleUpdateWork}
            onDeleteWork={handleDeleteWork}
            onGoToPlay={() => setActiveTab('play')}
          />
        )}
      </main>
    </div>
  );
}
