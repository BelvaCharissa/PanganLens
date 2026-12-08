'use client';

import { useMemo, useState } from 'react';
import AreaMap, { type BaseMap, type MapPin } from './AreaMap';
import { CommodityArt, artSrc } from '@/components/ui/CommodityArt';
import { AmbilLapak } from '@/components/lapak/Ambil';
import { CommodityChip, KomoditasDot, NO_CONTACT, StatusPill, WhatsAppButton, shortName, useNow } from '@/components/lapak/bits';
import { useSession } from '@/components/session/useSession';
import { IconLayers } from '@/components/ui/icons';
import { Segmented, Skeleton, buttonClass } from '@/components/ui/primitives';
import { dLong, rp } from '@/lib/format';
import { KOMODITAS_COLOR, distanceLabel, isActive, statusOf, type Lapak } from '@/lib/lapak';
import { PELAKU, PELAKU_TIPE, type PelakuTipe } from '@/lib/pelaku';
import { useDb } from '@/lib/store';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { BAND, bandOf } from '@/lib/score';
import { bandColor, kecamatanAreas, scoreAll, weakest } from '@/lib/score-data';
import { gmapsRute } from '@/lib/gmaps';
import { BAND_ARTI, PILAR_AWAM } from '@/lib/score-explain';
import { BackButton } from '@/components/ui/BackButton';
import { KECAMATAN, LAPAK_COMMODITIES, distKm, kecByName, titikLapak } from '@/lib/wilayah';

/** Peta pangan Indramayu: lapak panen + pelaku pangan, dengan filter komoditas, jarak, dan harga. */
const TIPO_COLOR = { sawah: '#d8e98c', pesisir: '#a6dcec', kota: '#f6cfa4', hutan: '#9fd9a8' } as const;
const TIPO_FILL: Record<string, string> = Object.fromEntries(KECAMATAN.map((k) => [k.name, TIPO_COLOR[k.tipologi as keyof typeof TIPO_COLOR] ?? '#dcebc8']));

