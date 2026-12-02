'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { PageHead } from '@/components/Filters';
import { Card, CardHead, Delta, Select, Skeleton, Stat, Note, buttonClass } from '@/components/ui/primitives';
import { loadCommodity, provName, sortedProvinces, summary } from '@/lib/data';
import type { CommodityDetail } from '@/lib/types';
import { pct, rp } from '@/lib/format';

const PROVS = sortedProvinces();

// contoh kebutuhan mingguan warung makan kecil (bisa diubah pengguna)
const DEFAULT_BASKET: Record<string, number> = {
  'cabai-merah-keriting': 4,
  'cabai-rawit-merah': 2,
  'bawang-merah': 3,
  'bawang-putih': 1.5,
  'beras-medium': 25,
  'telur-ayam-ras': 6,
  'daging-ayam-ras': 8,
  'gula-konsumsi': 2,
  minyakita: 5,
};

const PRESETS: { label: string; basket: Record<string, number> }[] = [
  { label: 'Warung makan', basket: DEFAULT_BASKET },
  { label: 'Penjual gorengan', basket: { minyakita: 15, 'cabai-rawit-merah': 2, 'bawang-putih': 1, 'telur-ayam-ras': 2 } },
  { label: 'Katering 100 porsi/hari', basket: { 'beras-medium': 70, 'daging-ayam-ras': 35, 'telur-ayam-ras': 15, 'cabai-merah-keriting': 8, 'bawang-merah': 7, 'bawang-putih': 3, minyakita: 12, 'gula-konsumsi': 4 } },
];

