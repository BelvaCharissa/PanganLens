import { commodityBySlug, loadCommodity, provName } from '@/lib/data';

/** Unduh CSV: tanggal x provinsi untuk satu komoditas, plus prediksi 14 hari. */
export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  if (!commodityBySlug.has(slug)) return new Response('Komoditas tidak dikenal', { status: 404 });
  const d = await loadCommodity(slug);
  const ids = Object.keys(d.provinces);
  const header = ['tanggal', 'nasional', ...ids.map((id) => provName(id))];
  const rows = d.dates.map((date, i) => [date, d.national[i] ?? '', ...ids.map((id) => d.provinces[id].prices[i] ?? '')]);
  const fc = Array.from({ length: 14 }, (_, h) => {
    const t = new Date(`${d.dates[d.dates.length - 1]}T00:00:00Z`);
    t.setUTCDate(t.getUTCDate() + h + 1);
    return [`${t.toISOString().slice(0, 10)} (prediksi)`, d.nationalForecast?.[h] ?? '', ...ids.map((id) => d.provinces[id].forecast?.[h]?.[0] ?? '')];
  });
  const esc = (v: unknown) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [header, ...rows, ...fc].map((r) => r.map(esc).join(',')).join('\n');
  return new Response('﻿' + csv, {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="panganlens-${slug}.csv"` },
  });
}
