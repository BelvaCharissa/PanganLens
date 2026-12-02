'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DataStamp, Filters, PageHead } from '@/components/Filters';
import { ChartLegend, PriceChart } from '@/components/charts/PriceChart';
import { Card, CardHead, Delta, Segmented, Skeleton, Stat, Note, buttonClass, Tag } from '@/components/ui/primitives';
import { useCommodity, useLive, useUrlState } from '@/lib/hooks';
import { provName, summary } from '@/lib/data';
import { addDays, dLong, dShort, num, pct, rp } from '@/lib/format';

export default function ForecastView({ initial }: { initial: { c: string; p: number } }) {
  const [sel, set] = useUrlState(initial);
  const detail = useCommodity(sel.c);
  const live = useLive(sel.c);
  const [horizon, setHorizon] = useState<7 | 14>(7);
  const available = useMemo(() => (detail ? new Set(Object.keys(detail.provinces)) : undefined), [detail]);
  const pid = detail && !detail.provinces[String(sel.p)] ? Number(Object.keys(detail.provinces)[0]) : sel.p;
  const s = detail?.provinces[String(pid)];
  const cs = summary.commodities.find((c) => c.slug === sel.c)!;
  const last = detail?.dates[detail.dates.length - 1] ?? summary.dataEnd;

  const metricRows = useMemo(
    () =>
      detail
        ? Object.entries(detail.metrics)
            .map(([h, m]) => ({ h: Number(h), model: m.mape_model, naif: m.mape_naive }))
            .sort((a, b) => a.h - b.h)
        : [],
    [detail],
  );
  const m7 = detail?.metrics['7'];
  const better = m7 ? m7.mape_model < m7.mape_naive : false;
  const fc = s?.forecast;
  const target = fc ? fc[horizon - 1] : null;

  // akurasi semua komoditas (h=7)
  const allAcc = summary.commodities.filter((c) => c.mape7 != null);

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 lg:px-8">
      <PageHead
        eyebrow="AI Price Forecasting"
        title={
          s && target ? (
            <>
              {cs.name} di {provName(pid)} diperkirakan {rp(target[0])}/kg pada {dShort(addDays(last, horizon))}
            </>
          ) : (
            'Memuat prediksi…'
          )
        }
        sub="Model gradient boosting dilatih pada harga harian semua provinsi. Rentang menunjukkan 80% kemungkinan berdasarkan kesalahan backtest."
      />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 rounded-[20px] border border-line bg-card p-4 shadow-[var(--shadow-card)]">
        <Filters
          c={sel.c}
          p={pid}
          onChange={set}
          available={available}
          extra={
            <div className="flex flex-col gap-1">
              <span className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">Horizon</span>
              <Segmented label="Horizon prediksi" value={horizon} onChange={setHorizon} options={[{ value: 7, label: '7 hari' }, { value: 14, label: '14 hari' }]} />
            </div>
          }
        />
        <DataStamp live={live} />
      </div>

      {!detail || !s || !fc ? (
        <Skeleton className="mt-6 h-[420px]" />
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label={`Harga ${dShort(last)}`} value={rp(s.kpi.last)} sub="titik awal prediksi" />
            <Stat accent label={`Prediksi ${horizon} hari`} value={rp(target![0])} sub={<>perubahan <b>{pct((target![0] / s.kpi.last - 1) * 100)}</b></>} />
            <Stat label="Rentang 80%" value={<span className="text-[19px]">{rp(target![1])} – {rp(target![2])}</span>} sub="batas bawah – atas" />
            <Stat
              label="Akurasi 7 hari (MAPE)"
              value={m7 ? `${num(m7.mape_model, 1)}%` : '–'}
              sub={m7 ? <>baseline naif {num(m7.mape_naive, 1)}% · {better ? <b className="text-low-ink">lebih baik</b> : <b className="text-mid-ink">belum lebih baik</b>}</> : 'belum ada backtest'}
            />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-8">
              <CardHead title="Aktual 60 hari + prediksi 14 hari" sub={`${provName(pid)} · Rp/kg · area merah muda = periode prediksi`} />
              <PriceChart detail={detail} provinceId={pid} days={60} showAnomalies height={340} />
              <div className="mt-3">
                <ChartLegend
                  items={[
                    { color: '#13753a', label: 'Aktual' },
                    { color: '#e2562e', label: 'Prediksi', dashed: true },
                    { color: '#e2562e', label: 'Rentang 80%', band: true },
                    { color: '#9aa59c', label: 'Nasional', dashed: true },
                  ]}
                />
              </div>
            </Card>
            <Card className="lg:col-span-4">
              <CardHead title="Tabel prediksi harian" sub="Rp/kg" />
              <div className="max-h-[380px] overflow-auto rounded-xl border border-line">
                <table className="w-full text-[13px]">
                  <thead className="sticky top-0 bg-sunken text-left text-[11.5px] text-ink-3">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Tanggal</th>
                      <th className="px-3 py-2 text-right font-semibold">Prediksi</th>
                      <th className="px-3 py-2 text-right font-semibold">Rentang</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fc.map(([mid, lo, hi], i) => (
                      <tr key={i} className={`border-t border-line ${i + 1 === horizon ? 'bg-daun-50 font-semibold' : ''}`}>
                        <td className="px-3 py-1.5">
                          {dShort(addDays(last, i + 1))} <span className="text-ink-3">(+{i + 1})</span>
                        </td>
                        <td className="num px-3 py-1.5 text-right">{rp(mid)}</td>
                        <td className="num px-3 py-1.5 text-right text-[12px] text-ink-3">
                          {num(lo / 1000, 1)}–{num(hi / 1000, 1)} rb
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHead
                title="Uji akurasi per horizon (backtest)"
                sub="MAPE pada 21 hari terakhir yang tidak dipakai melatih maupun mengkalibrasi model; makin rendah makin baik."
                right={<Tag tone={better ? 'daun' : 'padi'}>{better ? 'Model > baseline' : 'Setara baseline'}</Tag>}
              />
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metricRows} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="rgba(16, 38, 26,0.08)" />
                    <XAxis dataKey="h" tickFormatter={(h) => `${h}h`} tick={{ fontSize: 11.5, fill: '#63766a' }} tickLine={false} axisLine={{ stroke: 'rgba(16, 38, 26,0.2)' }} />
                    <YAxis tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11.5, fill: '#63766a' }} tickLine={false} axisLine={false} />
                    <Tooltip formatter={(v) => `${num(Number(v), 2)}%`} labelFormatter={(h) => `Horizon ${h} hari`} />
                    <Legend wrapperStyle={{ fontSize: 12.5 }} />
                    <Bar dataKey="model" name="Model PanganLens" fill="#13753a" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="naif" name="Baseline naif (harga tetap)" fill="#cfd8cb" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card className="lg:col-span-5">
              <CardHead title="Anomali & catatan" />
              {s.anomalies.length ? (
                <ul className="mb-4 space-y-1.5 text-[13.5px]">
                  {s.anomalies.slice(-5).reverse().map((i) => (
                    <li key={i} className="flex items-center justify-between rounded-xl bg-high-soft/60 px-3 py-2">
                      <span className="font-semibold text-high-ink">Lonjakan {dLong(detail.dates[i])}</span>
                      <span className="num text-ink-2">{rp(s.prices[i])}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mb-4 rounded-xl bg-low-soft px-3 py-2 text-[13.5px] font-semibold text-low-ink">Tidak ada lonjakan tidak wajar dalam periode data.</p>
              )}
              <Note>Fitur model: perubahan harga 1–28 hari, rata-rata bergerak, volatilitas, selisih terhadap nasional, tren nasional, posisi antarprovinsi, hari dalam minggu, dan curah hujan 7/30 hari.</Note>
              <div className="mt-3">
                <Note>Prediksi adalah alat bantu. Kejutan pasokan (bencana, hari raya, kebijakan impor) belum tentu tertangkap model.</Note>
              </div>
              <Link href={`/asisten?c=${sel.c}&p=${pid}`} className={buttonClass('primary', 'sm', 'mt-4 w-full')}>
                Minta asisten menjelaskan prediksi ini
              </Link>
            </Card>
          </div>

          <Card className="mt-4">
            <CardHead title="Akurasi model per komoditas (horizon 7 hari)" sub="Kesalahan rata-rata absolut dalam persen pada data uji" />
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {allAcc.map((c) => (
                <button key={c.slug} onClick={() => set({ c: c.slug })} className={`rounded-2xl border p-3 text-left hover:border-daun-600 ${c.slug === sel.c ? 'border-daun-600 bg-daun-50' : 'border-line'}`}>
                  <div className="text-[13.5px] font-bold text-ink">{c.name}</div>
                  <div className="num mt-1 text-[13px] text-ink-2">
                    model <b className="text-ink">{num(c.mape7, 1)}%</b> · naif {num(c.mapeNaive7, 1)}%{' '}
                    <Delta value={c.mape7 != null && c.mapeNaive7 ? ((c.mape7 - c.mapeNaive7) / c.mapeNaive7) * 100 : null} d={0} />
                  </div>
                </button>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
