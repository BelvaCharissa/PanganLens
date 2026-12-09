'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSession } from '@/components/session/useSession';
import { artSrc } from '@/components/ui/CommodityArt';
import { db, ownerIdFor, useDb } from '@/lib/store';
import { useTourAktif } from '@/lib/tour-state';
import { IconClose } from '@/components/ui/icons';
import { TolakForm } from '@/components/petani/TolakForm';
import { useCommodity } from '@/lib/hooks';
import { decide, pickForecast, type Decision } from '@/lib/recommend';
import { pct, rp } from '@/lib/format';
import { DEMO_COMMODITIES, PILOT, demoName } from '@/lib/wilayah';

const SLUGS = ['cabai-rawit-merah', 'bawang-merah', 'beras-medium', 'telur-ayam-ras'] as const;
const TONE = { naik: '#d7402b', turun: '#0f9488', tunggu: '#b97a05', netral: '#63766a' } as const;
const SELL = new Set(['Jual sekarang', 'Jual sedikit-sedikit']);
const K_SEEN = 'pl-notif-seen';
const K_MUTE = 'pl-notif-mute';

interface Item {
  slug: string;
  nama: string;
  harga: number;
  perubahan: number;
  lo: number;
  hi: number;
  decision: Decision;
  key: string;
  jual: boolean;
}

function useSinyal(slug: (typeof SLUGS)[number]): Item | null {
  const detail = useCommodity(slug);
  const s = detail?.provinces[String(PILOT.provinceId)];
  return useMemo(() => {
    if (!detail || !s) return null;
    const pick = pickForecast(s.kpi.last, s.forecast, detail.metrics, 7);
    if (!pick) return null;
    const nama = DEMO_COMMODITIES.find((c) => c.slug === slug)?.short ?? slug;
    const decision = decide('petani', pick, nama);
    return { slug, nama, harga: pick.base, perubahan: pick.changePct, lo: pick.lo80, hi: pick.hi80, decision, key: `${slug}|${decision.action}|${detail.dates[detail.dates.length - 1]}`, jual: SELL.has(decision.action) };
  }, [detail, s, slug]);
}

/* ---------- bunyi "cring": dua nada tinggi pendek lewat Web Audio, tanpa berkas suara ---------- */
let ctx: AudioContext | null = null;
export function playCring() {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx ??= new AC();
    void ctx.resume();
    const t0 = ctx.currentTime;
    [[1318.5, 0], [1975.5, 0.11]].forEach(([f, d]) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + d);
      g.gain.exponentialRampToValueAtTime(0.22, t0 + d + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.7);
      o.connect(g).connect(ctx!.destination);
      o.start(t0 + d);
      o.stop(t0 + d + 0.75);
    });
  } catch {
    /* peramban tanpa Web Audio: notifikasi tetap tampil tanpa bunyi */
  }
}

export function BellIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </svg>
  );
}

