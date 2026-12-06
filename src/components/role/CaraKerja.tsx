'use client';

/* Posisi sorotan dihitung dari elemen di layar, jadi state diperbarui dari efek dan event peramban. */
/* eslint-disable react-hooks/set-state-in-effect */

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '@/components/session/useSession';
import { IconArrowRight, IconClose } from '@/components/ui/icons';
import { ROLE_HOME, ROLE_LABEL, type Role } from '@/lib/session';

export const CARA_KERJA_EVENT = 'pl:cara-kerja';

interface Langkah {
  t: string;
  d: string;
  /** nilai atribut data-tour pada elemen yang disorot */
  target?: string;
  href?: string;
  cta?: string;
}

const LANGKAH: Record<Role, Langkah[]> = {
  petani: [
    { t: 'Selamat datang, Petani', d: 'Ini cara kerja PanganLens untukmu. Tiap bagian akan diperbesar satu per satu. Buka lagi kapan saja lewat tombol "Cara kerja" di menu kiri.' },
    { t: 'Cek cuaca dulu', target: 'cuaca', d: 'Bagian paling atas memberi tahu apakah hari ini aman ke sawah. Kalau tertulis hujan petir, tunda kerja di lahan terbuka.' },
    { t: 'Pesanan masuk', target: 'pembeli', d: 'Pelaku Usaha yang memesan lapakmu muncul di sini, lengkap dengan jumlah dan total harga. Tekan Konfirmasi atau Tolak.' },
    { t: 'Dengarkan lonceng', target: 'lonceng', d: 'Lonceng memberi tahu saat ada pesanan baru dan saat komoditasmu bisa dijual, disertai bunyi cring. Bunyinya bisa dimatikan di dalamnya.' },
    { t: 'Baca keputusan hari ini', target: 'keputusan', d: 'Pilih komoditas, lalu baca sarannya: jual lebih awal, tahan, atau jual bertahap, lengkap dengan alasan dan kisaran harga.' },
    { t: 'Unggah panen', target: 'aksi-utama', d: 'Tekan tombol ini untuk memasang lapak supaya Pelaku Usaha bisa memesannya. Isi komoditas, tanggal panen, jumlah, harga per kg, kecamatan, desa, dan foto.', href: '/petani/lapak/baru', cta: 'Unggah panen' },
    { t: 'Kelola lapakmu', target: 'nav-/petani/lapak', d: 'Di sini kamu menandai lapak sebagai dipesan atau terjual, atau menghapusnya bila sudah tidak ada.' },
    { t: 'Cuaca, tanam, dan kalender', target: 'nav-/cuaca', d: 'Buka Cuaca & tanam untuk prakiraan 7 hari, jendela tanam, dan kalender tanam dan panen 12 bulan.', href: '/cuaca', cta: 'Buka Cuaca & tanam' },
    { t: 'Lihat peta pangan', target: 'nav-/peta', d: 'Peta menunjukkan lapak dan pelaku pangan di sekitarmu. Harga & prediksi membantu memilih waktu jual.', href: '/peta', cta: 'Buka peta' },
  ],
  usaha: [
    { t: 'Selamat datang, Pelaku Usaha', d: 'Ini cara kerja PanganLens untuk belanja stok yang lebih hemat. Tiap bagian akan diperbesar satu per satu. Buka lagi lewat tombol "Cara kerja" di menu kiri.' },
    { t: 'Baca keputusan hari ini', target: 'keputusan', d: 'Kartu ini menyarankan "Beli stok sekarang", "Tunggu", atau "Beli seperlunya" berdasarkan prediksi harga 7 hari, beserta alasannya.' },
    { t: 'Pesan lapak petani', target: 'lapak-terbaru', d: 'Lapak yang baru diunggah petani muncul di sini. Tekan "Pesan lapak ini", isi berapa kg, lalu kirim. Petani akan mengonfirmasi atau menolak.' },
    { t: 'Pantau pesananmu', target: 'permintaan', d: 'Pesanan terbarumu ada di sini beserta statusnya: menunggu konfirmasi, dikonfirmasi, atau ditolak.' },
    { t: 'Lihat semua pesanan', target: 'nav-/usaha/pesanan', d: 'Di Pesanan saya ada daftar lengkap: jumlah, total harga, status, dan tombol WhatsApp setelah pesananmu dikonfirmasi.', href: '/usaha/pesanan', cta: 'Buka Pesanan saya' },
    { t: 'Cari lapak di peta', target: 'aksi-utama', d: 'Di peta kamu bisa menyaring komoditas, mengatur jarak maksimal, memilih asal kecamatan, dan mengurutkan menurut jarak atau harga, lalu memesan lapaknya.', href: '/peta', cta: 'Buka peta' },
    { t: 'Rute dan kontak', target: 'nav-/peta', d: 'Pilih satu lapak di peta untuk membuka rute di Google Maps, menelepon, atau mengirim WhatsApp. Kontak petani hanya tampil untuk akun Pelaku Usaha.' },
    { t: 'Cek prediksi harga', target: 'nav-/prediksi', d: 'Pilih komoditas dan horizon 7 atau 14 hari. Rentang keyakinan menunjukkan seberapa pasti perkiraannya.', href: '/prediksi', cta: 'Lihat prediksi' },
    { t: 'Pantau skor wilayah', target: 'nav-/skor', d: 'Skor wilayah menunjukkan daerah yang pasokannya rawan, berguna untuk memilih sumber alternatif.', href: '/skor', cta: 'Buka skor' },
  ],
  pemerintah: [
    { t: 'Selamat datang, Pemerintah', d: 'Ini cara kerja PanganLens untuk memantau wilayah rawan dan pasokan. Buka lagi kapan saja lewat tombol "Cara kerja" di menu kiri.' },
    { t: 'Peta wilayah prioritas', target: 'peta-prioritas', d: 'Warna tiap kecamatan menunjukkan skor ketahanan pangannya, makin merah makin rawan. Titik foto adalah lapak panen yang aktif.' },
    { t: 'Lima kecamatan prioritas', target: 'prioritas', d: 'Daftar kecamatan dengan skor terendah beserta pilar yang paling lemah. Tekan satu untuk memperbesar petanya.' },
    { t: 'Pantau lapak panen aktif', target: 'lapak-aktif', d: 'Angka lapak, volume, dan jumlah petani bertambah saat petani mengunggah panen. Kontak petani tidak ditampilkan kepada Pemerintah.' },
    { t: 'Lihat rantai Petani ke Usaha', target: 'rantai', d: 'Berapa pesanan dari Pelaku Usaha, berapa yang dikonfirmasi Petani, dan berapa kg volumenya.' },
    { t: 'Harga dan instrumen intervensi', target: 'program', d: 'Tiap komoditas ditandai Siaga, Pantau, atau Aman dari harga langsung Bapanas dibanding HAP, lengkap dengan instrumen yang disarankan.' },
    { t: 'Telusuri skor ketahanan', target: 'aksi-utama', d: 'Pilih cakupan Jawa Barat atau kecamatan Indramayu, lalu tekan satu wilayah untuk melihat lima pilar penyusun skornya.', href: '/skor', cta: 'Buka skor' },
  ],
};

