import 'server-only';
import type { LivePrice } from './types';

/**
 * Lapisan realtime: ambil harga terbaru langsung dari Panel Harga Pangan Bapanas.
 * Server Bapanas membatasi 60 permintaan/menit, jadi tiap komoditas di-cache 30 menit
 * (fetch revalidate) dan semua pengunjung berbagi hasil yang sama.
 */
const BASE = 'https://api-panelhargav2.badanpangan.go.id/api/front/harga-peta-provinsi';

function jakartaDate(offsetDays = 0) {
  const now = new Date(Date.now() + 7 * 3600_000 - offsetDays * 86400_000);
  return now.toISOString().slice(0, 10);
}
const toDMY = (iso: string) => iso.split('-').reverse().join('/');

interface BapanasRow {
  province_id: number;
  rata_rata_geometrik: number | null;
}
interface BapanasResp {
  status: string;
  data?: BapanasRow[];
  detail?: { hargaratarata?: number; status_map?: string };
}

async function fetchDay(commodityId: number, iso: string): Promise<LivePrice | null> {
  const d = toDMY(iso);
  const url = `${BASE}?level_harga_id=3&komoditas_id=${commodityId}&period_date=${encodeURIComponent(`${d} - ${d}`)}`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'PanganLens/1.0 (+food security research)' },
      next: { revalidate: 1800, tags: [`live-${commodityId}`] },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return null;
    const j = (await res.json()) as BapanasResp;
    if (j.status !== 'success') return null;
    const provinces: Record<string, number> = {};
    for (const r of j.data ?? []) if (r.rata_rata_geometrik) provinces[String(r.province_id)] = r.rata_rata_geometrik;
    if (!Object.keys(provinces).length && !j.detail?.hargaratarata) return null;
    return {
      date: iso,
      national: j.detail?.hargaratarata ?? null,
      status: j.detail?.status_map ?? null,
      provinces,
      fetchedAt: new Date().toISOString(),
      ok: true,
    };
  } catch {
    return null;
  }
}

/** Harga hari ini; bila belum ada laporan (pagi hari), pakai kemarin. */
export async function getLivePrice(commodityId: number): Promise<LivePrice> {
  for (const off of [0, 1]) {
    const r = await fetchDay(commodityId, jakartaDate(off));
    if (r && Object.keys(r.provinces).length >= 5) return r;
  }
  return { date: jakartaDate(0), national: null, status: null, provinces: {}, fetchedAt: new Date().toISOString(), ok: false };
}

/* ---------- Papan harga hari ini (semua komoditas, hari ini vs kemarin) ---------- */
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
interface InfoRow {
  id: number;
  name: string;
  satuan: string;
  today: number;
  yesterday: number;
  yesterday_date: string;
  gap: number;
  gap_percentage: number;
}

export async function getBoard(provinceId: number | null, level: 'konsumen' | 'produsen' = 'konsumen'): Promise<Board> {
  const url = `https://api-panelhargav2.badanpangan.go.id/api/front/harga-pangan-informasi?province_id=${provinceId ?? ''}&city_id=&level_harga_id=${level === 'konsumen' ? 3 : 1}`;
  const empty: Board = { ok: false, level, provinceId, yesterdayDate: null, items: [], fetchedAt: new Date().toISOString() };
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'PanganLens/1.0 (+food security research)' },
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return empty;
    const j = (await res.json()) as { status: string; data?: InfoRow[] };
    if (j.status !== 'success' || !j.data?.length) return empty;
    const items = j.data
      .filter((r) => r.today > 0)
      .map((r) => ({ id: r.id, name: r.name, unit: r.satuan.replace('Rp.', 'Rp'), today: r.today, yesterday: r.yesterday, gap: r.gap, gapPct: r.gap_percentage }));
    const yd = j.data[0]?.yesterday_date?.split('-').reverse().join('-') ?? null;
    return { ok: true, level, provinceId, yesterdayDate: yd, items, fetchedAt: new Date().toISOString(), source: 'live' };
  } catch {
    return empty;
  }
}
