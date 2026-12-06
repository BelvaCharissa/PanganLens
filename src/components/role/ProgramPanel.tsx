'use client';

import { useEffect, useState } from 'react';
import { useCommodity, useLive } from '@/lib/hooks';
import { pickForecast } from '@/lib/recommend';
import { INSTRUMEN, sarankan } from '@/lib/program';
import { DEMO_COMMODITIES, PILOT, type DemoSlug } from '@/lib/wilayah';
import { Delta, Skeleton } from '@/components/ui/primitives';
import { dShort, pct, rp } from '@/lib/format';
import { commodityBySlug } from '@/lib/data';
import { CommodityArt } from '@/components/ui/CommodityArt';

const LEVEL = { siaga: { tone: 'chili' as const, label: 'Siaga' }, pantau: { tone: 'padi' as const, label: 'Pantau' }, aman: { tone: 'daun' as const, label: 'Aman' } };

function Row({ slug }: { slug: DemoSlug }) {
  const detail = useCommodity(slug);
  const live = useLive(slug);
  const cs = commodityBySlug.get(slug);
  const s = detail?.provinces[String(PILOT.provinceId)];
  const livePrice = live?.ok ? (live.provinces[String(PILOT.provinceId)] ?? null) : null;
  const price = livePrice ?? s?.kpi.last ?? null;
  const hapHi = cs?.hap.hi ?? null;
  const vsHap = price != null && hapHi ? (price / hapHi - 1) * 100 : null;
  const f = detail && s ? pickForecast(s.kpi.last, s.forecast, detail.metrics, 7) : null;
  const saran = sarankan(slug, f, vsHap);
  const L = LEVEL[saran.level];
  const name = DEMO_COMMODITIES.find((c) => c.slug === slug)?.short;

  if (!detail || !s) return <Skeleton className="h-40" />;
  const tone = { siaga: '#e0372b', pantau: '#f5a623', aman: '#1f9d55' }[saran.level];
  return (
    <li className="lift overflow-hidden rounded-[24px] bg-white shadow-[0_10px_26px_rgba(16,35,63,0.09)] ring-1 ring-black/5">
      <div className="relative h-24">
        <CommodityArt slug={slug} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <span className="absolute bottom-2 left-3 text-[17px] font-extrabold text-white">{name}</span>
        <span className="absolute right-3 top-3 rounded-full px-3 py-1 text-[12px] font-extrabold text-white" style={{ background: tone }}>{L.label}</span>
      </div>
      <div className="p-4">
        <div className="num flex items-baseline justify-between gap-2">
          <span className="text-[22px] font-extrabold text-ink">{rp(price)}</span>
          {hapHi && <span className="text-[13px] font-bold"><Delta value={vsHap} d={1} /> <span className="font-medium text-ink-3">dari HAP {rp(hapHi)}</span></span>}
        </div>
        <p className="mt-1 text-[12px] text-ink-3">{livePrice ? 'Langsung dari Bapanas' : `Snapshot ${dShort(detail.dates[detail.dates.length - 1])}`}{f ? ` · prediksi 7 hari ${pct(f.changePct)}` : ''}</p>
        <p className="mt-2 text-[13.5px] font-semibold text-ink">{saran.headline}</p>
        {saran.instrumen.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {saran.instrumen.map((i) => (
              <li key={i} title={INSTRUMEN[i].desc} className="rounded-full bg-sky-100 px-2.5 py-1 text-[12px] font-bold text-sky-600">
                {INSTRUMEN[i].label}
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

/** Harga langsung dari Bapanas dibanding HAP/HET, dipetakan ke instrumen intervensi pemerintah. */
export function ProgramPanel() {
  return (
    <section>
      <h2 className="mb-3 text-[19px] font-extrabold text-ink">Harga langsung vs HAP</h2>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {DEMO_COMMODITIES.map((c) => (
          <Row key={c.slug} slug={c.slug} />
        ))}
      </ul>
    </section>
  );
}

/** Peringatan dini cuaca resmi BMKG untuk Jawa Barat, diambil langsung dari feed nowcast. */
export function PeringatanBmkg() {
  const [data, setData] = useState<{ ok: boolean; fetchedAt: string; total: number; items: { title: string; link: string; summary: string; kecamatan: string[] }[] } | null>(null);
  useEffect(() => {
    fetch('/api/peringatan')
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData({ ok: false, fetchedAt: '', total: 0, items: [] }));
  }, []);
  if (!data) return <Skeleton className="h-20" />;
  return (
    <div className={`rounded-[20px] border p-4 ${data.items.length ? 'border-mid/40 bg-mid-soft' : 'border-line bg-card'}`}>
      <p className="text-[14px] font-extrabold text-ink">Peringatan dini cuaca BMKG (langsung)</p>
      {!data.ok ? (
        <p className="mt-1 text-[13px] text-ink-3">Feed BMKG sedang tidak dapat dijangkau; coba lagi sebentar lagi.</p>
      ) : data.items.length === 0 ? (
        <p className="mt-1 text-[13px] text-ink-2">Tidak ada peringatan aktif untuk Jawa Barat saat ini ({data.total} peringatan aktif di seluruh Indonesia).</p>
      ) : (
        <ul className="mt-1.5 space-y-2">
          {data.items.map((i) => (
            <li key={i.link} className="text-[13px] leading-relaxed text-mid-ink">
              <a href={i.link} target="_blank" rel="noreferrer" className="font-bold underline-offset-2 hover:underline">
                {i.title}
              </a>
              {i.kecamatan.length > 0 && <span> · menyebut: {i.kecamatan.join(', ')}</span>}
              <br />
              {i.summary}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-[11.5px] text-ink-3">Sumber: BMKG (peringatan dini nowcast), diperbarui tiap 10 menit.</p>
    </div>
  );
}
