'use client';

import Link from 'next/link';
import { CommodityArt } from '@/components/ui/CommodityArt';
import { KomoditasDot, shortName, useNow } from '@/components/lapak/bits';
import { DecisionCard } from '@/components/role/DecisionCard';
import { RoleHome } from '@/components/role/RoleHome';
import { Card, CardHead, Skeleton, buttonClass } from '@/components/ui/primitives';
import { rp } from '@/lib/format';
import { isActive } from '@/lib/lapak';
import { useDb } from '@/lib/store';

export default function UsahaHome() {
  const d = useDb();
  const now = useNow();
  const baru = d ? d.lapak.filter((l) => isActive(l, now)).sort((a, b) => b.createdAt - a.createdAt).slice(0, 4) : null;
  return (
    <RoleHome
      role="usaha"
      aksi={[{ href: '/peta', title: 'Cari lapak di peta', desc: '', icon: 'peta', primary: true }]}
    >
      <DecisionCard role="usaha" initial="cabai-rawit-merah" />
      <Card>
        <CardHead title="Lapak terbaru" sub="Baru diunggah Petani" right={<Link href="/peta" className={buttonClass('secondary', 'sm')}>Lihat di peta</Link>} />
        {!baru ? (
          <Skeleton className="h-28" />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {baru.map((l) => (
              <li key={l.id} className="lift overflow-hidden rounded-[20px] bg-white ring-1 ring-black/5 shadow-[0_8px_22px_rgba(16,35,63,0.08)]">
                <div className="h-24"><CommodityArt slug={l.komoditas} /></div>
                <div className="p-4">
                <span className="inline-flex items-center gap-2 text-[15px] font-extrabold text-ink">
                  <KomoditasDot slug={l.komoditas} /> {shortName(l.komoditas)}
                </span>
                <p className="num mt-1.5 text-[14px] font-bold text-daun-800">{rp(l.harga)}/kg</p>
                <p className="num text-[12.5px] text-ink-3">
                  {l.jumlah.toLocaleString('id-ID')} kg · {l.kecamatan}
                </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </RoleHome>
  );
}