export default function BasketView({ initial }: { initial: { c: string; p: number } }) {
  const [pid, setPid] = useState(initial.p);
  const [basket, setBasket] = useState<Record<string, number>>(DEFAULT_BASKET);
  const [details, setDetails] = useState<Record<string, CommodityDetail>>({});

  useEffect(() => {
    Promise.all(summary.commodities.map((c) => loadCommodity(c.slug))).then((arr) => setDetails(Object.fromEntries(arr.map((d) => [d.slug, d]))));
  }, []);

  const rows = useMemo(() => {
    return summary.commodities
      .filter((c) => (basket[c.slug] ?? 0) > 0)
      .map((c) => {
        const d = details[c.slug];
        const s = d?.provinces[String(pid)];
        const qty = basket[c.slug];
        // bila provinsi tidak punya data, pakai nasional
        const now = s?.kpi.last ?? c.national;
        const f = s?.forecast?.[6] ?? (c.nationalF7 != null ? [c.national * (1 + c.nationalF7 / 100), c.national * (1 + c.nationalF7 / 100) * 0.96, c.national * (1 + c.nationalF7 / 100) * 1.04] : [now, now, now]);
        return { c, qty, now, next: f[0], lo: f[1], hi: f[2], fallback: !s, costNow: qty * now, costNext: qty * f[0], costLo: qty * f[1], costHi: qty * f[2] };
      });
  }, [basket, details, pid]);

  const total = rows.reduce((a, r) => a + r.costNow, 0);
  const totalNext = rows.reduce((a, r) => a + r.costNext, 0);
  const totalLo = rows.reduce((a, r) => a + r.costLo, 0);
  const totalHi = rows.reduce((a, r) => a + r.costHi, 0);
  const diff = totalNext - total;
  const driver = [...rows].sort((a, b) => b.costNext - b.costNow - (a.costNext - a.costNow))[0];
  const loading = Object.keys(details).length < summary.commodities.length;

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 lg:px-8">
      <PageHead
        eyebrow="Simulasi biaya bahan baku"
        title={loading ? 'Menghitung…' : <>Belanja minggu depan diperkirakan {diff >= 0 ? 'naik' : 'turun'} {rp(Math.abs(diff))} ({pct((diff / (total || 1)) * 100)})</>}
        sub="Untuk UMKM kuliner: isi kebutuhan mingguan, PanganLens menghitung biaya sekarang dan proyeksi 7 hari ke depan dari model prediksi."
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHead title="Kebutuhan mingguan" sub="Dalam kg (minyak dalam liter ≈ kg)" />
          <div className="mb-4 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p.label} onClick={() => setBasket(p.basket)} className="rounded-full border border-line-strong px-3 py-1.5 text-[12.5px] font-semibold text-ink-2 hover:border-daun-600 hover:text-daun-700">
                {p.label}
              </button>
            ))}
          </div>
          <Select label="Lokasi usaha" value={pid} onChange={(e) => setPid(Number(e.target.value))} className="mb-4">
            {PROVS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <ul className="divide-y divide-line">
            {summary.commodities.map((c) => (
              <li key={c.slug} className="flex items-center justify-between gap-3 py-2">
                <span className="text-[14px] font-semibold text-ink">{c.name}</span>
                <span className="flex items-center gap-1.5">
                  <button aria-label={`Kurangi ${c.name}`} className="grid h-8 w-8 place-items-center rounded-full border border-line-strong text-ink-2 hover:bg-sunken" onClick={() => setBasket((b) => ({ ...b, [c.slug]: Math.max(0, +((b[c.slug] ?? 0) - 1).toFixed(1)) }))}>
                    −
                  </button>
                  <input
                    aria-label={`Jumlah ${c.name} (kg)`}
                    inputMode="decimal"
                    value={basket[c.slug] ?? 0}
                    onChange={(e) => setBasket((b) => ({ ...b, [c.slug]: Math.max(0, Number(e.target.value.replace(',', '.')) || 0) }))}
                    className="num h-8 w-16 rounded-lg border border-line-strong text-center text-[14px] font-semibold"
                  />
                  <button aria-label={`Tambah ${c.name}`} className="grid h-8 w-8 place-items-center rounded-full border border-line-strong text-ink-2 hover:bg-sunken" onClick={() => setBasket((b) => ({ ...b, [c.slug]: +((b[c.slug] ?? 0) + 1).toFixed(1) }))}>
                    +
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-4 lg:col-span-7">
          {loading ? (
            <Skeleton className="h-[520px]" />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                <Stat label="Biaya minggu ini" value={rp(total)} sub={`harga ${provName(pid)}`} />
                <Stat accent label="Proyeksi minggu depan" value={rp(totalNext)} sub={`rentang ${rp(totalLo)} – ${rp(totalHi)}`} />
                <Stat label="Selisih" value={<Delta value={(diff / (total || 1)) * 100} />} sub={`${diff >= 0 ? '+' : '−'}${rp(Math.abs(diff))} per minggu`} />
              </div>
              <Card>
                <CardHead title="Rincian per bahan" sub="Harga per kg sekarang vs prediksi 7 hari" />
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-[13.5px]">
                    <thead className="text-left text-[12px] text-ink-3">
                      <tr>
                        <th className="py-2 font-semibold">Bahan</th>
                        <th className="py-2 text-right font-semibold">Jumlah</th>
                        <th className="py-2 text-right font-semibold">Harga kini</th>
                        <th className="py-2 text-right font-semibold">Prediksi 7h</th>
                        <th className="py-2 text-right font-semibold">Biaya kini</th>
                        <th className="py-2 text-right font-semibold">Perubahan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.c.slug} className="border-t border-line">
                          <td className="py-2 font-semibold text-ink">
                            {r.c.name}
                            {r.fallback && <span className="ml-1 text-[11px] font-normal text-ink-3">(nasional)</span>}
                          </td>
                          <td className="num py-2 text-right">{r.qty} kg</td>
                          <td className="num py-2 text-right">{rp(r.now)}</td>
                          <td className="num py-2 text-right">{rp(r.next)}</td>
                          <td className="num py-2 text-right">{rp(r.costNow)}</td>
                          <td className="py-2 text-right">
                            <Delta value={(r.next / r.now - 1) * 100} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
              {driver && (
                <Card className="border-transparent bg-padi-soft shadow-none">
                  <h3 className="text-[15px] font-extrabold text-ink">Saran untuk usahamu</h3>
                  <ul className="mt-2 space-y-1.5 text-[14px] leading-relaxed text-ink-2">
                    {driver.costNext - driver.costNow > 0 ? (
                      <li>
                        Penyumbang kenaikan terbesar: <b className="text-ink">{driver.c.name}</b> ({rp(driver.costNext - driver.costNow)} per minggu). Pertimbangkan membeli lebih awal atau memakai bahan pengganti.
                      </li>
                    ) : (
                      <li>Tidak ada bahan yang diprediksi naik signifikan; belanja sesuai kebutuhan saja.</li>
                    )}
                    {diff > total * 0.03 && <li>Kenaikan di atas 3%: sisihkan dana cadangan ±{rp(diff)} atau sesuaikan porsi/harga jual secara bertahap.</li>}
                    <li>
                      Bandingkan dengan pasokan daerah lain di{' '}
                      <Link className="font-semibold text-daun-700 underline" href={`/distribusi?c=${driver.c.slug}&p=${pid}`}>
                        halaman distribusi
                      </Link>
                      .
                    </li>
                  </ul>
                </Card>
              )}
              <Note>Proyeksi memakai prediksi 7 hari model PanganLens untuk provinsi terpilih; bila provinsi tidak punya cukup data, dipakai rata-rata nasional.</Note>
              <Link href={`/asisten?p=${pid}`} className={buttonClass('secondary', 'sm')}>
                Tanyakan strategi belanja ke asisten AI
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
