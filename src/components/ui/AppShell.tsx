'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { navHistory } from '@/lib/nav-history';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import { Logo } from './Logo';
import { ArtIcon, type ArtIconName } from './ArtIcon';
import { IconClose, IconMenu } from './icons';
import { CARA_KERJA_EVENT, CaraKerja } from '@/components/role/CaraKerja';
import { SeedAkun } from '@/components/session/SeedAkun';
import { useSession } from '@/components/session/useSession';
import { useTone } from '@/lib/weather-tone';
import { ROLE_HOME, ROLE_LABEL, type Role } from '@/lib/session';

/** Halaman publik memakai bilah atas; semua halaman di dalam aplikasi memakai sidebar kiri. */
const PUBLIC = ['/', '/metodologi', '/status'];
const AUTH = ['/masuk', '/daftar'];

type Item = { href: string; label: string; icon: ArtIconName };
const ROLE_ITEMS: Record<Role, Item[]> = {
  petani: [
    { href: '/petani', label: 'Beranda', icon: 'petani' },
    { href: '/petani/lapak', label: 'Hasil panen saya', icon: 'lapak' },
    { href: '/petani/pesanan', label: 'Pesanan masuk', icon: 'usaha' },
  ],
  usaha: [
    { href: '/usaha', label: 'Beranda', icon: 'usaha' },
    { href: '/usaha/pesanan', label: 'Pesanan saya', icon: 'lapak' },
  ],
  pemerintah: [
    { href: '/pemerintah', label: 'Beranda', icon: 'pemerintah' },
    { href: '/pemerintah/bantuan', label: 'Bantuan wilayah', icon: 'skor' },
    { href: '/pemerintah/komoditas', label: 'Penjualan daerah', icon: 'lapak' },
  ],
};
const COMMON: Item[] = [
  { href: '/peta', label: 'Peta pangan', icon: 'peta' },
  { href: '/prediksi', label: 'Harga & prediksi', icon: 'harga' },
  { href: '/cuaca', label: 'Cuaca & tanam', icon: 'cuaca' },
];

