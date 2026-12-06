'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Prakiraan } from '@/components/cuaca/Prakiraan';
import { PembeliMasuk } from '@/components/petani/PembeliMasuk';
import { WeatherIcon } from '@/components/cuaca/parts';
import { saranHariIni } from '@/components/cuaca/HariIni';
import { NotifJual } from '@/components/petani/NotifJual';
import { CommodityArt } from '@/components/ui/CommodityArt';
import { KomoditasDot, StatusPill, shortName, useNow } from '@/components/lapak/bits';
import { DecisionCard } from '@/components/role/DecisionCard';
import { RoleHome } from '@/components/role/RoleHome';
import { useSession } from '@/components/session/useSession';
import { Card, CardHead, Skeleton, buttonClass } from '@/components/ui/primitives';
import { useCuaca } from '@/lib/hooks-extra';
import { ownerIdFor, useDb } from '@/lib/store';
import { statusOf } from '@/lib/lapak';
import { KECAMATAN } from '@/lib/wilayah';
import { rp } from '@/lib/format';

export default function PetaniHome() {
  const { session } = useSession();
  const cuaca = useCuaca();
  const d = useDb();
  const now = useNow();
  const home = useMemo(() => d?.users.find((u) => u.name === session?.name)?.kecamatan ?? 'Sliyeg', [d, session]);
  const [pilih, setPilih] = useState<string | null>(null);
  const kec = pilih ?? home;
  const days = cuaca?.kec[kec];
  const hariIni = days ? saranHariIni(days[0]) : { judul: '', isi: '' };
  const mine = d && session?.name ? d.lapak.filter((l) => l.ownerId === ownerIdFor('petani', session.name!)) : [];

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
          <div className="flex flex-wrap items-center gap-4 rounded-[28px] bg-white p-5 shadow-[0_18px_44px_rgba(16,35,63,0.14)] ring-1 ring-black/5">
            <WeatherIcon code={days[0].code} rain={days[0].rain} size={76} />
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-bold text-ink-3">
                Hari ini, {kec} · {Math.round(days[0].tmin)}–{Math.round(days[0].tmax)}°C · hujan {days[0].rain >= 0.5 ? `${days[0].rain.toFixed(1).replace('.', ',')} mm` : '0 mm'} · angin {Math.round(days[0].wind)} km/jam
              </p>
              <h2 className="mt-0.5 text-[22px] font-extrabold leading-tight text-ink">{hariIni.judul}</h2>
              <p className="mt-1 max-w-2xl text-[15px] leading-relaxed text-ink-2">{hariIni.isi}</p>
            </div>
            <select aria-label="Kecamatan" value={kec} onChange={(e) => setPilih(e.target.value)} className="h-11 rounded-full border border-line-strong bg-white px-4 text-[14px] font-semibold text-ink">
              {KECAMATAN.map((k) => <option key={k.id}>{k.name}</option>)}
            </select>
          </div>
        )}
      </div>
      <PembeliMasuk />
      <div data-tour="keputusan">
        <DecisionCard role="petani" commodities={['bawang-merah', 'beras-medium', 'cabai-rawit-merah', 'telur-ayam-ras']} />
      </div>
      <Card>
        <CardHead title={`Prakiraan cuaca ${kec}`} sub="7 hari dan per 2 jam" />
        {!days || !cuaca ? <Skeleton className="h-[170px]" /> : <Prakiraan days={days} kec={kec} hideSaran />}
      </Card>
      <div data-tour="lapak-saya"><Card>
        <CardHead
          title="Lapak saya"
          sub=""
          right={
            <Link href="/petani/lapak" className={buttonClass('secondary', 'sm')}>
              Kelola
            </Link>
          }
        />
        {!d ? (
          <Skeleton className="h-24" />
        ) : mine.length === 0 ? (
          <div className="rounded-2xl bg-sunken p-6 text-center">
            <p className="text-[14.5px] font-semibold text-ink">Belum ada lapak. Unggah panen pertamamu supaya pembeli bisa menemukannya.</p>
            <Link href="/petani/lapak/baru" className={buttonClass('primary', 'md', 'mt-3')}>
              Unggah lapak panen
            </Link>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {mine.slice(0, 3).map((l) => (
              <li key={l.id} className="lift overflow-hidden rounded-[20px] bg-white ring-1 ring-black/5 shadow-[0_8px_22px_rgba(16,35,63,0.08)]">
                <div className="h-24"><CommodityArt slug={l.komoditas} /></div>
                <div className="p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[15px] font-extrabold text-ink">
                    <KomoditasDot slug={l.komoditas} /> {shortName(l.komoditas)}
                  </span>
                  <StatusPill status={statusOf(l, now)} />
                </div>
                <p className="num mt-2 text-[13.5px] text-ink-2">
                  {l.jumlah.toLocaleString('id-ID')} kg · {rp(l.harga)}/kg
                </p>
                <p className="text-[12.5px] text-ink-3">{l.kecamatan}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card></div>
    </RoleHome>
  );
}
