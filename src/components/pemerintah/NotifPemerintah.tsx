'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BellIcon, playCring } from '@/components/petani/NotifJual';
import { shortName, useNow } from '@/components/lapak/bits';
import { artSrc } from '@/components/ui/CommodityArt';
import { IconClose } from '@/components/ui/icons';
import { isActive } from '@/lib/lapak';
import { bandOf } from '@/lib/score';
import { kecamatanAreas, scoreAll, weakest } from '@/lib/score-data';
import { PILAR_AWAM } from '@/lib/score-explain';
import { useDb } from '@/lib/store';
import { useTourAktif } from '@/lib/tour-state';

const K_SEEN = 'pl-notif-pemerintah-seen';
const K_MUTE = 'pl-notif-mute';
const MAKS = 2;

/** Lonceng Pemerintah: kecamatan yang paling rawan dan hasil panen baru dari petani, ringkas, dalam dialog di tengah layar. */
export function NotifPemerintah() {
  const d = useDb();
  const now = useNow();
  const tourAktif = useTourAktif();

  const rawan = useMemo(
    () =>
      scoreAll(kecamatanAreas())
        .filter((s) => s.result.total != null && bandOf(s.result.total).key === 'prioritas')
        .sort((a, b) => (a.result.total as number) - (b.result.total as number)),
    [],
  );
  const panen = useMemo(() => (d ? d.lapak.filter((l) => isActive(l, now)).sort((a, b) => b.createdAt - a.createdAt) : []), [d, now]);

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

  const keys = useMemo(() => [...rawan.slice(0, MAKS).map((s) => `kec|${s.name}`), ...panen.slice(0, MAKS).map((l) => `lapak|${l.id}`)], [rawan, panen]);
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

  const sub = [rawan.length ? `${rawan.length} kecamatan perlu dibantu` : '', panen.length ? `${panen.length} stok panen tersedia` : ''].filter(Boolean).join(' · ') || 'Belum ada kabar baru';

  return (
    <div data-tour="lonceng">
      <button
        onClick={() => {
          setBaru(false);
          setOpen(true);
        }}
        aria-haspopup="dialog"
        aria-label={`Notifikasi${unread.length ? `, ${unread.length} baru` : ''}`}
        className="lift relative grid h-12 w-12 place-items-center rounded-full bg-white text-ink shadow-[0_8px_20px_rgba(16,35,63,0.12)] ring-1 ring-black/5"
      >
        <BellIcon />
        {unread.length > 0 && <span className="num absolute -right-0.5 -top-0.5 grid h-6 min-w-6 place-items-center rounded-full bg-[#d7402b] px-1 text-[13px] font-extrabold text-white ring-2 ring-white">{unread.length}</span>}
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[65] h-dvh w-dvw">
            <div aria-hidden onClick={tutup} className="absolute inset-0 bg-[rgba(10,30,20,0.45)]" />
            <section ref={card} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="notif-pemerintah-judul" className="page-in absolute left-1/2 top-1/2 flex max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[460px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_24px_60px_rgba(16,35,63,0.28)] outline-none ring-1 ring-black/5">
              <header className="flex items-start gap-3 px-5 pb-3 pt-5">
                <span className="grad-padi grid h-12 w-12 shrink-0 place-items-center rounded-full"><BellIcon /></span>
                <div className="min-w-0 flex-1">
                  <h2 id="notif-pemerintah-judul" className="text-[20px] font-extrabold leading-tight text-[#12301f]">{baru ? 'Ada kabar baru untukmu' : 'Notifikasi'}</h2>
                  <p className="text-[14.5px] text-ink-2">{sub}</p>
                </div>
                <button onClick={tutup} aria-label="Tutup notifikasi" className="-mr-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-sunken"><IconClose size={18} /></button>
              </header>

              <div className="flex-1 overflow-y-auto px-3 pb-2">
                {rawan.length > 0 && (
                  <>
                    <p className="px-2 pb-1 pt-2 text-[13px] font-extrabold text-daun-700">Kecamatan perlu dibantu{rawan.length > MAKS ? ` · ${MAKS} paling rawan` : ''}</p>
                    <ul>
                      {rawan.slice(0, MAKS).map((s) => {
                        const w = weakest(s);
                        return (
                          <li key={s.name}>
                            <Link href={`/pemerintah/bantuan?k=${encodeURIComponent(s.name)}`} onClick={tutup} className="flex items-center gap-3 rounded-2xl px-2 py-3 hover:bg-daun-50">
                              <span className="num grid h-11 w-11 shrink-0 place-items-center rounded-full text-[15px] font-extrabold text-white" style={{ background: bandOf(s.result.total as number).color }}>{Math.round(s.result.total as number)}</span>
                              <div className="min-w-0 flex-1">
                                <p className="text-[15px] font-extrabold text-ink">{s.name}</p>
                                <p className="text-[14px] text-ink-2">{w ? `Paling lemah: ${PILAR_AWAM[w.pillar].nama.toLowerCase()}` : 'Perlu dibantu lebih dulu'}</p>
                              </div>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                )}
                {panen.length > 0 && (
                  <>
                    <p className="px-2 pb-1 pt-2 text-[13px] font-extrabold text-daun-700">Hasil panen baru dari petani</p>
                    <ul>
                      {panen.slice(0, MAKS).map((l) => (
                        <li key={l.id}>
                          <Link href="/pemerintah/komoditas" onClick={tutup} className="flex items-center gap-3 rounded-2xl px-2 py-3 hover:bg-daun-50">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={artSrc(l.komoditas)} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
                            <div className="min-w-0 flex-1">
                              <p className="text-[15px] font-extrabold text-ink">{shortName(l.komoditas)} · {l.jumlah.toLocaleString('id-ID')} kg</p>
                              <p className="text-[14px] text-ink-2">{l.desa}, {l.kecamatan}</p>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {rawan.length === 0 && panen.length === 0 && <p className="px-2 py-4 text-[14.5px] text-ink-3">Belum ada kabar baru.</p>}
              </div>

              <footer className="border-t border-black/5 bg-sunken/60 px-5 py-3">
                <Link href="/pemerintah/bantuan" onClick={tutup} className="inline-flex min-h-11 items-center text-[14.5px] font-bold text-daun-700 hover:underline">Lihat semua kecamatan →</Link>
              </footer>
            </section>
          </div>,
          document.body,
        )}
    </div>
  );
}
