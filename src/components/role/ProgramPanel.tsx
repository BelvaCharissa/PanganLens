'use client';

import Link from 'next/link';
import { useCommodity, useLive } from '@/lib/hooks';
import { pickForecast } from '@/lib/recommend';
import { INSTRUMEN, sarankan } from '@/lib/program';
import { DEMO_COMMODITIES, PILOT, type DemoSlug } from '@/lib/wilayah';
import { Skeleton } from '@/components/ui/primitives';
import { IconArrowRight } from '@/components/ui/icons';
import { pct, rp } from '@/lib/format';
import { commodityBySlug } from '@/lib/data';
import { artSrc } from '@/components/ui/CommodityArt';

export const LEVEL = {
  siaga: { label: 'Perlu tindakan', color: '#d7402b', soft: '#fbe4df', ink: '#a3291a' },
  pantau: { label: 'Pantau', color: '#e39b0b', soft: '#fcf1d6', ink: '#87570a' },
  aman: { label: 'Aman', color: '#1f9d55', soft: '#d9f2e3', ink: '#0a4a24' },
} as const;

/** Data satu komoditas untuk pemantauan: harga sekarang, posisi terhadap HAP, perkiraan seminggu, dan saran program. */
export function usePantau(slug: DemoSlug) {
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
  return { ready: !!(detail && s), price, hapHi, vsHap, f, saran, name: DEMO_COMMODITIES.find((c) => c.slug === slug)?.short ?? slug };
}

/** Kalimat posisi harga terhadap HAP, tanpa angka yang membingungkan. */
export function posisiHap(vsHap: number | null) {
  if (vsHap == null) return 'Belum ada batas HAP untuk komoditas ini';
  if (vsHap > 0) return `${pct(vsHap, 1, false)} di atas batas HAP`;
  return `${pct(Math.abs(vsHap), 1, false)} di bawah batas HAP`;
}

