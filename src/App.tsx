/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BellRing, Pause, Play, Timer } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import budcLogo from './assets/budc-logo.png';
import c4Building from './assets/c4-building.webp';
import { C4Pattern } from './components/C4Pattern';
import { PlayView } from './components/PlayView';
import { formatClock, getTimerColor } from './components/TimerControl';
import { WorksView } from './components/WorksView';
import type { DeckKey } from './data/cards';
import type {
  CardMode,
  DrawnCards,
  FlipCounters,
  LockedState,
  PageTab,
  SavedLogline,
  TimerOption,
} from './types';
import { createDeckBag, drawFromBag, parsePromptCode, type DeckBags } from './utils/deck';
import { playTimeUpChime, prepareTimerAudio } from './utils/sound';
import { formatThaiDateBE, loadSavedWorks, saveWorksToStorage } from './utils/storage';

function createInitialGame() {
  const mode: CardMode = 'free';

  let urlCode: string | null = null;
  try {
    urlCode = new URLSearchParams(window.location.search).get('c');
  } catch {
    urlCode = null;
  }

  const parsedFromUrl = urlCode ? parsePromptCode(urlCode) : null;

  if (parsedFromUrl) {
    const { cards, includeGenre } = parsedFromUrl;
    const bags: DeckBags = {
      when: createDeckBag('when', mode, cards.when),
      must: createDeckBag('must', mode, cards.must),
      but: createDeckBag('but', mode, cards.but),
      genre: createDeckBag('genre', mode, cards.genre),
    };
    return { bags, cards, includeGenre };
  }

  const whenBag = createDeckBag('when', mode);
  const mustBag = createDeckBag('must', mode);
  const butBag = createDeckBag('but', mode);
  const genreBag = createDeckBag('genre', mode);

  const whenDraw = drawFromBag('when', whenBag, mode);
  const mustDraw = drawFromBag('must', mustBag, mode);
  const butDraw = drawFromBag('but', butBag, mode);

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

  return { bags, cards, includeGenre: false };
}