/** Hiasan sidebar: langit biru dengan awan melintas dan petak sawah di dasar, seperti halaman depan. */
function SkyArt() {
  return (
    <>
      {[['10%', 46, 0], ['34%', 70, 30]].map(([t, d, dl]) => (
        <div key={String(t)} className="cloud pointer-events-none absolute left-0 h-7 w-28 rounded-full bg-white/60 blur-[1.5px]" style={{ top: t as string, ['--d' as string]: `${d}s`, ['--delay' as string]: `${-(dl as number)}s` }} />
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/hero.jpg" alt="" className="pointer-events-none absolute inset-x-0 bottom-0 h-[300px] w-full object-cover object-[30%_100%] opacity-80 saturate-[.6] [mask-image:linear-gradient(to_top,black_45%,transparent)]" />
    </>
  );
}

function Sidebar({ onNav }: { onNav?: () => void }) {
  const path = usePathname();
  const router = useRouter();
  const { session, logout } = useSession();
  const role = session?.role ?? null;
  // Cuaca & tanam hanya untuk Petani (Pelaku Usaha dan Pemerintah tidak menanam); label harga mengikuti tujuan tiap peran
  const HARGA_LABEL: Record<Role, string> = { petani: 'Harga jual', usaha: 'Harga beli', pemerintah: 'Pantau harga' };
  const items = [
    ...(role ? ROLE_ITEMS[role] : []),
    ...COMMON.filter((c) => !(role !== 'petani' && c.href === '/cuaca')).map((c) => (role && c.href === '/prediksi' ? { ...c, label: HARGA_LABEL[role] } : c)),
  ];
  const on = (h: string) => (h === '/petani' || h === '/usaha' || h === '/pemerintah' ? path === h : path === h || path.startsWith(`${h}/`));

  return (
    <div className="flex h-full flex-col text-white">
      <Link href={role ? ROLE_HOME[role] : '/'} onClick={onNav} className="px-5 pb-4 pt-5">
        <Logo dark size={34} />
      </Link>
      <div className="px-4">
        <div className="rounded-2xl bg-white/20 p-3 ring-1 ring-white/30 backdrop-blur-sm">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/80">Masuk sebagai</p>
          <p className="mt-0.5 truncate text-[15px] font-extrabold">{session?.name ?? (role ? ROLE_LABEL[role] : 'Memuat…')}</p>
          {role && <p className="text-[12.5px] text-white/90">{ROLE_LABEL[role]}</p>}
        </div>
      </div>
      <nav aria-label="Menu aplikasi" className="mt-4 flex-1 space-y-1 overflow-y-auto px-3">
        {items.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            data-tour={`nav-${n.href}`}
            onClick={onNav}
            aria-current={on(n.href) ? 'page' : undefined}
            className={`group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[14.5px] font-semibold transition-all ${on(n.href) ? 'bg-white text-ink shadow-[0_8px_20px_rgba(0,0,0,0.18)]' : 'text-white hover:translate-x-0.5 hover:bg-white/20'}`}
          >
            <ArtIcon name={n.icon} size={36} className="transition-transform group-hover:scale-110" />
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="space-y-2 p-4">
        <button
          onClick={() => {
            onNav?.();
            window.dispatchEvent(new Event(CARA_KERJA_EVENT));
          }}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-white/90 text-[14.5px] font-extrabold text-ink shadow-[0_8px_20px_rgba(0,0,0,0.15)] transition-colors hover:bg-white"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01" /></svg>
          Cara kerja
        </button>
        <button
          onClick={async () => {
            await logout();
            router.push('/');
            router.refresh();
          }}
          className="grad-padi lift flex h-11 w-full items-center justify-center rounded-2xl text-[14.5px] font-extrabold shadow-[0_8px_20px_rgba(0,0,0,0.15)]"
        >
          Keluar
        </button>
      </div>
    </div>
  );
}

function SkipLink() {
  return (
    <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-[15px] focus:font-bold focus:text-ink focus:shadow-lg">
      Lewati ke konten utama
    </a>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const tone = useTone();
  useEffect(() => {
    navHistory.catat();
  }, [path]);
  const isPublic = PUBLIC.includes(path);
  if (AUTH.includes(path)) return <main id="konten" tabIndex={-1} className="flex-1">{children}</main>;

  if (isPublic) {
    return (
      <>
        <SkipLink />
        <SiteHeader />
        <main id="konten" tabIndex={-1} className="flex-1">{children}</main>
        <SiteFooter />
      </>
    );
  }
  return (
    <div className="min-h-dvh lg:pl-[264px] max-lg:[--topbar:56px]">
      <SkipLink />
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] overflow-hidden bg-gradient-to-b from-[#1584dc] via-[#35a2ee] to-[#8ed1f6] lg:block">
        <SkyArt />
        <div className="relative h-full"><Sidebar /></div>
      </aside>
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between bg-[#1c93ea] px-4 text-white lg:hidden">
        <Logo dark size={28} />
        <button aria-label={open ? 'Tutup menu' : 'Buka menu'} onClick={() => setOpen((v) => !v)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10">
          {open ? <IconClose /> : <IconMenu />}
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/40" />
          <aside className="absolute inset-y-0 left-0 w-[280px] overflow-hidden bg-gradient-to-b from-[#1584dc] via-[#35a2ee] to-[#8ed1f6]" onClick={(e) => e.stopPropagation()}>
            <SkyArt />
            <div className="relative h-full"><Sidebar onNav={() => setOpen(false)} /></div>
          </aside>
        </div>
      )}
      <CaraKerja />
      <SeedAkun />
      <main id="konten" tabIndex={-1} className="app-main relative min-h-dvh outline-none" data-tone={tone}>
        <div className="app-glow pointer-events-none absolute inset-x-0 top-0 h-[460px]" aria-hidden />
        <div className="relative">{children}</div>
      </main>
    </div>
  );
}
