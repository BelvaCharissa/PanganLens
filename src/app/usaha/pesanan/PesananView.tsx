'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { PERMINTAAN_TAG } from '@/components/lapak/Ambil';
import { WhatsAppButton, useNow } from '@/components/lapak/bits';
import { useSession } from '@/components/session/useSession';
import { artSrc } from '@/components/ui/CommodityArt';
import { BackButton } from '@/components/ui/BackButton';
import { Segmented, Skeleton, buttonClass } from '@/components/ui/primitives';
import { dLong } from '@/lib/format';
import { PERMINTAAN_LABEL, isoDate, type PermintaanStatus } from '@/lib/lapak';
import { ownerIdFor, useDb } from '@/lib/store';
import { demoName } from '@/lib/wilayah';

type Saring = 'semua' | PermintaanStatus;

/** Semua pesanan Pelaku Usaha ke Petani: status, jumlah, total, dan kontak setelah dikonfirmasi. */
export default function PesananView() {
  const { session } = useSession();
  const d = useDb();
  useNow();
  const [f, setF] = useState<Saring>('semua');
  const me = session?.name ? ownerIdFor('usaha', session.name) : null;
  const all = useMemo(() => (me && d ? (d.permintaan ?? []).filter((p) => p.pembeliId === me).sort((a, b) => b.createdAt - a.createdAt) : []), [me, d]);
  const list = f === 'semua' ? all : all.filter((p) => p.status === f);
  const hitung = (s: PermintaanStatus) => all.filter((p) => p.status === s).length;
  const total = all.filter((p) => p.status !== 'ditolak').reduce((t, p) => t + p.jumlah * p.harga, 0);

  return (
    <div className="mx-auto max-w-[1000px] px-5 py-8 lg:px-8">
      <BackButton fallback="/usaha" className="mb-3" />
      <p className="text-[14px] font-bold text-sky-700">Pelaku Usaha</p>
      <h1 className="mt-1.5 text-[28px] font-extrabold leading-tight tracking-tight text-ink sm:text-[32px]">Pesanan saya</h1>
      <p className="mt-1 text-[15px] text-ink-2">Semua hasil panen yang kamu pesan dari petani, beserta jawabannya.</p>

      {/* ringkasan angka saja (bukan tombol): rata tengah, tanpa bayangan, supaya tidak terlihat bisa ditekan */}
      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Ringkasan jumlah pesanan">
        {[
          ['Semua pesanan', all.length, 'bg-sky-50', 'text-sky-700'],
          ['Menunggu jawaban', hitung('menunggu'), 'bg-[#fdf6e0]', 'text-[#7a5a06]'],
          ['Diterima petani', hitung('diterima'), 'bg-[#e9f6ee]', 'text-[#0a4a24]'],
          ['Ditolak', hitung('ditolak'), 'bg-[#fcecea]', 'text-[#8f2515]'],
        ].map(([l, v, bg, ink]) => (
          <div key={l as string} className={`flex cursor-default select-none flex-col items-center justify-center rounded-[22px] px-3 py-4 text-center ${bg}`}>
            <dd className="num text-[30px] font-extrabold leading-none text-ink">{v}</dd>
            <dt className={`mt-1.5 text-[13.5px] font-bold ${ink}`}>{l}</dt>
          </div>
        ))}
      </dl>
      <p className="num mt-3 text-center text-[14.5px] text-ink-2 sm:text-left">Total belanja dari pesanan yang belum ditolak: <b className="text-ink">Rp{total.toLocaleString('id-ID')}</b></p>

      <div className="mt-5">
        <Segmented
          label="Saring pesanan"
          value={f}
          onChange={setF}
          options={[
            { value: 'semua', label: 'Semua' },
            { value: 'menunggu', label: 'Menunggu' },
            { value: 'diterima', label: 'Diterima' },
            { value: 'ditolak', label: 'Ditolak' },
          ]}
        />
      </div>

      {!d ? (
        <Skeleton className="mt-5 h-40" />
      ) : list.length === 0 ? (
        <div className="mt-5 rounded-[26px] bg-white p-8 text-center shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5">
          <p className="text-[16px] font-extrabold text-ink">{all.length === 0 ? 'Belum ada pesanan' : 'Tidak ada pesanan di kategori ini'}</p>
          <p className="mt-1 text-[14.5px] text-ink-2">Cari hasil panen petani di peta atau di beranda, lalu tekan “Pesan panen ini”.</p>
          <Link href="/peta" className={buttonClass('primary', 'md', 'mt-4')}>Cari stok panen di peta</Link>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {list.map((p) => {
            const lapak = d.lapak.find((l) => l.id === p.lapakId);
            return (
              <li key={p.id} className="rounded-[26px] bg-white p-5 shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5">
                <div className="flex flex-wrap items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={artSrc(p.komoditas)} alt="" className="h-14 w-14 shrink-0 rounded-full object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[17px] font-extrabold text-ink">{demoName(p.komoditas)} dari {p.petaniNama}</p>
                    <p className="text-[14.5px] text-ink-2">{lapak ? `${lapak.desa}, ${lapak.kecamatan}` : 'Stok panen sudah tidak tersedia'} · dipesan {dLong(isoDate(p.createdAt))}</p>
                  </div>
                  <span className={`rounded-full px-3.5 py-1.5 text-[14px] font-extrabold ${PERMINTAAN_TAG[p.status]}`}>{PERMINTAAN_LABEL[p.status]}</span>
                </div>
                <dl className="num mt-4 grid grid-cols-3 gap-3 text-[14.5px]">
                  <div><dt className="text-ink-3">Jumlah</dt><dd className="font-extrabold text-ink">{p.jumlah.toLocaleString('id-ID')} kg</dd></div>
                  <div><dt className="text-ink-3">Harga</dt><dd className="font-extrabold text-ink">Rp{p.harga.toLocaleString('id-ID')}/kg</dd></div>
                  <div><dt className="text-ink-3">Total</dt><dd className="font-extrabold text-daun-700">Rp{(p.jumlah * p.harga).toLocaleString('id-ID')}</dd></div>
                </dl>
                {p.status === 'diterima' && lapak?.kontak && (
                  <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-[#d9f2e3] p-3.5">
                    <p className="min-w-[220px] flex-1 text-[14.5px] text-[#0a4a24]"><b>Pesanan diterima.</b> Langkah berikutnya: chat petani lewat WhatsApp untuk sepakati waktu dan tempat pengambilan, lalu bayar saat barang diterima.</p>
                    <WhatsAppButton lapak={lapak} />
                  </div>
                )}
                {p.status === 'menunggu' && <p className="mt-4 rounded-2xl bg-[#fff8e1] p-3.5 text-[14.5px] text-[#7a5a06]">Pesanan sudah terkirim. Tunggu {p.petaniNama} menerima atau menolak; kamu akan diberi tahu lewat lonceng.</p>}
                {p.status === 'ditolak' && (
                  <div className="mt-4 rounded-2xl bg-[#fbe0da] px-3.5 py-3 text-[14px] text-ink-2">
                    <p className="text-[13px] font-bold text-[#8f2515]">Alasan dari {p.petaniNama}:</p>
                    <p className="text-[15px] font-extrabold text-[#8f2515]">“{p.alasanTolak || 'Tidak menuliskan alasan'}”</p>
                    <p className="mt-0.5 text-[13.5px]">Cari stok panen lain di <Link href="/peta" className="font-bold text-daun-700 hover:underline">peta pangan</Link>.</p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
