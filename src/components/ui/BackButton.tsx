'use client';

import { useRouter } from 'next/navigation';
import { navHistory } from '@/lib/nav-history';
import { IconArrowLeft } from './icons';

/**
 * Tombol kembali ke layar sebelumnya. Bila halaman dibuka langsung (tanpa riwayat di aplikasi ini),
 * tombol membawa ke halaman cadangan, biasanya beranda peran.
 */
export function BackButton({ fallback, label = 'Kembali', className = '' }: { fallback: string; label?: string; className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        if (navHistory.adaSebelumnya()) router.back();
        else router.push(fallback);
      }}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-[14px] font-bold text-ink shadow-[0_4px_12px_rgba(16,35,63,0.08)] ring-1 ring-black/5 transition hover:-translate-x-0.5 hover:bg-sunken ${className}`}
    >
      <IconArrowLeft size={16} /> {label}
    </button>
  );
}
