'use client';

import { PembeliMasuk } from '@/components/petani/PembeliMasuk';
import { BackButton } from '@/components/ui/BackButton';

/** Semua pesanan dari Pelaku Usaha untuk hasil panen Petani; beranda hanya menampilkan beberapa yang terbaru. */
export default function PesananMasukView() {
  return (
    <div className="mx-auto max-w-[1000px] px-5 py-8 lg:px-8">
      <BackButton fallback="/petani" className="mb-3" />
      <p className="text-[14px] font-bold text-sky-700">Petani</p>
      <h1 className="mt-1.5 text-[28px] font-extrabold leading-tight tracking-tight text-ink sm:text-[32px]">Pesanan masuk</h1>
      <p className="mb-5 mt-1 text-[15px] text-ink-2">Semua pesanan dari Pelaku Usaha untuk hasil panenmu. Yang menunggu jawaban ada di paling atas.</p>
      <PembeliMasuk />
    </div>
  );
}
