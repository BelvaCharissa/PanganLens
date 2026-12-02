export interface BoardItem {
  id: number;
  name: string;
  unit: string;
  today: number;
  yesterday: number;
  gap: number;
  gapPct: number;
}
export interface Board {
  ok: boolean;
  level: 'konsumen' | 'produsen';
  provinceId: number | null;
  yesterdayDate: string | null;
  items: BoardItem[];
  fetchedAt: string;
  /** live = langsung Bapanas; snapshot = cadangan dari data harian terakhir di repo */
  source?: 'live' | 'snapshot';
}
