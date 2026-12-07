'use client';

import { useCommodity } from '@/lib/hooks';
import { hargaPas, nilaiHarga } from '@/lib/harga-pas';
import { rp } from '@/lib/format';

const TONE = { pas: 'bg-low-soft text-low-ink', murah: 'bg-mid-soft text-mid-ink', tinggi: 'bg-high-soft text-high-ink' } as const;
const JUDUL = { pas: 'Harga jualmu sudah pas', murah: 'Harga jualmu bisa dinaikkan', tinggi: 'Harga jualmu agak mahal' } as const;

/** Membandingkan harga jual Petani dengan harga pasar rata-rata Jawa Barat (bukan harga petani lain). */
export function HargaPas({ slug, harga, className = '' }: { slug: string; harga: number; className?: string }) {
  const detail = useCommodity(slug);
  const acuan = detail?.provinces['12']?.kpi.last;
  if (!acuan) return null;
  const { lo, hi } = hargaPas(acuan);
  const n = nilaiHarga(harga, acuan);
  return (
    <div className={`rounded-xl px-3 py-2 text-[13px] leading-snug ${TONE[n.tone]} ${className}`}>
      <b className="block text-[13.5px]">{JUDUL[n.tone]}</b>
      <span className="num">Harga pasar Jawa Barat hari ini: {rp(lo)}–{rp(hi)}/kg</span>
    </div>
  );
}
