import {
  Clapperboard,
  Compass,
  Drama,
  Ghost,
  Heart,
  type LucideIcon,
  Rocket,
  Search,
  Smile,
  WandSparkles,
} from 'lucide-react';

export interface GenreStyle {
  color: string;
  onColor: string;
  Icon: LucideIcon;
}

const GENRE_STYLE_MAP: Record<string, GenreStyle> = {
  ดราม่า: { color: '#2466A5', onColor: '#FFFFFF', Icon: Drama },
  ตลก: { color: '#F2C33C', onColor: '#202124', Icon: Smile },
  สยองขวัญ: { color: '#8C1F1F', onColor: '#FFFFFF', Icon: Ghost },
  สืบสวน: { color: '#6B4396', onColor: '#FFFFFF', Icon: Search },
  โรแมนติก: { color: '#B83E72', onColor: '#FFFFFF', Icon: Heart },
  ผจญภัย: { color: '#2F7A4F', onColor: '#FFFFFF', Icon: Compass },
  แฟนตาซี: { color: '#9A4A1C', onColor: '#FFFFFF', Icon: WandSparkles },
  ไซไฟ: { color: '#0F7285', onColor: '#FFFFFF', Icon: Rocket },
};

const DEFAULT_GENRE_STYLE: GenreStyle = {
  color: '#60636A',
  onColor: '#FFFFFF',
  Icon: Clapperboard,
};

export function getGenreStyle(genreName?: string | null): GenreStyle {
  if (!genreName) {
    return DEFAULT_GENRE_STYLE;
  }
  return GENRE_STYLE_MAP[genreName] ?? DEFAULT_GENRE_STYLE;
}
