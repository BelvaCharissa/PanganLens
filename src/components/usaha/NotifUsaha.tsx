'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BellIcon, playCring } from '@/components/petani/NotifJual';
import { PERMINTAAN_TAG } from '@/components/lapak/Ambil';
import { useSession } from '@/components/session/useSession';
import { artSrc } from '@/components/ui/CommodityArt';
import { IconClose } from '@/components/ui/icons';
import { PERMINTAAN_LABEL } from '@/lib/lapak';
import { ownerIdFor, useDb } from '@/lib/store';
import { useTourAktif } from '@/lib/tour-state';
import { demoName } from '@/lib/wilayah';

const K_SEEN = 'pl-notif-usaha-seen';
const K_MUTE = 'pl-notif-mute';

/** Lonceng Pelaku Usaha: kabar pesanan yang sudah dikonfirmasi (atau ditolak) Petani, dengan bunyi cring. */
export function NotifUsaha() {
  const { session } = useSession();
  const d = useDb();
  const tourAktif = useTourAktif();
  const me = session?.name ? ownerIdFor('usaha', session.name) : null;
  const jawaban = useMemo(() => (me && d ? (d.permintaan ?? []).filter((p) => p.pembeliId === me && p.status !== 'menunggu').sort((a, b) => b.createdAt - a.createdAt) : []), [me, d]);

  const [open, setOpen] = useState(false);
  const [baru, setBaru] = useState(false);
  const [mute, setMute] = useState(false);
  const [seen, setSeen] = useState<string[] | null>(null);
  const chimed = useRef(new Set<string>());
  const card = useRef<HTMLElement>(null);

  /* membaca penyimpanan peramban: hanya bisa setelah mount */
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      setSeen(JSON.parse(localStorage.getItem(K_SEEN) ?? '[]'));
      setMute(localStorage.getItem(K_MUTE) === '1');
    } catch {
      setSeen([]);
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const keys = useMemo(() => jawaban.map((p) => `${p.id}|${p.status}`), [jawaban]);
  const unread = useMemo(() => (seen ? keys.filter((k) => !seen.includes(k)) : []), [seen, keys]);

  useEffect(() => {
    if (tourAktif) return;
    const fresh = unread.filter((k) => !chimed.current.has(k));
    if (fresh.length === 0) return;
    fresh.forEach((k) => chimed.current.add(k));
    setBaru(true);
    setOpen(true);
    if (!mute) {
      if (navigator.userActivation?.hasBeenActive) playCring();
      else {
        const go = () => playCring();
        window.addEventListener('pointerdown', go, { once: true });
        window.addEventListener('keydown', go, { once: true });
      }
    }
  }, [unread, mute, tourAktif]);

  const tutup = useCallback(() => {
    const all = Array.from(new Set([...(seen ?? []), ...keys]));
    setSeen(all);
    try {
      localStorage.setItem(K_SEEN, JSON.stringify(all));
    } catch {}
    setOpen(false);
    setBaru(false);
  }, [seen, keys]);

  useEffect(() => {
    if (!open) return;
    card.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && tutup();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, tutup]);

  const ok = jawaban.filter((p) => p.status === 'diterima').length;
  const latestJawaban = jawaban.slice(0, 2);

  return (
    <div data-tour="lonceng">
      <button
        onClick={() => {
          setBaru(false);
          setOpen(true);
        }}
        aria-haspopup="dialog"
        aria-label={`Notifikasi pesanan${unread.length ? `, ${unread.length} baru` : ''}`}
        className="lift relative grid h-12 w-12 place-items-center rounded-full bg-white text-ink shadow-[0_8px_20px_rgba(16,35,63,0.12)] ring-1 ring-black/5"
      >
        <BellIcon />
        {unread.length > 0 && <span className="num absolute -right-0.5 -top-0.5 grid h-6 min-w-6 place-items-center rounded-full bg-[#d7402b] px-1 text-[13px] font-extrabold text-white ring-2 ring-white">{unread.length}</span>}
      </button>

      {open && createPortal(
        <div className="fixed inset-0 z-[65] h-dvh w-dvw">
          <div aria-hidden onClick={tutup} className="absolute inset-0 bg-[rgba(10,30,20,0.45)]" />
          <section ref={card} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="notif-usaha-judul" className="page-in absolute left-1/2 top-1/2 flex max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[460px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_24px_60px_rgba(16,35,63,0.28)] outline-none ring-1 ring-black/5">
            <header className="flex items-start gap-3 px-5 pb-3 pt-5">
              <span className="grad-padi grid h-12 w-12 shrink-0 place-items-center rounded-full"><BellIcon /></span>
              <div className="min-w-0 flex-1">
                <h2 id="notif-usaha-judul" className="text-[20px] font-extrabold leading-tight text-[#12301f]">{baru ? 'Ada jawaban dari petani' : 'Notifikasi pesanan'}</h2>
                <p className="text-[14.5px] text-ink-2">{ok ? `${ok} pesanan diterima petani` : 'Belum ada pesanan yang diterima'}</p>
              </div>
              <button onClick={tutup} aria-label="Tutup notifikasi" className="-mr-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-sunken"><IconClose size={18} /></button>
            </header>
            <ul className="flex-1 overflow-y-auto px-3 pb-3">
              {jawaban.length === 0 && <li className="px-2 py-4 text-[14.5px] text-ink-3">Jawaban petani atas pesananmu akan muncul di sini.</li>}
              {jawaban.length > 2 && <li className="px-2 pb-1 pt-2 text-[13px] font-extrabold text-daun-700">2 jawaban terbaru</li>}
              {latestJawaban.map((p) => (
                <li key={p.id}>
                  <Link href="/usaha/pesanan" onClick={tutup} className="flex items-start gap-3 rounded-2xl px-2 py-3 hover:bg-daun-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={artSrc(p.komoditas)} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-extrabold text-ink">{p.petaniNama}</p>
                      <p className="num text-[14px] text-ink-2">{demoName(p.komoditas)} · {p.jumlah.toLocaleString('id-ID')} kg · Rp{(p.jumlah * p.harga).toLocaleString('id-ID')}</p>
                      {p.status === 'ditolak' && <p className="mt-0.5 text-[13px] font-semibold text-high-ink">Alasan: {p.alasanTolak || 'Tidak menuliskan alasan'}</p>}
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-[13px] font-extrabold ${PERMINTAAN_TAG[p.status]}`}>{PERMINTAAN_LABEL[p.status]}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <footer className="border-t border-black/5 bg-sunken/60 px-5 py-3">
              <Link href="/usaha/pesanan" onClick={tutup} className="inline-flex min-h-11 items-center text-[14.5px] font-bold text-daun-700 hover:underline">{jawaban.length > 2 ? `Lihat semua ${jawaban.length} pesanan →` : 'Buka Pesanan saya'}</Link>
            </footer>
          </section>
        </div>,
        document.body,
      )}
    </div>
  );
}
