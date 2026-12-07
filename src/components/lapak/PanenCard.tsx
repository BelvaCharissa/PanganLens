'use client';

import Link from 'next/link';
import { HargaPas } from '@/components/lapak/HargaPas';
import { StatusPill, shortName } from '@/components/lapak/bits';
import { CommodityArt } from '@/components/ui/CommodityArt';
import { IconTrash } from '@/components/ui/icons';
import { buttonClass } from '@/components/ui/primitives';
import { dLong, rp } from '@/lib/format';
import { statusOf, type Lapak, type LapakStatus } from '@/lib/lapak';
import { db, useDb } from '@/lib/store';

/** Gaya kartu per status, supaya Tersedia, Dipesan, Terjual, dan Kedaluwarsa terlihat beda sekilas. */
const GAYA: Record<LapakStatus, { ring: string; band: string; bandText: string }> = {
  tersedia: { ring: 'ring-1 ring-black/5', band: 'bg-low-soft', bandText: 'text-low-ink' },
  dipesan: { ring: 'ring-2 ring-amber-400', band: 'bg-[#fdf0c8]', bandText: 'text-[#7a5a06]' },
  terjual: { ring: 'ring-1 ring-black/5', band: 'bg-sunken', bandText: 'text-ink-2' },
  kedaluwarsa: { ring: 'ring-1 ring-rose-200', band: 'bg-high-soft', bandText: 'text-high-ink' },
};

/**
 * Satu hasil panen milik Petani: foto, jumlah, harga, penjelasan status dalam kalimat,
 * dan tombol yang sesuai statusnya (dipesan berbeda dengan tersedia).
 */
export function PanenCard({ l, now, lebar = false }: { l: Lapak; now: number; lebar?: boolean }) {
  const d = useDb();
  const st = statusOf(l, now);
  const g = GAYA[st];
  const pemesan = (d?.permintaan ?? []).filter((p) => p.lapakId === l.id && p.status === 'diterima');
  const menunggu = (d?.permintaan ?? []).filter((p) => p.lapakId === l.id && p.status === 'menunggu').length;
  const dipesanKg = pemesan.reduce((t, p) => t + p.jumlah, 0);

  const penjelasan: Record<LapakStatus, string> = {
    tersedia: menunggu ? `Ada ${menunggu} pesanan menunggu jawabanmu.` : 'Tampil di peta. Menunggu pembeli memesan.',
    dipesan: pemesan.length
      ? `Dipesan ${pemesan.map((p) => p.pembeliNama).join(', ')} (${dipesanKg.toLocaleString('id-ID')} kg). Setelah barang diambil dan dibayar, tekan "Sudah terjual".`
      : 'Sudah ada yang memesan. Setelah barang diambil dan dibayar, tekan "Sudah terjual".',
    terjual: 'Sudah terjual. Tidak tampil lagi di peta.',
    kedaluwarsa: 'Sudah lewat 7 hari, jadi tidak tampil lagi di peta. Unggah ulang bila masih ada stok.',
  };

  return (
    <article className={`lift flex h-full flex-col overflow-hidden rounded-[20px] bg-white shadow-[0_8px_22px_rgba(16,35,63,0.08)] ${g.ring} ${lebar ? 'sm:flex-row' : ''} ${st === 'terjual' || st === 'kedaluwarsa' ? 'opacity-90' : ''}`}>
      <div className={`relative shrink-0 ${lebar ? 'h-28 sm:h-auto sm:w-44' : 'h-24'}`}>
        {l.foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={l.foto} alt={`Foto ${shortName(l.komoditas)}`} className="h-full w-full object-cover" />
        ) : (
          <CommodityArt slug={l.komoditas} />
        )}
        <span className="absolute left-2.5 top-2.5"><StatusPill status={st} /></span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[17px] font-extrabold text-ink">{shortName(l.komoditas)}</h3>
        <p className="num mt-0.5 text-[15px] text-ink">
          <b>{l.jumlah.toLocaleString('id-ID')} kg</b> <span className="text-ink-2">dijual</span> <b>{rp(l.harga)}</b><span className="text-ink-2">/kg</span>
        </p>
        <p className="text-[13.5px] text-ink-3">{l.desa}, {l.kecamatan} · panen {dLong(l.tanggalPanen)}</p>
        <p className={`mt-2.5 rounded-xl px-3 py-2 text-[13.5px] font-semibold leading-snug ${g.band} ${g.bandText}`}>{penjelasan[st]}</p>
        {(st === 'tersedia' || st === 'dipesan') && <HargaPas slug={l.komoditas} harga={l.harga} className="mt-2" />}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
          {st === 'tersedia' && (
            <>
              {menunggu > 0 && <Link href="/petani#pesanan-masuk" className={buttonClass('primary', 'sm')}>Jawab pesanan</Link>}
              <button onClick={() => db.updateLapak(l.id, { status: 'terjual' })} className={buttonClass(menunggu ? 'secondary' : 'primary', 'sm')}>Sudah terjual</button>
            </>
          )}
          {st === 'dipesan' && (
            <>
              <button onClick={() => db.updateLapak(l.id, { status: 'terjual' })} className={buttonClass('primary', 'sm')}>Sudah terjual</button>
              <button onClick={() => db.updateLapak(l.id, { status: 'tersedia' })} className={buttonClass('secondary', 'sm')}>Pembeli batal</button>
            </>
          )}
          {st === 'kedaluwarsa' && <Link href="/petani/lapak/baru" className={buttonClass('secondary', 'sm')}>Unggah ulang</Link>}
          <button onClick={() => confirm('Hapus hasil panen ini dari daftar?') && db.removeLapak(l.id)} aria-label="Hapus hasil panen ini" title="Hapus" className={buttonClass('ghost', 'sm', 'ml-auto !px-3 text-high-ink')}>
            <IconTrash size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
