'use client';

import { useEffect, useState } from 'react';
import { artSrc } from '@/components/ui/CommodityArt';
import { IconWhatsapp } from '@/components/ui/icons';
import { KOMODITAS_COLOR, STATUS_LABEL, waLink, type Lapak, type LapakStatus } from '@/lib/lapak';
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
  return <span className={`inline-flex h-7 items-center rounded-full px-2.5 text-[12.5px] font-bold ${STATUS_STYLE[status]}`}>{STATUS_LABEL[status]}</span>;
}

export function KomoditasDot({ slug, size = 10 }: { slug: string; size?: number }) {
  return <span className="inline-block shrink-0 rounded-full" style={{ width: size, height: size, background: KOMODITAS_COLOR[slug] ?? '#63766a' }} />;
}

export const shortName = (slug: string) => DEMO_COMMODITIES.find((c) => c.slug === slug)?.short ?? slug;

/** Label sumber data contoh, wajib tampil di mana pun data simulasi dipakai. */
export function SimBadge({ children = 'Data simulasi' }: { children?: string }) {
  return <span className="inline-flex h-6 items-center rounded-full bg-padi-soft px-2.5 text-[12px] font-bold tracking-wide text-padi-deep">{children}</span>;
}

/**
 * Chip pilihan komoditas, satu bentuk untuk semua layar (Beranda, Peta).
 * slug kosong = chip "Semua". mode 'radio' untuk pilih satu (roving), 'toggle' untuk filter on/off.
 */
export function CommodityChip({ slug, label, selected, onSelect, mode = 'toggle' }: { slug?: string; label: string; selected: boolean; onSelect: () => void; mode?: 'radio' | 'toggle' }) {
  const aria = mode === 'radio' ? { role: 'radio' as const, 'aria-checked': selected, tabIndex: selected ? 0 : -1 } : { 'aria-pressed': selected };
  const bg = selected ? (slug ? KOMODITAS_COLOR[slug] : '#13753a') : undefined;
  return (
    <button
      type="button"
      {...aria}
      onClick={onSelect}
      className={`inline-flex h-11 items-center gap-2 rounded-full text-[14px] font-bold transition-transform hover:scale-105 ${slug ? 'pl-1.5 pr-4' : 'px-4'} ${selected ? 'text-white shadow-md' : 'bg-white text-ink-2 ring-1 ring-black/5'}`}
      style={bg ? { background: bg } : undefined}
    >
      {slug && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={artSrc(slug)} alt="" className="h-7 w-7 rounded-full object-cover" />
      )}
      {label}
    </button>
  );
}

/** Tombol hubungi petani via WhatsApp: satu label, satu pesan, dipakai di Peta dan Beranda Usaha. */
export function WhatsAppButton({ lapak, className = '' }: { lapak: Lapak; className?: string }) {
  const pesan = `Halo ${lapak.ownerName}, saya tertarik dengan ${shortName(lapak.komoditas)} ${lapak.jumlah} kg di PanganLens.`;
  return (
    <a href={waLink(lapak, pesan)} target="_blank" rel="noreferrer" className={`inline-flex h-11 items-center justify-center gap-2 rounded-full bg-daun-700 px-5 text-[14px] font-bold text-white hover:bg-daun-800 ${className}`}>
      <IconWhatsapp size={16} /> Hubungi via WhatsApp
      <span className="sr-only">, {shortName(lapak.komoditas)} di {lapak.kecamatan} (buka di tab baru)</span>
    </a>
  );
}

/** Keterangan standar bila petani belum membagikan kontak. */
export const NO_CONTACT = 'Petani ini belum mencantumkan kontak.';
