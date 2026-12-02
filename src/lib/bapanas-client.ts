'use client';

import type { LivePrice } from './types';
import type { Board, BoardItem } from './live-types';

/**
 * Lapisan realtime di browser.
 * Server Bapanas menolak koneksi dari luar Indonesia (termasuk server Vercel), tetapi API-nya
 * mengizinkan CORS (*). Jadi browser pengunjung mengambil harga langsung dari Bapanas, dengan
 * cache sessionStorage 30 menit agar tidak membebani server (batas 60 permintaan/menit per IP).
 * Bila gagal, komponen memakai cadangan snapshot dari /api/board dan data harian di repo.
 */
const API = 'https://api-panelhargav2.badanpangan.go.id/api/front';
const TTL = 30 * 60 * 1000;

function cached<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const { t, v } = JSON.parse(raw) as { t: number; v: T };
    return Date.now() - t < TTL ? v : null;
  } catch {
    return null;
  }
}
function store(key: string, v: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), v }));
  } catch {
    /* penuh / mode privat */
  }
}

async function getJson<T>(url: string, ms = 12000): Promise<T | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(ms) });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

const jakartaDate = (offsetDays = 0) => new Date(Date.now() + 7 * 3600_000 - offsetDays * 86400_000).toISOString().slice(0, 10);
const toDMY = (iso: string) => iso.split('-').reverse().join('/');

interface MapResp {
  status: string;
  data?: { province_id: number; rata_rata_geometrik: number | null }[];
  detail?: { hargaratarata?: number; status_map?: string };
}

/** Harga hari ini per provinsi untuk satu komoditas (id Bapanas). */
export async function fetchLivePrice(commodityId: number): Promise<LivePrice | null> {
  const key = `pl-live-${commodityId}`;
  const hit = cached<LivePrice>(key);
  if (hit) return hit;
  for (const off of [0, 1]) {
    const iso = jakartaDate(off);
    const d = toDMY(iso);
    const j = await getJson<MapResp>(`${API}/harga-peta-provinsi?level_harga_id=3&komoditas_id=${commodityId}&period_date=${encodeURIComponent(`${d} - ${d}`)}`);
    if (!j || j.status !== 'success') continue;
    const provinces: Record<string, number> = {};
    for (const r of j.data ?? []) if (r.rata_rata_geometrik) provinces[String(r.province_id)] = r.rata_rata_geometrik;
    if (Object.keys(provinces).length < 5) continue;
    const v: LivePrice = { date: iso, national: j.detail?.hargaratarata ?? null, status: j.detail?.status_map ?? null, provinces, fetchedAt: new Date().toISOString(), ok: true };
    store(key, v);
    return v;
  }
  return null;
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

/** Papan harga semua komoditas: hari ini vs kemarin. */
export async function fetchBoard(provinceId: number | null, level: 'konsumen' | 'produsen'): Promise<Board | null> {
  const key = `pl-board-${level}-${provinceId ?? 'n'}`;
  const hit = cached<Board>(key);
  if (hit) return hit;
  const j = await getJson<{ status: string; data?: InfoRow[] }>(
    `${API}/harga-pangan-informasi?province_id=${provinceId ?? ''}&city_id=&level_harga_id=${level === 'konsumen' ? 3 : 1}`,
  );
  if (!j || j.status !== 'success' || !j.data?.length) return null;
  const items: BoardItem[] = j.data
    .filter((r) => r.today > 0)
    .map((r) => ({ id: r.id, name: r.name, unit: r.satuan.replace('Rp.', 'Rp'), today: r.today, yesterday: r.yesterday, gap: r.gap, gapPct: r.gap_percentage }));
  const v: Board = {
    ok: true,
    level,
    provinceId,
    yesterdayDate: j.data[0]?.yesterday_date?.split('-').reverse().join('-') ?? null,
    items,
    fetchedAt: new Date().toISOString(),
    source: 'live',
  };
  store(key, v);
  return v;
}
