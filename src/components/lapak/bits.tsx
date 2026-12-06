'use client';

import { useEffect, useState } from 'react';
import { KOMODITAS_COLOR, STATUS_LABEL, type LapakStatus } from '@/lib/lapak';
import { DEMO_COMMODITIES } from '@/lib/wilayah';

/** Waktu sekarang yang menyegarkan diri tiap 30 detik, agar lapak kedaluwarsa otomatis berubah di layar. */
export function useNow(every = 30_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(t);
  }, [every]);
  return now;
}

const STATUS_STYLE: Record<LapakStatus, string> = {
  tersedia: 'bg-low-soft text-low-ink',
  dipesan: 'bg-mid-soft text-mid-ink',
  terjual: 'bg-sunken text-ink-2',
  kedaluwarsa: 'bg-high-soft text-high-ink',
};
export function StatusPill({ status }: { status: LapakStatus }) {
  return <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-[11.5px] font-bold ${STATUS_STYLE[status]}`}>{STATUS_LABEL[status]}</span>;
}

export function KomoditasDot({ slug, size = 10 }: { slug: string; size?: number }) {
  return <span className="inline-block shrink-0 rounded-full" style={{ width: size, height: size, background: KOMODITAS_COLOR[slug] ?? '#63766a' }} />;
}

export const shortName = (slug: string) => DEMO_COMMODITIES.find((c) => c.slug === slug)?.short ?? slug;

/** Label sumber data contoh, wajib tampil di mana pun data simulasi dipakai. */
export function SimBadge({ children = 'Data simulasi' }: { children?: string }) {
  return <span className="inline-flex h-5 items-center rounded-full bg-padi-soft px-2 text-[10.5px] font-bold uppercase tracking-wide text-padi-deep">{children}</span>;
}
