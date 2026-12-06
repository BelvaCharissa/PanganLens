'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { saranHariIni } from '@/components/cuaca/HariIni';
import { Prakiraan } from '@/components/cuaca/Prakiraan';
import { WeatherIcon } from '@/components/cuaca/parts';
import { HargaPas } from '@/components/lapak/HargaPas';
import { KomoditasDot, StatusPill, shortName, useNow } from '@/components/lapak/bits';
import { KalenderPopup } from '@/components/petani/KalenderPopup';
import { NotifJual } from '@/components/petani/NotifJual';
import { PembeliMasuk } from '@/components/petani/PembeliMasuk';
import { DecisionCard } from '@/components/role/DecisionCard';
import { KpiShortcuts } from '@/components/role/KpiShortcuts';
import { RoleHome } from '@/components/role/RoleHome';
import { useSession } from '@/components/session/useSession';
import { CommodityArt } from '@/components/ui/CommodityArt';
import { Card, CardHead, Skeleton, buttonClass } from '@/components/ui/primitives';
import { rp } from '@/lib/format';
import { useCommodity } from '@/lib/hooks';
import { useCuaca } from '@/lib/hooks-extra';
import { STATUS_LABEL, statusOf, type LapakStatus } from '@/lib/lapak';
import { useLokasiKec } from '@/lib/lokasi';
import { pct } from '@/lib/format';
import { pickForecast } from '@/lib/recommend';
import { ownerIdFor, useDb } from '@/lib/store';
import { PILOT } from '@/lib/wilayah';