/** Penjelasan HAP satu kali, dipakai di beranda dan halaman Pantau harga. */
export function PenjelasanHap({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded-2xl bg-sky-100 px-4 py-3 text-[14px] leading-relaxed text-ink-2 ${className}`}>
      <b className="text-ink">Apa itu HAP?</b> Harga Acuan Pemerintah, yaitu batas harga wajar yang ditetapkan Badan Pangan Nasional. Kalau harga di pasar melewati HAP, warga mulai kesulitan membeli dan pemerintah perlu bertindak, misalnya lewat operasi pasar.
    </div>
  );
}

function Baris({ slug, onPick, aktif }: { slug: DemoSlug; onPick?: (s: DemoSlug) => void; aktif?: boolean }) {
  const p = usePantau(slug);
  if (!p.ready) return <Skeleton className="h-16" />;
  const L = LEVEL[p.saran.level];
  const cls = `group flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition hover:bg-sunken ${aktif ? 'bg-daun-50 ring-2 ring-daun-700' : ''}`;
  const isi = (
    <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={artSrc(slug)} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
        <span className="min-w-0 flex-1">
          <span className="block text-[15.5px] font-extrabold text-ink">{p.name} <span className="num font-semibold text-ink-2">· {rp(p.price)}/kg</span></span>
          <span className="block text-[13.5px] text-ink-2">{p.saran.headline}</span>
        </span>
        <span className="shrink-0 rounded-full px-3 py-1 text-[13px] font-extrabold" style={{ background: L.soft, color: L.ink }}>{L.label}</span>
        <IconArrowRight size={15} className="shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5" />
    </>
  );
  return (
    <li>
      {onPick ? (
        <button type="button" onClick={() => onPick(slug)} aria-pressed={aktif} className={cls}>{isi}</button>
      ) : (
        <Link href={`/prediksi?c=${slug}&p=${PILOT.provinceId}`} className={cls}>{isi}</Link>
      )}
    </li>
  );
}

/** Ringkasan pemantauan harga di beranda Pemerintah: satu baris per komoditas, warna status, tautan ke rincian. */
export function ProgramPanel({ onPick, aktif }: { onPick?: (s: DemoSlug) => void; aktif?: string } = {}) {
  return (
    <section className="rounded-[28px] bg-white p-5 shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[19px] font-extrabold text-ink">Harga pangan yang perlu diawasi</h2>
          <p className="mt-0.5 text-[14px] text-ink-3">Dibandingkan dengan batas harga pemerintah (HAP) dan perkiraan seminggu ke depan. Tekan satu komoditas untuk rinciannya.</p>
        </div>
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-semibold text-ink-2" aria-label="Arti warna status">
        {(Object.keys(LEVEL) as (keyof typeof LEVEL)[]).map((k) => (
          <li key={k} className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: LEVEL[k].color }} /> {LEVEL[k].label}{k === 'siaga' ? ': harga di atas HAP atau diperkirakan melonjak/anjlok' : k === 'aman' ? ': harga wajar dan stabil' : ': perkiraan belum pasti'}</li>
        ))}
      </ul>
      <ul className="mt-2 divide-y divide-black/5">
        {DEMO_COMMODITIES.map((c) => (
          <Baris key={c.slug} slug={c.slug} onPick={onPick} aktif={aktif === c.slug} />
        ))}
      </ul>
      <PenjelasanHap className="mt-3" />
    </section>
  );
}

/** Rincian satu komoditas untuk Pemerintah: posisi terhadap HAP, arah harga, dan program yang bisa dipertimbangkan. */
export function PantauKomoditas({ slug }: { slug: DemoSlug }) {
  const p = usePantau(slug);
  if (!p.ready) return <Skeleton className="h-48" />;
  const L = LEVEL[p.saran.level];
  const naik = (p.f?.changePct ?? 0) >= 0;
  return (
    <div className="rounded-[28px] bg-white p-5 shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full px-3.5 py-1.5 text-[14px] font-extrabold text-white" style={{ background: L.color }}>{L.label}</span>
        <p className="text-[17px] font-extrabold text-ink">{p.saran.headline}</p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-sunken p-4">
          <p className="text-[13px] font-semibold text-ink-2">Harga di Jawa Barat sekarang</p>
          <p className="num mt-1 text-[24px] font-extrabold text-ink">{rp(p.price)}<span className="text-[13px] font-semibold text-ink-3">/kg</span></p>
        </div>
        <div className="rounded-2xl p-4" style={{ background: (p.vsHap ?? -1) > 0 ? '#fbe4df' : '#d9f2e3' }}>
          <p className="text-[13px] font-semibold text-ink-2">Dibanding batas HAP {p.hapHi ? rp(p.hapHi) : ''}</p>
          <p className="mt-1 text-[18px] font-extrabold leading-snug" style={{ color: (p.vsHap ?? -1) > 0 ? '#a3291a' : '#0a4a24' }}>{posisiHap(p.vsHap)}</p>
        </div>
        <div className="rounded-2xl bg-sky-100 p-4">
          <p className="text-[13px] font-semibold text-ink-2">Perkiraan seminggu lagi</p>
          <p className="mt-1 text-[18px] font-extrabold leading-snug text-ink">{p.f ? `${naik ? 'Naik' : 'Turun'} ${pct(Math.abs(p.f.changePct), 1, false)}` : '–'}</p>
          {p.f && <p className="num text-[13px] text-ink-2">menjadi sekitar {rp(Math.round(p.f.mid / 100) * 100)}/kg</p>}
        </div>
      </div>
      {p.saran.instrumen.length > 0 ? (
        <>
          <p className="mt-5 text-[15px] font-extrabold text-ink">Program yang bisa dipertimbangkan</p>
          <ul className="mt-2 grid gap-2.5 sm:grid-cols-2">
            {p.saran.instrumen.map((i) => (
              <li key={i} className="rounded-2xl bg-daun-50 p-3.5">
                <p className="text-[14.5px] font-extrabold text-daun-800">{INSTRUMEN[i].label}</p>
                <p className="mt-0.5 text-[13.5px] leading-relaxed text-ink-2">{INSTRUMEN[i].desc}</p>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-4 rounded-2xl bg-daun-50 p-3.5 text-[14.5px] text-ink-2">Belum perlu program khusus. Tetap pantau harganya tiap minggu.</p>
      )}
      <p className="mt-3 text-[12.5px] text-ink-3">Saran ini aturan bantu dari aplikasi, bukan keputusan resmi.</p>
    </div>
  );
}

/**
 * Ringkasan singkat untuk beranda Pemerintah: hanya komoditas yang perlu tindakan, tanpa mengulang
 * daftar lengkap di halaman Pantau harga.
 */
export function RingkasHarga() {
  const all = [
    usePantau('beras-medium'),
    usePantau('cabai-rawit-merah'),
    usePantau('bawang-merah'),
    usePantau('telur-ayam-ras'),
    usePantau('minyakita'),
  ].map((p, i) => ({ ...p, slug: DEMO_COMMODITIES[i].slug }));
  if (all.some((p) => !p.ready)) return <Skeleton className="h-28" />;
  const siaga = all.filter((p) => p.saran.level === 'siaga');
  const pantau = all.filter((p) => p.saran.level === 'pantau');
  const aman = all.length - siaga.length - pantau.length;
  return (
    <section className={`flex flex-wrap items-center gap-4 rounded-[28px] p-5 ring-1 ${siaga.length ? 'bg-[#fff4f1] ring-rose-200' : 'bg-[#eefaf2] ring-emerald-200'}`}>
      <div className="min-w-[240px] flex-1">
        <p className="text-[13.5px] font-bold" style={{ color: siaga.length ? LEVEL.siaga.ink : LEVEL.aman.ink }}>Harga pangan hari ini</p>
        <h2 className="mt-0.5 text-[19px] font-extrabold leading-snug text-ink">
          {siaga.length ? `${siaga.length} komoditas perlu tindakan` : 'Semua harga pangan masih wajar'}
        </h2>
        {siaga.length > 0 && (
          <ul className="mt-2.5 flex flex-wrap gap-2">
            {siaga.map((p) => (
              <li key={p.slug}>
                <Link href={`/prediksi?c=${p.slug}&p=${PILOT.provinceId}`} className="inline-flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 text-[13.5px] font-bold text-ink ring-1 ring-rose-200 hover:ring-rose-400">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={artSrc(p.slug)} alt="" className="h-7 w-7 rounded-full object-cover" />
                  {p.name} <span className="font-semibold" style={{ color: LEVEL.siaga.ink }}>· {p.saran.headline.toLowerCase()}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-[13.5px] text-ink-2">
          {[aman ? `${aman} komoditas aman` : '', pantau.length ? `${pantau.length} perlu dipantau` : ''].filter(Boolean).join(', ')}.
        </p>
      </div>
      <Link href="/prediksi" className="grad-padi inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-5 text-[14.5px] font-extrabold">
        Lihat rincian di Pantau harga <IconArrowRight size={15} />
      </Link>
    </section>
  );
}
