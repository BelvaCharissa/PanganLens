'use client';

import { useState } from 'react';
import { useSession } from '@/components/session/useSession';
import { PERMINTAAN_LABEL, DEMO_OWNER, type Lapak } from '@/lib/lapak';
import { db, ownerIdFor, useDb } from '@/lib/store';

/** Warna tag status permintaan, dipakai bersama di layar Usaha dan Petani. */
export const PERMINTAAN_TAG = { menunggu: 'bg-mid-soft text-mid-ink', diterima: 'bg-low-soft text-low-ink', ditolak: 'bg-high-soft text-high-ink' } as const;

/** Tombol "Pesan" untuk Pelaku Usaha: pilih berapa kg, kirim ke Petani, lalu pantau konfirmasinya di Pesanan saya. */
export function AmbilLapak({ lapak, className = '' }: { lapak: Lapak; className?: string }) {
  const { session } = useSession();
  const d = useDb();
  const [open, setOpen] = useState(false);
  const [kg, setKg] = useState(String(lapak.jumlah));
  if (session?.role !== 'usaha' || !session.name || !d) return null;

  const me = ownerIdFor('usaha', session.name);
  const mine = (d.permintaan ?? []).filter((p) => p.lapakId === lapak.id && p.pembeliId === me);
  const aktif = mine.find((p) => p.status !== 'ditolak');
  const jumlah = Math.min(lapak.jumlah, Math.max(0, Number(kg) || 0));
  const tutup = lapak.status === 'terjual' || lapak.status === 'kedaluwarsa';

  if (aktif) {
    return (
      <p role="status" className={`rounded-2xl p-3 text-[14px] font-semibold ${PERMINTAAN_TAG[aktif.status]} ${className}`}>
        {aktif.status === 'menunggu' ? `Pesananmu ${aktif.jumlah.toLocaleString('id-ID')} kg terkirim. Menunggu jawaban ${lapak.ownerName}.` : `${lapak.ownerName} menerima pesananmu: ${aktif.jumlah.toLocaleString('id-ID')} kg siap diambil.`}
      </p>
    );
  }
  if (tutup) return null;

  const contoh = lapak.simulasi && lapak.ownerId !== DEMO_OWNER;
  return (
    <div className={className}>
      {!open ? (
        <button onClick={() => setOpen(true)} className="grad-padi inline-flex h-11 w-full items-center justify-center rounded-full px-5 text-[14.5px] font-extrabold">
          Pesan panen ini
        </button>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (jumlah <= 0) return;
            db.ambil(lapak, { id: me, nama: session.name! }, jumlah);
            setOpen(false);
          }}
          className="rounded-2xl bg-daun-50 p-3.5"
        >
          <label className="flex flex-col gap-1.5">
            <span className="text-[13.5px] font-bold text-ink">Berapa kg yang kamu pesan? (maksimal {lapak.jumlah.toLocaleString('id-ID')})</span>
            <input inputMode="numeric" value={kg} onChange={(e) => setKg(e.target.value.replace(/\D/g, ''))} className="h-11 rounded-xl border border-line-strong bg-white px-3.5 text-[15px] font-semibold text-ink" />
          </label>
          <p className="num mt-2 text-[14px] text-ink-2">Total <b className="text-ink">Rp{(jumlah * lapak.harga).toLocaleString('id-ID')}</b></p>
          {contoh && <p className="mt-1.5 text-[13px] text-ink-3">Petani contoh ini tidak membalas sungguhan. Untuk melihat jawabannya, coba pesan panen milik Pak Darsono.</p>}
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => setOpen(false)} className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-line-strong bg-white text-[14px] font-bold text-ink">Batal</button>
            <button type="submit" disabled={jumlah <= 0} className="grad-padi inline-flex h-11 flex-1 items-center justify-center rounded-full text-[14px] font-extrabold disabled:opacity-45">Kirim pesanan</button>
          </div>
        </form>
      )}
      {mine.some((p) => p.status === 'ditolak') && !open && <p className="mt-2 text-[13px] text-high-ink">Pesanan sebelumnya ditolak petani (alasannya ada di Pesanan saya). Kamu bisa memesan lagi.</p>}
    </div>
  );
}

export { PERMINTAAN_LABEL };
