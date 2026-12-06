'use client';

import { useMemo } from 'react';
import { CommodityArt } from '@/components/ui/CommodityArt';
import { Skeleton } from '@/components/ui/primitives';
import { WeatherIcon } from '@/components/cuaca/parts';
import { saranHariIni } from '@/components/cuaca/HariIni';
import { kondisi, type CuacaHari } from '@/lib/cuaca';
import { useCommodity } from '@/lib/hooks';
import { decide, pickForecast } from '@/lib/recommend';
import { KALENDER } from '@/lib/season';
import { num, pct, rp } from '@/lib/format';
import { PILOT } from '@/lib/wilayah';

const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
/** Lama dari tanam sampai panen (bulan), pola umum. */
const DURASI: Record<string, number> = { 'beras-medium': 4, 'bawang-merah': 2, 'cabai-rawit-merah': 4 };

const TONE = { naik: '#f5a623', turun: '#e0372b', tunggu: '#2f9be8', netral: '#63766a' } as const;

function JualKartu({ slug, nama }: { slug: 'cabai-rawit-merah' | 'bawang-merah'; nama: string }) {
  const detail = useCommodity(slug);
  const s = detail?.provinces[String(PILOT.provinceId)];
  const pick = useMemo(() => (detail && s ? pickForecast(s.kpi.last, s.forecast, detail.metrics, 7) : null), [detail, s]);
  if (!pick) return <Skeleton className="h-[150px]" />;
  const d = decide('petani', pick, nama);
  const c = TONE[d.tone];
  return (
    <div className="lift flex flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_10px_26px_rgba(16,35,63,0.09)] ring-1 ring-black/5">
      <div className="relative h-20">
        <CommodityArt slug={slug} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
        <span className="absolute bottom-2 left-3 text-[15px] font-extrabold text-white">{nama}</span>
        <span className="absolute right-3 top-2.5 rounded-full px-2.5 py-1 text-[11.5px] font-extrabold text-white" style={{ background: c }}>{d.action}</span>
      </div>
      <div className="p-4">
        <p className="text-[15px] font-extrabold text-ink">
          Jual {nama.toLowerCase()} di {rp(pick.base)}/kg
        </p>
        <p className="mt-1 text-[13px] leading-snug text-ink-2">
          Prediksi 7 hari <b className="num">{pct(pick.changePct)}</b>, rentang {num(pick.lo80 / 1000, 1)}–{num(pick.hi80 / 1000, 1)} rb. {d.action === 'Jual lebih awal' ? 'Lebih baik jual lebih awal.' : d.action === 'Tahan atau tunda jual' ? 'Layak ditahan dulu.' : 'Jual bertahap saja.'}
        </p>
      </div>
    </div>
  );
}

/** "Saatnya...": saran kerja dari cuaca dan harga, lalu kalender tanam dan panen. */
export function Saatnya({ days }: { days: CuacaHari[] }) {
  const today = days[0];
  const saran = saranHariIni(today);
  const bestIdx = days.findIndex((d, i) => i > 0 && d.rain < 2 && d.code <= 3);
  const best = bestIdx > 0 ? days[bestIdx] : null;
  const bestName = best ? HARI[new Date(best.date + 'T00:00:00').getDay()] : null;
  const kThis = kondisi(today.code, today.rain);
  return (
    <section aria-label="Saatnya" className="space-y-4">
      <h2 className="text-[19px] font-extrabold text-ink">Saatnya hari ini</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="lift flex flex-col justify-between rounded-[24px] bg-gradient-to-br from-sky-100 to-white p-5 shadow-[0_10px_26px_rgba(16,35,63,0.09)] ring-1 ring-black/5">
          <div className="flex items-center gap-3">
            <WeatherIcon code={today.code} rain={today.rain} size={56} />
            <div>
              <p className="text-[12px] font-bold text-ink-3">{kThis.label} · {Math.round(today.tmin)}–{Math.round(today.tmax)}°C</p>
              <p className="text-[16px] font-extrabold leading-tight text-ink">{saran.tone === 'cerah' || saran.tone === 'berawan' ? 'Waktunya panen dan jemur' : 'Tunda panen hari ini'}</p>
            </div>
          </div>
          <p className="mt-3 text-[13px] leading-snug text-ink-2">
            {saran.isi} {best && saran.tone !== 'cerah' ? `Hari cerah terdekat: ${bestName}, ${Math.round(best.tmax)}°C.` : ''}
          </p>
        </div>
        <JualKartu slug="cabai-rawit-merah" nama="Cabai rawit" />
        <JualKartu slug="bawang-merah" nama="Bawang merah" />
      </div>
      <KalenderTanam />
    </section>
  );
}

/** Kalender 12 bulan: bulan tanam, bulan panen, dan penanda bulan ini. Pola umum, bukan kalender resmi. */
export function KalenderTanam() {
  const month = Number(new Date().toLocaleString('en-US', { month: 'numeric', timeZone: 'Asia/Jakarta' }));
  return (
    <div className="rounded-[28px] bg-white p-5 shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[17px] font-extrabold text-ink">Kalender tanam dan panen</h3>
        <div className="flex gap-3 text-[12px] font-semibold text-ink-2">
          <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-[#2f9be8]" /> Tanam</span>
          <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-[#f5a623]" /> Panen</span>
        </div>
      </div>
      <div className="mt-4 overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-[120px_repeat(12,minmax(0,1fr))] gap-1 pb-1.5">
            <span />
            {BULAN.map((b, i) => (
              <span key={b} className={`rounded-lg py-1 text-center text-[11.5px] font-bold ${i + 1 === month ? 'bg-ink text-white' : 'text-ink-3'}`}>{b}</span>
            ))}
          </div>
          {KALENDER.map((t) => {
            const tanam = new Set(t.fase.flatMap((f) => f.months));
            const panen = new Set(t.fase.flatMap((f) => f.months.map((m) => ((m - 1 + (DURASI[t.slug] ?? 3)) % 12) + 1)));
            return (
              <div key={t.slug} className="grid grid-cols-[120px_repeat(12,minmax(0,1fr))] items-center gap-1 py-1">
                <span className="flex items-center gap-2 text-[13px] font-bold text-ink">
                  <span className="block h-7 w-7 overflow-hidden rounded-full"><CommodityArt slug={t.slug} /></span>
                  {t.name}
                </span>
                {BULAN.map((b, i) => {
                  const m = i + 1;
                  const isT = tanam.has(m);
                  const isP = panen.has(m);
                  return (
                    <span
                      key={b}
                      title={`${t.name} · ${b}: ${isT ? 'tanam' : isP ? 'panen' : 'lahan diberakan atau tanam lain'}`}
                      className={`h-7 rounded-lg ${m === month ? 'ring-2 ring-ink/70' : ''}`}
                      style={{ background: isT ? '#2f9be8' : isP ? '#f5a623' : '#eef3f6', opacity: isT || isP ? 1 : 0.8 }}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      <p className="mt-3 text-[12px] text-ink-3">Pola umum pesisir utara Jawa Barat, bukan kalender tanam resmi. Cek kalender tanam terpadu Kementerian Pertanian dan penyuluh setempat.</p>
    </div>
  );
}
