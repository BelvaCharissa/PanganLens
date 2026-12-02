'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Logo } from './Logo';
import { IconClose, IconMenu } from './icons';
import { buttonClass } from './primitives';

export const NAV = [
  { href: '/dasbor', label: 'Dasbor' },
  { href: '/peta', label: 'Peta risiko' },
  { href: '/prediksi', label: 'Prediksi' },
  { href: '/distribusi', label: 'Distribusi' },
  { href: '/simulasi', label: 'Simulasi UMKM' },
  { href: '/metodologi', label: 'Metodologi' },
];

export default function SiteHeader() {
  const path = usePathname();
  const sp = useSearchParams();
  const [open, setOpen] = useState(false);
  const dark = path === '/';
  // pilihan komoditas & provinsi ikut terbawa saat berpindah halaman
  const keep = new URLSearchParams();
  for (const k of ['c', 'p']) {
    const v = sp.get(k);
    if (v) keep.set(k, v);
  }
  const q = keep.toString() ? `?${keep}` : '';

  return (
    <header className={`sticky top-0 z-40 border-b backdrop-blur ${dark ? 'border-white/10 bg-daun-900/85' : 'border-line bg-paper/85'}`}>
      <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-6 px-5 lg:px-8">
        <Link href="/" aria-label="PanganLens, beranda" className="shrink-0">
          <Logo dark={dark} size={30} />
        </Link>
        <nav aria-label="Navigasi utama" className="hidden flex-1 items-center gap-1 lg:flex">
          {NAV.map((n) => {
            const on = path.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={`${n.href}${q}`}
                aria-current={on ? 'page' : undefined}
                className={`rounded-full px-3.5 py-2 text-[14px] font-semibold transition-colors ${
                  dark
                    ? 'text-white/75 hover:bg-white/10 hover:text-white'
                    : on
                      ? 'bg-daun-100 text-daun-700'
                      : 'text-ink-2 hover:bg-daun-100 hover:text-ink'
                }`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link href={`/asisten${q}`} className={buttonClass(dark ? 'padi' : 'primary', 'sm', 'hidden sm:inline-flex')}>
            Tanya asisten AI
          </Link>
          <button
            className={`grid h-10 w-10 place-items-center rounded-full lg:hidden ${dark ? 'text-white hover:bg-white/10' : 'text-ink hover:bg-daun-100'}`}
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-line bg-card px-5 py-3 lg:hidden" aria-label="Navigasi seluler">
          {[...NAV, { href: '/asisten', label: 'Asisten AI' }].map((n) => (
            <Link key={n.href} href={`${n.href}${q}`} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-[15px] font-semibold text-ink hover:bg-daun-100">
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
