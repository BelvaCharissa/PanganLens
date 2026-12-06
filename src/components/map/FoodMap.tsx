'use client';

import { useMemo, useState } from 'react';
import AreaMap, { type BaseMap, type MapPin } from './AreaMap';
import { CommodityArt, artSrc } from '@/components/ui/CommodityArt';
import { KomoditasDot, StatusPill, shortName, useNow } from '@/components/lapak/bits';
import { useSession } from '@/components/session/useSession';
import { IconLayers, IconWhatsapp } from '@/components/ui/icons';
import { Segmented, Skeleton, buttonClass } from '@/components/ui/primitives';
import { dLong, rp } from '@/lib/format';
import { KOMODITAS_COLOR, distanceLabel, isActive, statusOf, waLink, type Lapak } from '@/lib/lapak';
import { PELAKU, PELAKU_TIPE, type PelakuTipe } from '@/lib/pelaku';
import { useDb } from '@/lib/store';
import { gmapsRute } from '@/lib/gmaps';
import { KECAMATAN, LAPAK_COMMODITIES, distKm, kecByName } from '@/lib/wilayah';

/** Peta pangan Indramayu: lapak panen + pelaku pangan, dengan filter komoditas, jarak, dan harga. */
const TIPO_COLOR = { sawah: '#d8e98c', pesisir: '#a6dcec', kota: '#f6cfa4', hutan: '#9fd9a8' } as const;
const TIPO_FILL: Record<string, string> = Object.fromEntries(KECAMATAN.map((k) => [k.name, TIPO_COLOR[k.tipologi as keyof typeof TIPO_COLOR] ?? '#dcebc8']));

