import type { DeckKey } from './data/cards';

export type PageTab = 'play' | 'works';

export interface DrawnCards {
  when: string;
  must: string;
  but: string;
  genre: string | null;
}

export type LockedState = Record<DeckKey, boolean>;

export type FlipCounters = Record<DeckKey, number>;

export type CardMode = 'free' | 'realistic';

export type TimerOption = 'none' | 3 | 5;

export interface SavedLogline {
  id: string;
  text: string;
  cards: DrawnCards;
  dateBE: string;
  createdAtIso: string;
}
