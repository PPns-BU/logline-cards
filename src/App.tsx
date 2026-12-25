/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BellRing, Pause, Play, Timer } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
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
import { useLang } from './i18n';
import { LangSwitch } from './components/LangSwitch';

const HELP_SEEN_STORAGE_KEY = 'logline_card_game_help_seen_v1';

function readHelpSeen(): boolean {
  try {
    return window.localStorage.getItem(HELP_SEEN_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeHelpSeen(): void {
  try {
    window.localStorage.setItem(HELP_SEEN_STORAGE_KEY, '1');
  } catch {
    // Ignore storage write errors
  }
}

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
    return { bags, cards, includeGenre, openedWithValidCode: true };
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

  return { bags, cards, includeGenre: false, openedWithValidCode: false };
}

export default function App() {
  const { L } = useLang();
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

  // HowToPlay collapsible state
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(
    () => !initialRef.current!.openedWithValidCode && !readHelpSeen()
  );

  // Header overflow measurement refs & state
  const headerRowRef = useRef<HTMLDivElement | null>(null);
  const headerLogoRef = useRef<HTMLImageElement | null>(null);
  const headerNavRef = useRef<HTMLElement | null>(null);
  const headerBrandRef = useRef<HTMLSpanElement | null>(null);
  const [showBrandLabel, setShowBrandLabel] = useState(true);
  const [canFitMobileHeaderTimer, setCanFitMobileHeaderTimer] = useState(true);
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 640
  );

  // Saved works state
  const [initialStorage] = useState(() => loadSavedWorks());
  const [works, setWorks] = useState<SavedLogline[]>(initialStorage.works);
  const [storageAvailable, setStorageAvailable] = useState<boolean>(initialStorage.available);

  useLayoutEffect(() => {
    const updateHeaderFit = () => {
      const row = headerRowRef.current;
      const logo = headerLogoRef.current;
      const nav = headerNavRef.current;
      if (!row || !logo || !nav) {
        return;
      }

      const mobile = window.innerWidth < 640;
      setIsMobileViewport(mobile);

      const rowStyle = window.getComputedStyle(row);
      const padLeft = parseFloat(rowStyle.paddingLeft) || 0;
      const padRight = parseFloat(rowStyle.paddingRight) || 0;
      const innerWidth = row.clientWidth - padLeft - padRight;
      const remaining = innerWidth - logo.offsetWidth - nav.offsetWidth - 16;

      const brandWidth = headerBrandRef.current?.scrollWidth ?? 160;
      setShowBrandLabel(remaining >= brandWidth + 6);
      setCanFitMobileHeaderTimer(remaining >= 88);
    };

    updateHeaderFit();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateHeaderFit);
      if (headerRowRef.current) observer.observe(headerRowRef.current);
      if (headerNavRef.current) observer.observe(headerNavRef.current);
      if (headerBrandRef.current) observer.observe(headerBrandRef.current);
    }
    window.addEventListener('resize', updateHeaderFit);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateHeaderFit);
    };
  }, [works.length, activeTab, showMobileHeaderTimer]);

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
      return L("ไม่พบรหัสนี้ ลองเช็กตัวเลขอีกครั้ง", "Code not found. Check the numbers and try again.");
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

  const handleToggleHelp = () => {
    setIsHelpOpen((prev) => {
      const next = !prev;
      if (!next) {
        writeHelpSeen();
      }
      return next;
    });
  };

  const handleCloseHelp = () => {
    setIsHelpOpen(false);
    writeHelpSeen();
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
        message: L("ลองเขียน Logline ก่อนนะ", "Write a logline first."),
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
        message: L("ไม่สามารถบันทึกได้ เบราว์เซอร์อาจปิดการใช้งาน localStorage", "Couldn't save. Your browser may have storage turned off."),
      });
      return;
    }

    setStorageAvailable(true);
    setWorks(nextWorks);
    setLoglineText('');
    setChecklist({});
    setFeedback({
      type: 'success',
      message: L("บันทึกผลงานเรียบร้อยแล้ว", "Saved to My work."),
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
        <div
          ref={headerRowRef}
          className="max-w-[1360px] mx-auto px-[8px] sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-[6px] sm:gap-4"
        >
          <div className="relative flex items-center gap-[6px] sm:gap-3 min-w-0 flex-1 overflow-hidden">
            <img
              ref={headerLogoRef}
              src={budcLogo}
              alt="BUDC"
              width={256}
              height={256}
              className="w-[34px] h-[34px] min-[360px]:w-[36px] min-[360px]:h-[36px] sm:w-[44px] sm:h-[44px] aspect-square shrink-0 object-contain rounded-md block"
            />

            {/* Brand label: automatically hides before it can ever touch the tabs */}
            <span
              ref={headerBrandRef}
              aria-hidden={!showBrandLabel || (showMobileHeaderTimer && isMobileViewport)}
              className={
                showBrandLabel && !(showMobileHeaderTimer && isMobileViewport)
                  ? 'text-[12px] sm:text-sm font-semibold tracking-wide text-[#202124] whitespace-nowrap'
                  : 'invisible pointer-events-none absolute left-0 top-0 text-[12px] sm:text-sm font-semibold tracking-wide whitespace-nowrap'
              }
            >
              <span className="inline min-[400px]:hidden">LOGLINE CARDS</span>
              <span className="hidden min-[400px]:inline">LOGLINE CARDS by BUDC</span>
            </span>

            {/* Mobile Header Mini Timer (< 640px only, shown only if room fits cleanly beside logo + nav) */}
            {showMobileHeaderTimer && canFitMobileHeaderTimer && (
              <div
                role="region"
                aria-label={L("ตัวจับเวลาในแถบหัวเรื่อง", "Header timer")}
                className="flex sm:hidden items-center gap-1 min-w-0 shrink-0"
              >
                {isTimeUp ? (
                  <div
                    className="inline-flex items-center gap-1 text-sm font-bold whitespace-nowrap"
                    style={{ color: '#C93632' }}
                  >
                    <BellRing className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{L("หมดเวลา", "Time's up")}</span>
                  </div>
                ) : (
                  <>
                    <div
                      className="inline-flex items-center gap-1 text-sm min-[380px]:text-base font-bold tabular-nums whitespace-nowrap"
                      style={{ color: mobileTimerColor }}
                    >
                      <Timer className="hidden min-[380px]:block w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{formatClock(secondsLeft)}</span>
                    </div>

                    {isTimerRunning ? (
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={handlePauseTimer}
                        aria-label={L("หยุดจับเวลา", "Pause timer")}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#ECEAE5] border border-[#D5D3CD] text-[#202124] active:bg-[#E2DFD8] transition-colors shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5]"
                      >
                        <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={handleStartTimer}
                        aria-label={L("เริ่มต่อ", "Resume")}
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
            ref={headerNavRef}
            aria-label={L("เมนูหลัก", "Main menu")}
            className="flex items-center gap-[4px] sm:gap-1.5 rounded-xl bg-[#ECEAE5] border border-[#D5D3CD] p-[2px] sm:p-1 shrink-0"
          >
            <button
              type="button"
              onClick={() => setActiveTab('play')}
              aria-current={activeTab === 'play' ? 'page' : undefined}
              className={`min-h-[44px] min-w-[44px] px-[8px] sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
                activeTab === 'play'
                  ? 'bg-[#202124] text-white'
                  : 'text-[#202124] hover:bg-white'
              }`}
            >
              {L("เล่น", "Play")}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('works')}
              aria-current={activeTab === 'works' ? 'page' : undefined}
              className={`min-h-[44px] min-w-[44px] px-[8px] sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#2466A5] ${
                activeTab === 'works'
                  ? 'bg-[#202124] text-white'
                  : 'text-[#202124] hover:bg-white'
              }`}
            >
              {works.length > 0 ? `${L('ผลงานของฉัน', 'My work')} (${works.length})` : L('ผลงานของฉัน', 'My work')}
            </button>
          </nav>
        </div>
      </header>

      {/* B) Non-sticky Title Band (Play page only, max 72px mobile / 104px desktop) */}
      {activeTab === 'play' && (
        <section
          aria-label={L("หัวเรื่อง", "Title")}
          className="bg-[#F5F3EE] border-b border-[#D5D3CD]"
        >
          <div className="max-w-[1360px] mx-auto px-3 sm:px-6 py-3.5 md:py-4 max-h-[72px] md:max-h-[104px] flex items-center justify-between gap-4 overflow-hidden">
            <h1 className="text-[22px] sm:text-[30px] md:text-[36px] lg:text-[42px] font-bold leading-[1.4] text-[#202124] whitespace-nowrap">
              <span>{L('สุ่มไอเดีย ', 'Draw ideas, ')}</span>
              <span className="inline-block text-[#2466A5]">
                {L('ปั้นให้เป็นเรื่อง', 'shape a story')}
                <span
                  aria-hidden="true"
                  className="block h-[3px] md:h-1 w-14 md:w-24 bg-[#D6A315] mt-0.5"
                />
              </span>
            </h1>

            <div className="flex items-center gap-3 shrink-0">
              <C4Pattern className="hidden lg:block w-52 lg:w-64 h-14 lg:h-16 shrink-0" />
              <LangSwitch />
            </div>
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
            isHelpOpen={isHelpOpen}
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
            onToggleHelp={handleToggleHelp}
            onCloseHelp={handleCloseHelp}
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
          alt={L("อาคาร C4 คณะดิจิทัลมีเดียและศิลปะภาพยนตร์", "The C4 building of the BUDC faculty")}
          width={1140}
          height={400}
          loading="lazy"
          className="block w-full h-[96px] md:h-[120px] object-cover object-center"
        />
      </footer>
    </div>
  );
}
