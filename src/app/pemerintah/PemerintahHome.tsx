'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import AreaMap, { type MapPin } from '@/components/map/AreaMap';
import { shortName, useNow } from '@/components/lapak/bits';
import { ArtIcon } from '@/components/ui/ArtIcon';
import { CommodityArt, artSrc } from '@/components/ui/CommodityArt';
import { ProgramPanel } from '@/components/role/ProgramPanel';
import { RoleHome } from '@/components/role/RoleHome';
import { Card, CardHead, Skeleton, buttonClass } from '@/components/ui/primitives';
import { KOMODITAS_COLOR, isActive } from '@/lib/lapak';
import { rp } from '@/lib/format';
import { BAND, bandOf } from '@/lib/score';
import { bandColor, kecamatanAreas, scoreAll, weakest } from '@/lib/score-data';
import { db, useDb } from '@/lib/store';
import { LAPAK_COMMODITIES, distKm, kecByName } from '@/lib/wilayah';

/** Angka yang berkedip sebentar tiap berubah, supaya dampak aksi Petani terlihat tanpa memuat ulang. */
function Live({ value, className = '' }: { value: string; className?: string }) {
  const prev = useRef(value);
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (prev.current !== value) {
      prev.current = value;
      setFlash((n) => n + 1);
    }
  }, [value]);
  return (
    <span key={flash} className={`num inline-block rounded-lg px-1 ${flash ? 'flash-pop' : ''} ${className}`}>
      {value}
    </span>
  );
}

