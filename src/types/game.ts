export type GameCategory =
  | 'Arcade'
  | 'Puzzle'
  | 'Strategy'
  | 'Reflex'
  | 'Experimental'
  | 'Other';

export const GAME_CATEGORIES: GameCategory[] = [
  'Arcade',
  'Puzzle',
  'Strategy',
  'Reflex',
  'Experimental',
  'Other',
];

export type GameSource = 'curated' | 'repo' | 'local';

export interface GameItem {
  id: string;
  title: string;
  description: string;
  category: GameCategory;
  fileName: string;
  byteSize: number;
  accentColor: string;
  source: GameSource;
  isOriginal?: boolean;
  coverImage?: string;
  createdAtMs: number;
  htmlContent?: string;
}

export interface UploadGameDraft {
  title: string;
  description: string;
  category: GameCategory;
  fileName: string;
  accentColor: string;
  htmlContent: string;
}
