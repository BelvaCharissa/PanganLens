'use client';

import { useCommodity } from '@/lib/hooks';
import { hargaPas, nilaiHarga } from '@/lib/harga-pas';
import { rp } from '@/lib/format';

const TONE = { pas: 'bg-low-soft text-low-ink', murah: 'bg-mid-soft text-mid-ink', tinggi: 'bg-high-soft text-high-ink' } as const;
const JUDUL = { pas: 'Harga pas', murah: 'Harga bisa naik', tinggi: 'Harga agak tinggi' } as const;

/** Kotak kecil: kisaran harga yang pas untuk komoditas ini dan penilaian harga lapak dibanding pasar. */
export function HargaPas({ slug, harga, className = '' }: { slug: string; harga: number; className?: string }) {
  const detail = useCommodity(slug);
  const acuan = detail?.provinces['12']?.kpi.last;
  if (!acuan) return null;
  const { lo, hi } = hargaPas(acuan);
  const n = nilaiHarga(harga, acuan);
  return (
    <p className={`rounded-xl px-3 py-2 text-[13.5px] leading-snug ${TONE[n.tone]} ${className}`}>
      <b>{JUDUL[n.tone]}</b> · {n.teks}. Harga pas <span className="num font-bold">{rp(lo)}–{rp(hi)}/kg</span>
    </p>
  );
}