export default function FoodMap({ focusLapak = false, skorOnly = false }: { focusLapak?: boolean; skorOnly?: boolean }) {
  const awal = useSearchParams().get('k');
  const d = useDb();
  const now = useNow();
  const { session } = useSession();
  const [layers, setLayers] = useState({ lapak: true, pelaku: !focusLapak });
  const [komod, setKomod] = useState<string | null>(null);
  const [maxKm, setMaxKm] = useState(60);
  const [sort, setSort] = useState<'jarak' | 'harga'>('jarak');
  const [base, setBase] = useState<BaseMap>('satelit');
  // lokasi asal = kecamatan tempat pengguna berada (dari akunnya), dipakai untuk menghitung jarak
  const kecAkun = d?.users.find((u) => u.name === session?.name)?.kecamatan ?? (session?.role === 'petani' ? 'Sliyeg' : session?.role === 'usaha' ? 'Indramayu' : null);
  const [originPilih, setOrigin] = useState<string | null>(null);
  const origin = originPilih ?? (kecAkun && kecByName.has(kecAkun) ? kecAkun : 'Indramayu');
  const [sel, setSel] = useState<string | null>(null);
  const [legenda, setLegenda] = useState(false);
  const [selArea, setSelArea] = useState<string | null>(skorOnly ? awal : null);
  const [open, setOpen] = useState(true);
  const o = kecByName.get(origin) ?? KECAMATAN[0];
  const pilihKec = (n: string) => {
    setOrigin(n);
    setSel(null);
  };

  const lapak = useMemo(() => {
    if (!d) return [];
    return d.lapak
      .filter((l) => isActive(l, now) && (!komod || l.komoditas === komod))
      .map((l) => {
        const k = kecByName.get(l.kecamatan);
        return { l, km: k ? distKm([o.lon, o.lat], [k.lon, k.lat]) : 0, k };
      })
      .filter((x) => x.km <= maxKm)
      .sort((a, b) => (sort === 'jarak' ? a.km - b.km : a.l.harga - b.l.harga));
  }, [d, now, komod, maxKm, sort, o]);

  const pins: MapPin[] = useMemo(() => {
    const out: MapPin[] = [];
    if (layers.pelaku) for (const p of PELAKU) out.push({ id: p.id, lon: p.lon, lat: p.lat, color: PELAKU_TIPE[p.tipe].color, r: 6, hollow: true, label: p.name, sub: `${PELAKU_TIPE[p.tipe].label} · ${p.kecamatan}` });
    if (layers.lapak)
      lapak.forEach(({ l, k }) => {
        if (!k) return;
        const t = titikLapak(l.id, k);
        out.push({ id: l.id, lon: t.lon, lat: t.lat, color: KOMODITAS_COLOR[l.komoditas], r: 9, img: artSrc(l.komoditas), label: `${shortName(l.komoditas)} · ${l.jumlah.toLocaleString('id-ID')} kg`, sub: `${rp(l.harga)}/kg · ${l.desa}, ${l.kecamatan}` });
      });
    if (!skorOnly && session?.role !== 'pemerintah') out.push({ id: 'asal', lon: o.lon, lat: o.lat, color: '#1c93ea', r: 8, label: 'Kamu di sini', sub: `Kecamatan ${origin}` });
    return out;
  }, [layers, lapak, o, origin, skorOnly, session?.role]);

  const selLapak = lapak.find((x) => x.l.id === sel);
  const selPelaku = PELAKU.find((p) => p.id === sel);
  const isUsaha = session?.role === 'usaha';
  const isPem = session?.role === 'pemerintah';
  const skorMode = isPem && skorOnly;

  // skor ketahanan per kecamatan (hanya dipakai Pemerintah)
  const skor = useMemo(() => scoreAll(kecamatanAreas()), []);
  const skorFills = useMemo(() => Object.fromEntries(skor.map((a) => [a.name, bandColor(a.result.total)])), [skor]);
  const skorLabels = useMemo(() => Object.fromEntries(skor.map((a) => [a.name, a.result.total == null ? a.name : `${a.name}\n${Math.round(a.result.total)}`])), [skor]);
  const skorRank = useMemo(() => [...skor].filter((a) => a.result.total != null).sort((a, b) => (a.result.total as number) - (b.result.total as number)), [skor]);
  const areaSel = skor.find((a) => a.name === selArea) ?? null;
  const areaK = selArea ? kecByName.get(selArea) : null;

  // perbandingan harga lapak sekitar: termurah, rata-rata, termahal per komoditas
  const harga = useMemo(() => {
    const m = new Map<string, number[]>();
    lapak.forEach(({ l }) => m.set(l.komoditas, [...(m.get(l.komoditas) ?? []), l.harga]));
    return [...m.entries()].map(([slug, hs]) => ({ slug, n: hs.length, min: Math.min(...hs), max: Math.max(...hs), avg: hs.reduce((a, b) => a + b, 0) / hs.length }));
  }, [lapak]);
  // zoom: hasil panen/pelaku terpilih > kecamatan yang baru dipilih > kecamatan akun saat baru masuk (Petani dan Pelaku Usaha)
  const kecFocus = { lon: o.lon, lat: o.lat, zoom: 11.6 };
  const focus = skorMode ? (areaK ? { lon: areaK.lon, lat: areaK.lat, zoom: 10.5 } : null) : selLapak?.k ? { lon: selLapak.k.lon, lat: selLapak.k.lat, zoom: 12 } : selPelaku ? { lon: selPelaku.lon, lat: selPelaku.lat, zoom: 12 } : originPilih || (session?.role && session.role !== 'pemerintah' && kecAkun) ? kecFocus : null;

  const panel = (
    <div className="space-y-4">
      {skorMode ? (
    <div className="space-y-4">
      <BackButton fallback="/pemerintah" />
      <div>
        <p className="text-[14px] font-bold text-sky-700">Peta & skor</p>
        <h1 className="mt-1 text-[22px] font-extrabold leading-tight text-ink">Skor ketahanan pangan tiap kecamatan</h1>
        <p className="mt-1 text-[13.5px] text-ink-2">Skor 0–100: makin rendah, makin perlu dibantu. Tekan kecamatan di peta atau di daftar untuk melihat penjelasan dan langkah berikutnya.</p>
      </div>
      <ul className="space-y-1 text-[13px] text-ink-2" aria-label="Arti warna">
        {[...BAND].reverse().map((b) => (
          <li key={b.key} className="flex items-center gap-2"><span className="h-3 w-5 shrink-0 rounded" style={{ background: b.color }} /> <b className="text-ink">{b.label}</b> {BAND_ARTI[b.key]}</li>
        ))}
      </ul>
      {areaSel && areaSel.result.total != null && (
        <div className="rounded-2xl bg-white p-4 shadow-[0_8px_22px_rgba(16,35,63,0.1)] ring-1 ring-black/5">
          <div className="flex items-center justify-between gap-2">
            <b className="text-[17px] text-ink">{areaSel.name}</b>
            <span className="num rounded-full px-3 py-1 text-[14px] font-extrabold" style={{ background: bandOf(areaSel.result.total).soft, color: bandOf(areaSel.result.total).ink }}>{Math.round(areaSel.result.total)} · {bandOf(areaSel.result.total).label}</span>
          </div>
          {(() => {
            const w = weakest(areaSel);
            return w ? (
              <>
                <p className="mt-2 text-[14px] text-ink-2">Aspek paling lemah: <b className="text-ink">{PILAR_AWAM[w.pillar].nama}</b> (skor {Math.round(w.score)}), yaitu {PILAR_AWAM[w.pillar].arti}.</p>
                <p className="mt-1 text-[14px] leading-relaxed text-ink-2"><b className="text-ink">Langkah berikutnya:</b> {w.advice}</p>
              </>
            ) : null;
          })()}
          <Link href={`/skor?k=${encodeURIComponent(areaSel.name)}`} className={buttonClass('primary', 'md', 'mt-3 w-full')}>Lihat rincian skor lengkap</Link>
        </div>
      )}
      <ol className="space-y-1.5">
        {skorRank.map((a, n) => {
          const b = bandOf(a.result.total as number);
          const on = selArea === a.name;
          return (
            <li key={a.id}>
              <button onClick={() => setSelArea(on ? null : a.name)} aria-pressed={on} className={`flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 py-1.5 text-left transition-colors ${on ? 'bg-daun-50 ring-2 ring-daun-700' : 'hover:bg-sunken'}`}>
                <span className="num w-6 shrink-0 text-center text-[13px] font-bold text-ink-3">{n + 1}</span>
                <span className="min-w-0 flex-1 truncate text-[14.5px] font-bold text-ink">{a.name}</span>
                <span className="num rounded-full px-2.5 py-0.5 text-[13px] font-extrabold" style={{ background: b.soft, color: b.ink }}>{Math.round(a.result.total as number)}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
      ) : (
    <div className="space-y-4">
      <div>
        {session?.role && <BackButton fallback={`/${session.role}`} className="mb-3" />}
        <p className="text-[14px] font-bold text-sky-600">{focusLapak ? 'Cari stok panen' : 'Peta pangan'}</p>
        <h1 className="mt-1 text-[22px] font-extrabold leading-tight text-ink">{d ? `${lapak.length} hasil panen dijual petani` : 'Memuat…'}</h1>
        <p className="mt-1 text-[13px] text-ink-3">Kabupaten Indramayu. Tekan gambar bulat di peta untuk melihat detailnya.</p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <CommodityChip label="Semua" selected={!komod} onSelect={() => setKomod(null)} />
        {LAPAK_COMMODITIES.map((c) => (
          <CommodityChip key={c.slug} slug={c.slug} label={c.short} selected={komod === c.slug} onSelect={() => setKomod(komod === c.slug ? null : c.slug)} />
        ))}
      </div>
      {harga.length > 0 && (
        <div data-tour="harga-sekitar" className="rounded-2xl bg-white p-3.5 ring-1 ring-black/5">
          <p className="text-[14px] font-extrabold text-ink">{session?.role === 'usaha' ? 'Harga jual petani di peta ini' : 'Harga jual petani lain di peta ini'}</p>
          <p className="mt-0.5 text-[12.5px] leading-snug text-ink-3">
            {session?.role === 'petani' ? 'Bandingkan dengan harga jualmu sendiri. ' : session?.role === 'usaha' ? 'Pakai sebagai patokan saat menawar. ' : ''}Harga per kg, dari {lapak.length} hasil panen yang tampil.
          </p>
          <div className="mt-2.5 overflow-hidden rounded-xl ring-1 ring-black/5">
            <div className="grid grid-cols-[1fr_repeat(3,minmax(0,0.9fr))] bg-sunken px-2.5 py-1.5 text-[11.5px] font-bold text-ink-2">
              <span>Komoditas</span>
              <span className="text-right text-low-ink">Termurah</span>
              <span className="text-right">Rata-rata</span>
              <span className="text-right text-high-ink">Termahal</span>
            </div>
            <ul className="divide-y divide-black/5">
              {harga.map((h) => (
                <li key={h.slug} className="grid grid-cols-[1fr_repeat(3,minmax(0,0.9fr))] items-center px-2.5 py-2">
                  <span className="flex min-w-0 items-center gap-1.5 text-[13px] font-bold text-ink">
                    <KomoditasDot slug={h.slug} size={10} /> <span className="truncate">{shortName(h.slug)}</span>
                  </span>
                  <span className="num text-right text-[12.5px] font-bold text-low-ink">{rp(h.min)}</span>
                  <span className="num text-right text-[12.5px] font-bold text-ink">{rp(Math.round(h.avg / 100) * 100)}</span>
                  <span className="num text-right text-[12.5px] font-bold text-high-ink">{rp(h.max)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <label className="col-span-2 flex flex-col gap-1">
          <span className="text-[13px] font-bold text-ink">Kamu berada di kecamatan mana?</span>
          <span className="text-[12px] leading-snug text-ink-3">Untuk menghitung jarak ke tiap hasil panen. Kecamatanmu ditandai garis tebal di peta; bisa juga dipilih dengan menekan peta.</span>
          <span className="relative mt-1 block">
            <select value={origin} onChange={(e) => pilihKec(e.target.value)} className="h-11 w-full appearance-none rounded-xl border border-line-strong bg-card pl-3.5 pr-10 text-[14px] font-semibold text-ink outline-none focus:border-daun-600 focus:ring-2 focus:ring-daun-600/25">
              {KECAMATAN.map((k) => (
                <option key={k.id}>{k.name}</option>
              ))}
            </select>
            <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-2"><path d="m6 9 6 6 6-6" /></svg>
          </span>
        </label>
        <div className="col-span-2 flex flex-col gap-1">
          <span className="text-[12.5px] font-bold text-ink-2">Urutkan dari</span>
          <Segmented size="sm" label="Urutan" value={sort} onChange={setSort} options={[{ value: 'jarak', label: 'Paling dekat' }, { value: 'harga', label: 'Paling murah' }]} />
        </div>
        <label className="col-span-2 flex flex-col gap-1">
          <span className="flex justify-between text-[12.5px] font-bold text-ink-2">
            Tampilkan yang berjarak paling jauh <b className="num text-ink">{maxKm >= 60 ? 'semua jarak' : `${maxKm} km`}</b>
          </span>
          <input type="range" className="range" min={5} max={60} step={5} value={maxKm} onChange={(e) => setMaxKm(Number(e.target.value))} aria-label="Jarak maksimum (km)" />
        </label>
      </div>
      <div className="flex gap-4 text-[13px] font-semibold text-ink-2">
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={layers.lapak} onChange={(e) => setLayers((l) => ({ ...l, lapak: e.target.checked }))} className="h-4 w-4 accent-[#13753a]" /> Hasil panen petani
        </label>
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={layers.pelaku} onChange={(e) => setLayers((l) => ({ ...l, pelaku: e.target.checked }))} className="h-4 w-4 accent-[#13753a]" /> Pasar, koperasi & toko
        </label>
      </div>

      {!d ? (
        <Skeleton className="h-40" />
      ) : lapak.length === 0 ? (
        <p className="rounded-2xl bg-sunken p-4 text-[13.5px] text-ink-2">Tidak ada hasil panen yang cocok. Geser batas jarak lebih jauh atau pilih &ldquo;Semua&rdquo; komoditas.</p>
      ) : (
        <ul className="space-y-2.5">
          {lapak.map(({ l, km }) => (
            <li key={l.id}>
              <LapakRow l={l} km={km} active={sel === l.id} now={now} onPick={() => setSel(l.id)} wa={isUsaha} />
            </li>
          ))}
        </ul>
      )}
    </div>
      )}
    </div>
  );

  return (
    <main className="relative h-[calc(100dvh-var(--topbar,0px))] min-h-[640px] overflow-hidden">
      <div className="absolute inset-0">
        <AreaMap scope="kecamatan" fills={skorMode ? skorFills : TIPO_FILL} labels={skorMode ? skorLabels : undefined} pins={skorMode ? [] : pins} selectedPin={sel} onSelectPin={(id) => id !== 'asal' && setSel(id)} selectedArea={skorMode ? selArea : origin} onSelectArea={skorMode ? setSelArea : pilihKec} base={base} focus={focus} padding={{ left: 0 }} />
      </div>
      <div className="absolute right-[60px] top-4 z-20">
        <div className="glass inline-flex items-center gap-1 rounded-full p-1 shadow-[var(--shadow-float)]">
          <IconLayers size={16} className="ml-2 text-ink-3" />
          <Segmented size="sm" label="Peta dasar" value={base} onChange={setBase} options={[{ value: 'peta', label: 'Peta' }, { value: 'satelit', label: 'Satelit' }]} />
        </div>
      </div>
      <aside aria-label="Panel peta" className="glass absolute bottom-4 left-4 top-4 z-10 hidden w-[400px] overflow-y-auto rounded-[24px] p-4 shadow-[var(--shadow-float)] lg:block">
        {panel}
      </aside>
      {(selLapak || selPelaku) && (
        <div className="page-in absolute bottom-5 right-4 z-20 w-[min(420px,calc(100%-2rem))] lg:right-[200px]">
          <div className="overflow-hidden rounded-[26px] bg-white/90 shadow-[0_20px_50px_rgba(10,40,90,0.3)] ring-1 ring-white backdrop-blur-xl">
            {selLapak && (
              <>
                <div className="relative h-28">
                  <CommodityArt slug={selLapak.l.komoditas} />
                  <button onClick={() => setSel(null)} aria-label="Tutup" className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-black/40 text-white backdrop-blur hover:bg-black/60">×</button>
                  <span className="absolute bottom-2 left-3 rounded-full bg-white/90 px-3 py-1 text-[12px] font-extrabold text-ink">{distanceLabel(selLapak.km)} dari {origin}</span>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[18px] font-extrabold text-ink">{shortName(selLapak.l.komoditas)} · {selLapak.l.jumlah.toLocaleString('id-ID')} kg</h3>
                      <p className="text-[13px] text-ink-3">{selLapak.l.desa}, {selLapak.l.kecamatan}</p>
                    </div>
                    <p className="num text-[18px] font-extrabold text-daun-700">{rp(selLapak.l.harga)}<span className="text-[12px] font-semibold text-ink-3">/kg</span></p>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-2 text-[13px]">
                    <div className="rounded-xl bg-sky-100 p-2.5"><dt className="text-ink-3">Petani</dt><dd className="font-bold text-ink">{selLapak.l.ownerName}</dd></div>
                    <div className="rounded-xl bg-daun-50 p-2.5"><dt className="text-ink-3">Panen</dt><dd className="font-bold text-ink">{dLong(selLapak.l.tanggalPanen)}</dd></div>
                  </dl>
                  <a href={gmapsRute(o, kecByName.get(selLapak.l.kecamatan) ?? o)} target="_blank" rel="noreferrer" className={buttonClass('secondary', 'md', 'mt-3 w-full')}>Rute di Google Maps</a>
                  {isUsaha && <AmbilLapak lapak={selLapak.l} className="mt-3" />}
                  {isUsaha && selLapak.l.kontak ? (
                    <div className="mt-3 flex gap-2">
                      <a href={`tel:+${selLapak.l.kontak.replace(/\D/g, '')}`} className={buttonClass('secondary', 'md', 'flex-1')}>Telepon +{selLapak.l.kontak.replace(/\D/g, '')}</a>
                      <WhatsAppButton lapak={selLapak.l} className="flex-1" />
                    </div>
                  ) : (
                    <p className="mt-3 rounded-xl bg-sunken p-2.5 text-[13px] text-ink-2">{isUsaha ? NO_CONTACT : 'Kontak hanya tampil untuk akun Pelaku Usaha.'}</p>
                  )}
                </div>
              </>
            )}
            {!selLapak && selPelaku && (
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[18px] font-extrabold text-ink">{selPelaku.name}</h3>
                  <button onClick={() => setSel(null)} aria-label="Tutup" className="text-ink-3 hover:text-ink">×</button>
                </div>
                <p className="text-[13px] text-ink-3">{PELAKU_TIPE[selPelaku.tipe].label} · {selPelaku.kecamatan}</p>
                <p className="mt-2 text-[13px] font-semibold text-ink-2">{distanceLabel(distKm([o.lon, o.lat], [selPelaku.lon, selPelaku.lat]))} dari {origin}</p>
                <a href={gmapsRute(o, selPelaku)} target="_blank" rel="noreferrer" className={buttonClass('secondary', 'md', 'mt-3 w-full')}>Rute di Google Maps</a>
              </div>
            )}
          </div>
        </div>
      )}
      <div className="glass absolute bottom-4 right-4 z-10 hidden rounded-[16px] text-[12px] shadow-[var(--shadow-float)] lg:block">
        <button onClick={() => setLegenda(!legenda)} aria-expanded={legenda} className="flex min-h-10 w-full items-center justify-between gap-6 rounded-[16px] px-3 font-bold text-ink">
          Legenda <span aria-hidden className="text-[14px] leading-none">{legenda ? '−' : '+'}</span>
        </button>
        {legenda && <div className="max-h-[50dvh] overflow-y-auto px-3 pb-3">
        <p className="mb-1.5 font-bold text-ink">Wilayah</p>
        <ul className="mb-2.5 space-y-1 text-ink-2">
          {([['sawah', 'Sentra padi & sawah'], ['pesisir', 'Pesisir & tambak'], ['kota', 'Kawasan kota'], ['hutan', 'Hutan & perbukitan']] as const).map(([k, l]) => (
            <li key={k} className="flex items-center gap-2"><span className="h-[11px] w-[11px] rounded-[4px] ring-1 ring-black/10" style={{ background: TIPO_COLOR[k] }} /> {l}</li>
          ))}
        </ul>
        <p className="mb-1.5 font-bold text-ink">Penanda</p>
        <ul className="space-y-1 text-ink-2">
          {LAPAK_COMMODITIES.map((c) => (
            <li key={c.slug} className="flex items-center gap-2">
              <KomoditasDot slug={c.slug} size={11} /> Panen {c.short.toLowerCase()}
            </li>
          ))}
          {(Object.keys(PELAKU_TIPE) as PelakuTipe[]).map((t) => (
            <li key={t} className="flex items-center gap-2">
              <span className="h-[11px] w-[11px] rounded-full border-2 bg-white" style={{ borderColor: PELAKU_TIPE[t].color }} /> {PELAKU_TIPE[t].label}
            </li>
          ))}
        </ul>
        </div>}
      </div>
      <div className="glass absolute inset-x-0 bottom-0 z-20 rounded-t-[24px] shadow-[var(--shadow-float)] lg:hidden">
        <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Tutup panel' : 'Buka panel'} className="flex w-full justify-center pb-1 pt-2.5">
          <span className="h-1.5 w-10 rounded-full bg-ink/25" />
        </button>
        <div className={`overflow-y-auto px-4 pb-4 ${open ? 'max-h-[60dvh]' : 'max-h-[120px]'}`}>{panel}</div>
      </div>
    </main>
  );
}

function LapakRow({ l, km, active, now, onPick, wa }: { l: Lapak; km: number; active: boolean; now: number; onPick: () => void; wa: boolean }) {
  return (
    <div className={`rounded-2xl border bg-card p-3 transition-colors ${active ? 'border-daun-600 ring-2 ring-daun-600/20' : 'border-line'}`}>
      <button onClick={onPick} className="block w-full text-left">
        <div className="mb-2 h-16 overflow-hidden rounded-xl"><CommodityArt slug={l.komoditas} /></div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-[15px] font-extrabold text-ink">
            <KomoditasDot slug={l.komoditas} /> {shortName(l.komoditas)}
          </span>
          <span className="num text-[15px] font-extrabold text-daun-800">{rp(l.harga)}/kg</span>
        </div>
        <p className="num mt-1 text-[12.5px] text-ink-3">
          {l.jumlah.toLocaleString('id-ID')} kg · {l.desa}, {l.kecamatan} · {distanceLabel(km)}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[12px] text-ink-3">
          {l.ownerName} · panen {dLong(l.tanggalPanen)} <StatusPill status={statusOf(l, now)} />
        </p>
      </button>
      {wa &&
        (l.kontak ? (
          <WhatsAppButton lapak={l} className="mt-2.5" />
        ) : (
          <p className="mt-2 text-[13px] text-ink-2">{NO_CONTACT}</p>
        ))}
    </div>
  );
}
