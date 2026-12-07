'use client';

import { PERMINTAAN_TAG } from '@/components/lapak/Ambil';
import Link from 'next/link';
import { useSession } from '@/components/session/useSession';
import { artSrc } from '@/components/ui/CommodityArt';
import { Card, CardHead } from '@/components/ui/primitives';
import { PERMINTAAN_LABEL } from '@/lib/lapak';
import { ownerIdFor, useDb } from '@/lib/store';
import { demoName } from '@/lib/wilayah';

/** Ringkasan pesanan Pelaku Usaha di beranda, dengan tautan ke daftar lengkap. */
export function PermintaanSaya() {
  const { session } = useSession();
  const d = useDb();
  if (!d || !session?.name) return null;
  const me = ownerIdFor('usaha', session.name);
  const list = (d.permintaan ?? []).filter((p) => p.pembeliId === me);
  return (
    <div data-tour="permintaan">
      <Card>
        <CardHead title="Pesanan saya" sub="Jawaban petani (diterima atau ditolak) muncul di sini" right={<Link href="/usaha/pesanan" className="inline-flex min-h-11 items-center text-[14.5px] font-bold text-daun-700 hover:underline">Lihat semua</Link>} />
        {list.length === 0 ? (
          <p className="rounded-2xl bg-sunken p-5 text-center text-[14.5px] font-semibold text-ink-2">Belum ada pesanan. Pilih hasil panen petani di bawah atau di peta, lalu tekan “Pesan panen ini”.</p>
        ) : (
          <ul className="divide-y divide-black/5">
            {list.slice(0, 4).map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 py-3.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={artSrc(p.komoditas)} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="text-[15.5px] font-extrabold text-ink">{demoName(p.komoditas)} dari {p.petaniNama}</p>
                  <p className="num text-[14.5px] text-ink-2">{p.jumlah.toLocaleString('id-ID')} kg · Rp{(p.jumlah * p.harga).toLocaleString('id-ID')}</p>
                  {p.status === 'ditolak' && (
                    <p className="mt-1.5 rounded-xl bg-[#fbe0da] px-3 py-1.5 text-[13.5px] font-semibold text-[#8f2515]">Alasan petani: “{p.alasanTolak || 'Tidak menuliskan alasan'}”</p>
                  )}
                </div>
                <span className={`rounded-full px-3 py-1.5 text-[13.5px] font-extrabold ${PERMINTAAN_TAG[p.status]}`}>{PERMINTAAN_LABEL[p.status]}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
