import { getBoard, type Board } from '@/lib/live';
import { loadCommodity, summary } from '@/lib/data';

export const runtime = 'nodejs';
export const maxDuration = 40;

/** Cadangan bila Bapanas tidak merespons: dua hari terakhir dari snapshot harian. */
async function snapshotBoard(pid: number | null): Promise<Board> {
  const details = await Promise.all(summary.commodities.map((c) => loadCommodity(c.slug)));
  const items = details
    .map((d) => {
      const series = pid == null ? d.national : d.provinces[String(pid)]?.prices;
      if (!series) return null;
      const vals = series.filter((v): v is number => v != null);
      if (vals.length < 2) return null;
      const today = vals[vals.length - 1];
      const yesterday = vals[vals.length - 2];
      return { id: d.id, name: d.name, unit: 'Rp/kg', today, yesterday, gap: today - yesterday, gapPct: +(((today / yesterday) - 1) * 100).toFixed(2) };
    })
    .filter((x): x is NonNullable<typeof x> => x != null);
  const dates = details[0]?.dates ?? [];
  return {
    ok: items.length > 0,
    level: 'konsumen',
    provinceId: pid,
    yesterdayDate: dates[dates.length - 2] ?? null,
    items,
    fetchedAt: new Date().toISOString(),
    source: 'snapshot',
  };
}

/** Papan harga hari ini vs kemarin (realtime Bapanas, cache 30 menit). ?p=<provinsi>&level=konsumen|produsen */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const p = u.searchParams.get('p');
  const pid = p && /^\d+$/.test(p) ? Number(p) : null;
  const level = u.searchParams.get('level') === 'produsen' ? 'produsen' : 'konsumen';
  let board = await getBoard(pid, level);
  if (!board.ok && level === 'konsumen') board = await snapshotBoard(pid);
  return Response.json(board, {
    headers: { 'Cache-Control': board.source === 'live' ? 'public, s-maxage=900, stale-while-revalidate=1800' : 'public, s-maxage=120' },
  });
}