export default function PemerintahHome() {
  const d = useDb();
  const now = useNow();
  const [sel, setSel] = useState<string | null>(null);
  const active = useMemo(() => (d ? d.lapak.filter((l) => isActive(l, now)) : null), [d, now]);
  const semua = useMemo(() => scoreAll(kecamatanAreas()), []);
  const prio = useMemo(
    () =>
      semua
        .filter((s) => s.result.total != null)
        .sort((a, b) => (a.result.total as number) - (b.result.total as number))
        .slice(0, 5),
    [semua],
  );
  const prioNames = useMemo(() => new Set(prio.map((s) => s.name)), [prio]);
  const fills = useMemo(() => Object.fromEntries(semua.map((a) => [a.name, bandColor(a.result.total)])), [semua]);
  const labels = useMemo(() => Object.fromEntries(semua.map((a) => [a.name, prioNames.has(a.name) && a.result.total != null ? `${a.name}\n${Math.round(a.result.total)}` : a.name])), [semua, prioNames]);
  const pins: MapPin[] = useMemo(() => {
    const out: MapPin[] = [];
    (active ?? []).forEach((l, i) => {
      const k = kecByName.get(l.kecamatan);
      if (!k) return;
      const ang = (i * 2.4) % (Math.PI * 2);
      out.push({ id: l.id, lon: k.lon + Math.cos(ang) * 0.012, lat: k.lat + Math.sin(ang) * 0.012, color: KOMODITAS_COLOR[l.komoditas], r: 9, img: artSrc(l.komoditas), label: `${shortName(l.komoditas)} · ${l.jumlah.toLocaleString('id-ID')} kg`, sub: `${rp(l.harga)}/kg · ${l.desa}, ${l.kecamatan}` });
    });
    return out;
  }, [active]);

  const aktif = sel ?? prio[0]?.name ?? null;
  const area = semua.find((a) => a.name === aktif) ?? null;
  const k = sel ? kecByName.get(sel) : null;
  const focus = k ? { lon: k.lon, lat: k.lat, zoom: 10.5 } : null;
  const volTotal = active?.reduce((s, l) => s + l.jumlah, 0) ?? 0;
  const owners = active ? new Set(active.map((l) => l.ownerId)).size : 0;

  // jalur menaikkan wilayah terpilih: pilar lemah, intervensi, pasokan terdekat, target skor
  const jalur = useMemo(() => {
    if (!area || area.result.total == null) return null;
    const total = area.result.total;
    const w = weakest(area);
    const origin = kecByName.get(area.name);
    const dekat = (active ?? []).filter((l) => {
      const kk = kecByName.get(l.kecamatan);
      return origin && kk && distKm([origin.lon, origin.lat], [kk.lon, kk.lat]) <= 20;
    });
    const kg = dekat.reduce((t, l) => t + l.jumlah, 0);
    const naik = BAND.find((b) => b.min > total);
    return { total, band: bandOf(total), w, dekat: dekat.length, kg, target: naik ? { label: naik.label, min: naik.min } : null };
  }, [area, active]);

  return (
    <RoleHome
      role="pemerintah"
      aksi={[{ href: '/skor', title: 'Buka skor ketahanan', desc: 'Lihat wilayah yang rawan', icon: 'skor', primary: true }]}
    >
      <section aria-label="Angka pasokan lapak panen" data-tour="kpi">
        {!active ? (
          <Skeleton className="h-28" />
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {[
              ['Lapak aktif', active.length.toLocaleString('id-ID'), 'lapak', 'bg-sky-100'],
              ['Volume (ton)', (volTotal / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 }), 'harga', 'bg-daun-50'],
              ['Petani', owners.toLocaleString('id-ID'), 'petani', 'bg-[#fdf0c8]'],
            ].map(([l, v, ic, bg]) => (
              <li key={l} className={`rounded-[22px] p-3.5 ${bg}`}>
                <ArtIcon name={ic as 'lapak' | 'harga' | 'petani'} size={34} />
                <p className="mt-2 text-[13px] font-semibold text-ink-2">{l}</p>
                <p className="text-[26px] font-extrabold leading-none text-ink"><Live value={v} /></p>
              </li>
            ))}
            {LAPAK_COMMODITIES.map((c) => {
              const ls = active.filter((l) => l.komoditas === c.slug);
              const kg = ls.reduce((t, l) => t + l.jumlah, 0);
              return (
                <li key={c.slug} className="flex flex-col rounded-[22px] bg-white p-2.5 shadow-[0_6px_16px_rgba(16,35,63,0.07)] ring-1 ring-black/5">
                  <span className="block h-12 overflow-hidden rounded-xl"><CommodityArt slug={c.slug} /></span>
                  <p className="mt-2 truncate text-[14px] font-extrabold text-ink">{c.short}</p>
                  <p className="num text-[13px] text-ink-2">{ls.length} lapak · {(kg / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} t</p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-label="Peta wilayah prioritas dan lapak panen">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[19px] font-extrabold text-ink">Peta wilayah prioritas <span className="text-[14px] font-semibold text-ink-3">· lapak panen berubah saat Petani mengunggah</span></h2>
          <button onClick={() => confirm('Kembalikan data lapak demo ke kondisi awal?') && db.resetDemo()} className={buttonClass('secondary', 'sm')}>
            Reset data demo
          </button>
        </div>
        <div className="grid gap-5 lg:grid-cols-12">
          <div data-tour="peta-prioritas" className="relative min-h-[460px] overflow-hidden rounded-[28px] shadow-[0_18px_44px_rgba(16,35,63,0.14)] ring-1 ring-black/5 lg:col-span-8 lg:min-h-[540px]">
            <div className="absolute inset-0">
              <AreaMap scope="kecamatan" fills={fills} labels={labels} selectedArea={sel} onSelectArea={setSel} pins={pins} base="satelit" focus={focus} />
            </div>
            <div className="glass absolute bottom-3 left-3 rounded-2xl p-3 text-[13px] shadow-[var(--shadow-float)]">
              <p className="mb-1.5 font-bold text-ink">Skor ketahanan</p>
              <ul className="space-y-1 text-ink-2">
                {[...BAND].reverse().map((b) => (
                  <li key={b.key} className="flex items-center gap-2"><span className="h-3 w-5 rounded" style={{ background: b.color }} /> {b.label}</li>
                ))}
              </ul>
            </div>
          </div>

          <div data-tour="prioritas" className="rounded-[26px] bg-white p-4 shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5 lg:col-span-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-extrabold text-ink">Lima kecamatan prioritas</h3>
              <Link href="/peta" className="inline-flex min-h-11 items-center text-[14px] font-bold text-daun-700 hover:underline">Peta & skor</Link>
            </div>
            <ol className="space-y-1.5">
              {prio.map((s, n) => {
                const b = bandOf(s.result.total as number);
                const w = weakest(s);
                const on = aktif === s.name;
                return (
                  <li key={s.id}>
                    <button onClick={() => setSel(sel === s.name ? null : s.name)} aria-pressed={on} className={`flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition-colors ${on ? 'bg-daun-50 ring-2 ring-daun-700' : 'hover:bg-sunken'}`}>
                      <span className="num grid h-8 w-8 shrink-0 place-items-center rounded-full bg-daun-700 text-[14px] font-extrabold text-white" aria-hidden>{n + 1}</span>
                      <span className="min-w-0 flex-1">
                        <b className="block text-[15px] text-ink">{s.name}</b>
                        {w && <span className="block truncate text-[13px] text-ink-2">Terlemah: {w.pillar}</span>}
                      </span>
                      <span className="num rounded-full px-2.5 py-0.5 text-[13.5px] font-extrabold" style={{ background: b.soft, color: b.ink }}>{Math.round(s.result.total as number)}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {area && jalur && (
        <section data-tour="langkah" aria-label={`Jalur menaikkan ${area.name}`}>
          <Card>
            <CardHead
              title={`Jalur menaikkan ${area.name}`}
              sub={`Skor sekarang ${Math.round(jalur.total)} (${jalur.band.label}). Ikuti empat langkah sampai wilayah ini membaik.`}
              right={<Link href={`/skor?k=${encodeURIComponent(area.name)}`} className={buttonClass('primary', 'md')}>Buka skor ketahanan</Link>}
            />
            <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[
                ['Periksa pilar lemah', jalur.w ? `Pilar terlemah ${area.name} adalah ${jalur.w.pillar} (skor ${Math.round(jalur.w.score)}). Mulai dari sini.` : 'Data pilar belum cukup untuk wilayah ini.'],
                ['Lakukan intervensi', jalur.w ? jalur.w.advice : 'Lengkapi data indikator wilayah dulu.'],
                ['Sambungkan pasokan', jalur.dekat > 0 ? `Ada ${jalur.dekat} lapak aktif (${jalur.kg.toLocaleString('id-ID')} kg) dalam 20 km. Dorong Pelaku Usaha setempat memesannya lewat peta.` : 'Belum ada lapak aktif dalam 20 km. Ajak petani setempat mengunggah panen.'],
                ['Pantau sampai naik', jalur.target ? `Target: skor ≥ ${jalur.target.min} (${jalur.target.label}). Cek lagi di Skor ketahanan setelah intervensi berjalan.` : 'Wilayah ini sudah di tingkat tertinggi. Pertahankan dengan pemantauan rutin.'],
              ].map(([t, dsc], n) => (
                <li key={t} className="flex gap-3 rounded-[22px] bg-daun-50 p-4">
                  <span className="num grid h-9 w-9 shrink-0 place-items-center rounded-full bg-daun-700 text-[14px] font-extrabold text-white" aria-hidden>{String(n + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="text-[15.5px] font-extrabold text-[#12301f]"><span className="sr-only">Langkah {n + 1}: </span>{t}</h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-ink-2">{dsc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </section>
      )}

      <div data-tour="program"><ProgramPanel /></div>
    </RoleHome>
  );
}
