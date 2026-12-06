'use client';

/* Posisi sorotan dihitung dari elemen di layar, jadi state diperbarui dari efek dan event peramban. */
/* eslint-disable react-hooks/set-state-in-effect */

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '@/components/session/useSession';
import { IconArrowRight, IconClose } from '@/components/ui/icons';
import { tourState } from '@/lib/tour-state';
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
    { t: 'Selamat datang, Petani', d: 'Ini cara kerja PanganLens untukmu, langkah demi langkah. Buka lagi kapan saja lewat tombol "Cara kerja" di menu kiri.' },
    { t: 'Cek cuaca di lokasimu', target: 'cuaca', d: 'Bagian paling atas memberi tahu apakah hari ini aman ke sawah, sesuai lokasimu sekarang. Kalau tertulis hujan petir, tunda kerja di lahan terbuka.' },
    { t: 'Pintasan harian', target: 'kpi', d: 'Tiga kartu ini merangkum lapakmu, pesanan masuk, dan harga. Tekan salah satunya untuk langsung ke bagian itu.' },
    { t: 'Pesanan masuk', target: 'pembeli', d: 'Pelaku Usaha yang memesan lapakmu muncul di sini, lengkap dengan jumlah dan total harga. Tekan Konfirmasi atau Tolak.' },
    { t: 'Dengarkan lonceng', target: 'lonceng', d: 'Lonceng memberi tahu saat ada pesanan baru dan saat komoditasmu bisa dijual, disertai bunyi cring. Bunyinya bisa dimatikan di dalamnya.' },
    { t: 'Baca keputusan hari ini', target: 'keputusan', d: 'Pilih komoditas, lalu baca sarannya: jual lebih awal, tahan, atau jual bertahap, lengkap dengan alasan dan kisaran harga.' },
    { t: 'Lapak panenmu', target: 'lapak-saya', d: 'Semua lapakmu ada di sini beserta statusnya: tersedia, dipesan, terjual, atau kedaluwarsa. Tiap lapak diberi tahu apakah harganya sudah pas.' },
    { t: 'Unggah panen', target: 'aksi-utama', d: 'Tekan tombol ini untuk memasang lapak supaya Pelaku Usaha bisa memesannya. Isi komoditas, tanggal panen, jumlah, harga per kg, kecamatan, desa, dan foto.', href: '/petani/lapak/baru', cta: 'Unggah panen' },
    { t: 'Kalender tanam dan panen', target: 'kalender', d: 'Tombol ini selalu ikut di layar saat kamu menggulir. Tekan untuk melihat bulan tanam dan panen tiap komoditas.' },
    { t: 'Cuaca dan jendela tanam', target: 'nav-/cuaca', d: 'Buka Cuaca & tanam untuk prakiraan 7 hari, jendela tanam, dan kalender 12 bulan.', href: '/cuaca', cta: 'Buka Cuaca & tanam' },
    { t: 'Lihat harga petani lain', target: 'nav-/peta', d: 'Peta pangan menunjukkan lapak petani lain beserta harganya, jadi kamu tahu harga lapakmu tinggi atau rendah.', href: '/peta', cta: 'Buka peta' },
  ],
  usaha: [
    { t: 'Selamat datang, Pelaku Usaha', d: 'Ini cara kerja PanganLens untuk belanja stok yang lebih hemat. Buka lagi lewat tombol "Cara kerja" di menu kiri.' },
    { t: 'Pintasan harian', target: 'kpi', d: 'Tiga kartu ini merangkum pesananmu, lapak yang tersedia, dan harga. Tekan salah satunya untuk langsung ke bagian itu.' },
    { t: 'Baca keputusan hari ini', target: 'keputusan', d: 'Kartu ini menyarankan "Beli stok sekarang", "Tunggu", atau "Beli seperlunya" berdasarkan prediksi harga 7 hari, beserta alasannya.' },
    { t: 'Pesan lapak petani', target: 'lapak-terbaru', d: 'Lapak yang baru diunggah petani muncul di sini. Tekan "Pesan lapak ini", isi berapa kg, lalu kirim. Petani akan mengonfirmasi atau menolak.' },
    { t: 'Pantau pesananmu', target: 'permintaan', d: 'Pesanan terbarumu ada di sini beserta statusnya: menunggu konfirmasi, dikonfirmasi, atau ditolak.' },
    { t: 'Dengarkan lonceng', target: 'lonceng', d: 'Lonceng memberi tahu saat petani mengonfirmasi atau menolak pesananmu, disertai bunyi cring.' },
    { t: 'Semua pesananmu', target: 'nav-/usaha/pesanan', d: 'Di Pesanan saya ada daftar lengkap: jumlah, total harga, status, dan tombol WhatsApp setelah pesananmu dikonfirmasi.', href: '/usaha/pesanan', cta: 'Buka Pesanan saya' },
    { t: 'Bandingkan harga di peta', target: 'nav-/peta', d: 'Peta pangan menampilkan harga tiap lapak, plus harga termurah, rata-rata, dan termahal, supaya kamu tahu mana yang paling wajar.', href: '/peta', cta: 'Buka peta' },
    { t: 'Cek harga yang pas', target: 'nav-/prediksi', d: 'Harga & prediksi menunjukkan perkiraan 7 atau 14 hari dan kisaran harga beli yang wajar.', href: '/prediksi', cta: 'Lihat prediksi' },
  ],
  pemerintah: [
    { t: 'Selamat datang, Pemerintah', d: 'Ini cara kerja PanganLens untuk memantau wilayah rawan dan pasokan. Buka lagi kapan saja lewat tombol "Cara kerja" di menu kiri.' },
    { t: 'Angka pasokan', target: 'kpi', d: 'Lapak aktif, volume, dan jumlah petani, serta pasokan per komoditas. Angkanya bertambah saat petani mengunggah panen.' },
    { t: 'Peta wilayah prioritas', target: 'peta-prioritas', d: 'Warna kecamatan menunjukkan skor ketahanan pangannya. Titik foto adalah lapak panen aktif. Tekan satu kecamatan untuk melihat rinciannya.' },
    { t: 'Lima kecamatan prioritas', target: 'prioritas', d: 'Kecamatan dengan skor terendah beserta pilar yang paling lemah. Tekan satu untuk memperbesar petanya.' },
    { t: 'Langkah berikutnya', target: 'langkah', d: 'Untuk kecamatan yang dipilih, di sini ada jalur dari rawan sampai membaik: periksa pilar lemah, lakukan intervensi, hubungkan pasokan, lalu pantau skornya.' },
    { t: 'Peta dan skor satu tempat', target: 'nav-/pemerintah/peta-skor', d: 'Peta & skor menampilkan skor ketahanan tiap kecamatan beserta langkah berikutnya. Peta pangan terpisah, untuk melihat lapak dan harganya.', href: '/pemerintah/peta-skor', cta: 'Buka Peta & skor' },
    { t: 'Telusuri skor lengkap', target: 'aksi-utama', d: 'Pilih cakupan Jawa Barat atau kecamatan Indramayu, lalu tekan satu wilayah untuk melihat lima pilar penyusun skornya.', href: '/skor', cta: 'Buka skor' },
    { t: 'Pantau harga', target: 'nav-/prediksi', d: 'Harga & prediksi membantu menyiapkan operasi pasar lebih awal.', href: '/prediksi', cta: 'Lihat prediksi' },
  ],
};

