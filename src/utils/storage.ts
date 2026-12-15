import type { SavedLogline } from '../types';

const STORAGE_KEY = 'logline_card_game_works_v1';

const THAI_MONTHS_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

export function formatThaiDateBE(date: Date = new Date()): string {
  const day = date.getDate();
  const month = THAI_MONTHS_SHORT[date.getMonth()];
  const yearBE = date.getFullYear() + 543;
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${yearBE} · ${hours}:${minutes}`;
}

export interface StorageLoadResult {
  works: SavedLogline[];
  available: boolean;
}

export function loadSavedWorks(): StorageLoadResult {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { works: [], available: true };
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { works: [], available: true };
    }
    return { works: parsed as SavedLogline[], available: true };
  } catch {
    return { works: [], available: false };
  }
}

export function saveWorksToStorage(works: SavedLogline[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(works));
    return true;
  } catch {
    return false;
  }
}
