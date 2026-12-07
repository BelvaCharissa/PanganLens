'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ChartLegend, PriceChart } from '@/components/charts/PriceChart';
import { CommodityArt, artSrc } from '@/components/ui/CommodityArt';
import { BackButton } from '@/components/ui/BackButton';
import { Segmented, Skeleton, buttonClass } from '@/components/ui/primitives';
import { PantauKomoditas, ProgramPanel } from '@/components/role/ProgramPanel';
import { useNow } from '@/components/lapak/bits';
import { useCommodity, useUrlState } from '@/lib/hooks';
import { decide, pickForecast, type PickedForecast } from '@/lib/recommend';
import { summary } from '@/lib/data';
import { useSession } from '@/components/session/useSession';
import { addDays, dShort, num, pct, rp } from '@/lib/format';
import { KOMODITAS_COLOR, isActive } from '@/lib/lapak';
import { nilaiHarga } from '@/lib/harga-pas';
import { ownerIdFor, useDb } from '@/lib/store';
import { DEMO_COMMODITIES, LAPAK_COMMODITIES, PILOT, type DemoSlug } from '@/lib/wilayah';
import type { Role } from '@/lib/session';

const bulat = (v: number) => Math.round(v / 100) * 100;

const JUDUL: Record<Role | 'tamu', { eyebrow: string; title: string; sub: string }> = {
  petani: { eyebrow: 'Harga jual', title: 'Berapa harga jual yang pas?', sub: 'Lihat harga pasar hari ini dan perkiraannya, lalu tentukan harga jual hasil panenmu.' },
  usaha: { eyebrow: 'Harga beli', title: 'Berapa harga beli yang wajar?', sub: 'Lihat harga pasar dan perkiraannya supaya kamu tahu kapan membeli dan berapa yang pantas ditawar.' },
  pemerintah: { eyebrow: 'Pantau harga', title: 'Pemantauan harga pangan', sub: 'Komoditas mana yang harganya melewati batas HAP atau diperkirakan melonjak, dan program apa yang bisa disiapkan.' },
  tamu: { eyebrow: 'Harga & prediksi', title: 'Harga dan perkiraan harga', sub: 'Harga rata-rata Jawa Barat dan perkiraannya.' },
};

