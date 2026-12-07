'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { CommodityArt } from '@/components/ui/CommodityArt';
import { KomoditasDot, WhatsAppButton, shortName, useNow } from '@/components/lapak/bits';
import { AmbilLapak } from '@/components/lapak/Ambil';
import { PermintaanSaya } from '@/components/lapak/PermintaanSaya';
import { DecisionCard } from '@/components/role/DecisionCard';
import { KpiShortcuts } from '@/components/role/KpiShortcuts';
import { NotifUsaha } from '@/components/usaha/NotifUsaha';
import { useSession } from '@/components/session/useSession';
import { useCommodity } from '@/lib/hooks';
import { pickForecast } from '@/lib/recommend';
import { pct } from '@/lib/format';
import { PILOT } from '@/lib/wilayah';
import { RoleHome } from '@/components/role/RoleHome';
import { Card, CardHead, Skeleton, buttonClass } from '@/components/ui/primitives';
import { rp } from '@/lib/format';
import { isActive } from '@/lib/lapak';
import { ownerIdFor, useDb } from '@/lib/store';

export default function UsahaHome() {
  const d = useDb();
  const now = useNow();
  const { session } = useSession();
  const me = session?.name ? ownerIdFor('usaha', session.name) : null;
  const saya = d && me ? (d.permintaan ?? []).filter((p) => p.pembeliId === me) : [];
  const aktifCount = d ? d.lapak.filter((l) => isActive(l, now)).length : 0;
  const cabai = useCommodity('cabai-rawit-merah');
  const cs = cabai?.provinces[String(PILOT.provinceId)];
  const cabaiPick = useMemo(() => (cabai && cs ? pickForecast(cs.kpi.last, cs.forecast, cabai.metrics, 7) : null), [cabai, cs]);
  const baru = d ? d.lapak.filter((l) => isActive(l, now)).sort((a, b) => b.createdAt - a.createdAt).slice(0, 4) : null;
  return (
    <RoleHome
      role="usaha"
      aksi={[{ href: '/peta', title: 'Cari stok panen di peta', desc: 'Bandingkan harga & jarak dari tempatmu', icon: 'peta', primary: true }]}
      kanan={<NotifUsaha />}
    >
      <KpiShortcuts
        items={[
          { href: '/usaha/pesanan', label: 'Menunggu jawaban petani', value: `${saya.filter((p) => p.status === 'menunggu').length} pesanan`, hint: 'Petani belum menerima/menolak', icon: 'lapak', bg: 'bg-[#fdf0c8]' },
          { href: '/usaha/pesanan', label: 'Diterima petani', value: `${saya.filter((p) => p.status === 'diterima').length} pesanan`, hint: 'Siap diambil, atur lewat WhatsApp', icon: 'usaha', bg: 'bg-daun-50' },
          { href: '/peta', label: 'Stok panen bisa dibeli', value: `${aktifCount} stok`, hint: 'Dari petani Indramayu', icon: 'peta', bg: 'bg-sky-100' },
          { href: `/prediksi?c=cabai-rawit-merah&p=${PILOT.provinceId}`, label: 'Harga cabai rawit hari ini', value: cabaiPick ? `${rp(cabaiPick.base)}/kg` : '…', hint: cabaiPick ? `Minggu depan ${cabaiPick.changePct >= 0 ? 'naik' : 'turun'} ${pct(Math.abs(cabaiPick.changePct), 1, false)}` : 'Memuat', icon: 'harga', bg: 'bg-white' },
        ]}
      />
      <div data-tour="keputusan"><DecisionCard role="usaha" initial="cabai-rawit-merah" /></div>
      <PermintaanSaya />
      <div data-tour="lapak-terbaru"><Card>
        <CardHead title="Hasil panen baru dari petani" sub="Pesan langsung dari sini, atau tanya dulu lewat WhatsApp" right={<Link href="/peta" className={buttonClass('secondary', 'md')}>Lihat semua di peta</Link>} />
        {!baru ? (
          <Skeleton className="h-28" />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {baru.map((l) => (
              <li key={l.id} className="lift overflow-hidden rounded-[20px] bg-white ring-1 ring-black/5 shadow-[0_8px_22px_rgba(16,35,63,0.08)]">
                <div className="h-24"><CommodityArt slug={l.komoditas} /></div>
                <div className="p-4">
                <span className="inline-flex items-center gap-2 text-[16px] font-extrabold text-ink">
                  <KomoditasDot slug={l.komoditas} /> {shortName(l.komoditas)}
                </span>
                <p className="num mt-1.5 text-[15px] font-bold text-daun-800">{rp(l.harga)}/kg</p>
                <p className="num text-[14px] text-ink-2">Stok {l.jumlah.toLocaleString('id-ID')} kg · {l.kecamatan}</p>
                <p className="text-[13px] text-ink-3">dari {l.ownerName}</p>
                <AmbilLapak lapak={l} className="mt-3" />
                {l.kontak ? (
                  <WhatsAppButton lapak={l} label="Tanya dulu via WhatsApp" className="mt-2 w-full !bg-white !text-[#178246] ring-1 ring-[#1f9d55]/50 hover:!bg-daun-50" />
                ) : (
                  <Link href="/peta" className={`${buttonClass('secondary', 'md')} mt-2 w-full`}>Lihat di peta</Link>
                )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card></div>
    </RoleHome>
  );
}