export default function App() {
  const initialRef = useRef<ReturnType<typeof createInitialGame> | null>(null);
  if (!initialRef.current) {
    initialRef.current = createInitialGame();
  }

  const bagsRef = useRef<DeckBags>(initialRef.current.bags);

  const [activeTab, setActiveTab] = useState<PageTab>('play');
  const [cards, setCards] = useState<DrawnCards>(initialRef.current.cards);
  const [includeGenre, setIncludeGenre] = useState<boolean>(
    initialRef.current.includeGenre
  );
  const [cardMode, setCardMode] = useState<CardMode>('free');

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
  const [timerOption, setTimerOption] = useState<TimerOption>(3);
  const [secondsLeft, setSecondsLeft] = useState<number>(180);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const [isTimerOutOfView, setIsTimerOutOfView] = useState(false);

  const isTimerActive =
    timerOption !== 'none' &&
    (isTimerRunning || isTimeUp || secondsLeft < timerOption * 60);
  const showMobileHeaderTimer =
    activeTab === 'play' && isTimerActive && isTimerOutOfView;
  const mobileTimerColor = getTimerColor(secondsLeft, isTimeUp, timerOption);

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

  const handleSelectCardMode = (nextMode: CardMode) => {
    if (nextMode === cardMode) {
      return;
    }
    setCardMode(nextMode);
    bagsRef.current = {
      when: createDeckBag('when', nextMode, cards.when),
      must: createDeckBag('must', nextMode, cards.must),
      but: createDeckBag('but', nextMode, cards.but),
      genre: createDeckBag('genre', nextMode, cards.genre),
    };
  };

  const handleDrawAll = () => {
    setFeedback(null);
    const nextCards = { ...cards };
    const nextFlips = { ...flipCounters };

    const activeDecks: DeckKey[] = includeGenre
      ? ['when', 'must', 'but', 'genre']
      : ['when', 'must', 'but'];

    for (const key of activeDecks) {
      if (!locks[key]) {
        const result = drawFromBag(key, bagsRef.current[key], cardMode, cards[key]);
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

    const result = drawFromBag(deckKey, bagsRef.current[deckKey], cardMode, cards[deckKey]);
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
      const result = drawFromBag('genre', bagsRef.current.genre, cardMode, cards.genre);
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

  const handleApplyPromptCode = (rawCode: string): string | null => {
    const parsed = parsePromptCode(rawCode);
    if (!parsed) {
      return 'ไม่พบรหัสนี้ ลองเช็กตัวเลขอีกครั้ง';
    }

    setFeedback(null);
    setCards(parsed.cards);
    setIncludeGenre(parsed.includeGenre);
    setLocks({
      when: false,
      must: false,
      but: false,
      genre: false,
    });
    setFlipCounters((prev) => ({
      when: prev.when + 1,
      must: prev.must + 1,
      but: prev.but + 1,
      genre: parsed.includeGenre ? prev.genre + 1 : prev.genre,
    }));

    return null;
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

  const handleSelectTimerOption = (option: TimerOption) => {
    setTimerOption(option);
    setIsTimerRunning(false);
    setIsTimeUp(false);
    setSecondsLeft(option === 'none' ? 0 : option * 60);
  };

  const handleStartTimer = () => {
    if (timerOption === 'none' || secondsLeft <= 0) {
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
    if (timerOption === 'none') {
      return;
    }
    setIsTimerRunning(false);
    setIsTimeUp(false);
    setSecondsLeft(timerOption * 60);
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
    <div className="min-h-screen bg-[#F5F3EE] text-[#202124] flex flex-col">
      {/* A) Sticky Top Bar (56px mobile / 64px from 640px up) */}
      <header className="sticky top-0 z-30 bg-[#F5F3EE] border-b border-[#D5D3CD]">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <img
              src={budcLogo}
              alt="BUDC"
              width={256}
              height={256}
              className={`w-9 h-9 sm:w-11 sm:h-11 aspect-square shrink-0 object-contain rounded-md ${
                showMobileHeaderTimer ? 'hidden min-[410px]:block sm:block' : 'block'
              }`}
            />

            {/* Small brand label (replaced on mobile when mini timer appears) */}
            <div
              className={`min-w-0 ${
                showMobileHeaderTimer ? 'hidden sm:block' : 'block'
              }`}
            >
              <span className="inline min-[400px]:hidden text-[12px] font-semibold tracking-wider text-[#202124] whitespace-nowrap">
                LOGLINE CARDS
              </span>
              <span className="hidden min-[400px]:inline text-[13px] sm:text-sm font-semibold tracking-wide text-[#202124] whitespace-nowrap">
                LOGLINE CARDS by BUDC
              </span>
            </div>

            {/* Mobile Header Mini Timer (< 640px only, replaces small label temporarily without changing header height) */}
            {showMobileHeaderTimer && (
              <div
                role="region"
                aria-label="ตัวจับเวลาในแถบหัวเรื่อง"
                className="flex sm:hidden items-center gap-1 min-w-0 shrink-0"
              >
                {isTimeUp ? (
                  <div
                    className="inline-flex items-center gap-1 text-sm font-bold whitespace-nowrap"
                    style={{ color: '#C93632' }}
                  >
                    <BellRing className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>หมดเวลา</span>
                  </div>
                ) : (
                  <>
                    <div
                      className="inline-flex items-center gap-1 text-base font-bold tabular-nums whitespace-nowrap"
                      style={{ color: mobileTimerColor }}
                    >
                      <Timer className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{formatClock(secondsLeft)}</span>
                    </div>

                    {isTimerRunning ? (
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={handlePauseTimer}
                        aria-label="หยุดจับเวลา"
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#ECEAE5] border border-[#D5D3CD] text-[#202124] active:bg-[#E2DFD8] transition-colors shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
                      >
                        <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={handleStartTimer}
                        aria-label="เริ่มต่อ"
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#2466A5] border border-[#202124] text-white active:bg-[#1e578e] transition-colors shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
                      >
                        <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          <nav
            aria-label="เมนูหลัก"
            className="flex items-center gap-1 sm:gap-1.5 rounded-xl bg-[#ECEAE5] border border-[#D5D3CD] p-0.5 sm:p-1 shrink-0"
          >
            <button
              type="button"
              onClick={() => setActiveTab('play')}
              aria-current={activeTab === 'play' ? 'page' : undefined}
              className={`min-h-[44px] px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
                activeTab === 'play'
                  ? 'bg-[#202124] text-white'
                  : 'text-[#202124] hover:bg-white'
              }`}
            >
              เล่น
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('works')}
              aria-current={activeTab === 'works' ? 'page' : undefined}
              className={`min-h-[44px] px-2.5 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
                activeTab === 'works'
                  ? 'bg-[#202124] text-white'
                  : 'text-[#202124] hover:bg-white'
              }`}
            >
              {works.length > 0 ? `ผลงานของฉัน (${works.length})` : 'ผลงานของฉัน'}
            </button>
          </nav>
        </div>
      </header>

      {/* B) Non-sticky Title Band (Play page only, max 72px mobile / 104px desktop) */}
      {activeTab === 'play' && (
        <section
          aria-label="หัวเรื่อง"
          className="bg-[#F5F3EE] border-b border-[#D5D3CD]"
        >
          <div className="max-w-[1360px] mx-auto px-3 sm:px-6 py-3.5 md:py-4 max-h-[72px] md:max-h-[104px] flex items-center justify-between gap-4 overflow-hidden">
            <h1 className="text-[22px] sm:text-[30px] md:text-[36px] lg:text-[42px] font-bold leading-[1.4] text-[#202124] whitespace-nowrap">
              <span>สุ่มไอเดีย </span>
              <span className="inline-block text-[#2466A5]">
                ปั้นให้เป็นเรื่อง
                <span
                  aria-hidden="true"
                  className="block h-[3px] md:h-1 w-14 md:w-24 bg-[#D6A315] mt-0.5"
                />
              </span>
            </h1>

            <C4Pattern className="hidden md:block w-52 lg:w-64 h-14 lg:h-16 shrink-0" />
          </div>
        </section>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1360px] mx-auto px-3 sm:px-6 pt-3 sm:pt-6 pb-10">
        {activeTab === 'play' ? (
          <PlayView
            cards={cards}
            locks={locks}
            flipCounters={flipCounters}
            includeGenre={includeGenre}
            cardMode={cardMode}
            loglineText={loglineText}
            checklist={checklist}
            timerOption={timerOption}
            secondsLeft={secondsLeft}
            isTimerRunning={isTimerRunning}
            isTimeUp={isTimeUp}
            feedback={feedback}
            onDrawAll={handleDrawAll}
            onRedrawSingle={handleRedrawSingle}
            onToggleLock={handleToggleLock}
            onToggleGenre={handleToggleGenre}
            onSelectCardMode={handleSelectCardMode}
            onApplyPromptCode={handleApplyPromptCode}
            onLoglineChange={handleLoglineChange}
            onToggleChecklist={handleToggleChecklist}
            onSelectTimerOption={handleSelectTimerOption}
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

      {/* Building Photo Footer */}
      <footer className="w-full border-t border-[#D5D3CD] bg-[#ECEAE5] pb-[env(safe-area-inset-bottom)]">
        <img
          src={c4Building}
          alt="อาคาร C4 คณะดิจิทัลมีเดียและศิลปะภาพยนตร์"
          width={1140}
          height={400}
          loading="lazy"
          className="block w-full h-[96px] md:h-[120px] object-cover object-center"
        />
      </footer>
    </div>
  );
}
