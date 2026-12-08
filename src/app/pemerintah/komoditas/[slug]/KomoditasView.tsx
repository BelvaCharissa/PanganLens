'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useNow } from '@/components/lapak/bits';
import { BackButton } from '@/components/ui/BackButton';
import { CommodityArt } from '@/components/ui/CommodityArt';
import { Segmented, Skeleton, buttonClass } from '@/components/ui/primitives';
import { rp } from '@/lib/format';
import { useCommodity } from '@/lib/hooks';
import { KOMODITAS_COLOR, isActive, statusOf } from '@/lib/lapak';
import { KALENDER } from '@/lib/season';
import { useDb } from '@/lib/store';
import { DEMO_COMMODITIES, PILOT, rng } from '@/lib/wilayah';

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
/** Perkiraan volume penjualan bulanan di Indramayu lewat PanganLens (ton), untuk riwayat simulasi. */
const VOL_DASAR: Record<string, number> = { 'beras-medium': 140, 'bawang-merah': 38, 'cabai-rawit-merah': 9, 'telur-ayam-ras': 22 };
const DURASI: Record<string, number> = { 'beras-medium': 4, 'bawang-merah': 2, 'cabai-rawit-merah': 4 };

/** Rupiah besar dalam kata yang mudah dibaca: "Rp1,8 miliar", "Rp640 juta". */
function rpKata(v: number) {
  if (v >= 1e12) return `Rp${(v / 1e12).toLocaleString('id-ID', { maximumFractionDigits: 1 })} triliun`;
  if (v >= 1e9) return `Rp${(v / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 })} miliar`;
  if (v >= 1e6) return `Rp${(v / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} juta`;
  return rp(v);
}
const ton = (kg: number) => `${(kg / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} ton`;

interface Bulan {
  key: string;
  label: string;
  kg: number;
  harga: number;
  nilai: number;
  simulasi: boolean;
}