/** Lonceng notifikasi Petani: pesanan dari Pelaku Usaha dan sinyal "bisa dijual", dalam dialog di tengah layar, dengan bunyi cring saat ada yang baru. */
export function NotifJual() {
  const s0 = useSinyal(SLUGS[0]);
  const s1 = useSinyal(SLUGS[1]);
  const s2 = useSinyal(SLUGS[2]);
  const s3 = useSinyal(SLUGS[3]);
  const items = useMemo(() => [s0, s1, s2, s3].filter((x): x is Item => !!x).sort((a, b) => Number(b.jual) - Number(a.jual)), [s0, s1, s2, s3]);
  const { session } = useSession();
  const d = useDb();
  const me = session?.name ? ownerIdFor('petani', session.name) : null;
  const requests = useMemo(() => (me && d ? (d.permintaan ?? []).filter((p) => p.petaniId === me && p.status === 'menunggu') : []), [me, d]);

  const [open, setOpen] = useState(false);
  const [baru, setBaru] = useState(false);
  const [mute, setMute] = useState(false);
  const [seen, setSeen] = useState<string[] | null>(null);
  const [tolakId, setTolakId] = useState<string | null>(null);
  const tourAktif = useTourAktif();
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

  const keys = useMemo(
    () => [...requests.map((r) => `req|${r.id}`), ...(items.length >= SLUGS.length ? items.filter((i) => i.jual).map((i) => i.key) : [])],
    [requests, items],
  );
  const unread = useMemo(() => (seen ? keys.filter((k) => !seen.includes(k)) : []), [seen, keys]);

  /* ada yang baru: buka dialog di tengah, bunyi cring (menunggu interaksi pertama bila peramban belum mengizinkan suara) */
  useEffect(() => {
    if (tourAktif) return; // panduan Cara kerja dulu, baru notifikasi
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

  const markSeen = useCallback(() => {
    const all = Array.from(new Set([...(seen ?? []), ...keys]));
    setSeen(all);
    try {
      localStorage.setItem(K_SEEN, JSON.stringify(all));
    } catch {}
  }, [seen, keys]);

  const tutup = useCallback(() => {
    markSeen();
    setOpen(false);
    setBaru(false);
  }, [markSeen]);

  useEffect(() => {
    if (!open) return;
    card.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && tutup();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, tutup]);

  function toggleMute() {
    const v = !mute;
    setMute(v);
    try {
      localStorage.setItem(K_MUTE, v ? '1' : '0');
    } catch {}
    if (!v) playCring();
  }

  const jualCount = items.filter((i) => i.jual).length;
  const latestRequests = requests.slice(0, 2);
  const priorityItems = (items.filter((i) => i.jual).length > 0
    ? items.filter((i) => i.jual)
    : items).slice(0, 2);
  const judul = baru ? 'Ada kabar baru untukmu' : 'Notifikasi';
  const sub = [requests.length ? `${requests.length} pesanan baru` : '', jualCount ? `${jualCount} komoditas sedang bagus untuk dijual` : ''].filter(Boolean).join(' · ') || 'Belum ada kabar baru';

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

      {open && createPortal(
        <div className="fixed inset-0 z-[65] h-dvh w-dvw">
          <div aria-hidden onClick={tutup} className="absolute inset-0 bg-[rgba(10,30,20,0.45)]" />
          <section ref={card} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="notif-judul" className="page-in absolute left-1/2 top-1/2 flex max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[460px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_24px_60px_rgba(16,35,63,0.28)] outline-none ring-1 ring-black/5">
            <header className="flex items-start gap-3 px-5 pb-3 pt-5">
              <span className="grad-padi grid h-12 w-12 shrink-0 place-items-center rounded-full"><BellIcon /></span>
              <div className="min-w-0 flex-1">
                <h2 id="notif-judul" className="text-[20px] font-extrabold leading-tight text-[#12301f]">{judul}</h2>
                <p className="text-[14.5px] text-ink-2">{sub}</p>
              </div>
              <button onClick={tutup} aria-label="Tutup notifikasi" className="-mr-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-sunken"><IconClose size={18} /></button>
            </header>

            <div className="flex-1 overflow-y-auto px-3 pb-2">
              {latestRequests.length > 0 && (
                <>
                  <p className="px-2 pb-1 pt-2 text-[13px] font-extrabold text-daun-700">Pesanan masuk{requests.length > 2 ? ' · 2 terbaru' : ''}</p>
                  <ul>
                    {latestRequests.map((r) => (
                      <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-2xl px-2 py-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={artSrc(r.komoditas)} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="text-[15px] font-extrabold text-ink">{r.pembeliNama} ingin membeli</p>
                          <p className="num text-[14px] text-ink-2">{r.jumlah.toLocaleString('id-ID')} kg {demoName(r.komoditas).toLowerCase()} · kamu dapat Rp{(r.jumlah * r.harga).toLocaleString('id-ID')}</p>
                        </div>
                        {tolakId !== r.id && (
                          <div className="flex gap-2">
                            <button onClick={() => setTolakId(r.id)} className="inline-flex h-10 items-center rounded-full border border-line-strong px-3.5 text-[14px] font-bold text-ink hover:bg-sunken">Tolak</button>
                            <button onClick={() => db.jawab(r.id, 'diterima')} className="grad-padi inline-flex h-10 items-center rounded-full px-4 text-[14px] font-extrabold">Terima</button>
                          </div>
                        )}
                        {tolakId === r.id && <TolakForm id={r.id} pembeli={r.pembeliNama} onSelesai={() => setTolakId(null)} />}
                      </li>
                    ))}
                  </ul>
                  {requests.length > 2 && (
                    <a href="#pesanan-masuk" onClick={tutup} className="mx-2 mb-1 inline-block text-[14px] font-extrabold text-daun-700 hover:underline">Lihat semua {requests.length} pesanan →</a>
                  )}
                </>
              )}
              <p className="px-2 pt-2 text-[13px] font-extrabold text-daun-700">Saran jual dari perkiraan harga</p>
              <ul>
                {priorityItems.length === 0 && <li className="px-2 py-3 text-[14.5px] text-ink-3">Memuat sinyal harga…</li>}
                {priorityItems.map((i) => (
                  <li key={i.slug}>
                    <Link href={`/prediksi?c=${i.slug}&p=${PILOT.provinceId}`} onClick={tutup} className="flex items-start gap-3 rounded-2xl px-2 py-3 hover:bg-daun-50">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={artSrc(i.slug)} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[15px] font-extrabold text-ink">{i.nama}</p>
                          <span className="rounded-full px-2.5 py-0.5 text-[13px] font-extrabold text-white" style={{ background: TONE[i.decision.tone] }}>{i.decision.action}</span>
                        </div>
                        <p className="num mt-0.5 text-[14px] text-ink-2">Hari ini <b className="text-ink">{rp(i.harga)}/kg</b> · minggu depan diperkirakan {i.perubahan >= 0 ? 'naik' : 'turun'} {pct(Math.abs(i.perubahan), 1, false)}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <footer className="flex items-center justify-between gap-3 border-t border-black/5 bg-sunken/60 px-5 py-3">
              <span id="lbl-bunyi" className="text-[14px] font-bold text-ink">Suara saat ada notifikasi baru</span>
              <button role="switch" aria-checked={!mute} aria-labelledby="lbl-bunyi" onClick={toggleMute} className={`relative h-8 w-14 rounded-full transition-colors ${mute ? 'bg-ink-3/50' : 'bg-daun-700'}`}>
                <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${mute ? 'left-1' : 'left-7'}`} />
              </button>
            </footer>
          </section>
        </div>,
        document.body,
      )}
    </div>
  );
}
