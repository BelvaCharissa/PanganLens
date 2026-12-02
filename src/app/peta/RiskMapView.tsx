'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { DataStamp, Filters, PageHead } from '@/components/Filters';
import { FactorBars, ScoreRing } from '@/components/charts/FactorBars';
import { ActionList } from '@/components/ActionList';
import { Card, CardHead, Delta, RiskBadge, Segmented, Skeleton, buttonClass, Note } from '@/components/ui/primitives';
import { IconRain } from '@/components/ui/icons';
import type { MapPoint } from '@/components/map/ProvinceMap';
import { useCommodity, useLive, useUrlState } from '@/lib/hooks';
import { provName, summary } from '@/lib/data';
import { RISK } from '@/lib/risk';
import { pct, rp } from '@/lib/format';
import { recommendActions } from '@/lib/actions';
import { rankSuppliers, DEFAULT_DIST } from '@/lib/distribution';

const ProvinceMap = dynamic(() => import('@/components/map/ProvinceMap'), { ssr: false, loading: () => <Skeleton className="h-[560px]" /> });

type Mode = 'risk' | 'price' | 'disp' | 'forecast';

// skala berurutan hijau (harga) & divergen (disparitas, prediksi)
function seqColor(t: number) {
  const stops = ['#eaf5d9', '#bfe39a', '#7cc35a', '#2e9e2a', '#0e5a30'];
  const i = Math.min(stops.length - 1, Math.max(0, Math.round(t * (stops.length - 1))));
  return stops[i];
}
function divColor(v: number, span: number) {
  const t = Math.max(-1, Math.min(1, v / span));
  if (t > 0.6) return '#d7402b';
  if (t > 0.2) return '#f08a5d';
  if (t > -0.2) return '#d9d6cc';
  if (t > -0.6) return '#7cc35a';
  return '#13753a';
}

