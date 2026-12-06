'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Logo } from './Logo';
import { IconClose, IconMenu } from './icons';
import { buttonClass } from './primitives';
import { RoleSwitcher } from '@/components/session/RoleSwitcher';
import { useSession } from '@/components/session/useSession';
import { ROLE_HOME, ROLE_LABEL } from '@/lib/session';

export const NAV = [
  { href: '/prediksi', label: 'Harga' },
  { href: '/cuaca', label: 'Cuaca' },
  { href: '/peta', label: 'Peta' },
  { href: '/skor', label: 'Skor' },
];
export const MORE: { href: string; label: string }[] = [];

export default function SiteHeader() {
  const path = usePathname();
  const router = useRouter();
  const sp = useSearchParams();
  const { session, logout } = useSession();
  const [open, setOpen] = useState(false);
  const dark = false;
  // pilihan komoditas & provinsi ikut terbawa saat berpindah halaman
  const keep = new URLSearchParams();
  for (const k of ['c', 'p']) {
    const v = sp.get(k);
    if (v) keep.set(k, v);
  }
  const q = keep.toString() ? `?${keep}` : '';
  const role = session?.role ?? null;
  const roleLink = role ? { href: ROLE_HOME[role], label: `Beranda ${ROLE_LABEL[role]}` } : null;

  const item = (on: boolean) =>
    `rounded-full px-3.5 py-2 text-[14px] font-semibold transition-colors ${
      dark ? 'text-white/80 hover:bg-white/10 hover:text-white' : on ? 'bg-daun-100 text-daun-700' : 'text-ink-2 hover:bg-daun-100 hover:text-ink'
    }`;

  return (
    <header className="sticky top-0 z-40 px-3 pt-2 sm:px-5">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center gap-4 rounded-full border border-white/60 bg-white/30 px-4 shadow-[0_10px_32px_rgba(8,50,110,0.22)] backdrop-blur-xl lg:px-6">
        <Link href="/" aria-label="PanganLens, beranda" className="shrink-0">
          <Logo dark={dark} size={30} />
        </Link>
        <nav aria-label="Navigasi utama" className="hidden flex-1 items-center gap-0.5 lg:flex">
          {path !== '/' && roleLink && (
            <Link href={roleLink.href} aria-current={path.startsWith(roleLink.href) ? 'page' : undefined} className={`${item(path.startsWith(roleLink.href))} ${dark ? '' : 'text-daun-700'}`}>
              {roleLink.label}
            </Link>
          )}
          {path !== '/' && NAV.map((n) => (
            <Link key={n.href} href={`${n.href}${q}`} aria-current={path.startsWith(n.href) ? 'page' : undefined} className={item(path.startsWith(n.href))}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <RoleSwitcher />
          {role ? (
            <button
              onClick={async () => {
                await logout();
                router.push('/');
                router.refresh();
              }}
              className={buttonClass(dark ? 'onDark' : 'secondary', 'sm', 'hidden sm:inline-flex')}
            >
              Keluar
            </button>
          ) : (
            <>
              <Link href="/masuk" className={buttonClass(dark ? 'onDark' : 'secondary', 'sm', 'hidden sm:inline-flex')}>
                Masuk
              </Link>
              <Link href="/masuk?demo=1" className={buttonClass(dark ? 'padi' : 'primary', 'sm', 'hidden sm:inline-flex')}>
                Coba demo
              </Link>
            </>
          )}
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
        <nav className="max-h-[75dvh] overflow-y-auto border-t border-line bg-card px-5 py-3 lg:hidden" aria-label="Navigasi seluler">
          {[...(roleLink ? [roleLink] : []), ...NAV, ...MORE].map((n) => (
            <Link key={n.href} href={`${n.href}${q}`} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-[15px] font-semibold text-ink hover:bg-daun-100">
              {n.label}
            </Link>
          ))}
          <div className="mt-2 flex gap-2 border-t border-line pt-3">
            {role ? (
              <button
                onClick={async () => {
                  await logout();
                  setOpen(false);
                  router.push('/');
                  router.refresh();
                }}
                className={buttonClass('secondary', 'md', 'flex-1')}
              >
                Keluar
              </button>
            ) : (
              <>
                <Link href="/masuk" onClick={() => setOpen(false)} className={buttonClass('secondary', 'md', 'flex-1')}>Masuk</Link>
                <Link href="/masuk?demo=1" onClick={() => setOpen(false)} className={buttonClass('primary', 'md', 'flex-1')}>Coba demo</Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
