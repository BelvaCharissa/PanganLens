'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import AreaMap, { type MapPin } from '@/components/map/AreaMap';
import { shortName, useNow } from '@/components/lapak/bits';
import { ArtIcon } from '@/components/ui/ArtIcon';
import { CommodityArt, artSrc } from '@/components/ui/CommodityArt';
import { IconArrowLeft, IconArrowRight } from '@/components/ui/icons';
import { RingkasHarga } from '@/components/role/ProgramPanel';
import { RoleHome } from '@/components/role/RoleHome';
import { Card, Skeleton, buttonClass } from '@/components/ui/primitives';
import { KOMODITAS_COLOR, isActive } from '@/lib/lapak';
import { rp, rpShort } from '@/lib/format';
import { BAND, bandOf } from '@/lib/score';
import { bandColor, kecamatanAreas, scoreAll, weakest } from '@/lib/score-data';
import { BAND_ARTI, PILAR_AWAM, alasan } from '@/lib/score-explain';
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

const ton = (kg: number) => (kg / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 });

export default function PemerintahHome() {
  const d = useDb();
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
  const nilaiTotal = active?.reduce((s, l) => s + l.jumlah * l.harga, 0) ?? 0;

  // ringkasan kecamatan terpilih: alasan skor, pasokan di dalamnya dan di sekitarnya (20 km), langkah berikutnya
  const info = useMemo(() => {
    if (!area || area.result.total == null) return null;
    const total = area.result.total;
    const w = weakest(area);
    const origin = kecByName.get(area.name);
    const dalam = (active ?? []).filter((l) => l.kecamatan === area.name);
    const dekat = (active ?? []).filter((l) => {
      const kk = kecByName.get(l.kecamatan);
      return origin && kk && distKm([origin.lon, origin.lat], [kk.lon, kk.lat]) <= 20;
    });
    const kg = dekat.reduce((t, l) => t + l.jumlah, 0);
    const naik = BAND.find((b) => b.min > total);
    const rank = [...semua].filter((s) => s.result.total != null).sort((a, b) => (a.result.total as number) - (b.result.total as number)).findIndex((s) => s.name === area.name) + 1;
    return { total, band: bandOf(total), w, why: alasan(area), dalam, dekat: dekat.length, kg, rank, target: naik ? { label: naik.label, min: naik.min } : null };
  }, [area, active, semua]);

  return (
    <RoleHome role="pemerintah" aksi={[{ href: '/skor', title: 'Buka skor ketahanan', desc: 'Rincian skor tiap wilayah', icon: 'skor', primary: true }]}>
      {/* 1. Angka pasokan: tiga angka utama + pasokan per komoditas */}
      <section aria-label="Pasokan hasil panen dari petani" data-tour="kpi" className="space-y-3">
        <div>
          <h2 className="text-[19px] font-extrabold text-ink">Pasokan hasil panen saat ini</h2>
          <p className="text-[14px] text-ink-3">Dihitung dari hasil panen yang sedang dijual petani di PanganLens. Angkanya berubah langsung saat petani mengunggah atau menjual panen.</p>
        </div>
        {!active ? (
          <Skeleton className="h-28" />
        ) : (
          <>
            <ul className="grid gap-3 sm:grid-cols-3">
              {[
                ['Stok panen yang dijual', `${active.length.toLocaleString('id-ID')}`, 'unggahan petani yang masih tersedia', 'lapak', 'bg-sky-100'],
                ['Total berat', `${ton(volTotal)} ton`, `perkiraan nilainya ${rpShort(nilaiTotal)}`, 'harga', 'bg-daun-50'],
                ['Petani yang menjual', owners.toLocaleString('id-ID'), 'orang atau kelompok tani', 'petani', 'bg-[#fdf0c8]'],
              ].map(([l, v, h, ic, bg]) => (
                <li key={l} className={`flex items-center gap-3 rounded-[22px] p-4 ${bg}`}>
                  <ArtIcon name={ic as 'lapak' | 'harga' | 'petani'} size={44} />
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-ink-2">{l}</p>
                    <p className="text-[26px] font-extrabold leading-tight text-ink"><Live value={v} /></p>
                    <p className="text-[12.5px] text-ink-3">{h}</p>
                  </div>
                </li>
              ))}
            </ul>
            <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {LAPAK_COMMODITIES.map((c) => {
                const ls = active.filter((l) => l.komoditas === c.slug);
                const kg = ls.reduce((t, l) => t + l.jumlah, 0);
                return (
                  <li key={c.slug}>
                    <Link href={`/pemerintah/komoditas/${c.slug}`} className="lift group flex h-full items-center gap-3 rounded-[22px] bg-white p-3 shadow-[0_6px_16px_rgba(16,35,63,0.07)] ring-1 ring-black/5 hover:ring-daun-600/40">
                      <span className="block h-14 w-14 shrink-0 overflow-hidden rounded-2xl"><CommodityArt slug={c.slug} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-extrabold text-ink">{c.short}</span>
                        <span className="num block text-[13.5px] text-ink-2">{ton(kg)} ton dijual</span>
                        <span className="block text-[12.5px] font-bold text-daun-700">Lihat penjualan</span>
                      </span>
                      <IconArrowRight size={15} className="shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      {/* 2. Peta wilayah prioritas + panel kanan (daftar prioritas atau info kecamatan terpilih) */}
      <section aria-label="Peta wilayah prioritas">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[19px] font-extrabold text-ink">Kecamatan mana yang paling perlu dibantu?</h2>
            <p className="text-[14px] text-ink-3">Warna = skor ketahanan pangan (0–100). Tekan kecamatan mana pun di peta untuk melihat penjelasannya.</p>
          </div>
          <button onClick={() => confirm('Kembalikan semua data hasil panen dan pesanan ke kondisi awal?') && db.resetDemo()} className={buttonClass('secondary', 'sm')}>
            Kembalikan data awal
          </button>
        </div>
        <div className="grid gap-5 lg:grid-cols-12">
          <div data-tour="peta-prioritas" className="relative min-h-[460px] overflow-hidden rounded-[28px] shadow-[0_18px_44px_rgba(16,35,63,0.14)] ring-1 ring-black/5 lg:col-span-7 lg:min-h-[560px]">
            <div className="absolute inset-0">
              <AreaMap scope="kecamatan" fills={fills} labels={labels} selectedArea={sel} onSelectArea={(n) => setSel(n)} pins={pins} base="satelit" focus={focus} />
            </div>
            <div className="glass absolute bottom-3 left-3 max-w-[260px] rounded-2xl text-[13px] shadow-[var(--shadow-float)]">
              <button onClick={() => setLegenda(!legenda)} aria-expanded={legenda} className="flex min-h-10 w-full items-center justify-between gap-6 rounded-2xl px-3 font-bold text-ink">
                Arti warna <span aria-hidden className="text-[14px] leading-none">{legenda ? '−' : '+'}</span>
              </button>
              {legenda && (
                <ul className="space-y-1.5 px-3 pb-3 text-ink-2">
                  {[...BAND].reverse().map((b, n, arr) => (
                    <li key={b.key} className="flex items-start gap-2">
                      <span className="mt-0.5 h-3 w-5 shrink-0 rounded" style={{ background: b.color }} />
                      <span><b className="text-ink">{b.label}</b> ({b.min}–{n === 0 ? 100 : arr[n - 1].min - 1}): {BAND_ARTI[b.key]}</span>
                    </li>
                  ))}
                  <li className="flex items-center gap-2 pt-1"><span className="h-3.5 w-3.5 shrink-0 rounded-full bg-white ring-2 ring-[#c99a2e]" /> Gambar bulat = hasil panen yang dijual petani</li>
                </ul>
              )}
            </div>
          </div>

          <div data-tour="prioritas" className="rounded-[26px] bg-white p-4 shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5 lg:col-span-5">
            {sel && area && info?.why ? (
              <div key={area.name} className="page-in">
                <button onClick={() => setSel(null)} className="mb-2 inline-flex min-h-9 items-center gap-1.5 rounded-full px-2 text-[13.5px] font-bold text-daun-700 hover:bg-daun-50">
                  <IconArrowLeft size={15} /> Daftar prioritas
                </button>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[13px] font-bold text-ink-3">Kecamatan</p>
                    <h3 className="text-[22px] font-extrabold leading-tight text-ink">{area.name}</h3>
                  </div>
                  <span className="num rounded-full px-3 py-1 text-[16px] font-extrabold" style={{ background: info.band.soft, color: info.band.ink }}>{info.why.total}/100</span>
                </div>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">
                  Skor ketahanan pangan <b className="text-ink">{info.why.total} dari 100</b>, tingkat <b style={{ color: info.band.ink }}>{info.band.label}</b>: {info.why.arti}. Peringkat ke-{info.rank} terendah dari 31 kecamatan.
                </p>
                <p className="mt-3 text-[14px] font-extrabold text-ink">Kenapa skornya segini?</p>
                <ul className="mt-1.5 space-y-2">
                  {info.why.lemah.map((x) => (
                    <li key={x.k} className="rounded-2xl bg-sunken p-3">
                      <p className="text-[14px] font-bold text-ink">{x.nama} lemah <span className="num font-semibold text-ink-3">(skor {Math.round(x.skor)})</span></p>
                      <p className="text-[13px] text-ink-2">Aspek ini menilai {x.arti}.{x.penyebab ? ` Penyebab utama: ${x.penyebab.label.toLowerCase()} ${x.penyebab.nilai}.` : ''}</p>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-2xl bg-daun-50 p-3">
                    <p className="text-[12.5px] font-semibold text-ink-2">Dijual petani di sini</p>
                    <p className="num text-[18px] font-extrabold text-ink">{ton(info.dalam.reduce((t, l) => t + l.jumlah, 0))} ton</p>
                    <p className="text-[12px] text-ink-3">{info.dalam.length} hasil panen</p>
                  </div>
                  <div className="rounded-2xl bg-sky-100 p-3">
                    <p className="text-[12.5px] font-semibold text-ink-2">Pasokan dalam 20 km</p>
                    <p className="num text-[18px] font-extrabold text-ink">{ton(info.kg)} ton</p>
                    <p className="text-[12px] text-ink-3">{info.dekat} hasil panen bisa dikirim ke sini</p>
                  </div>
                </div>
                <a href="#langkah" className={buttonClass('primary', 'md', 'mt-3 w-full')}>Lihat rencana bantuan untuk {area.name}</a>
              </div>
            ) : (
              <>
                <div className="mb-2">
                  <h3 className="text-[16px] font-extrabold text-ink">5 kecamatan paling rawan</h3>
                  <p className="text-[13px] text-ink-3">Skor terendah = paling perlu dibantu lebih dulu. Skor di bawah 40 masuk tingkat &ldquo;Prioritas intervensi&rdquo;.</p>
                </div>
                <ol className="space-y-1.5">
                  {prio.map((s, n) => {
                    const b = bandOf(s.result.total as number);
                    const w = weakest(s);
                    return (
                      <li key={s.id}>
                        <button onClick={() => setSel(s.name)} className="group flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition-colors hover:bg-sunken">
                          <span className="num grid h-8 w-8 shrink-0 place-items-center rounded-full bg-daun-700 text-[14px] font-extrabold text-white" aria-hidden>{n + 1}</span>
                          <span className="min-w-0 flex-1">
                            <b className="block text-[15px] text-ink">{s.name}</b>
                            {w && <span className="block text-[13px] text-ink-2">Paling lemah: {PILAR_AWAM[w.pillar].nama.toLowerCase()}</span>}
                          </span>
                          <span className="num rounded-full px-2.5 py-0.5 text-[13.5px] font-extrabold" style={{ background: b.soft, color: b.ink }}>{Math.round(s.result.total as number)}</span>
                          <IconArrowRight size={14} className="shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5" />
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <Link href="/pemerintah/peta-skor" className="mt-2 inline-flex min-h-11 items-center gap-1 text-[14px] font-bold text-daun-700 hover:gap-2">Lihat semua 31 kecamatan <IconArrowRight size={14} /></Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 3. Rencana bantuan untuk kecamatan terpilih */}
      {area && info && (
        <section id="langkah" data-tour="langkah" aria-label={`Rencana bantuan untuk ${area.name}`} className="scroll-mt-20">
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 max-w-2xl">
                <p className="text-[13.5px] font-bold text-daun-700">Rencana bantuan</p>
                <h2 className="mt-0.5 text-[22px] font-extrabold leading-tight text-ink">Cara menaikkan skor {area.name}</h2>
                <p className="mt-1 text-[14.5px] text-ink-2">
                  Skor sekarang <b className="text-ink">{Math.round(info.total)}</b> ({info.band.label}). {info.target ? <>Targetnya naik ke <b className="text-ink">{info.target.min} atau lebih</b> supaya masuk tingkat &ldquo;{info.target.label}&rdquo;.</> : 'Sudah di tingkat tertinggi; cukup dipertahankan.'}
                </p>
              </div>
              <Link href={`/skor?k=${encodeURIComponent(area.name)}`} className={buttonClass('secondary', 'md')}>Rincian skor lengkap</Link>
            </div>
            <div className="mt-4 flex items-center gap-3" aria-hidden>
              <span className="h-3 flex-1 overflow-hidden rounded-full bg-sunken">
                <span className="block h-full rounded-full" style={{ width: `${Math.min(100, Math.round(info.total))}%`, background: info.band.color }} />
              </span>
              <span className="num text-[13px] font-bold text-ink-2">{Math.round(info.total)}/100</span>
            </div>
            <ol className="mt-6 grid gap-x-4 gap-y-6 md:grid-cols-2 lg:grid-cols-4">
              {[
                ['Kenali masalahnya', info.w ? `${PILAR_AWAM[info.w.pillar].nama} paling lemah` : 'Data belum cukup', info.w ? `Aspek ${PILAR_AWAM[info.w.pillar].nama.toLowerCase()} menilai ${PILAR_AWAM[info.w.pillar].arti}. Di ${area.name} skornya hanya ${Math.round(info.w.score)} dari 100.` : 'Lengkapi data indikator wilayah dulu.'],
                ['Jalankan program', 'Saran program', info.w ? info.w.advice : 'Lengkapi data indikator wilayah dulu.'],
                ['Sambungkan pasokan', info.dekat > 0 ? `${ton(info.kg)} ton tersedia dekat` : 'Belum ada pasokan dekat', info.dekat > 0 ? `Ada ${info.dekat} hasil panen petani dalam radius 20 km. Ajak warung dan katering setempat membelinya lewat PanganLens.` : 'Ajak petani setempat menjual hasil panennya di PanganLens supaya ada pasokan.'],
                ['Pantau hasilnya', info.target ? `Target ${info.target.min}+` : 'Pertahankan', info.target ? 'Cek lagi skornya tiap bulan setelah program berjalan, di menu Peta & skor.' : 'Pantau rutin tiap bulan.'],
              ].map(([t, chip, dsc], n) => (
                <li key={t} className="relative flex flex-col rounded-[22px] bg-daun-50 p-4 pt-8">
                  <span className="num absolute -top-4 left-4 grid h-10 w-10 place-items-center rounded-full bg-daun-700 text-[15px] font-extrabold text-white shadow-[0_6px_14px_rgba(10,58,29,0.3)] ring-4 ring-white" aria-hidden>{n + 1}</span>
                  {n < 3 && <IconArrowRight size={18} aria-hidden className="absolute -right-[17px] top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-white text-daun-700 lg:block" />}
                  <h3 className="text-[16px] font-extrabold text-[#12301f]"><span className="sr-only">Langkah {n + 1}: </span>{t}</h3>
                  <span className="mt-1.5 inline-block self-start rounded-full bg-white px-2.5 py-0.5 text-[13px] font-bold text-daun-700 ring-1 ring-daun-700/20">{chip}</span>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{dsc}</p>
                </li>
              ))}
            </ol>
          </Card>
        </section>
      )}

      <div data-tour="program"><RingkasHarga /></div>
    </RoleHome>
  );
}
