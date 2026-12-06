'use client';

import { useMemo, useState } from 'react';
import { ChartLegend, PriceChart } from '@/components/charts/PriceChart';
import { CommodityArt, artSrc } from '@/components/ui/CommodityArt';
import { Segmented, Skeleton, Tag } from '@/components/ui/primitives';
import { useCommodity, useUrlState } from '@/lib/hooks';
import { pickForecast } from '@/lib/recommend';
import { commodityBySlug, summary } from '@/lib/data';
import { useSession } from '@/components/session/useSession';
import { addDays, dShort, num, pct, rp } from '@/lib/format';
import { KOMODITAS_COLOR } from '@/lib/lapak';
import { DEMO_COMMODITIES, PILOT } from '@/lib/wilayah';

/** Harga dan prediksi: foto komoditas, harga terkini, prediksi, rentang, dan akurasi dibanding baseline. */
export default function ForecastView({ initial }: { initial: { c: string; p: number } }) {
  const [sel, set] = useUrlState({ c: DEMO_COMMODITIES.some((d) => d.slug === initial.c) ? initial.c : 'cabai-rawit-merah', p: PILOT.provinceId });
  const detail = useCommodity(sel.c);
  const [horizon, setHorizon] = useState<7 | 14>(7);
  const s = detail?.provinces[String(PILOT.provinceId)];
  const last = detail?.dates[detail.dates.length - 1] ?? summary.dataEnd;
  const pick = useMemo(() => (detail && s ? pickForecast(s.kpi.last, s.forecast, detail.metrics, horizon) : null), [detail, s, horizon]);
  const name = DEMO_COMMODITIES.find((c) => c.slug === sel.c)?.name ?? sel.c;
  const color = KOMODITAS_COLOR[sel.c] ?? '#1d7a3c';
  const naik = pick ? pick.changePct > 0 : false;
  const { session } = useSession();
  const peran = session?.role ?? null;
  const hap = commodityBySlug.get(sel.c)?.hap;

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-8 lg:px-8">
      <p className="text-[14px] font-bold text-sky-600">Harga & prediksi</p>
      <h1 className="mt-1 text-[28px] font-extrabold leading-tight text-ink sm:text-[32px]">{PILOT.province}</h1>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div role="radiogroup" aria-label="Komoditas" className="flex flex-wrap gap-2">
          {DEMO_COMMODITIES.map((c) => {
            const on = c.slug === sel.c;
            return (
              <button key={c.slug} role="radio" aria-checked={on} onClick={() => set({ c: c.slug })} className={`inline-flex h-10 items-center gap-2 rounded-full pl-1.5 pr-4 text-[13.5px] font-bold transition-all hover:scale-105 ${on ? 'text-white shadow-md' : 'bg-white text-ink-2 ring-1 ring-black/5'}`} style={on ? { background: KOMODITAS_COLOR[c.slug] } : undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={artSrc(c.slug)} alt="" className="h-7 w-7 rounded-full object-cover" />
                {c.short}
              </button>
            );
          })}
        </div>
        <Segmented label="Horizon" value={horizon} onChange={setHorizon} options={[{ value: 7, label: '7 hari' }, { value: 14, label: '14 hari' }]} />
      </div>

      {!detail || !s || !pick ? (
        <Skeleton className="mt-6 h-[420px]" />
      ) : (
        <div key={sel.c + horizon} className="page-in">
          <div className="mt-5 grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
            <div className="relative min-h-[230px] overflow-hidden rounded-[28px] shadow-[0_18px_44px_rgba(16,35,63,0.16)]">
              <CommodityArt slug={sel.c} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <p className="text-[13px] font-bold text-white/85">{name} · {dShort(last)}</p>
                <p className="num text-[34px] font-extrabold leading-none">{rp(pick.base)}<span className="text-[14px] font-semibold text-white/80">/kg</span></p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 content-start">
              <div className="rounded-[24px] p-4" style={{ background: `${color}22` }}>
                <p className="text-[12.5px] font-semibold text-ink-2">Prediksi {dShort(addDays(last, horizon))}</p>
                <p className="num mt-1 text-[26px] font-extrabold text-ink">{rp(pick.mid)}</p>
                <p className="num text-[14px] font-extrabold" style={{ color: naik ? '#c0392b' : '#13753a' }}>{pct(pick.changePct)} dalam {horizon} hari</p>
              </div>
              <div className="rounded-[24px] bg-sky-100 p-4">
                <p className="text-[12.5px] font-semibold text-ink-2">Rentang 80%</p>
                <p className="num mt-1 text-[26px] font-extrabold text-ink">{num(pick.lo80 / 1000, 1)}–{num(pick.hi80 / 1000, 1)} rb</p>
                <p className="num text-[13px] text-ink-2">95%: {num(pick.lo95 / 1000, 1)}–{num(pick.hi95 / 1000, 1)} rb</p>
              </div>
              <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-white p-4 shadow-[0_8px_22px_rgba(16,35,63,0.08)] ring-1 ring-black/5">
                <div>
                  <p className="text-[12.5px] font-semibold text-ink-3">Akurasi (MAPE)</p>
                  <p className="num text-[22px] font-extrabold text-ink">{pick.mapeModel != null ? `${num(pick.mapeModel, 1)}%` : '–'} <span className="text-[13px] font-semibold text-ink-3">baseline {pick.mapeBaseline != null ? num(pick.mapeBaseline, 1) : '–'}%</span></p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Tag tone={pick.source === 'model' ? 'daun' : 'padi'}>{pick.source === 'model' ? 'Model mengalahkan baseline' : 'Memakai baseline'}</Tag>
                  {pick.confidence === 'rendah' && <Tag tone="chili">Keyakinan rendah</Tag>}
                </div>
              </div>
            </div>
          </div>
          {(() => {
            const bulat = (v: number) => Math.round(v / 100) * 100;
            const lo = bulat(Math.min(pick.base, pick.mid) * 0.98);
            const hi = bulat(Math.max(pick.base, pick.mid) * 1.02);
            const judul = peran === 'usaha' ? 'Harga beli yang wajar' : peran === 'pemerintah' ? 'Kisaran harga wajar' : 'Harga jual yang pas';
            const saran =
              peran === 'usaha'
                ? naik
                  ? `Harga diperkirakan naik, jadi beli di bawah ${rp(hi)}/kg sekarang lebih menguntungkan daripada menunggu.`
                  : `Harga cenderung stabil atau turun, jadi tawar di sekitar ${rp(lo)}/kg dan jangan terburu-buru.`
                : peran === 'pemerintah'
                  ? `Harga di luar ${rp(lo)}–${rp(hi)}/kg dalam ${horizon} hari ke depan perlu dicermati untuk intervensi.`
                  : naik
                    ? `Harga diperkirakan naik, jadi pasang lapak di dekat ${rp(hi)}/kg. Menahan sebentar bisa lebih menguntungkan.`
                    : `Harga cenderung turun, jadi pasang di sekitar ${rp(lo)}–${rp(bulat(pick.base))}/kg agar cepat laku.`;
            return (
              <div data-tour="harga-pas" className="mt-4 flex flex-wrap items-center gap-4 rounded-[28px] bg-daun-50 p-5 ring-1 ring-black/5">
                <div className="min-w-[220px]">
                  <p className="text-[13.5px] font-bold text-daun-700">{judul} · {horizon} hari ke depan</p>
                  <p className="num mt-1 text-[30px] font-extrabold leading-none text-ink">{rp(lo)}–{rp(hi)}<span className="text-[14px] font-semibold text-ink-2">/kg</span></p>
                </div>
                <p className="min-w-[240px] flex-1 text-[15px] leading-relaxed text-ink-2">{saran}{hap ? ` Acuan HAP ${rp(hap.lo)}–${rp(hap.hi)}/kg.` : ''}</p>
              </div>
            );
          })()}
          <div className="mt-4 rounded-[28px] bg-white p-5 shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5">
            <PriceChart detail={detail} provinceId={PILOT.provinceId} days={60} showAnomalies height={340} />
            <div className="mt-3">
              <ChartLegend
                items={[
                  { color: '#1d7a3c', label: 'Aktual' },
                  { color: '#e2562e', label: 'Prediksi', dashed: true },
                  { color: '#e2562e', label: 'Rentang 80%', band: true },
                ]}
              />
            </div>
          </div>
          <p className="mt-3 text-[12.5px] text-ink-3">Estimasi, bukan jaminan. Data Bapanas tingkat provinsi.</p>
        </div>
      )}
    </div>
  );
}
