import {
  BUT_CARDS,
  CARD_DECKS,
  GENRE_CARDS,
  MUST_CARDS,
  WHEN_CARDS,
  type DeckKey,
} from '../data/cards';
import type { CardMode, DrawnCards } from '../types';

export type DeckBags = Record<DeckKey, string[]>;

// 1-based card numbers excluded in "สมจริง" mode
const REALISTIC_EXCLUDED: Record<DeckKey, ReadonlySet<number>> = {
  when: new Set(Array.from({ length: 20 }, (_, i) => 11 + i)), // 11-30
  must: new Set([24, 29]),
  but: new Set([6, 7, 27, 28]),
  genre: new Set(),
};

export function getCardsForMode(deckKey: DeckKey, mode: CardMode): string[] {
  const allCards = CARD_DECKS[deckKey];
  if (mode === 'free') {
    return [...allCards];
  }
  const excluded = REALISTIC_EXCLUDED[deckKey];
  return allCards.filter((_, index) => !excluded.has(index + 1));
}

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createDeckBag(
  deckKey: DeckKey,
  mode: CardMode = 'free',
  excludeFirst?: string | null
): string[] {
  const shuffled = shuffleArray(getCardsForMode(deckKey, mode));
  if (excludeFirst && shuffled.length > 1 && shuffled[0] === excludeFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (shuffled.length - 1));
    [shuffled[0], shuffled[swapIdx]] = [shuffled[swapIdx], shuffled[0]];
  }
  return shuffled;
}

export function drawFromBag(
  deckKey: DeckKey,
  currentBag: string[],
  mode: CardMode,
  currentCard?: string | null
): { card: string; nextBag: string[] } {
  const workingBag =
    currentBag.length > 0
      ? [...currentBag]
      : createDeckBag(deckKey, mode, currentCard ?? undefined);

  const [card, ...rest] = workingBag;
  return {
    card,
    nextBag: rest,
  };
}

export function formatPromptCode(cards: DrawnCards, includeGenre: boolean): string {
  const whenNum = WHEN_CARDS.indexOf(cards.when) + 1;
  const mustNum = MUST_CARDS.indexOf(cards.must) + 1;
  const butNum = BUT_CARDS.indexOf(cards.but) + 1;

  const parts = [whenNum, mustNum, butNum];
  if (includeGenre && cards.genre) {
    const genreNum = GENRE_CARDS.indexOf(cards.genre) + 1;
    if (genreNum > 0) {
      parts.push(genreNum);
    }
  }

  return parts.map((n) => String(Math.max(n, 0)).padStart(2, '0')).join('-');
}

export interface ParsedPromptResult {
  cards: DrawnCards;
  includeGenre: boolean;
}

export function parsePromptCode(input: string): ParsedPromptResult | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  const parts = trimmed.split(/[\s-]+/).filter(Boolean);
  if (parts.length !== 3 && parts.length !== 4) {
    return null;
  }

  if (!parts.every((part) => /^\d+$/.test(part))) {
    return null;
  }

  const [whenNum, mustNum, butNum, genreNum] = parts.map((p) => parseInt(p, 10));

  if (
    whenNum < 1 ||
    whenNum > WHEN_CARDS.length ||
    mustNum < 1 ||
    mustNum > MUST_CARDS.length ||
    butNum < 1 ||
    butNum > BUT_CARDS.length
  ) {
    return null;
  }

  if (genreNum !== undefined && (genreNum < 1 || genreNum > GENRE_CARDS.length)) {
    return null;
  }

  return {
    cards: {
      when: WHEN_CARDS[whenNum - 1],
      must: MUST_CARDS[mustNum - 1],
      but: BUT_CARDS[butNum - 1],
      genre: genreNum !== undefined ? GENRE_CARDS[genreNum - 1] : null,
    },
    includeGenre: genreNum !== undefined,
  };
}