const CARD_W = 440;
const key = (r: Role) => `pl-cara-kerja-${r}`;

/** Panduan langkah demi langkah per peran: kartu di tengah layar, bagian yang dijelaskan disorot di tempatnya. Muncul otomatis saat pertama masuk, dan bisa dibuka lagi dari menu. */
export function CaraKerja() {
  const { session } = useSession();
  const role = session?.role ?? null;
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const el = useRef<HTMLElement | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const opened = useRef(false);

  const langkah = role ? LANGKAH[role] : [];
  const step = langkah[i];

  useEffect(() => {
    opened.current = open;
    tourState.set(open);
  }, [open]);

  const tutup = useCallback(() => {
    setOpen(false);
    if (role) {
      try {
        sessionStorage.setItem(key(role), '1');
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

  /* otomatis sekali saat pertama kali masuk sebagai suatu peran, di beranda perannya; notifikasi menunggu sampai selesai */
  useEffect(() => {
    if (!role) return;
    let done = '1';
    try {
      done = sessionStorage.getItem(key(role)) ?? '';
    } catch {}
    if (path !== ROLE_HOME[role] || done) {
      tourState.siapkan();
      return;
    }
    tourState.set(true);
    tourState.siapkan();
    const t = setTimeout(() => {
      setI(0);
      setOpen(true);
    }, 350);
    return () => {
      clearTimeout(t);
      if (!opened.current) tourState.set(false);
    };
  }, [role, path]);

  /* cari bagian yang disorot (menunggu sampai muncul), geser ke dekat atas layar agar tidak tertutup kartu */
  useEffect(() => {
    if (!open || !step?.target) {
      el.current = null;
      setRect(null);
      return;
    }
    let tries = 0;
    let poll: ReturnType<typeof setInterval> | undefined;
    const raf = 0;
    let zoomed: { n: HTMLElement; t: string; tr: string; o: string } | null = null;
    const lepas = () => {
      if (!zoomed) return;
      zoomed.n.style.transform = zoomed.t;
      zoomed.n.style.transition = zoomed.tr;
      zoomed.n.style.transformOrigin = zoomed.o;
      zoomed = null;
    };
    const ukur = () => el.current && setRect(el.current.getBoundingClientRect());
    let loop = 0;
    const ikut = () => {
      ukur();
      loop = requestAnimationFrame(ikut);
    };
    const find = () => {
      const found = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
      if (!found || found.getClientRects().length === 0) return false;
      el.current = found;
      // sedikit diperbesar agar bagian yang dijelaskan terasa dekat (kecil untuk elemen lebar)
      lepas();
      zoomed = { n: found, t: found.style.transform, tr: found.style.transition, o: found.style.transformOrigin };
      found.style.transition = 'transform 300ms ease';
      found.style.transformOrigin = 'center center';
      found.style.transform = `${found.style.transform} scale(${found.offsetWidth > 560 ? 1.015 : 1.05})`.trim();
      // satu gulir halus ke bagian yang dijelaskan (dua gulir berturutan saling membatalkan); elemen yang menempel di layar tidak perlu digulir
      let tetap = false;
      for (let n: HTMLElement | null = found; n; n = n.parentElement) {
        if (getComputedStyle(n).position === 'fixed') tetap = true;
      }
      if (!tetap) window.scrollTo({ top: Math.max(0, found.getBoundingClientRect().top + window.scrollY - 96), behavior: 'smooth' });
      loop = requestAnimationFrame(ikut);
      return true;
    };
    el.current = null;
    setRect(null);
    if (!find()) {
      poll = setInterval(() => {
        tries += 1;
        if (find() || tries > 15) clearInterval(poll);
      }, 150);
    }
    window.addEventListener('resize', ukur);
    return () => {
      clearInterval(poll);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(loop);
      lepas();
      window.removeEventListener('resize', ukur);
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

  const sorot = rect
    ? { left: Math.max(6, rect.left - 8), top: Math.max(6, rect.top - 8), width: Math.min(vw - 12, rect.width + 16), height: Math.min(vh - 12, rect.height + 16) }
    : null;

  return (
    <div className="fixed inset-0 z-[70]" role="presentation">
      {sorot ? (
        <div aria-hidden className="pointer-events-none fixed rounded-[24px] ring-4 ring-[#e6f08a] transition-all duration-300" style={{ ...sorot, boxShadow: '0 0 0 9999px rgba(10,30,20,0.66)' }} />
      ) : (
        <div aria-hidden className="absolute inset-0 bg-[rgba(10,30,20,0.66)]" />
      )}
      <div className="pointer-events-none fixed inset-0 grid place-items-center p-4">
      <div
        ref={card}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ck-judul"
        className="page-in pointer-events-auto max-h-[calc(100dvh-32px)] w-full overflow-y-auto rounded-[28px] bg-white p-5 shadow-[0_24px_60px_rgba(0,0,0,0.35)] outline-none ring-1 ring-black/5"
        style={{ maxWidth: CARD_W }}
      >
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
    </div>
  );
}
