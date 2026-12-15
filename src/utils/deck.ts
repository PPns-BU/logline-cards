import { CARD_DECKS, type DeckKey } from '../data/cards';

export type DeckBags = Record<DeckKey, string[]>;

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createDeckBag(deckKey: DeckKey, excludeFirst?: string): string[] {
  const shuffled = shuffleArray(CARD_DECKS[deckKey]);
  if (excludeFirst && shuffled.length > 1 && shuffled[0] === excludeFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (shuffled.length - 1));
    [shuffled[0], shuffled[swapIdx]] = [shuffled[swapIdx], shuffled[0]];
  }
  return shuffled;
}

export function drawFromBag(
  deckKey: DeckKey,
  currentBag: string[],
  currentCard?: string | null
): { card: string; nextBag: string[] } {
  const workingBag =
    currentBag.length > 0
      ? [...currentBag]
      : createDeckBag(deckKey, currentCard ?? undefined);

  const [card, ...rest] = workingBag;
  return {
    card,
    nextBag: rest,
  };
}
