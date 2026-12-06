'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import AreaMap, { type MapPin } from '@/components/map/AreaMap';
import { shortName, useNow } from '@/components/lapak/bits';
import { ArtIcon } from '@/components/ui/ArtIcon';
import { CommodityArt, artSrc } from '@/components/ui/CommodityArt';
import { ProgramPanel } from '@/components/role/ProgramPanel';
import { RoleHome } from '@/components/role/RoleHome';
import { Card, Skeleton, buttonClass } from '@/components/ui/primitives';
import { KOMODITAS_COLOR, isActive } from '@/lib/lapak';
import { rp } from '@/lib/format';
import { BAND, bandOf } from '@/lib/score';
import { bandColor, kecamatanAreas, scoreAll, weakest } from '@/lib/score-data';
import { db, useDb } from '@/lib/store';
import { LAPAK_COMMODITIES, distKm, kecByName, titikLapak } from '@/lib/wilayah';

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
  const router = useRouter();
  const now = useNow();
  const [sel, setSel] = useState<string | null>(null);
  const [legenda, setLegenda] = useState(true);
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
    (active ?? []).forEach((l) => {
      const k = kecByName.get(l.kecamatan);
      if (!k) return;
      const t = titikLapak(l.id, k);
      out.push({ id: l.id, lon: t.lon, lat: t.lat, color: KOMODITAS_COLOR[l.komoditas], r: 9, img: artSrc(l.komoditas), label: `${shortName(l.komoditas)} · ${l.jumlah.toLocaleString('id-ID')} kg`, sub: `${rp(l.harga)}/kg · ${l.desa}, ${l.kecamatan}` });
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
              <AreaMap scope="kecamatan" fills={fills} labels={labels} selectedArea={sel} onSelectArea={(n) => n && router.push(`/pemerintah/peta-skor?k=${encodeURIComponent(n)}`)} pins={pins} base="satelit" focus={focus} />
            </div>
            <div className="glass absolute bottom-3 left-3 rounded-2xl text-[13px] shadow-[var(--shadow-float)]">
              <button onClick={() => setLegenda(!legenda)} aria-expanded={legenda} className="flex min-h-10 w-full items-center justify-between gap-6 rounded-2xl px-3 font-bold text-ink">
                Skor ketahanan <span aria-hidden className="text-[14px] leading-none">{legenda ? '−' : '+'}</span>
              </button>
              {legenda && <ul className="space-y-1 px-3 pb-3 text-ink-2">
                {[...BAND].reverse().map((b) => (
                  <li key={b.key} className="flex items-center gap-2"><span className="h-3 w-5 rounded" style={{ background: b.color }} /> {b.label}</li>
                ))}
              </ul>}
            </div>
          </div>

          <div data-tour="prioritas" className="rounded-[26px] bg-white p-4 shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5 lg:col-span-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-extrabold text-ink">Lima kecamatan prioritas</h3>
              <Link href="/pemerintah/peta-skor" className="inline-flex min-h-11 items-center text-[14px] font-bold text-daun-700 hover:underline">Peta & skor</Link>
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
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[13.5px] font-bold text-daun-700">Jalur dari rawan sampai membaik</p>
                <h2 className="mt-0.5 text-[22px] font-extrabold leading-tight text-ink">Menaikkan {area.name}</h2>
              </div>
              <Link href={`/pemerintah/peta-skor?k=${encodeURIComponent(area.name)}`} className={buttonClass('primary', 'md')}>Buka di Peta & skor</Link>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-[20px] bg-sunken p-4">
              <span className="num rounded-full px-3.5 py-1 text-[18px] font-extrabold" style={{ background: jalur.band.soft, color: jalur.band.ink }}>{Math.round(jalur.total)}</span>
              <span className="text-[14.5px] font-bold text-ink">{jalur.band.label}</span>
              <span className="h-2 min-w-[120px] flex-1 overflow-hidden rounded-full bg-white" aria-hidden>
                <span className="block h-full rounded-full" style={{ width: `${Math.min(100, Math.round(jalur.total))}%`, background: jalur.band.color }} />
              </span>
              <span className="text-[14px] font-semibold text-ink-2">{jalur.target ? `Target ≥ ${jalur.target.min} (${jalur.target.label})` : 'Sudah di tingkat tertinggi'}</span>
            </div>
            <ol className="mt-5 grid gap-x-4 gap-y-5 md:grid-cols-2 lg:grid-cols-4">
              {[
                ['Periksa pilar lemah', jalur.w ? `${jalur.w.pillar}, skor ${Math.round(jalur.w.score)}` : 'Data pilar belum cukup', jalur.w ? `Pilar terlemah ${area.name} adalah ${jalur.w.pillar}. Mulai dari sini.` : 'Lengkapi data indikator wilayah dulu.'],
                ['Lakukan intervensi', 'Program prioritas', jalur.w ? jalur.w.advice : 'Lengkapi data indikator wilayah dulu.'],
                ['Sambungkan pasokan', jalur.dekat > 0 ? `${jalur.dekat} lapak · ${jalur.kg.toLocaleString('id-ID')} kg` : 'Belum ada lapak', jalur.dekat > 0 ? 'Lapak aktif dalam 20 km. Dorong Pelaku Usaha setempat memesannya lewat Peta pangan.' : 'Ajak petani setempat mengunggah panen agar ada pasokan.'],
                ['Pantau sampai naik', jalur.target ? `Menuju ${jalur.target.label}` : 'Pertahankan', jalur.target ? 'Cek lagi skornya di Peta & skor setelah intervensi berjalan.' : 'Pertahankan dengan pemantauan rutin.'],
              ].map(([t, chip, dsc], n) => (
                <li key={t} className="relative rounded-[22px] bg-daun-50 p-4 pt-8">
                  <span className="num absolute -top-4 left-4 grid h-10 w-10 place-items-center rounded-full bg-daun-700 text-[15px] font-extrabold text-white shadow-[0_6px_14px_rgba(10,58,29,0.3)] ring-4 ring-white" aria-hidden>{n + 1}</span>
                  {n < 3 && <span aria-hidden className="absolute -right-3 top-5 hidden h-0.5 w-6 bg-daun-700/30 lg:block" />}
                  <h3 className="text-[16px] font-extrabold text-[#12301f]"><span className="sr-only">Langkah {n + 1}: </span>{t}</h3>
                  <span className="mt-1.5 inline-block rounded-full bg-white px-2.5 py-0.5 text-[13px] font-bold text-daun-700 ring-1 ring-daun-700/20">{chip}</span>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{dsc}</p>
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
