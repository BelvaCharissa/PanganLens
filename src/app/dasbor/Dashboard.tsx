'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { DataStamp, Filters, PageHead } from '@/components/Filters';
import { ChartLegend, PriceChart } from '@/components/charts/PriceChart';
import { FactorBars, ScoreRing } from '@/components/charts/FactorBars';
import { ActionList } from '@/components/ActionList';
import { Card, CardHead, Delta, RiskBadge, Segmented, Skeleton, Stat, Tag, buttonClass, Note } from '@/components/ui/primitives';
import { IconDownload, IconRain } from '@/components/ui/icons';
import { useCommodity, useLive, useUrlState } from '@/lib/hooks';
import { provName, summary } from '@/lib/data';
import { recommendActions } from '@/lib/actions';
import { rankSuppliers, DEFAULT_DIST, lastValue } from '@/lib/distribution';
import { RISK } from '@/lib/risk';
import { dLong, pct, rp } from '@/lib/format';

type SortKey = 'name' | 'last' | 'd7' | 'f7' | 'score';

export default function Dashboard({ initial }: { initial: { c: string; p: number } }) {
  const [sel, set] = useUrlState(initial);
  const detail = useCommodity(sel.c);
  const live = useLive(sel.c);
  const [range, setRange] = useState(90);
  const [view, setView] = useState<'harga' | 'rantai'>('harga');
  const [sort, setSort] = useState<{ k: SortKey; dir: 1 | -1 }>({ k: 'score', dir: -1 });

  const available = useMemo(() => (detail ? new Set(Object.keys(detail.provinces)) : undefined), [detail]);
  const pid = detail && !detail.provinces[String(sel.p)] ? Number(Object.keys(detail.provinces)[0]) : sel.p;
  const s = detail?.provinces[String(pid)];
  const cs = summary.commodities.find((c) => c.slug === sel.c)!;

  const suppliers = useMemo(() => (detail ? rankSuppliers(detail, summary.provinces, pid, DEFAULT_DIST) : []), [detail, pid]);
  const actions = useMemo(
    () => (detail && s ? recommendActions(detail, s, suppliers[0] ? { name: suppliers[0].province.name, savingPerKg: suppliers[0].savingPerKg } : null) : []),
    [detail, s, suppliers],
  );

  const rows = useMemo(() => {
    if (!detail) return [];
    const r = Object.entries(detail.provinces).map(([id, v]) => ({
      id: Number(id),
      name: provName(id),
      last: live?.ok && live.provinces[id] ? live.provinces[id] : v.kpi.last,
      d7: v.kpi.d7,
      f7: v.kpi.f7,
      score: v.risk.score,
      level: v.risk.level,
      vsHap: v.kpi.vsHap,
    }));
    return r.sort((a, b) => {
      const va = a[sort.k];
      const vb = b[sort.k];
      return (typeof va === 'string' ? va.localeCompare(vb as string) : (va as number) - (vb as number)) * sort.dir;
    });
  }, [detail, sort, live]);

  const unstable = useMemo(
    () => (detail ? Object.entries(detail.provinces).sort((a, b) => b[1].kpi.cv30 - a[1].kpi.cv30).slice(0, 5) : []),
    [detail],
  );

  const livePrice = live?.ok ? live.provinces[String(pid)] : undefined;
  const lp = s ? lastValue(s.producer) : null;

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 lg:px-8">
      <PageHead
        eyebrow="Food Market Dashboard"
        title={s ? <>{cs.name} di {provName(pid)}: {s.kpi.f7 > 1 ? 'diprediksi naik' : s.kpi.f7 < -1 ? 'diprediksi turun' : 'cenderung stabil'} {pct(s.kpi.f7)} dalam 7 hari</> : 'Memuat…'}
        sub="Harga terkini, tren, posisi terhadap harga acuan, dan tindakan yang disarankan."
        right={
          <a href={`/api/export/${sel.c}`} className={buttonClass('secondary', 'sm')}>
            <IconDownload size={16} /> Unduh CSV
          </a>
        }
      />

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 rounded-[20px] border border-line bg-card p-4 shadow-[var(--shadow-card)]">
        <Filters c={sel.c} p={pid} onChange={set} available={available} />
        <DataStamp live={live} />
      </div>

      {!detail || !s ? (
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <>
          {/* KPI */}
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
            <Stat
              accent
              label={livePrice ? 'Harga hari ini (live)' : 'Harga terkini'}
              value={rp(livePrice ?? s.kpi.last)}
              sub={livePrice ? `Bapanas, ${dLong(live!.date)}` : `per kg · ${dLong(summary.dataEnd)}`}
            />
            <Stat label="Perubahan 7 hari" value={<Delta value={s.kpi.d7} />} sub={`30 hari: ${pct(s.kpi.d30)}`} />
            <Stat label="Prediksi 7 hari" value={<Delta value={s.kpi.f7} />} sub={s.forecast ? `${rp(s.forecast[6][1])} – ${rp(s.forecast[6][2])}` : '–'} />
            <Stat
              label="Terhadap HAP"
              value={s.kpi.vsHap == null ? '–' : <Delta value={s.kpi.vsHap} />}
              sub={detail.hap.text ? `HAP ${detail.hap.text}` : 'HAP tidak tersedia'}
            />
            <Stat label="Gejolak 30 hari" value={pct(s.kpi.cv30, 1, false)} sub="koefisien variasi" />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-12">
            {/* Grafik */}
            <Card className="lg:col-span-8">
              <CardHead
                title={view === 'harga' ? 'Tren harga & prediksi 14 hari' : 'Rantai pasok: harga produsen vs konsumen'}
                sub={view === 'harga' ? `${provName(pid)} dibanding rata-rata nasional · Rp/kg` : lp ? `Selisih saat ini ${pct((s.kpi.last / lp - 1) * 100, 0, false)} dari harga produsen` : 'Data produsen tidak tersedia untuk provinsi/komoditas ini'}
                right={
                  <div className="flex flex-wrap justify-end gap-2">
                    {detail.producerName && (
                      <Segmented size="sm" label="Tampilan" value={view} onChange={setView} options={[{ value: 'harga', label: 'Harga' }, { value: 'rantai', label: 'Rantai pasok' }]} />
                    )}
                    <Segmented size="sm" label="Rentang" value={range} onChange={setRange} options={[{ value: 30, label: '30H' }, { value: 90, label: '90H' }, { value: 180, label: 'Semua' }]} />
                  </div>
                }
              />
              <PriceChart
                detail={detail}
                provinceId={pid}
                days={range}
                forecast={view === 'harga'}
                producer={view === 'rantai'}
                national={view === 'harga'}
                showAnomalies={view === 'harga'}
                livePoint={livePrice && live?.date && live.date > summary.dataEnd ? { date: live.date, price: livePrice } : null}
              />
              <div className="mt-3">
                <ChartLegend
                  items={
                    view === 'harga'
                      ? [
                          { color: '#13753a', label: provName(pid) },
                          { color: '#9aa59c', label: 'Nasional', dashed: true },
                          { color: '#e2562e', label: 'Prediksi', dashed: true },
                          { color: '#e2562e', label: 'Rentang 80%', band: true },
                          { color: '#a76f00', label: 'Batas atas HAP', dashed: true },
                        ]
                      : [
                          { color: '#13753a', label: 'Konsumen' },
                          { color: '#a76f00', label: 'Produsen' },
                        ]
                  }
                />
              </div>
              {view === 'harga' && s.anomalies.length > 0 && (
                <p className="mt-3 text-[12.5px] text-ink-3">
                  Titik bercincin merah = lonjakan harian tidak wajar (z-score &gt; 2,5 terhadap 30 hari sebelumnya).
                </p>
              )}
            </Card>

            {/* Risiko */}
            <Card className="lg:col-span-4">
              <CardHead title="Skor risiko wilayah" sub="Gabungan 5 faktor (0–100)" right={<RiskBadge level={s.risk.level} />} />
              <div className="mb-5 flex items-center gap-4">
                <ScoreRing score={s.risk.score} color={RISK[s.risk.level].color} />
                <p className="text-[13.5px] leading-relaxed text-ink-2">
                  {s.risk.level === 'tinggi'
                    ? 'Perlu tindakan segera: harga tinggi dan cenderung naik.'
                    : s.risk.level === 'sedang'
                      ? 'Waspada: beberapa faktor mulai menekan harga.'
                      : 'Aman: harga relatif terkendali.'}
                  {s.rain.extreme && (
                    <span className="mt-2 flex items-center gap-1.5 text-[12.5px] font-semibold text-mid-ink">
                      <IconRain size={16} /> Hujan 30 hari {s.rain.mm30} mm (ekstrem)
                    </span>
                  )}
                </p>
              </div>
              <FactorBars factors={s.risk.factors} />
              <Link href={`/peta?c=${sel.c}&p=${pid}`} className={buttonClass('secondary', 'sm', 'mt-5 w-full')}>
                Bandingkan di peta risiko
              </Link>
            </Card>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-5">
              <CardHead title="Tindakan yang disarankan" sub="Dari mesin aturan berbasis skor & prediksi" />
              <ActionList items={actions} limit={5} />
              <Link href={`/asisten?c=${sel.c}&p=${pid}`} className={buttonClass('primary', 'sm', 'mt-4 w-full')}>
                Tanya asisten: kenapa harga {cs.name.toLowerCase()} bergerak?
              </Link>
            </Card>

            <Card className="lg:col-span-7">
              <CardHead
                title="Peringkat provinsi"
                sub={`${rows.length} provinsi dengan data cukup · klik baris untuk memilih`}
                right={<Tag tone="daun">{live?.ok ? 'Harga live' : 'Snapshot'}</Tag>}
              />
              <div className="max-h-[430px] overflow-auto rounded-xl border border-line">
                <table className="w-full text-[13.5px]">
                  <thead className="sticky top-0 z-10 bg-sunken text-left text-[12px] text-ink-3">
                    <tr>
                      {(
                        [
                          ['name', 'Provinsi'],
                          ['last', 'Harga'],
                          ['d7', '7 hari'],
                          ['f7', 'Prediksi 7h'],
                          ['score', 'Risiko'],
                        ] as [SortKey, string][]
                      ).map(([k, label]) => (
                        <th key={k} className={`px-3 py-2.5 font-semibold ${k !== 'name' ? 'text-right' : ''}`}>
                          <button
                            className="inline-flex items-center gap-1 hover:text-ink"
                            onClick={() => setSort((o) => ({ k, dir: o.k === k ? (o.dir === 1 ? -1 : 1) : k === 'name' ? 1 : -1 }))}
                            aria-label={`Urutkan menurut ${label}`}
                          >
                            {label}
                            {sort.k === k && <span aria-hidden>{sort.dir === 1 ? '↑' : '↓'}</span>}
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr
                        key={r.id}
                        onClick={() => set({ p: r.id })}
                        className={`cursor-pointer border-t border-line transition-colors hover:bg-daun-50 ${r.id === pid ? 'bg-daun-50' : ''}`}
                      >
                        <td className="px-3 py-2 font-semibold text-ink">{r.name}</td>
                        <td className="num px-3 py-2 text-right">{rp(r.last)}</td>
                        <td className="px-3 py-2 text-right">
                          <Delta value={r.d7} />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <Delta value={r.f7} />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <RiskBadge level={r.level} score={r.score} size="sm" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          <Card className="mt-4">
            <CardHead title="Wilayah dengan harga paling tidak stabil" sub="Koefisien variasi harga 30 hari terakhir" />
            <div className="grid gap-3 sm:grid-cols-5">
              {unstable.map(([id, v], i) => (
                <button key={id} onClick={() => set({ p: Number(id) })} className="rounded-2xl border border-line p-3.5 text-left hover:border-daun-600">
                  <div className="text-[12px] font-semibold text-ink-3">#{i + 1}</div>
                  <div className="mt-0.5 font-bold text-ink">{provName(id)}</div>
                  <div className="num mt-1 text-[20px] font-extrabold text-high-ink">{pct(v.kpi.cv30, 1, false)}</div>
                  <div className="text-[12px] text-ink-3">{rp(v.kpi.last)}/kg</div>
                </button>
              ))}
            </div>
            <div className="mt-4">
              <Note>Data: Panel Harga Pangan Bapanas (rata-rata geometrik harga konsumen per provinsi). Hari tanpa laporan diisi dari hari sebelumnya, maksimal 3 hari.</Note>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
