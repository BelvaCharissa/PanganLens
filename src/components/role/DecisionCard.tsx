'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { CommodityArt } from '@/components/ui/CommodityArt';
import { CommodityChip } from '@/components/lapak/bits';
import { KOMODITAS_COLOR } from '@/lib/lapak';
import { Spark } from '@/components/charts/Spark';
import { IconArrowRight } from '@/components/ui/icons';
import { Skeleton, Tag, rovingKeys } from '@/components/ui/primitives';
import { useCommodity } from '@/lib/hooks';
import { decide, pickForecast, type RoleKey } from '@/lib/recommend';
import { addDays, dShort, pct, rp } from '@/lib/format';
import { summary } from '@/lib/data';
import { DEMO_COMMODITIES, PILOT, type DemoSlug } from '@/lib/wilayah';

const TONE = {
  naik: { bar: 'bg-high', soft: 'bg-high-soft', ink: 'text-high-ink', dot: '#d7402b' },
  turun: { bar: 'bg-low', soft: 'bg-low-soft', ink: 'text-low-ink', dot: '#0f9488' },
  tunggu: { bar: 'bg-mid', soft: 'bg-mid-soft', ink: 'text-mid-ink', dot: '#e39b0b' },
  netral: { bar: 'bg-ink-3', soft: 'bg-sunken', ink: 'text-ink-2', dot: '#63766a' },
} as const;

/** Kartu "Keputusan hari ini": satu rekomendasi per peran, lengkap dengan alasan, interval, dan akurasi backtest. */
export function DecisionCard({ role, commodities = DEMO_COMMODITIES.map((c) => c.slug) as DemoSlug[], initial, horizon = 7 }: { role: RoleKey; commodities?: DemoSlug[]; initial?: DemoSlug; horizon?: 7 | 14 }) {
  const [slug, setSlug] = useState<DemoSlug>(initial ?? commodities[0]);
  const detail = useCommodity(slug);
  const cname = DEMO_COMMODITIES.find((c) => c.slug === slug)?.name ?? slug;
  const s = detail?.provinces[String(PILOT.provinceId)];
  const last = detail?.dates[detail.dates.length - 1] ?? summary.dataEnd;

  const pick = useMemo(() => (detail && s ? pickForecast(s.kpi.last, s.forecast, detail.metrics, horizon) : null), [detail, s, horizon]);
  const decision = pick ? decide(role, pick, cname) : null;
  const tone = decision ? TONE[decision.tone] : TONE.netral;

  const color = KOMODITAS_COLOR[slug] ?? '#1d7a3c';
  return (
    <section aria-label="Keputusan hari ini" className="overflow-hidden rounded-[28px] bg-white shadow-[0_18px_44px_rgba(16,35,63,0.14)] ring-1 ring-black/5">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-1 pt-4">
        <div>
          <p className="text-[17px] font-extrabold text-ink">{role === 'usaha' ? 'Kapan sebaiknya membeli stok?' : role === 'petani' ? 'Kapan sebaiknya menjual?' : 'Arah harga minggu depan'}</p>
          <p className="text-[13.5px] text-ink-3">Pilih komoditas. Saran dihitung dari perkiraan harga rata-rata pasar {PILOT.province} {horizon} hari ke depan.</p>
        </div>
        <div role="radiogroup" aria-label="Pilih komoditas" onKeyDown={rovingKeys} className="flex flex-wrap gap-2">
          {commodities.map((c) => {
            const on = c === slug;
            return <CommodityChip key={c} mode="radio" slug={c} label={DEMO_COMMODITIES.find((x) => x.slug === c)?.short ?? c} selected={on} onSelect={() => setSlug(c)} />;
          })}
        </div>
      </div>

      {!detail || !s || !pick || !decision ? (
        <div className="p-5">
          <Skeleton className="h-[200px]" />
        </div>
      ) : (
        <div key={slug} aria-live="polite" className="page-in grid gap-5 p-5 lg:grid-cols-[280px_minmax(0,1fr)]">
          <div className="relative min-h-[220px] overflow-hidden rounded-[22px]">
            <CommodityArt slug={slug} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
              <p className="text-[14px] font-bold text-white">Harga {cname.toLowerCase()} hari ini</p>
              <p className="num text-[30px] font-extrabold leading-none">{rp(pick.base)}<span className="text-[14px] font-semibold text-white/80">/kg</span></p>
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full px-3.5 py-1.5 text-[14px] font-extrabold text-white" style={{ background: tone.dot }}>{decision.action}</span>
              {pick.source === 'baseline' && <Tag tone="neutral">Perkiraan sederhana</Tag>}
            </div>
            <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-ink">{decision.reason}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl p-3.5" style={{ background: `${color}1f` }}>
                <p className="text-[13px] font-semibold text-ink-2">Perkiraan {dShort(addDays(last, horizon))}</p>
                <p className="num text-[19px] font-extrabold text-ink">{rp(pick.mid)}</p>
                <p className={`num text-[13.5px] font-bold ${tone.ink}`}>{pick.changePct >= 0 ? 'Naik' : 'Turun'} {pct(Math.abs(pick.changePct), 1, false)}</p>
              </div>
              <div className="rounded-2xl bg-sky-100 p-3.5">
                <p className="text-[13px] font-semibold text-ink-2">Kemungkinan harga nanti</p>
                <p className="num text-[15.5px] font-extrabold leading-snug text-ink">{rp(Math.round(pick.lo80 / 100) * 100)} – {rp(Math.round(pick.hi80 / 100) * 100)}</p>
                <p className="text-[12.5px] text-ink-3">per kg</p>
              </div>
              <div className="col-span-2 flex items-center justify-between gap-2 rounded-2xl bg-daun-50 p-3.5 sm:col-span-1">
                <div>
                  <p className="text-[13px] font-semibold text-ink-2">Harga 30 hari terakhir</p>
                  <Spark values={s.prices.slice(-30)} width={110} height={34} color={pick.changePct > 0 ? '#e2562e' : '#13753a'} />
                </div>
              </div>
            </div>
            <Link href={`/prediksi?c=${slug}&p=${PILOT.provinceId}`} className="mt-4 inline-flex min-h-11 items-center gap-1 text-[14.5px] font-bold text-daun-700 hover:gap-2">
              Lihat grafik lengkap <IconArrowRight size={14} />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
