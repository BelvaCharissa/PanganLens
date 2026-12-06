'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { KalenderIsi } from '@/components/petani/Kalender';
import { IconClose } from '@/components/ui/icons';

/** Tombol kalender tanam dan panen yang selalu ikut di kanan bawah saat menggulir; membuka panel kecil. */
export function KalenderPopup() {
  const [open, setOpen] = useState(false);
  const siap = useSyncExternalStore(() => () => {}, () => true, () => false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  if (!siap) return null;
  return createPortal(
    <div data-tour="kalender" className="fixed bottom-4 right-4 z-40 max-lg:bottom-5 flex flex-col items-end gap-3">
      {open && (
        <section role="dialog" aria-label="Kalender tanam dan panen" className="page-in w-[min(calc(100vw-2rem),400px)] overflow-hidden rounded-[26px] bg-white shadow-[0_24px_60px_rgba(16,35,63,0.28)] ring-1 ring-black/10">
          <header className="flex items-center justify-between gap-3 border-b border-black/5 px-5 py-3">
            <h2 className="text-[17px] font-extrabold text-[#12301f]">Kalender tanam dan panen</h2>
            <button onClick={() => setOpen(false)} aria-label="Tutup kalender" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-sunken"><IconClose size={18} /></button>
          </header>
          <div className="max-h-[min(62dvh,520px)] overflow-y-auto p-4">
            <KalenderIsi kompak />
          </div>
        </section>
      )}
      <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="grad-padi lift inline-flex h-12 items-center gap-2.5 rounded-full px-5 text-[15px] font-extrabold shadow-[0_14px_30px_rgba(10,58,29,0.35)]">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M8 3v4M16 3v4M3 10h18" />
        </svg>
        Kalender tanam
      </button>
    </div>,
    document.body,
  );
}