export default function RiskMapView({ initial }: { initial: { c: string; p: number } }) {
  const [sel, set] = useUrlState(initial);
  const detail = useCommodity(sel.c);
  const live = useLive(sel.c);
  const [mode, setMode] = useState<Mode>('risk');
  const pid = detail && !detail.provinces[String(sel.p)] ? Number(Object.keys(detail.provinces)[0]) : sel.p;
  const s = detail?.provinces[String(pid)];

  const points: MapPoint[] = useMemo(() => {
    if (!detail) return [];
    const vals = Object.values(detail.provinces).map((v) => v.kpi.last);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    return summary.provinces
      .filter((p) => detail.provinces[String(p.id)])
      .map((p) => {
        const v = detail.provinces[String(p.id)];
        const t = (v.kpi.last - min) / (max - min || 1);
        const color =
          mode === 'risk' ? RISK[v.risk.level].color : mode === 'price' ? seqColor(t) : mode === 'disp' ? divColor(v.kpi.disp, 40) : divColor(v.kpi.f7, 10);
        const sub =
          mode === 'risk'
            ? `Skor ${v.risk.score} · ${RISK[v.risk.level].label} · ${rp(v.kpi.last)}`
            : mode === 'price'
              ? `${rp(v.kpi.last)}/kg`
              : mode === 'disp'
                ? `${pct(v.kpi.disp)} vs median nasional`
                : `Prediksi 7 hari ${pct(v.kpi.f7)}`;
        return { id: p.id, lat: p.lat, lon: p.lon, color, radius: 7 + t * 11, label: p.name, sub };
      });
  }, [detail, mode]);

  const ranking = useMemo(
    () => (detail ? Object.entries(detail.provinces).sort((a, b) => b[1].risk.score - a[1].risk.score) : []),
    [detail],
  );
  const counts = useMemo(() => {
    const c = { tinggi: 0, sedang: 0, rendah: 0 };
    ranking.forEach(([, v]) => c[v.risk.level]++);
    return c;
  }, [ranking]);
  const suppliers = useMemo(() => (detail ? rankSuppliers(detail, summary.provinces, pid, DEFAULT_DIST) : []), [detail, pid]);
  const actions = useMemo(
    () => (detail && s ? recommendActions(detail, s, suppliers[0] ? { name: suppliers[0].province.name, savingPerKg: suppliers[0].savingPerKg } : null) : []),
    [detail, s, suppliers],
  );
  const cs = summary.commodities.find((c) => c.slug === sel.c)!;

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 lg:px-8">
      <PageHead
        eyebrow="Geographic Food Risk Mapping"
        title={
          <>
            {cs.name}: {counts.tinggi} provinsi berisiko tinggi, {counts.sedang} waspada
          </>
        }
        sub="Ukuran lingkaran = tingkat harga. Klik provinsi untuk melihat skor, penyebab, dan tindakan."
      />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 rounded-[20px] border border-line bg-card p-4 shadow-[var(--shadow-card)]">
        <Filters
          c={sel.c}
          onChange={set}
          showProvince={false}
          extra={
            <div className="flex flex-col gap-1">
              <span className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">Tampilan peta</span>
              <Segmented
                label="Tampilan peta"
                value={mode}
                onChange={setMode}
                options={[
                  { value: 'risk', label: 'Risiko' },
                  { value: 'forecast', label: 'Prediksi 7h' },
                  { value: 'price', label: 'Harga' },
                  { value: 'disp', label: 'Disparitas' },
                ]}
              />
            </div>
          }
        />
        <DataStamp live={live} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <Card className="p-3 lg:col-span-8">
          <div className="relative">
          <ProvinceMap points={points} selected={pid} onSelect={(id) => set({ p: id })} height={620} />
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-2xl border border-line bg-card/95 px-3.5 py-2.5 text-[12px] shadow-[var(--shadow-float)]">
            <div className="mb-1.5 font-bold text-ink">
              {mode === 'risk' ? 'Level risiko' : mode === 'price' ? 'Harga (Rp/kg)' : mode === 'disp' ? 'Selisih vs median nasional' : 'Prediksi perubahan 7 hari'}
            </div>
            {mode === 'risk' && (
              <div className="flex gap-3">
                {(['rendah', 'sedang', 'tinggi'] as const).map((l) => (
                  <span key={l} className="inline-flex items-center gap-1.5 text-ink-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: RISK[l].color }} />
                    {RISK[l].label} ({counts[l]})
                  </span>
                ))}
              </div>
            )}
            {mode === 'price' && (
              <div className="flex items-center gap-2 text-ink-2">
                murah
                <span className="flex">
                  {['#eaf5d9', '#bfe39a', '#7cc35a', '#2e9e2a', '#0e5a30'].map((c) => (
                    <span key={c} className="h-2.5 w-6" style={{ background: c }} />
                  ))}
                </span>
                mahal
              </div>
            )}
            {(mode === 'disp' || mode === 'forecast') && (
              <div className="flex items-center gap-2 text-ink-2">
                {mode === 'disp' ? '−40%' : '−10%'}
                <span className="flex">
                  {['#13753a', '#7cc35a', '#d9d6cc', '#f08a5d', '#d7402b'].map((c) => (
                    <span key={c} className="h-2.5 w-6" style={{ background: c }} />
                  ))}
                </span>
                {mode === 'disp' ? '+40%' : '+10%'}
              </div>
            )}
          </div>
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-4">
          {!detail || !s ? (
            <Skeleton className="h-[560px]" />
          ) : (
            <>
              <Card>
                <CardHead title={provName(pid)} sub={`${cs.name} · ${rp(s.kpi.last)}/kg`} right={<RiskBadge level={s.risk.level} />} />
                <div className="mb-4 flex items-center gap-4">
                  <ScoreRing score={s.risk.score} color={RISK[s.risk.level].color} size={84} />
                  <dl className="grid flex-1 grid-cols-2 gap-x-3 gap-y-2 text-[13px]">
                    <dt className="text-ink-3">7 hari</dt>
                    <dd className="text-right">
                      <Delta value={s.kpi.d7} />
                    </dd>
                    <dt className="text-ink-3">Prediksi 7h</dt>
                    <dd className="text-right">
                      <Delta value={s.kpi.f7} />
                    </dd>
                    <dt className="text-ink-3">vs HAP</dt>
                    <dd className="text-right">{s.kpi.vsHap == null ? '–' : <Delta value={s.kpi.vsHap} />}</dd>
                  </dl>
                </div>
                <FactorBars factors={s.risk.factors} />
                {s.rain.mm30 != null && (
                  <p className={`mt-4 flex items-center gap-2 text-[12.5px] ${s.rain.extreme ? 'font-semibold text-mid-ink' : 'text-ink-3'}`}>
                    <IconRain size={16} /> Hujan 30 hari: {s.rain.mm30} mm (rata-rata {s.rain.mean30} mm){s.rain.extreme ? ' · ekstrem' : ''}
                  </p>
                )}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link href={`/distribusi?c=${sel.c}&p=${pid}`} className={buttonClass('primary', 'sm')}>
                    Cari pemasok
                  </Link>
                  <Link href={`/prediksi?c=${sel.c}&p=${pid}`} className={buttonClass('secondary', 'sm')}>
                    Lihat prediksi
                  </Link>
                </div>
              </Card>
              <Card>
                <CardHead title="Tindakan prioritas" />
                <ActionList items={actions} limit={3} />
              </Card>
            </>
          )}
        </div>
      </div>

      <Card className="mt-4">
        <CardHead title="Peringkat risiko provinsi" sub="Diurutkan dari skor tertinggi" />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {ranking.map(([id, v], i) => (
            <button
              key={id}
              onClick={() => set({ p: Number(id) })}
              className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-colors hover:border-daun-600 ${Number(id) === pid ? 'border-daun-600 bg-daun-50' : 'border-line'}`}
            >
              <span className="num w-6 text-[12px] font-bold text-ink-3">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold text-ink">{provName(id)}</span>
              <RiskBadge level={v.risk.level} score={v.risk.score} size="sm" />
            </button>
          ))}
        </div>
        <div className="mt-4">
          <Note>
            Skor risiko = 30% prediksi kenaikan + 25% tekanan terhadap HAP + 15% kenaikan 14 hari + 15% gejolak + 15% disparitas. Lihat{' '}
            <Link href="/metodologi" className="font-semibold text-daun-700 underline">
              metodologi
            </Link>
            .
          </Note>
        </div>
      </Card>
    </div>
  );
}
