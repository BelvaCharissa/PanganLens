'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { CommodityArt, artSrc } from '@/components/ui/CommodityArt';
import { KOMODITAS_COLOR } from '@/lib/lapak';
import { Spark } from '@/components/charts/Spark';
import { IconArrowRight } from '@/components/ui/icons';
import { Skeleton, Tag } from '@/components/ui/primitives';
import { useCommodity } from '@/lib/hooks';
import { decide, pickForecast, type RoleKey } from '@/lib/recommend';
import { addDays, dShort, num, pct, rp } from '@/lib/format';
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
        <p className="text-[13px] font-extrabold text-ink">
          Keputusan hari ini <span className="font-medium text-ink-3">· {PILOT.province}, {horizon} hari ke depan</span>
        </p>
        <div role="radiogroup" aria-label="Komoditas" className="flex flex-wrap gap-1.5">
          {commodities.map((c) => {
            const on = c === slug;
            return (
              <button key={c} role="radio" aria-checked={on} onClick={() => setSlug(c)} className={`inline-flex h-9 items-center gap-1.5 rounded-full pl-1.5 pr-3 text-[12.5px] font-bold transition-all hover:scale-105 ${on ? 'text-white shadow-md' : 'bg-sunken text-ink-2'}`} style={on ? { background: KOMODITAS_COLOR[c] } : undefined}>
                <CommodityThumb slug={c} />
                {DEMO_COMMODITIES.find((x) => x.slug === c)?.short}
              </button>
            );
          })}
        </div>
      </div>

      {!detail || !s || !pick || !decision ? (
        <div className="p-5">
          <Skeleton className="h-[200px]" />
        </div>
      ) : (
        <div key={slug} className="page-in grid gap-5 p-5 lg:grid-cols-[280px_minmax(0,1fr)]">
          <div className="relative min-h-[220px] overflow-hidden rounded-[22px]">
            <CommodityArt slug={slug} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
              <p className="text-[13px] font-bold text-white/85">{cname} · {dShort(last)}</p>
              <p className="num text-[30px] font-extrabold leading-none">{rp(pick.base)}<span className="text-[14px] font-semibold text-white/80">/kg</span></p>
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full px-3 py-1 text-[12.5px] font-extrabold text-white" style={{ background: tone.dot }}>{decision.action}</span>
              {decision.confidence === 'rendah' && <Tag tone="padi">Keyakinan rendah</Tag>}
              {pick.source === 'baseline' && <Tag tone="neutral">Memakai baseline</Tag>}
            </div>
            <p className="mt-3 max-w-xl text-[15.5px] leading-relaxed text-ink">{decision.reason}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl p-3.5" style={{ background: `${color}1f` }}>
                <p className="text-[12px] font-semibold text-ink-3">Prediksi {dShort(addDays(last, horizon))}</p>
                <p className="num text-[19px] font-extrabold text-ink">{rp(pick.mid)}</p>
                <p className={`num text-[12.5px] font-bold ${tone.ink}`}>{pct(pick.changePct)}</p>
              </div>
              <div className="rounded-2xl bg-sky-100 p-3.5">
                <p className="text-[12px] font-semibold text-ink-3">Rentang 80%</p>
                <p className="num text-[19px] font-extrabold text-ink">{num(pick.lo80 / 1000, 1)}–{num(pick.hi80 / 1000, 1)} rb</p>
              </div>
              <div className="col-span-2 flex items-center justify-between gap-2 rounded-2xl bg-daun-50 p-3.5 sm:col-span-1">
                <div>
                  <p className="text-[12px] font-semibold text-ink-3">Tren 30 hari</p>
                  <Spark values={s.prices.slice(-30)} width={110} height={34} color={pick.changePct > 0 ? '#e2562e' : '#13753a'} />
                </div>
              </div>
            </div>
            <Link href={`/prediksi?c=${slug}&p=${PILOT.provinceId}`} className="mt-4 inline-flex items-center gap-1 text-[13.5px] font-bold text-daun-700 hover:gap-2">
              Lihat grafik <IconArrowRight size={14} />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}

function CommodityThumb({ slug }: { slug: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={artSrc(slug)} alt="" className="h-6 w-6 rounded-full object-cover" />;
}
