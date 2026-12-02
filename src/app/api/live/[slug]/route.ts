import { commodityBySlug } from '@/lib/data';
import { getLivePrice } from '@/lib/live';

export const runtime = 'nodejs';
export const maxDuration = 40;

/** Harga terbaru (realtime, cache 30 menit) dari Panel Harga Pangan Bapanas. */
export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const c = commodityBySlug.get(slug);
  if (!c) return Response.json({ error: 'Komoditas tidak dikenal' }, { status: 404 });
  const live = await getLivePrice(c.id);
  return Response.json(live, { headers: { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800' } });
}