/** Ringkasan penjualan satu komoditas untuk Pemerintah: per bulan atau per tahun, per kecamatan, dan stok yang sedang dijual. */
export default function KomoditasView({ slug }: { slug: string }) {
  const d = useDb();
  const now = useNow();
  const detail = useCommodity(slug);
  const [mode, setMode] = useState<'bulan' | 'tahun'>('bulan');
  const meta = DEMO_COMMODITIES.find((c) => c.slug === slug);
  const color = KOMODITAS_COLOR[slug] ?? '#1d7a3c';

  // harga rata-rata per bulan dari data Bapanas Jawa Barat (nyata)
  const hargaBulan = useMemo(() => {
    const m = new Map<string, number[]>();
    const s = detail?.provinces[String(PILOT.provinceId)];
    if (!detail || !s) return m;
    detail.dates.forEach((t, i) => {
      const v = s.prices[i];
      if (v != null) m.set(t.slice(0, 7), [...(m.get(t.slice(0, 7)) ?? []), v]);
    });
    return m;
  }, [detail]);
  const hargaTerakhir = detail?.provinces[String(PILOT.provinceId)]?.kpi.last ?? 0;

  // transaksi nyata di aplikasi: hasil panen terjual dan pesanan yang diterima petani
  const transaksi = useMemo(() => {
    if (!d) return [];
    const dariPesanan = (d.permintaan ?? []).filter((p) => p.komoditas === slug && p.status === 'diterima').map((p) => ({ t: p.createdAt, kg: p.jumlah, harga: p.harga, kec: d.lapak.find((l) => l.id === p.lapakId)?.kecamatan ?? '–' }));
    const dipesan = new Set((d.permintaan ?? []).filter((p) => p.status === 'diterima').map((p) => p.lapakId));
    const dariLapak = d.lapak.filter((l) => l.komoditas === slug && l.status === 'terjual' && !dipesan.has(l.id)).map((l) => ({ t: l.createdAt, kg: l.jumlah, harga: l.harga, kec: l.kecamatan }));
    return [...dariPesanan, ...dariLapak];
  }, [d, slug]);

  // 24 bulan terakhir: bulan berjalan dari transaksi nyata, bulan sebelumnya riwayat simulasi mengikuti musim panen
  const bulanan: Bulan[] = useMemo(() => {
    const r = rng(`jual-${slug}`);
    const tanam = KALENDER.find((k) => k.slug === slug);
    const panen = new Set(tanam ? tanam.fase.flatMap((f) => f.months.map((m) => ((m - 1 + (DURASI[slug] ?? 3)) % 12) + 1)) : []);
    const kini = new Date(now + 7 * 3_600_000);
    const out: Bulan[] = [];
    for (let i = 23; i >= 0; i--) {
      const dt = new Date(Date.UTC(kini.getUTCFullYear(), kini.getUTCMonth() - i, 1));
      const key = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
      const hs = hargaBulan.get(key);
      const harga = hs?.length ? hs.reduce((a, b) => a + b, 0) / hs.length : hargaTerakhir;
      let kg: number;
      if (i === 0) {
        kg = transaksi.filter((x) => isoBulan(x.t) === key).reduce((t, x) => t + x.kg, 0);
      } else {
        const musim = panen.size ? (panen.has(dt.getUTCMonth() + 1) ? 1.45 : 0.85) : 1;
        kg = Math.round((VOL_DASAR[slug] ?? 20) * 1000 * musim * (0.8 + r() * 0.4) * (i > 11 ? 0.8 : 1));
      }
      out.push({ key, label: `${BULAN[dt.getUTCMonth()]} ${String(dt.getUTCFullYear()).slice(2)}`, kg, harga, nilai: kg * harga, simulasi: i !== 0 });
    }
    return out;
  }, [slug, now, hargaBulan, hargaTerakhir, transaksi]);

  const tahunan = useMemo(() => {
    const m = new Map<string, { kg: number; nilai: number; bulan: number }>();
    bulanan.forEach((b) => {
      const y = b.key.slice(0, 4);
      const v = m.get(y) ?? { kg: 0, nilai: 0, bulan: 0 };
      m.set(y, { kg: v.kg + b.kg, nilai: v.nilai + b.nilai, bulan: v.bulan + 1 });
    });
    return [...m.entries()].map(([y, v]) => ({ label: y, ...v }));
  }, [bulanan]);

  const aktif = d ? d.lapak.filter((l) => l.komoditas === slug && isActive(l, now)) : null;
  const stokKg = aktif?.reduce((t, l) => t + l.jumlah, 0) ?? 0;
  const setahun = bulanan.slice(-12);
  const totalSetahun = setahun.reduce((t, b) => t + b.nilai, 0);
  const kgSetahun = setahun.reduce((t, b) => t + b.kg, 0);
  const puncak = [...setahun].sort((a, b) => b.kg - a.kg)[0];

  const perKec = useMemo(() => {
    const m = new Map<string, { stok: number; petani: Set<string>; terjual: number }>();
    (d?.lapak ?? []).filter((l) => l.komoditas === slug).forEach((l) => {
      const v = m.get(l.kecamatan) ?? { stok: 0, petani: new Set<string>(), terjual: 0 };
      const st = statusOf(l, now);
      if (st === 'tersedia') v.stok += l.jumlah;
      if (st === 'terjual') v.terjual += l.jumlah;
      v.petani.add(l.ownerId);
      m.set(l.kecamatan, v);
    });
    return [...m.entries()].map(([kec, v]) => ({ kec, stok: v.stok, terjual: v.terjual, petani: v.petani.size })).sort((a, b) => b.stok + b.terjual - (a.stok + a.terjual));
  }, [d, slug, now]);

  const data = mode === 'bulan' ? setahun.map((b) => ({ label: b.label, ton: +(b.kg / 1000).toFixed(1), nilai: b.nilai })) : tahunan.map((t) => ({ label: t.label, ton: +(t.kg / 1000).toFixed(1), nilai: t.nilai }));

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-8 lg:px-8">
      <BackButton fallback="/pemerintah" label="Kembali ke beranda" className="mb-4" />
      {/* pilih komoditas: menu Penjualan daerah membuka beras dulu, komoditas lain dipilih di sini */}
      <nav aria-label="Pilih komoditas" className="mb-5 flex flex-wrap gap-2">
        {DEMO_COMMODITIES.filter((c) => c.lapak).map((c) => {
          const on = c.slug === slug;
          return (
            <Link key={c.slug} href={`/pemerintah/komoditas/${c.slug}`} aria-current={on ? 'page' : undefined} className={`inline-flex min-h-11 items-center gap-2 rounded-full py-1 pl-1 pr-4 text-[14px] font-bold transition ${on ? 'bg-daun-700 text-white' : 'bg-white text-ink ring-1 ring-black/10 hover:bg-sunken'}`}>
              <span className="block h-9 w-9 overflow-hidden rounded-full"><CommodityArt slug={c.slug} /></span>
              {c.short}
            </Link>
          );
        })}
      </nav>
      <div className="flex flex-wrap items-center gap-4">
        <span className="block h-20 w-20 shrink-0 overflow-hidden rounded-[22px] shadow-md"><CommodityArt slug={slug} /></span>
        <div>
          <p className="text-[14px] font-bold text-sky-700">Penjualan daerah</p>
          <h1 className="text-[28px] font-extrabold leading-tight text-ink sm:text-[32px]">{meta?.name ?? slug} di Indramayu</h1>
          <p className="text-[15px] text-ink-2">Berapa banyak yang dijual petani lewat PanganLens, dari bulan ke bulan.</p>
        </div>
      </div>

      {!d || !detail ? (
        <Skeleton className="mt-6 h-[420px]" />
      ) : (
        <>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Terjual 12 bulan terakhir', ton(kgSetahun), 'total berat', 'bg-daun-50'],
              ['Nilai penjualan 12 bulan', rpKata(totalSetahun), 'berat × harga per kg', 'bg-[#fdf0c8]'],
              ['Sedang dijual sekarang', ton(stokKg), `${aktif?.length ?? 0} unggahan dari petani`, 'bg-sky-100'],
              ['Harga rata-rata sekarang', `${rp(hargaTerakhir)}/kg`, 'pasar Jawa Barat', 'bg-white ring-1 ring-black/5'],
            ].map(([l, v, h, bg]) => (
              <li key={l} className={`rounded-[22px] p-4 ${bg}`}>
                <p className="text-[13.5px] font-semibold text-ink-2">{l}</p>
                <p className="num mt-1 text-[24px] font-extrabold leading-tight text-ink">{v}</p>
                <p className="text-[12.5px] text-ink-3">{h}</p>
              </li>
            ))}
          </ul>

          <div className="mt-4 rounded-2xl bg-sky-100 px-4 py-3 text-[14px] leading-relaxed text-ink-2">
            <b className="text-ink">Cara membaca angka nilai:</b> nilai penjualan = berat yang terjual × harga per kg. Contoh: {ton(puncak.kg)} × {rp(puncak.harga)}/kg ≈ <b className="text-ink">{rpKata(puncak.nilai)}</b> pada {puncak.label}. Karena beratnya berton-ton, nilainya bisa mencapai ratusan juta sampai miliaran rupiah.
          </div>

          <section className="mt-5 rounded-[28px] bg-white p-5 shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[18px] font-extrabold text-ink">Berat yang terjual {mode === 'bulan' ? 'per bulan' : 'per tahun'}</h2>
                <p className="text-[13.5px] text-ink-3">Arahkan kursor atau ketuk batang untuk melihat nilai rupiahnya. Bulan panen biasanya lebih tinggi.</p>
              </div>
              <Segmented label="Tampilkan" value={mode} onChange={setMode} options={[{ value: 'bulan', label: 'Per bulan' }, { value: 'tahun', label: 'Per tahun' }]} />
            </div>
            <div className="mt-4 h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid stroke="rgba(16,38,26,0.08)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#63766a' }} tickLine={false} axisLine={{ stroke: 'rgba(16,38,26,0.2)' }} />
                  <YAxis tickFormatter={(v) => `${v} t`} width={48} tick={{ fontSize: 12, fill: '#63766a' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(16,35,63,0.05)' }}
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      const r = payload[0].payload as { ton: number; nilai: number };
                      return (
                        <div className="rounded-xl bg-white px-3 py-2 text-[13px] shadow-[0_8px_22px_rgba(16,35,63,0.15)] ring-1 ring-black/5">
                          <p className="font-bold text-ink">{label}</p>
                          <p className="num text-ink-2">{r.ton.toLocaleString('id-ID')} ton terjual</p>
                          <p className="num font-bold text-daun-700">{rpKata(r.nilai)}</p>
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="ton" fill={color} radius={[8, 8, 0, 0]} maxBarSize={mode === 'bulan' ? 36 : 90} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-[12.5px] text-ink-3">Bulan berjalan dihitung dari transaksi di aplikasi (pesanan yang diterima dan panen yang ditandai terjual). Bulan-bulan sebelumnya adalah riwayat simulasi untuk demo; harganya memakai harga Bapanas Jawa Barat.</p>
          </section>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <section className="rounded-[28px] bg-white p-5 shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5">
              <h2 className="text-[18px] font-extrabold text-ink">Per kecamatan</h2>
              <p className="text-[13.5px] text-ink-3">Dari mana pasokan {meta?.short.toLowerCase()} berasal.</p>
              {perKec.length === 0 ? (
                <p className="mt-3 rounded-2xl bg-sunken p-4 text-[14px] text-ink-2">Belum ada data.</p>
              ) : (
                <table className="mt-3 w-full text-[14px]">
                  <thead>
                    <tr className="text-left text-[12.5px] text-ink-3">
                      <th className="pb-2 font-semibold">Kecamatan</th>
                      <th className="pb-2 text-right font-semibold">Sedang dijual</th>
                      <th className="pb-2 text-right font-semibold">Sudah terjual</th>
                      <th className="pb-2 text-right font-semibold">Petani</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {perKec.map((k) => (
                      <tr key={k.kec}>
                        <td className="py-2 font-bold text-ink">{k.kec}</td>
                        <td className="num py-2 text-right text-ink-2">{k.stok ? ton(k.stok) : '–'}</td>
                        <td className="num py-2 text-right text-ink-2">{k.terjual ? ton(k.terjual) : '–'}</td>
                        <td className="num py-2 text-right text-ink-2">{k.petani}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            <section className="rounded-[28px] bg-white p-5 shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5">
              <h2 className="text-[18px] font-extrabold text-ink">Sedang dijual sekarang</h2>
              <p className="text-[13.5px] text-ink-3">Hasil panen yang masih tersedia dan bisa dibeli.</p>
              {!aktif?.length ? (
                <p className="mt-3 rounded-2xl bg-sunken p-4 text-[14px] text-ink-2">Belum ada stok yang dijual.</p>
              ) : (
                <ul className="mt-3 divide-y divide-black/5">
                  {aktif.map((l) => (
                    <li key={l.id} className="flex items-center justify-between gap-3 py-2.5 text-[14px]">
                      <div className="min-w-0">
                        <p className="truncate font-bold text-ink">{l.ownerName}</p>
                        <p className="text-[12.5px] text-ink-3">{l.desa}, {l.kecamatan}</p>
                      </div>
                      <div className="num shrink-0 text-right">
                        <p className="font-extrabold text-ink">{l.jumlah.toLocaleString('id-ID')} kg</p>
                        <p className="text-[12.5px] text-ink-2">{rp(l.harga)}/kg</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <Link href="/peta" className={buttonClass('secondary', 'md', 'mt-3 w-full')}>Lihat di peta</Link>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

function isoBulan(t: number) {
  return new Date(t + 7 * 3_600_000).toISOString().slice(0, 7);
}