/** Harga: isi berbeda per peran. Petani menentukan harga jual, Pelaku Usaha menentukan harga beli, Pemerintah memantau HAP. */
export default function ForecastView({ initial }: { initial: { c: string; p: number } }) {
  const { session } = useSession();
  const peran = session?.role ?? null;
  const daftar = peran === 'pemerintah' || !peran ? DEMO_COMMODITIES : LAPAK_COMMODITIES;
  const [sel, set] = useUrlState({ c: daftar.some((d) => d.slug === initial.c) ? initial.c : 'cabai-rawit-merah', p: PILOT.provinceId });
  const slug = (daftar.some((d) => d.slug === sel.c) ? sel.c : daftar[0].slug) as DemoSlug;
  const detail = useCommodity(slug);
  const [horizon, setHorizon] = useState<7 | 14>(7);
  const s = detail?.provinces[String(PILOT.provinceId)];
  const last = detail?.dates[detail.dates.length - 1] ?? summary.dataEnd;
  const pick = useMemo(() => (detail && s ? pickForecast(s.kpi.last, s.forecast, detail.metrics, horizon) : null), [detail, s, horizon]);
  const name = DEMO_COMMODITIES.find((c) => c.slug === slug)?.name ?? slug;
  const j = JUDUL[peran ?? 'tamu'];

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-8 lg:px-8">
      {peran && <BackButton fallback={`/${peran}`} className="mb-3" />}
      <p className="text-[14px] font-bold text-sky-600">{j.eyebrow}</p>
      <h1 className="mt-1 text-[28px] font-extrabold leading-tight text-ink sm:text-[32px]">{j.title}</h1>
      <p className="mt-1 max-w-2xl text-[15px] text-ink-2">{j.sub}</p>

      {peran === 'pemerintah' && (
        <div className="mt-5">
          <ProgramPanel
            aktif={slug}
            onPick={(c) => {
              set({ c });
              document.getElementById('rincian-harga')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          />
        </div>
      )}

      <div id="rincian-harga" className="mt-6 flex scroll-mt-6 flex-wrap items-center justify-between gap-3">
        <div role="radiogroup" aria-label="Komoditas" className="flex flex-wrap gap-2">
          {daftar.map((c) => {
            const on = c.slug === slug;
            return (
              <button key={c.slug} role="radio" aria-checked={on} onClick={() => set({ c: c.slug })} className={`inline-flex h-11 items-center gap-2 rounded-full pl-1.5 pr-4 text-[14px] font-bold transition-all hover:scale-105 ${on ? 'text-white shadow-md' : 'bg-white text-ink-2 ring-1 ring-black/5'}`} style={on ? { background: KOMODITAS_COLOR[c.slug] } : undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={artSrc(c.slug)} alt="" className="h-8 w-8 rounded-full object-cover" />
                {c.short}
              </button>
            );
          })}
        </div>
        {peran !== 'pemerintah' && <Segmented label="Perkiraan untuk" value={horizon} onChange={setHorizon} options={[{ value: 7, label: '1 minggu' }, { value: 14, label: '2 minggu' }]} />}
      </div>

      {!detail || !s || !pick ? (
        <Skeleton className="mt-6 h-[420px]" />
      ) : (
        <div key={slug + horizon} className="page-in">
          <div className="mt-5 grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
            <div className="relative min-h-[230px] overflow-hidden rounded-[28px] shadow-[0_18px_44px_rgba(16,35,63,0.16)]">
              <CommodityArt slug={slug} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <p className="text-[13.5px] font-bold text-white/90">Harga pasar {name.toLowerCase()} hari ini</p>
                <p className="num text-[34px] font-extrabold leading-none">{rp(pick.base)}<span className="text-[14px] font-semibold text-white/80">/kg</span></p>
                <p className="mt-1 text-[12.5px] text-white/80">Rata-rata Jawa Barat · {dShort(last)}</p>
              </div>
            </div>
            {peran === 'petani' ? (
              <SaranPetani slug={slug} pick={pick} name={name} />
            ) : peran === 'usaha' ? (
              <SaranUsaha slug={slug} pick={pick} name={name} />
            ) : peran === 'pemerintah' ? (
              <PantauKomoditas slug={slug} />
            ) : (
              <Perkiraan pick={pick} last={last} />
            )}
          </div>

          <div className="mt-4 rounded-[28px] bg-white p-5 shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5">
            <p className="text-[16px] font-extrabold text-ink">Pergerakan harga 60 hari terakhir{peran === 'pemerintah' ? ' dan batas HAP' : ''}</p>
            <p className="mb-3 text-[13.5px] text-ink-3">Garis hijau = harga yang sudah terjadi. Garis oranye putus-putus = perkiraan. Area oranye muda = kemungkinan rentang harga.</p>
            <PriceChart detail={detail} provinceId={PILOT.provinceId} days={60} showAnomalies height={320} />
            <div className="mt-3">
              <ChartLegend
                items={[
                  { color: '#13753a', label: 'Harga Jawa Barat' },
                  { color: '#9aa59c', label: 'Rata-rata nasional', dashed: true },
                  { color: '#e2562e', label: 'Perkiraan', dashed: true },
                  { color: '#e2562e', label: 'Kemungkinan rentang harga', band: true },
                ]}
              />
            </div>
            <Ketepatan pick={pick} />
          </div>
          <p className="mt-3 text-[12.5px] text-ink-3">Perkiraan, bukan jaminan. Sumber: Panel Harga Pangan Bapanas tingkat provinsi.</p>
        </div>
      )}
    </div>
  );
}

/** Seberapa tepat perkiraan ini, dalam satu kalimat. */
function Ketepatan({ pick }: { pick: PickedForecast }) {
  return (
    <p className="mt-4 rounded-2xl bg-sunken px-4 py-3 text-[14px] leading-relaxed text-ink-2">
      <b className="text-ink">Seberapa tepat perkiraan ini?</b>{' '}
      {pick.mapeModel != null ? `Saat diuji dengan data lama, perkiraan rata-rata meleset sekitar ±${num(pick.mapeModel, 1)}% dari harga sebenarnya.` : 'Belum ada hasil uji.'}{' '}
      {pick.source === 'baseline' ? 'Untuk komoditas ini, patokan "harga tetap sama" lebih tepat daripada model, jadi itulah yang dipakai.' : ''}
      {pick.confidence === 'rendah' ? ' Rentangnya masih lebar, jadi anggap sebagai gambaran kasar.' : ''}
    </p>
  );
}

function Perkiraan({ pick, last }: { pick: PickedForecast; last: string }) {
  return (
    <div className="grid content-start gap-3">
      <div className="rounded-[24px] bg-sky-100 p-4">
        <p className="text-[13px] font-semibold text-ink-2">Perkiraan {dShort(addDays(last, pick.horizon))}</p>
        <p className="num mt-1 text-[26px] font-extrabold text-ink">{rp(pick.mid)}</p>
        <p className="num text-[14px] font-bold text-ink-2">{pick.changePct >= 0 ? 'Naik' : 'Turun'} {pct(Math.abs(pick.changePct), 1, false)}</p>
      </div>
    </div>
  );
}

/** Petani: saran harga jual, dibandingkan dengan harga jualnya sendiri dan petani lain. */
function SaranPetani({ slug, pick, name }: { slug: string; pick: PickedForecast; name: string }) {
  const d = useDb();
  const now = useNow();
  const { session } = useSession();
  const me = session?.name ? ownerIdFor('petani', session.name) : null;
  const naik = pick.changePct > 0;
  const lo = bulat(Math.min(pick.base, pick.mid) * 0.98);
  const hi = bulat(Math.max(pick.base, pick.mid) * 1.02);
  const keputusan = decide('petani', pick, name);
  const aktif = d ? d.lapak.filter((l) => l.komoditas === slug && isActive(l, now)) : [];
  const milikku = aktif.find((l) => l.ownerId === me);
  const lain = aktif.filter((l) => l.ownerId !== me).map((l) => l.harga);
  const nilai = milikku ? nilaiHarga(milikku.harga, pick.base) : null;
  return (
    <div className="grid content-start gap-3">
      <div className="rounded-[24px] bg-daun-50 p-5 ring-1 ring-black/5">
        <p className="text-[14px] font-bold text-daun-700">Saran harga jualmu</p>
        <p className="num mt-1 text-[32px] font-extrabold leading-none text-ink">{rp(lo)} – {rp(hi)}<span className="text-[14px] font-semibold text-ink-2">/kg</span></p>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
          {naik
            ? `Harga diperkirakan naik ${pct(pick.changePct, 1, false)} dalam ${pick.horizon === 7 ? 'seminggu' : 'dua minggu'}. Pasang di batas atas (${rp(hi)}/kg), atau tahan sebentar kalau hasil panenmu awet.`
            : `Harga diperkirakan turun ${pct(Math.abs(pick.changePct), 1, false)} dalam ${pick.horizon === 7 ? 'seminggu' : 'dua minggu'}. Pasang di batas bawah (${rp(lo)}/kg) supaya cepat laku.`}
        </p>
        <p className="mt-3 inline-flex rounded-full bg-white px-3 py-1 text-[13.5px] font-extrabold text-daun-800 ring-1 ring-daun-700/20">Saran: {keputusan.action}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-[22px] bg-white p-4 shadow-[0_8px_22px_rgba(16,35,63,0.06)] ring-1 ring-black/5">
          <p className="text-[13px] font-semibold text-ink-2">Harga jualmu sekarang</p>
          {milikku ? (
            <>
              <p className="num mt-1 text-[22px] font-extrabold text-ink">{rp(milikku.harga)}/kg</p>
              <p className={`text-[13.5px] font-bold ${nilai?.tone === 'pas' ? 'text-low-ink' : nilai?.tone === 'murah' ? 'text-mid-ink' : 'text-high-ink'}`}>{nilai?.tone === 'pas' ? 'Sudah pas dengan pasar' : nilai?.tone === 'murah' ? 'Lebih murah dari pasar, bisa dinaikkan' : 'Lebih mahal dari pasar'}</p>
            </>
          ) : (
            <>
              <p className="mt-1 text-[14.5px] text-ink-2">Kamu belum menjual {name.toLowerCase()}.</p>
              <Link href="/petani/lapak/baru" className={buttonClass('primary', 'sm', 'mt-2')}>Unggah hasil panen</Link>
            </>
          )}
        </div>
        <div className="rounded-[22px] bg-white p-4 shadow-[0_8px_22px_rgba(16,35,63,0.06)] ring-1 ring-black/5">
          <p className="text-[13px] font-semibold text-ink-2">Petani lain di PanganLens menjual</p>
          {lain.length ? (
            <>
              <p className="num mt-1 text-[22px] font-extrabold text-ink">{rp(Math.min(...lain))} – {rp(Math.max(...lain))}</p>
              <p className="text-[13px] text-ink-3">per kg, dari {lain.length} petani di Indramayu</p>
            </>
          ) : (
            <p className="mt-1 text-[14.5px] text-ink-2">Belum ada petani lain yang menjual komoditas ini.</p>
          )}
        </div>
      </div>
    </div>
  );
}

/** Pelaku Usaha: batas harga beli wajar, kapan membeli, dan penawaran termurah dari petani. */
function SaranUsaha({ slug, pick, name }: { slug: string; pick: PickedForecast; name: string }) {
  const d = useDb();
  const now = useNow();
  const naik = pick.changePct > 0;
  const lo = bulat(Math.min(pick.base, pick.mid) * 0.98);
  const hi = bulat(Math.max(pick.base, pick.mid) * 1.02);
  const keputusan = decide('usaha', pick, name);
  const termurah = d ? d.lapak.filter((l) => l.komoditas === slug && isActive(l, now)).sort((a, b) => a.harga - b.harga)[0] : undefined;
  return (
    <div className="grid content-start gap-3">
      <div className="rounded-[24px] bg-sky-100 p-5 ring-1 ring-black/5">
        <p className="text-[14px] font-bold text-sky-600">Harga beli yang wajar</p>
        <p className="num mt-1 text-[32px] font-extrabold leading-none text-ink">{rp(lo)} – {rp(hi)}<span className="text-[14px] font-semibold text-ink-2">/kg</span></p>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
          {naik
            ? `Harga diperkirakan naik ${pct(pick.changePct, 1, false)}. Kalau ada yang menawarkan di bawah ${rp(hi)}/kg, beli sekarang.`
            : `Harga diperkirakan turun ${pct(Math.abs(pick.changePct), 1, false)}. Tawar di sekitar ${rp(lo)}/kg dan beli seperlunya dulu.`}{' '}
          Penawaran di atas {rp(hi)}/kg termasuk mahal.
        </p>
        <p className="mt-3 inline-flex rounded-full bg-white px-3 py-1 text-[13.5px] font-extrabold text-sky-600 ring-1 ring-sky-300">Saran: {keputusan.action}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3 rounded-[22px] bg-white p-4 shadow-[0_8px_22px_rgba(16,35,63,0.06)] ring-1 ring-black/5">
        <div className="min-w-[200px] flex-1">
          <p className="text-[13px] font-semibold text-ink-2">Termurah dari petani di PanganLens</p>
          {termurah ? (
            <>
              <p className="num mt-1 text-[22px] font-extrabold text-ink">{rp(termurah.harga)}/kg</p>
              <p className="text-[13.5px] text-ink-2">{termurah.ownerName} · {termurah.kecamatan} · stok {termurah.jumlah.toLocaleString('id-ID')} kg{termurah.harga <= hi ? ' · harga wajar' : ''}</p>
            </>
          ) : (
            <p className="mt-1 text-[14.5px] text-ink-2">Belum ada petani yang menjual {name.toLowerCase()} saat ini.</p>
          )}
        </div>
        {termurah && <Link href="/peta" className={buttonClass('primary', 'md')}>Pesan di peta</Link>}
      </div>
    </div>
  );
}
