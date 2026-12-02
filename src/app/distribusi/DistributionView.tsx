'use client';

import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import { DataStamp, Filters, PageHead } from '@/components/Filters';
import { Card, CardHead, Segmented, Skeleton, Stat, Note, Tag } from '@/components/ui/primitives';
import type { MapPoint, MapRoute } from '@/components/map/ProvinceMap';
import { useCommodity, useLive, useUrlState } from '@/lib/hooks';
import { provName, provinceById, summary } from '@/lib/data';
import { DEFAULT_DIST, rankSuppliers, type DistParams } from '@/lib/distribution';
import { num, pct, rp, rpShort } from '@/lib/format';

const ProvinceMap = dynamic(() => import('@/components/map/ProvinceMap'), { ssr: false, loading: () => <Skeleton className="h-[420px]" /> });

export default function DistributionView({ initial }: { initial: { c: string; p: number } }) {
  const [sel, set] = useUrlState(initial);
  const detail = useCommodity(sel.c);
  const live = useLive(sel.c);
  const [params, setParams] = useState<DistParams>(DEFAULT_DIST);
  const [onlyIsland, setOnlyIsland] = useState(false);
  const available = useMemo(() => (detail ? new Set(Object.keys(detail.provinces)) : undefined), [detail]);
  const pid = detail && !detail.provinces[String(sel.p)] ? Number(Object.keys(detail.provinces)[0]) : sel.p;
  const dest = provinceById.get(pid);
  const destSeries = detail?.provinces[String(pid)];
  const hasProducer = !!detail?.producerName;
  const p = useMemo(() => (hasProducer ? params : { ...params, buyLevel: 'konsumen' as const }), [hasProducer, params]);

  const ranked = useMemo(() => {
    if (!detail) return [];
    const r = rankSuppliers(detail, summary.provinces, pid, p);
    return onlyIsland ? r.filter((x) => !x.sea) : r;
  }, [detail, pid, p, onlyIsland]);
  const top = ranked.slice(0, 8);
  const best = ranked[0];

  const points: MapPoint[] = useMemo(() => {
    if (!detail || !dest) return [];
    const topIds = new Set(ranked.slice(0, 3).map((x) => x.province.id));
    return summary.provinces
      .filter((x) => detail.provinces[String(x.id)])
      .map((x) => ({
        id: x.id,
        lat: x.lat,
        lon: x.lon,
        color: x.id === pid ? '#e2562e' : topIds.has(x.id) ? '#0f9488' : '#bfe39a',
        radius: x.id === pid ? 13 : topIds.has(x.id) ? 11 : 6,
        label: x.name,
        sub: x.id === pid ? `Tujuan · ${rp(detail.provinces[String(x.id)].kpi.last)}/kg` : `${rp(detail.provinces[String(x.id)].kpi.last)}/kg`,
      }));
  }, [detail, dest, ranked, pid]);
  const routes: MapRoute[] = useMemo(
    () => (dest ? ranked.slice(0, 3).filter((x) => x.savingPerKg > 0).map((x, i) => ({ from: [x.province.lon, x.province.lat], to: [dest.lon, dest.lat], color: '#0f9488', width: 4 - i })) : []),
    [ranked, dest],
  );

  const num0 = (v: string) => Math.max(0, Number(v.replace(/\D/g, '')) || 0);

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 lg:px-8">
      <PageHead
        eyebrow="Smart Distribution Recommendation"
        title={
          best && destSeries ? (
            best.savingPerKg > 0 ? (
              <>
                Ambil dari {best.province.name}: hemat ±{rp(best.savingPerKg)}/kg ke {provName(pid)}
              </>
            ) : (
              <>Belum ada pemasok yang lebih murah untuk {provName(pid)} setelah ongkos angkut</>
            )
          ) : (
            'Memuat rekomendasi…'
          )
        }
        sub="Peringkat provinsi pemasok berdasarkan selisih bersih: harga tujuan − (harga beli + ongkos angkut). Semua asumsi ongkos bisa diubah."
      />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 rounded-[20px] border border-line bg-card p-4 shadow-[var(--shadow-card)]">
        <Filters c={sel.c} p={pid} onChange={set} available={available} />
        <DataStamp live={live} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHead title="Asumsi pengiriman" sub="Estimasi, bukan penawaran logistik" />
          <div className="space-y-4">
            <Field label="Volume pengiriman" suffix="kg">
              <input inputMode="numeric" value={num(p.volumeKg)} onChange={(e) => setParams({ ...params, volumeKg: Math.max(1, num0(e.target.value)) })} className={inputCls} />
            </Field>
            <Field label="Ongkos angkut darat" suffix="Rp/kg per 100 km">
              <input inputMode="numeric" value={num(p.costPer100km)} onChange={(e) => setParams({ ...params, costPer100km: num0(e.target.value) })} className={inputCls} />
            </Field>
            <Field label="Tambahan lintas laut" suffix="Rp/kg">
              <input inputMode="numeric" value={num(p.seaSurcharge)} onChange={(e) => setParams({ ...params, seaSurcharge: num0(e.target.value) })} className={inputCls} />
            </Field>
            <Field label="Biaya tetap per pengiriman" suffix="Rp">
              <input inputMode="numeric" value={num(p.fixedCost)} onChange={(e) => setParams({ ...params, fixedCost: num0(e.target.value) })} className={inputCls} />
            </Field>
            {hasProducer && (
              <div className="flex flex-col gap-1.5">
                <span className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">Beli di tingkat</span>
                <Segmented label="Tingkat harga beli" value={params.buyLevel} onChange={(v) => setParams({ ...params, buyLevel: v })} options={[{ value: 'konsumen', label: 'Pasar (konsumen)' }, { value: 'produsen', label: 'Petani (produsen)' }]} />
              </div>
            )}
            <label className="flex items-center gap-2 text-[13.5px] font-semibold text-ink-2">
              <input type="checkbox" checked={onlyIsland} onChange={(e) => setOnlyIsland(e.target.checked)} className="h-4 w-4 accent-[#13753a]" />
              Hanya pemasok satu pulau
            </label>
            <Note>Jarak = garis lurus × 1,3 (faktor jalan). Lintas laut ditambah biaya penyeberangan. Harga = snapshot terakhir.</Note>
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-8">
          {!detail || !destSeries ? (
            <Skeleton className="h-[520px]" />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Stat label={`Harga di ${provName(pid)}`} value={rp(destSeries.kpi.last)} sub="tujuan, per kg" />
                <Stat accent label="Harga tiba terbaik" value={best ? rp(best.landedPerKg) : '–'} sub={best ? `dari ${best.province.name}` : ''} />
                <Stat label="Hemat per kg" value={best ? rp(Math.max(0, best.savingPerKg)) : '–'} sub={best ? pct(best.savingPct, 1) + ' dari harga tujuan' : ''} />
                <Stat label={`Hemat ${num(p.volumeKg)} kg`} value={best ? rpShort(Math.max(0, best.savingTotal)) : '–'} sub="per pengiriman" />
              </div>
              <Card className="p-3">
                <ProvinceMap points={points} selected={pid} onSelect={(id) => set({ p: id })} routes={routes} height={380} />
                <div className="flex flex-wrap gap-4 px-2 pb-1 pt-3 text-[12.5px] text-ink-2">
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#e2562e]" />Tujuan</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#0f9488]" />3 pemasok terbaik</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#cfd8cb]" />Provinsi lain</span>
                  <span className="text-ink-3">Klik titik untuk mengganti tujuan</span>
                </div>
              </Card>
            </>
          )}
        </div>
      </div>

      {detail && destSeries && (
        <Card className="mt-4">
          <CardHead title="Peringkat pemasok alternatif" sub={`${detail.name} ke ${provName(pid)}`} right={<Tag tone="daun">{ranked.filter((x) => x.savingPerKg > 0).length} provinsi menguntungkan</Tag>} />
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[760px] text-[13.5px]">
              <thead className="bg-sunken text-left text-[12px] text-ink-3">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">#</th>
                  <th className="px-3 py-2.5 font-semibold">Provinsi asal</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Harga beli</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Jarak</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Ongkos/kg</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Harga tiba</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Hemat/kg</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Prediksi 7h asal</th>
                </tr>
              </thead>
              <tbody>
                {top.map((x, i) => (
                  <tr key={x.province.id} className="border-t border-line">
                    <td className="num px-3 py-2 text-ink-3">{i + 1}</td>
                    <td className="px-3 py-2 font-semibold text-ink">
                      {x.province.name} {x.sea && <span className="ml-1 rounded-full bg-sunken px-1.5 py-0.5 text-[10.5px] font-bold text-ink-3">lintas laut</span>}
                    </td>
                    <td className="num px-3 py-2 text-right">{rp(x.buyPrice)}</td>
                    <td className="num px-3 py-2 text-right">{num(x.distanceKm)} km</td>
                    <td className="num px-3 py-2 text-right">{rp(x.transportPerKg)}</td>
                    <td className="num px-3 py-2 text-right font-semibold">{rp(x.landedPerKg)}</td>
                    <td className={`num px-3 py-2 text-right font-bold ${x.savingPerKg > 0 ? 'text-low-ink' : 'text-high-ink'}`}>
                      {x.savingPerKg > 0 ? rp(x.savingPerKg) : `−${rp(Math.abs(x.savingPerKg))}`}
                    </td>
                    <td className="num px-3 py-2 text-right text-ink-2">{x.forecast7 ? rp(x.forecast7) : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

const inputCls = 'num h-11 w-full rounded-xl border border-line-strong bg-card px-3.5 text-[14.5px] font-semibold text-ink focus:border-daun-600';

function Field({ label, suffix, children }: { label: string; suffix: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">{label}</span>
      {children}
      <span className="text-[12px] text-ink-3">{suffix}</span>
    </label>
  );
}
