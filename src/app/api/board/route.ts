import { getBoard } from '@/lib/live';

export const runtime = 'nodejs';

/** Papan harga hari ini vs kemarin (realtime Bapanas, cache 30 menit). ?p=<provinsi>&level=konsumen|produsen */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const p = u.searchParams.get('p');
  const pid = p && /^\d+$/.test(p) ? Number(p) : null;
  const level = u.searchParams.get('level') === 'produsen' ? 'produsen' : 'konsumen';
  const board = await getBoard(pid, level);
  return Response.json(board, { headers: { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800' } });
}
