'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Prakiraan } from '@/components/cuaca/Prakiraan';
import { JendelaList } from '@/components/cuaca/parts';
import { Saatnya } from '@/components/petani/Saatnya';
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
import { jendelaTanam } from '@/lib/season';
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
  const rain7 = days?.reduce((s, x) => s + x.rain, 0) ?? 0;
  const month = Number(new Date().toLocaleString('en-US', { month: 'numeric', timeZone: 'Asia/Jakarta' }));
  const mine = d && session?.name ? d.lapak.filter((l) => l.ownerId === ownerIdFor('petani', session.name!)) : [];

  return (
    <RoleHome
      role="petani"
      aksi={[{ href: '/petani/lapak/baru', title: 'Unggah panen', desc: '', icon: 'lapak', primary: true }]}
    >
      {days && <Saatnya days={days} />}
      <DecisionCard role="petani" commodities={['bawang-merah', 'beras-medium', 'cabai-rawit-merah', 'telur-ayam-ras']} />
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHead title={`Cuaca ${kec}`} sub="7 hari dan per 2 jam" right={<select aria-label="Kecamatan" value={kec} onChange={(e) => setPilih(e.target.value)} className="h-9 rounded-full border border-line-strong bg-white px-3 text-[13px] font-semibold text-ink">{KECAMATAN.map((k) => <option key={k.id}>{k.name}</option>)}</select>} />
          {!days || !cuaca ? (
            <Skeleton className="h-[170px]" />
          ) : (
            <>
              <Prakiraan days={days} kec={kec} />
            </>
          )}
        </Card>
        <Card className="lg:col-span-5">
          <CardHead title="Jendela tanam" sub={`Hujan 7 hari ±${Math.round(rain7)} mm`} />
          {days ? <JendelaList items={jendelaTanam(month, rain7)} /> : <Skeleton className="h-[170px]" />}
        </Card>
      </div>
      <Card>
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
      </Card>
    </RoleHome>
  );
}
