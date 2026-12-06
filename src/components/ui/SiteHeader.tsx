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

const LANDING_NAV = [
  { href: '/#fitur', label: 'Fitur' },
  { href: '/#peran', label: 'Untuk siapa' },
  { href: '/#komoditas', label: 'Komoditas' },
  { href: '/#cara-kerja', label: 'Cara kerja' },
];

/** Header landing: logo, menu bagian halaman, dan satu tombol masuk, dikelompokkan di tengah. */
function LandingHeader({ masukHref, masukLabel, path }: { masukHref: string; masukLabel: string; path: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 px-3 pt-2 sm:px-5">
      <div className="mx-auto flex h-14 w-fit max-w-full items-center gap-2 rounded-full border border-white/70 bg-white/75 py-1 pl-4 pr-1.5 shadow-[0_10px_30px_rgba(16,35,63,0.14)] backdrop-blur-xl">
        <Link href="/" aria-label="PanganLens, beranda" className="shrink-0 pr-2">
          <Logo size={28} />
        </Link>
        <nav aria-label="Navigasi utama" className="hidden items-center gap-0.5 lg:flex">
          {LANDING_NAV.map((n) => {
            const on = path === n.href;
            return (
              <Link key={n.href} href={n.href} aria-current={on ? 'page' : undefined} className={`rounded-full px-3.5 py-2 text-[14px] font-semibold transition-colors ${on ? 'bg-daun-100 text-daun-700' : 'text-ink-2 hover:bg-daun-100 hover:text-ink'}`}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <Link href={masukHref} className={buttonClass('primary', 'sm', 'ml-1 whitespace-nowrap')}>{masukLabel}</Link>
        <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink hover:bg-daun-100 lg:hidden" aria-label={open ? 'Tutup menu' : 'Buka menu'} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? <IconClose /> : <IconMenu />}
        </button>
      </div>
      {open && (
        <nav aria-label="Navigasi seluler" className="mx-auto mt-2 max-w-sm rounded-3xl border border-white/70 bg-white/90 p-2 shadow-[0_10px_30px_rgba(16,35,63,0.16)] backdrop-blur-xl lg:hidden">
          {LANDING_NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-[15px] font-semibold text-ink hover:bg-daun-100">
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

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

  if (['/', '/metodologi', '/status'].includes(path)) return <LandingHeader path={path} masukHref={roleLink ? roleLink.href : '/masuk'} masukLabel="Masuk ke aplikasi" />;

  const item = (on: boolean) =>
    `rounded-full px-3.5 py-2 text-[14px] font-semibold transition-colors ${
      dark ? 'text-white/80 hover:bg-white/10 hover:text-white' : on ? 'bg-daun-100 text-daun-700' : 'text-ink-2 hover:bg-daun-100 hover:text-ink'
    }`;

  return (
    <header className="sticky top-0 z-40 px-4 sm:px-6">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-3">
        <Link href="/" aria-label="PanganLens, beranda" className="shrink-0">
          <Logo dark={dark} size={30} />
        </Link>
        <nav aria-label="Navigasi utama" className="mx-auto hidden min-w-0 items-center gap-1 rounded-full border border-white/70 bg-white/70 p-1 shadow-[0_6px_18px_rgba(16,35,63,0.1)] backdrop-blur-md lg:flex">
          {path !== '/' && roleLink && (
            <Link href={roleLink.href} aria-current={path.startsWith(roleLink.href) ? 'page' : undefined} className={`${item(path.startsWith(roleLink.href))} ${dark ? '' : 'text-daun-700'}`}>
              {roleLink.label}
            </Link>
          )}
          {NAV.map((n) => (
            <Link key={n.href} href={`${n.href}${q}`} aria-current={path.startsWith(n.href) ? 'page' : undefined} className={item(path.startsWith(n.href))}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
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