const CARD_W = 420;
const CARD_H = 250;
const key = (r: Role) => `pl-cara-kerja-${r}`;

/** Panduan langkah demi langkah per peran: sorot bagian layar, jelaskan fungsinya. Muncul otomatis saat pertama masuk, dan bisa dibuka lagi dari menu. */
export function CaraKerja() {
  const { session } = useSession();
  const role = session?.role ?? null;
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [klon, setKlon] = useState<{ html: string; bg: React.CSSProperties } | null>(null);
  const [zoom, setZoom] = useState(false);
  const el = useRef<HTMLElement | null>(null);
  const card = useRef<HTMLDivElement>(null);

  const langkah = role ? LANGKAH[role] : [];
  const step = langkah[i];

  const tutup = useCallback(() => {
    setOpen(false);
    if (role) {
      try {
        localStorage.setItem(key(role), '1');
      } catch {}
    }
  }, [role]);

  const buka = useCallback(() => {
    if (!role) return;
    setI(0);
    setOpen(true);
    if (path !== ROLE_HOME[role]) router.push(ROLE_HOME[role]);
  }, [role, path, router]);

  useEffect(() => {
    const on = () => buka();
    window.addEventListener(CARA_KERJA_EVENT, on);
    return () => window.removeEventListener(CARA_KERJA_EVENT, on);
  }, [buka]);

  /* otomatis sekali saat pertama kali masuk sebagai suatu peran, di beranda perannya */
  useEffect(() => {
    if (!role || path !== ROLE_HOME[role]) return;
    let done = '1';
    try {
      done = localStorage.getItem(key(role)) ?? '';
    } catch {}
    if (done) return;
    const t = setTimeout(() => {
      setI(0);
      setOpen(true);
    }, 900);
    return () => clearTimeout(t);
  }, [role, path]);

  /* cari elemen yang disorot (menunggu sampai muncul), salin tampilannya untuk diperbesar di tengah layar */
  useEffect(() => {
    setZoom(false);
    if (!open || !step?.target) {
      el.current = null;
      setRect(null);
      setKlon(null);
      return;
    }
    let tries = 0;
    let poll: ReturnType<typeof setInterval> | undefined;
    let raf = 0;
    const ambil = () => {
      const found = el.current;
      if (!found) return;
      setRect(found.getBoundingClientRect());
    };
    const find = () => {
      const found = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
      if (!found || found.getClientRects().length === 0) return false;
      el.current = found;
      found.scrollIntoView({ block: 'center', behavior: 'auto' });
      raf = requestAnimationFrame(() => {
        ambil();
        /* latar terdekat yang tidak transparan (mis. biru sidebar), supaya salinan tetap terbaca */
        let bg: React.CSSProperties = {};
        for (let n: HTMLElement | null = found; n; n = n.parentElement) {
          const cs = getComputedStyle(n);
          if (cs.backgroundImage !== 'none') {
            bg = { backgroundImage: cs.backgroundImage, backgroundColor: cs.backgroundColor };
            break;
          }
          if (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') {
            bg = { backgroundColor: cs.backgroundColor };
            break;
          }
        }
        setKlon({ html: found.outerHTML.replace(/\s(id|data-tour)="[^"]*"/g, ''), bg });
        requestAnimationFrame(() => requestAnimationFrame(() => setZoom(true)));
      });
      return true;
    };
    el.current = null;
    setRect(null);
    setKlon(null);
    if (!find()) {
      poll = setInterval(() => {
        tries += 1;
        if (find() || tries > 15) clearInterval(poll);
      }, 150);
    }
    window.addEventListener('resize', ambil);
    return () => {
      clearInterval(poll);
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', ambil);
    };
  }, [open, step?.target, i, path]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    card.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') tutup();
      if (e.key === 'ArrowRight') setI((v) => Math.min(v + 1, langkah.length - 1));
      if (e.key === 'ArrowLeft') setI((v) => Math.max(v - 1, 0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, tutup, langkah.length, i]);

  if (!open || !role || !step) return null;

  const last = i === langkah.length - 1;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const cardW = Math.min(CARD_W, vw - 32);

  /* tata letak: fitur disorot di tempatnya dengan zoom tipis, kartu penjelasan menempel di dekatnya */
  const fokus = rect && klon;
  let k = 1;
  let cardPos: React.CSSProperties = { left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: cardW };
  if (fokus) {
    const cardH = vw < 640 ? 300 : CARD_H;
    k = rect.width < 360 ? 1.3 : rect.width < 700 ? 1.1 : 1.03;
    k = Math.max(1, Math.min(k, (vw - 32) / rect.width, (vh * 0.7) / rect.height));
    const extraX = (rect.height * (k - 1)) / 2;
    let top = rect.bottom + extraX + 16;
    if (top + cardH > vh - 16) top = rect.top - extraX - 16 - cardH;
    if (top < 16) top = vh - cardH - 16;
    const left = Math.min(Math.max(rect.left + rect.width / 2 - cardW / 2, 16), vw - cardW - 16);
    cardPos = { left, top, width: cardW };
  }
  const cardStyle = cardPos;

  return (
    <div className="fixed inset-0 z-[70]" role="presentation">
      <div aria-hidden className="absolute inset-0 bg-[rgba(10,30,20,0.72)] backdrop-blur-[2px]" />
      {fokus && (
        <div
          aria-hidden
          // @ts-expect-error inert belum ada di tipe elemen bawaan
          inert=""
          className="pointer-events-none fixed overflow-hidden rounded-[22px] shadow-[0_30px_80px_rgba(0,0,0,0.5)] ring-4 ring-[#e6f08a]"
          style={{
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
            transformOrigin: '50% 50%',
            transform: `scale(${zoom ? k : 1})`,
            transition: 'transform 420ms cubic-bezier(.2,.8,.2,1)',
            ...klon.bg,
          }}
          dangerouslySetInnerHTML={{ __html: klon.html }}
        />
      )}
      <div ref={card} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="ck-judul" className="page-in fixed rounded-[28px] bg-white p-5 shadow-[0_24px_60px_rgba(0,0,0,0.35)] outline-none ring-1 ring-black/5" style={cardStyle}>
        <div className="flex items-start justify-between gap-3">
          <p className="text-[13.5px] font-extrabold text-daun-700">Cara kerja · {ROLE_LABEL[role]} · {i + 1} dari {langkah.length}</p>
          <button onClick={tutup} aria-label="Tutup panduan" className="-mr-2 -mt-2 grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-sunken"><IconClose size={18} /></button>
        </div>
        <h2 id="ck-judul" className="mt-1 text-[20px] font-extrabold leading-snug text-[#12301f]">{step.t}</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{step.d}</p>
        {step.href && step.href !== path && (
          <Link href={step.href} onClick={tutup} className="mt-2 inline-flex min-h-11 items-center gap-1 text-[14.5px] font-bold text-daun-700 hover:gap-2">
            {step.cta} <IconArrowRight size={14} />
          </Link>
        )}
        <div className="mt-4 flex items-center justify-between gap-3">
          <ul className="flex gap-1.5" aria-hidden>
            {langkah.map((_, n) => (
              <li key={n} className={`h-2 rounded-full transition-all ${n === i ? 'w-6 bg-daun-700' : 'w-2 bg-daun-700/25'}`} />
            ))}
          </ul>
          <div className="flex gap-2">
            {i > 0 && <button onClick={() => setI(i - 1)} className="inline-flex h-11 items-center rounded-full border border-line-strong px-4 text-[14px] font-bold text-ink hover:bg-sunken">Kembali</button>}
            <button onClick={() => (last ? tutup() : setI(i + 1))} className="grad-padi inline-flex h-11 items-center rounded-full px-5 text-[14px] font-extrabold">{last ? 'Selesai' : 'Lanjut'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
