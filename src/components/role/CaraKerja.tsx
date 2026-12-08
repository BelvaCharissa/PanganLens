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
    { t: 'Selamat datang, Petani', d: 'Panduan singkat ini menjelaskan isi beranda satu per satu. Tekan Lanjut untuk pindah. Kotak ini bisa digeser kalau menutupi tulisan. Buka lagi kapan saja lewat tombol "Cara kerja" di menu kiri.' },
    { t: 'Cuaca hari ini', target: 'cuaca', d: 'Di sini ada saran apakah hari ini aman untuk ke sawah, sesuai lokasimu. Contoh: kalau ada hujan petir, jangan bekerja di lahan terbuka dulu.' },
    { t: 'Ringkasan harian', target: 'kpi', d: 'Kartu-kartu ini merangkum: berapa hasil panenmu yang sedang dijual, pesanan yang perlu kamu jawab, harga cabai hari ini, dan cuaca. Tekan kartunya untuk melihat detail.' },
    { t: 'Pesanan dari pembeli', target: 'pembeli', d: 'Kalau ada Pelaku Usaha (warung, katering, toko) yang ingin membeli hasil panenmu, pesanannya muncul di sini. Tekan "Terima pesanan" kalau setuju, atau "Tolak" lalu pilih alasannya supaya pembeli tahu. Beranda hanya menampilkan beberapa pesanan terbaru; semuanya ada di menu Pesanan masuk.' },
    { t: 'Tombol lonceng', target: 'lonceng', d: 'Lonceng berbunyi dan memberi tanda merah saat ada pesanan baru, atau saat harga sedang bagus untuk menjual. Suaranya bisa dimatikan dari dalam lonceng.' },
    { t: 'Kapan sebaiknya menjual?', target: 'keputusan', d: 'Pilih komoditasmu. Kotak ini memberi saran: jual sekarang, jual sedikit-sedikit, atau tahan dulu, beserta alasannya dan perkiraan harga minggu depan.' },
    { t: 'Hasil panen saya', target: 'lapak-saya', d: 'Semua hasil panen yang kamu jual ada di sini. Warna kartunya berbeda per status: Tersedia (belum ada yang pesan), Dipesan (sudah ada pembeli, tekan "Sudah terjual" setelah dibayar), Terjual, atau Kedaluwarsa (lewat 7 hari).' },
    { t: 'Jual hasil panen baru', target: 'aksi-utama', d: 'Tekan tombol ini untuk menjual hasil panen. Isi jenis panen, jumlah kg, harga per kg, lokasi, dan foto. Setelah itu pembeli bisa melihat dan memesannya.', href: '/petani/lapak/baru', cta: 'Unggah hasil panen' },
    { t: 'Kalender tanam', target: 'kalender', d: 'Tombol hijau di pojok kanan bawah ini selalu ada. Tekan untuk melihat bulan apa waktunya menanam dan memanen tiap komoditas.' },
    { t: 'Cuaca seminggu', target: 'nav-/cuaca', d: 'Menu Cuaca & tanam berisi prakiraan cuaca 7 hari dan saran waktu tanam.', href: '/cuaca', cta: 'Buka Cuaca & tanam' },
    { t: 'Harga jual petani lain', target: 'nav-/peta', d: 'Menu Peta pangan menunjukkan hasil panen petani lain beserta harganya. Dari situ kamu tahu harga jualmu terlalu mahal atau terlalu murah.', href: '/peta', cta: 'Buka peta' },
  ],
  usaha: [
    { t: 'Selamat datang, Pelaku Usaha', d: 'Di PanganLens kamu bisa membeli hasil panen langsung dari petani Indramayu. Tekan Lanjut untuk pindah. Kotak ini bisa digeser kalau menutupi tulisan.' },
    { t: 'Ringkasan harian', target: 'kpi', d: 'Kartu-kartu ini merangkum pesananmu yang menunggu jawaban petani, pesanan yang sudah diterima, stok panen yang bisa dibeli, dan harga cabai hari ini. Tekan kartunya untuk melihat detail.' },
    { t: 'Kapan sebaiknya membeli?', target: 'keputusan', d: 'Pilih komoditas. Kotak ini memberi saran: beli stok sekarang, beli seperlunya, atau tunda beli karena harga akan turun, beserta alasannya.' },
    { t: 'Pesanan saya', target: 'permintaan', d: 'Pesanan terbarumu ada di sini beserta statusnya: menunggu jawaban petani, diterima, atau ditolak. Kalau ditolak, alasannya dari petani ikut tampil.' },
    { t: 'Beli dari petani', target: 'lapak-terbaru', d: 'Hasil panen yang baru diunggah petani muncul di sini. Tekan "Pesan panen ini", isi berapa kg, lalu kirim. Petani akan menerima atau menolak pesananmu.' },
    { t: 'Tombol lonceng', target: 'lonceng', d: 'Lonceng memberi tahu saat petani menerima atau menolak pesananmu.' },
    { t: 'Semua pesanan', target: 'nav-/usaha/pesanan', d: 'Menu Pesanan saya berisi semua pesananmu. Setelah petani menerima, ada tombol WhatsApp untuk mengatur waktu pengambilan barang dengan petani.', href: '/usaha/pesanan', cta: 'Buka Pesanan saya' },
    { t: 'Cari stok di peta', target: 'nav-/peta', d: 'Menu Peta pangan menampilkan semua hasil panen petani beserta harga dan jaraknya darimu, jadi kamu bisa memilih yang paling murah atau paling dekat.', href: '/peta', cta: 'Buka peta' },
    { t: 'Harga beli yang wajar', target: 'nav-/prediksi', d: 'Menu Harga beli menunjukkan perkiraan harga minggu depan dan batas harga yang wajar untuk kamu tawar.', href: '/prediksi', cta: 'Lihat harga' },
  ],
  pemerintah: [
    { t: 'Selamat datang, Pemerintah', d: 'PanganLens membantu memantau pasokan pangan dan wilayah yang rawan di Indramayu. Tekan Lanjut untuk pindah. Kotak ini bisa digeser kalau menutupi tulisan.' },
    { t: 'Angka pasokan', target: 'kpi', d: 'Berapa stok panen yang sedang dijual petani, total beratnya, dan jumlah petaninya. Tekan satu komoditas (misalnya Beras) untuk membuka ringkasan penjualannya per bulan dan per kecamatan.' },
    { t: 'Peta wilayah prioritas', target: 'peta-prioritas', d: 'Warna tiap kecamatan menunjukkan skor ketahanan pangannya (0-100): oranye paling rawan, hijau tua paling aman. Gambar bulat adalah stok panen petani. Tekan satu kecamatan untuk melihat penjelasannya.' },
    { t: 'Kecamatan prioritas', target: 'prioritas', d: 'Lima kecamatan dengan skor terendah, artinya paling perlu dibantu lebih dulu. Tekan salah satunya untuk melihat kenapa skornya rendah.' },
    { t: 'Bantuan wilayah', target: 'nav-/pemerintah/bantuan', d: 'Menu Bantuan wilayah berisi peta skor semua kecamatan. Pilih kecamatan, pilih bantuan yang cocok dengan masalahnya (misalnya makanan tambahan untuk balita atau beras murah SPHP), kirim usulan, lalu lacak tahapnya sampai diterima warga.', href: '/pemerintah/bantuan', cta: 'Buka Bantuan wilayah' },
    { t: 'Penjualan daerah', target: 'nav-/pemerintah/komoditas', d: 'Menu Penjualan daerah menunjukkan berapa banyak hasil panen yang terjual lewat PanganLens dan nilainya dalam rupiah, per bulan dan per kecamatan.', href: '/pemerintah/komoditas', cta: 'Buka Penjualan daerah' },
    { t: 'Pantau harga pangan', target: 'nav-/prediksi', d: 'Menu Pantau harga menunjukkan komoditas yang harganya melewati batas harga pemerintah (HAP) atau diperkirakan melonjak, supaya operasi pasar bisa disiapkan lebih awal.', href: '/prediksi', cta: 'Pantau harga' },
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
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const [geser, setGeser] = useState(false);
  const dragRef = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);
  const el = useRef<HTMLElement | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const opened = useRef(false);

  const langkah = role ? LANGKAH[role] : [];
  const step = langkah[i];

  /* langkah baru: kotak kembali ke posisi otomatisnya */
  useEffect(() => {
    setDrag({ x: 0, y: 0 });
  }, [i]);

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

  // kotak panduan diletakkan di sisi layar yang tidak tertutup bagian yang disorot
  const posisi: 'atas' | 'bawah' | 'tengah' = !rect ? 'tengah' : rect.top + rect.height / 2 > vh / 2 ? 'atas' : 'bawah';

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
      <div className={`pointer-events-none fixed inset-0 flex justify-center p-4 ${posisi === 'atas' ? 'items-start pt-6' : posisi === 'bawah' ? 'items-end pb-6' : 'items-center'}`}>
      <div
        ref={card}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button, a')) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          dragRef.current = { sx: e.clientX, sy: e.clientY, ox: drag.x, oy: drag.y };
          setGeser(true);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          setDrag({
            x: dragRef.current.ox + (e.clientX - dragRef.current.sx),
            y: dragRef.current.oy + (e.clientY - dragRef.current.sy),
          });
        }}
        onPointerUp={() => { dragRef.current = null; setGeser(false); }}
        onPointerCancel={() => { dragRef.current = null; setGeser(false); }}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ck-judul"
        className="page-in pointer-events-auto max-h-[calc(100dvh-32px)] w-full cursor-grab touch-none select-none overflow-y-auto rounded-[28px] bg-white p-5 shadow-[0_24px_60px_rgba(0,0,0,0.35)] outline-none ring-1 ring-black/5 active:cursor-grabbing"
        style={{ maxWidth: CARD_W, transform: `translate(${drag.x}px, ${drag.y}px)`, transition: geser ? 'none' : 'transform 200ms ease' }}
        title="Tahan dan geser kotak ini kalau menutupi bagian yang dijelaskan"
      >
        <div className="flex items-start justify-between gap-3">
          <p className="flex items-center gap-2 text-[13.5px] font-extrabold text-daun-700">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden><circle cx="8" cy="6" r="1.8" /><circle cx="16" cy="6" r="1.8" /><circle cx="8" cy="12" r="1.8" /><circle cx="16" cy="12" r="1.8" /><circle cx="8" cy="18" r="1.8" /><circle cx="16" cy="18" r="1.8" /></svg>
            Langkah {i + 1} dari {langkah.length} · {ROLE_LABEL[role]}
          </p>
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
