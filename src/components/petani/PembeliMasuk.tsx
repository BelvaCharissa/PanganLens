'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useNow } from '@/components/lapak/bits';
import { PERMINTAAN_TAG } from '@/components/lapak/Ambil';
import { TolakForm } from '@/components/petani/TolakForm';
import { useSession } from '@/components/session/useSession';
import { artSrc } from '@/components/ui/CommodityArt';
import { Card, CardHead, buttonClass } from '@/components/ui/primitives';
import { db, ownerIdFor, useDb } from '@/lib/store';
import { demoName } from '@/lib/wilayah';

export const waktuLalu = (t: number, now: number) => {
  const m = Math.max(1, Math.round((now - t) / 60000));
  return m < 60 ? `${m} menit lalu` : m < 1440 ? `${Math.round(m / 60)} jam lalu` : `${Math.round(m / 1440)} hari lalu`;
};

/** Jumlah pesanan yang tampil di beranda; sisanya di halaman Pesanan masuk. */
const BATAS_BERANDA = 3;

/**
 * Pesanan masuk dari Pelaku Usaha untuk hasil panen milik Petani: konfirmasi atau tolak (dengan alasan).
 * `ringkas` (beranda): hanya yang menunggu jawaban didahulukan, paling banyak tiga, lalu tombol Lihat semua.
 */
export function PembeliMasuk({ ringkas = false }: { ringkas?: boolean }) {
  const { session } = useSession();
  const d = useDb();
  const now = useNow();
  const [tolakId, setTolakId] = useState<string | null>(null);
  if (!d || !session?.name) return null;
  const me = ownerIdFor('petani', session.name);
  const list = (d.permintaan ?? []).filter((p) => p.petaniId === me).sort((a, b) => Number(b.status === 'menunggu') - Number(a.status === 'menunggu') || b.createdAt - a.createdAt);
  const menunggu = list.filter((p) => p.status === 'menunggu').length;
  const tampil = ringkas ? list.slice(0, Math.max(BATAS_BERANDA, menunggu)) : list;
  const sisa = list.length - tampil.length;

  return (
    <div data-tour="pembeli">
      <Card>
        <CardHead
          title="Pesanan masuk"
          sub={menunggu ? `${menunggu} pesanan menunggu jawabanmu` : 'Pesanan dari Pelaku Usaha untuk hasil panenmu muncul di sini'}
          right={ringkas && list.length > 0 ? <Link href="/petani/pesanan" className={buttonClass('secondary', 'md')}>Lihat semua ({list.length})</Link> : undefined}
        />
        {list.length === 0 ? (
          <p className="rounded-2xl bg-sunken p-5 text-center text-[14.5px] font-semibold text-ink-2">Belum ada pesanan. Unggah hasil panen supaya Pelaku Usaha bisa memesannya.</p>
        ) : (
          <ul className="space-y-2.5">
            {tampil.map((p) => (
              <li key={p.id} className={`flex flex-wrap items-center gap-3 rounded-[20px] p-3.5 ${p.status === 'menunggu' ? 'bg-[#fff8e1] ring-1 ring-amber-300/70' : 'bg-sunken/60'}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={artSrc(p.komoditas)} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="text-[15.5px] font-extrabold text-ink">
                    {p.pembeliNama} <span className="font-semibold text-ink-2">ingin membeli</span> {p.jumlah.toLocaleString('id-ID')} kg {demoName(p.komoditas).toLowerCase()}
                  </p>
                  <p className="num text-[14px] text-ink-2">
                    {p.status === 'menunggu' ? 'Kalau diterima, kamu dapat' : p.status === 'diterima' ? 'Kamu dapat' : 'Nilai pesanan'} <b className={p.status === 'ditolak' ? 'text-ink-2' : 'text-daun-700'}>Rp{(p.jumlah * p.harga).toLocaleString('id-ID')}</b> <span className="text-ink-3">({p.jumlah.toLocaleString('id-ID')} kg × Rp{p.harga.toLocaleString('id-ID')})</span> · {waktuLalu(p.createdAt, now)}
                  </p>
                  {p.status === 'ditolak' && p.alasanTolak && <p className="mt-1 text-[13px] text-high-ink">Alasan: {p.alasanTolak}</p>}
                </div>
                {p.status === 'menunggu' ? (
                  tolakId !== p.id && (
                    <div className="flex gap-2">
                      <button onClick={() => setTolakId(p.id)} className="inline-flex h-11 items-center rounded-full border border-line-strong bg-white px-4 text-[14px] font-bold text-ink hover:bg-sunken">Tolak</button>
                      <button onClick={() => db.jawab(p.id, 'diterima')} className="grad-padi inline-flex h-11 items-center rounded-full px-5 text-[14px] font-extrabold">Terima pesanan</button>
                    </div>
                  )
                ) : (
                  <span className={`rounded-full px-3 py-1.5 text-[13.5px] font-extrabold ${PERMINTAAN_TAG[p.status]}`}>{p.status === 'diterima' ? 'Pesanan diterima' : 'Pesanan ditolak'}</span>
                )}
                {tolakId === p.id && <TolakForm id={p.id} pembeli={p.pembeliNama} onSelesai={() => setTolakId(null)} />}
              </li>
            ))}
          </ul>
        )}
        {ringkas && sisa > 0 && (
          <Link href="/petani/pesanan" className="mt-3 flex min-h-11 items-center justify-center rounded-2xl bg-sunken text-[14px] font-bold text-daun-700 hover:bg-daun-50">
            {sisa} pesanan lain sudah kamu jawab · Lihat semua
          </Link>
        )}
      </Card>
    </div>
  );
}