export default function FoodMap({ focusLapak = false }: { focusLapak?: boolean }) {
  const d = useDb();
  const now = useNow();
  const { session } = useSession();
  const [layers, setLayers] = useState({ lapak: true, pelaku: !focusLapak });
  const [komod, setKomod] = useState<string | null>(null);
  const [maxKm, setMaxKm] = useState(60);
  const [sort, setSort] = useState<'jarak' | 'harga'>('jarak');
  const [base, setBase] = useState<BaseMap>('satelit');
  const [origin, setOrigin] = useState('Indramayu');
  const [sel, setSel] = useState<string | null>(null);
  const [open, setOpen] = useState(true);
  const o = kecByName.get(origin) ?? KECAMATAN[0];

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
    if (layers.pelaku) for (const p of PELAKU) out.push({ id: p.id, lon: p.lon, lat: p.lat, color: PELAKU_TIPE[p.tipe].color, r: 6, hollow: true, label: p.name, sub: `${PELAKU_TIPE[p.tipe].label} · ${p.kecamatan} · data simulasi` });
    if (layers.lapak)
      lapak.forEach(({ l, k }, i) => {
        if (!k) return;
        // sebar sedikit agar lapak satu kecamatan tidak bertumpuk
        const a = (i * 2.4) % (Math.PI * 2);
        out.push({ id: l.id, lon: k.lon + Math.cos(a) * 0.012, lat: k.lat + Math.sin(a) * 0.012, color: KOMODITAS_COLOR[l.komoditas], r: 9, img: artSrc(l.komoditas), label: `${shortName(l.komoditas)} · ${l.jumlah.toLocaleString('id-ID')} kg`, sub: `${rp(l.harga)}/kg · ${l.desa}, ${l.kecamatan}` });
      });
    return out;
  }, [layers, lapak]);

  const selLapak = lapak.find((x) => x.l.id === sel);
  const selPelaku = PELAKU.find((p) => p.id === sel);
  const focus = selLapak?.k ? { lon: selLapak.k.lon, lat: selLapak.k.lat, zoom: 11.5 } : selPelaku ? { lon: selPelaku.lon, lat: selPelaku.lat, zoom: 12 } : null;
  const isUsaha = session?.role === 'usaha';

  const panel = (
    <div className="space-y-4">
      <div>
        <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-daun-600">{focusLapak ? 'Cari lapak panen' : 'Peta pangan'}</p>
        <h1 className="mt-1 text-[22px] font-extrabold leading-tight text-ink">{d ? `${lapak.length} lapak tersedia` : 'Memuat…'}</h1>
        <p className="mt-1 text-[13px] text-ink-3">Kabupaten Indramayu</p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <button onClick={() => setKomod(null)} aria-pressed={!komod} className={`h-8 rounded-full px-3 text-[12.5px] font-bold ${!komod ? 'bg-daun-700 text-white' : 'bg-sunken text-ink-2'}`}>
          Semua
        </button>
        {LAPAK_COMMODITIES.map((c) => (
          <button key={c.slug} onClick={() => setKomod(komod === c.slug ? null : c.slug)} aria-pressed={komod === c.slug} className={`inline-flex h-9 items-center gap-1.5 rounded-full pl-1.5 pr-3 text-[12.5px] font-bold transition-transform hover:scale-105 ${komod === c.slug ? 'text-white shadow-md' : 'bg-white text-ink-2 ring-1 ring-black/5'}`} style={komod === c.slug ? { background: KOMODITAS_COLOR[c.slug] } : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={artSrc(c.slug)} alt="" className="h-5 w-5 rounded-full object-cover" /> {c.short}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">Dari kecamatan</span>
          <select value={origin} onChange={(e) => setOrigin(e.target.value)} className="h-10 rounded-xl border border-line-strong bg-card px-3 text-[13.5px] font-semibold">
            {KECAMATAN.map((k) => (
              <option key={k.id}>{k.name}</option>
            ))}
          </select>
        </label>
        <div className="flex flex-col gap-1">
          <span className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">Urutkan</span>
          <Segmented size="sm" label="Urutan" value={sort} onChange={setSort} options={[{ value: 'jarak', label: 'Jarak' }, { value: 'harga', label: 'Harga' }]} />
        </div>
        <label className="col-span-2 flex flex-col gap-1">
          <span className="flex justify-between text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">
            Jarak maksimum <b className="num normal-case text-ink">{maxKm >= 60 ? 'semua' : `${maxKm} km`}</b>
          </span>
          <input type="range" className="range" min={5} max={60} step={5} value={maxKm} onChange={(e) => setMaxKm(Number(e.target.value))} aria-label="Jarak maksimum (km)" />
        </label>
      </div>
      <div className="flex gap-4 text-[13px] font-semibold text-ink-2">
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={layers.lapak} onChange={(e) => setLayers((l) => ({ ...l, lapak: e.target.checked }))} className="h-4 w-4 accent-[#13753a]" /> Lapak
        </label>
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={layers.pelaku} onChange={(e) => setLayers((l) => ({ ...l, pelaku: e.target.checked }))} className="h-4 w-4 accent-[#13753a]" /> Pelaku pangan
        </label>
      </div>

      {!d ? (
        <Skeleton className="h-40" />
      ) : lapak.length === 0 ? (
        <p className="rounded-2xl bg-sunken p-4 text-[13.5px] text-ink-2">Tidak ada lapak yang cocok. Perluas jarak atau pilih semua komoditas.</p>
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
  );

  return (
    <main className="relative h-[calc(100dvh-var(--topbar,0px))] min-h-[640px] overflow-hidden">
      <div className="absolute inset-0">
        <AreaMap scope="kecamatan" fills={TIPO_FILL} pins={pins} selectedPin={sel} onSelectPin={setSel} base={base} focus={focus} padding={{ left: 0 }} />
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
                  {isUsaha && selLapak.l.kontak ? (
                    <div className="mt-3 flex gap-2">
                      <a href={`tel:+${selLapak.l.kontak.replace(/\D/g, '')}`} className={buttonClass('secondary', 'md', 'flex-1')}>Telepon +{selLapak.l.kontak.replace(/\D/g, '')}</a>
                      <a href={waLink(selLapak.l, `Halo ${selLapak.l.ownerName}, saya tertarik dengan ${shortName(selLapak.l.komoditas)} ${selLapak.l.jumlah} kg di PanganLens.`)} target="_blank" rel="noreferrer" className={buttonClass('primary', 'md', 'flex-1')}><IconWhatsapp size={16} /> WhatsApp</a>
                    </div>
                  ) : (
                    <p className="mt-3 rounded-xl bg-sunken p-2.5 text-[12.5px] text-ink-2">{isUsaha ? 'Petani ini belum mencantumkan kontak.' : 'Kontak hanya tampil untuk akun Pelaku Usaha.'}</p>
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
      <div className="glass absolute bottom-4 right-4 z-10 hidden rounded-[16px] p-3 text-[12px] shadow-[var(--shadow-float)] lg:block">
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
              <KomoditasDot slug={c.slug} size={11} /> Lapak {c.short.toLowerCase()}
            </li>
          ))}
          {(Object.keys(PELAKU_TIPE) as PelakuTipe[]).map((t) => (
            <li key={t} className="flex items-center gap-2">
              <span className="h-[11px] w-[11px] rounded-full border-2 bg-white" style={{ borderColor: PELAKU_TIPE[t].color }} /> {PELAKU_TIPE[t].label}
            </li>
          ))}
        </ul>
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
          <a href={waLink(l, `Halo ${l.ownerName}, saya tertarik dengan ${shortName(l.komoditas)} ${l.jumlah} kg di PanganLens.`)} target="_blank" rel="noreferrer" className="mt-2.5 inline-flex h-9 items-center gap-1.5 rounded-full bg-daun-700 px-4 text-[13px] font-bold text-white hover:bg-daun-800">
            <IconWhatsapp size={16} /> Hubungi via WhatsApp
          </a>
        ) : (
          <p className="mt-2 text-[12px] text-ink-3">Pemilik belum membagikan kontak.</p>
        ))}
    </div>
  );
}