export default function PetaniHome() {
  const { session } = useSession();
  const cuaca = useCuaca();
  const d = useDb();
  const now = useNow();
  const home = useMemo(() => d?.users.find((u) => u.name === session?.name)?.kecamatan ?? 'Sliyeg', [d, session]);
  const lok = useLokasiKec(home);
  const kec = lok.kec;
  const days = cuaca?.kec[kec];
  const hariIni = days ? saranHariIni(days[0]) : { judul: '', isi: '' };
  const me = session?.name ? ownerIdFor('petani', session.name) : null;
  const mine = d && me ? d.lapak.filter((l) => l.ownerId === me) : [];
  const perStatus = (s: LapakStatus) => mine.filter((l) => statusOf(l, now) === s).length;
  const menunggu = d && me ? (d.permintaan ?? []).filter((p) => p.petaniId === me && p.status === 'menunggu').length : 0;

  const cabai = useCommodity('cabai-rawit-merah');
  const cs = cabai?.provinces[String(PILOT.provinceId)];
  const cabaiPick = useMemo(() => (cabai && cs ? pickForecast(cs.kpi.last, cs.forecast, cabai.metrics, 7) : null), [cabai, cs]);

  return (
    <RoleHome
      role="petani"
      aksi={[{ href: '/petani/lapak/baru', title: 'Unggah panen', desc: 'Pasang lapak untuk pembeli', icon: 'lapak', primary: true }]}
      kanan={<NotifJual />}
    >
      <div data-tour="cuaca">
        {!days || !cuaca ? (
          <Skeleton className="h-[120px]" />
        ) : (
          <div className="rounded-[28px] bg-white p-5 shadow-[0_18px_44px_rgba(16,35,63,0.14)] ring-1 ring-black/5">
            <div className="flex flex-wrap items-center gap-4">
              <WeatherIcon code={days[0].code} rain={days[0].rain} size={76} />
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-bold text-ink-3">
                  Hari ini, {kec} · {Math.round(days[0].tmin)}–{Math.round(days[0].tmax)}°C · hujan {days[0].rain >= 0.5 ? `${days[0].rain.toFixed(1).replace('.', ',')} mm` : '0 mm'} · angin {Math.round(days[0].wind)} km/jam
                </p>
                <h2 className="mt-0.5 text-[22px] font-extrabold leading-tight text-ink">{hariIni.judul}</h2>
                <p className="mt-1 max-w-2xl text-[15px] leading-relaxed text-ink-2">{hariIni.isi}</p>
              </div>
            </div>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-[13.5px] font-semibold text-daun-700">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></svg>
              {lok.label}
              <button onClick={lok.perbarui} className="inline-flex min-h-9 items-center rounded-full px-3 font-bold text-daun-700 underline-offset-2 hover:underline">Perbarui lokasi</button>
            </p>
          </div>
        )}
      </div>

      <KpiShortcuts
        items={[
          { href: '/petani/lapak', label: 'Lapak aktif saya', value: `${perStatus('tersedia')} lapak`, hint: `${perStatus('dipesan')} dipesan · ${perStatus('terjual')} terjual`, icon: 'lapak', bg: 'bg-sky-100' },
          { href: '#pesanan-masuk', label: 'Pesanan menunggu', value: `${menunggu} pesanan`, hint: menunggu ? 'Tekan untuk konfirmasi' : 'Belum ada yang baru', icon: 'usaha', bg: 'bg-[#fdf0c8]' },
          { href: `/prediksi?c=cabai-rawit-merah&p=${PILOT.provinceId}`, label: 'Harga cabai hari ini', value: cabaiPick ? `${rp(cabaiPick.base)}/kg` : '…', hint: cabaiPick ? `7 hari ${pct(cabaiPick.changePct)}` : 'Memuat', icon: 'harga', bg: 'bg-daun-50' },
          { href: '/cuaca', label: 'Cuaca & tanam', value: days ? `${Math.round(days[0].tmin)}–${Math.round(days[0].tmax)}°C` : '…', hint: 'Prakiraan, jendela tanam, kalender', icon: 'cuaca', bg: 'bg-white' },
        ]}
      />

      <div id="pesanan-masuk" className="scroll-mt-20"><PembeliMasuk /></div>
      <div data-tour="keputusan">
        <DecisionCard role="petani" commodities={['bawang-merah', 'beras-medium', 'cabai-rawit-merah', 'telur-ayam-ras']} />
      </div>
      <Card>
        <CardHead title={`Prakiraan cuaca ${kec}`} sub="7 hari dan per 2 jam" />
        {!days || !cuaca ? <Skeleton className="h-[170px]" /> : <Prakiraan days={days} kec={kec} hideSaran />}
      </Card>

      <div data-tour="lapak-saya">
        <Card>
          <CardHead
            title="Lapak saya"
            sub={mine.length ? (['tersedia', 'dipesan', 'terjual', 'kedaluwarsa'] as LapakStatus[]).map((s) => `${perStatus(s)} ${STATUS_LABEL[s].toLowerCase()}`).join(' · ') : ''}
            right={<Link href="/petani/lapak" className={buttonClass('secondary', 'md')}>Kelola</Link>}
          />
          {!d ? (
            <Skeleton className="h-24" />
          ) : mine.length === 0 ? (
            <div className="rounded-2xl bg-sunken p-6 text-center">
              <p className="text-[14.5px] font-semibold text-ink">Belum ada lapak. Unggah panen pertamamu supaya pembeli bisa menemukannya.</p>
              <Link href="/petani/lapak/baru" className={buttonClass('primary', 'md', 'mt-3')}>Unggah lapak panen</Link>
            </div>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {mine.slice(0, 6).map((l) => {
                const st = statusOf(l, now);
                return (
                  <li key={l.id} className="lift overflow-hidden rounded-[20px] bg-white shadow-[0_8px_22px_rgba(16,35,63,0.08)] ring-1 ring-black/5">
                    <div className="h-24"><CommodityArt slug={l.komoditas} /></div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-[16px] font-extrabold text-ink"><KomoditasDot slug={l.komoditas} /> {shortName(l.komoditas)}</span>
                        <StatusPill status={st} />
                      </div>
                      <p className="num mt-2 text-[14.5px] text-ink-2">{l.jumlah.toLocaleString('id-ID')} kg · {rp(l.harga)}/kg</p>
                      <p className="text-[13.5px] text-ink-3">{l.kecamatan}</p>
                      {(st === 'tersedia' || st === 'dipesan') && <HargaPas slug={l.komoditas} harga={l.harga} className="mt-2.5" />}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
      <KalenderPopup />
    </RoleHome>
  );
}
