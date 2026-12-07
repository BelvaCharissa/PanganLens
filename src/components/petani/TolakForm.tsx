'use client';

import { useState } from 'react';
import { db } from '@/lib/store';

/** Alasan yang paling sering dipakai petani; satu ketukan langsung terisi. */
export const ALASAN_CEPAT = ['Stok tidak cukup untuk jumlah ini', 'Sudah terjual ke pembeli lain', 'Harga belum sesuai', 'Panen tertunda / belum siap'];

/**
 * Formulir menolak pesanan: Petani wajib memilih atau menulis alasan, supaya Pelaku Usaha tahu
 * kenapa pesanannya ditolak (alasan ini tampil di layar Pesanan saya milik pembeli).
 */
export function TolakForm({ id, pembeli, onSelesai }: { id: string; pembeli: string; onSelesai: () => void }) {
  const [alasan, setAlasan] = useState('');
  const isi = alasan.trim();
  return (
    <div className="mt-2 w-full rounded-2xl bg-rose-50 p-3.5 ring-1 ring-rose-200">
      <p className="text-[14px] font-extrabold text-ink">Kenapa pesanan ini ditolak?</p>
      <p className="text-[13px] text-ink-2">Alasanmu akan dikirim ke {pembeli} supaya jelas.</p>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {ALASAN_CEPAT.map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => setAlasan(a)}
            aria-pressed={alasan === a}
            className={`min-h-9 rounded-full px-3 text-[13px] font-semibold transition ${alasan === a ? 'bg-ink text-white' : 'bg-white text-ink-2 ring-1 ring-black/10 hover:bg-white/80'}`}
          >
            {a}
          </button>
        ))}
      </div>
      <input
        type="text"
        value={alasan}
        onChange={(e) => setAlasan(e.target.value)}
        placeholder="Atau tulis alasan lain…"
        aria-label="Alasan menolak pesanan"
        className="mt-2.5 h-11 w-full rounded-xl border border-line bg-white px-3 text-[14px] outline-none focus:border-daun-600"
      />
      <div className="mt-2.5 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onSelesai} className="h-10 rounded-full px-4 text-[14px] font-semibold text-ink-2 hover:bg-white">Batal</button>
        <button
          type="button"
          disabled={!isi}
          onClick={() => {
            db.jawab(id, 'ditolak', isi);
            onSelesai();
          }}
          className="h-10 rounded-full bg-high-ink px-4 text-[14px] font-bold text-white disabled:opacity-40"
        >
          Kirim penolakan
        </button>
      </div>
    </div>
  );
}
