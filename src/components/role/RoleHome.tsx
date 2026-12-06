'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { PERSONA } from '@/components/auth/personas';
import { ArtIcon, type ArtIconName } from '@/components/ui/ArtIcon';
import { IconArrowRight, IconInfo } from '@/components/ui/icons';
import { useSession } from '@/components/session/useSession';
import { ROLE_LABEL, type Role } from '@/lib/session';

export interface Aksi {
  href: string;
  title: string;
  desc: string;
  icon: ArtIconName;
  primary?: boolean;
}

/** Kerangka beranda per peran: sapaan, tiga aksi utama, lalu isi khusus peran. */
export function RoleHome({ role, aksi, children }: { role: Role; aksi: Aksi[]; children: ReactNode }) {
  const { session } = useSession();
  const ditolak = useSearchParams().get('ditolak');
  const p = PERSONA[role];
  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 lg:px-8">
      {ditolak && (
        <p role="alert" className="mb-5 flex items-start gap-2 rounded-2xl bg-mid-soft px-4 py-3 text-[14px] font-semibold text-mid-ink">
          <IconInfo size={18} className="mt-0.5 shrink-0" /> Halaman itu khusus peran lain, jadi kamu dikembalikan ke beranda {ROLE_LABEL[role]}. Gunakan pengalih peran di menu kiri untuk berpindah.
        </p>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[14px] font-bold text-sky-600">Beranda {ROLE_LABEL[role]}</p>
          <h1 className="mt-1.5 text-[28px] font-extrabold leading-tight tracking-tight text-ink sm:text-[32px]">Halo, {session?.name ?? p.who.split(',')[0]}</h1>
          
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        {aksi.map((a) => (
          <Link
            key={a.href}
            href={a.href}
            className={`lift group inline-flex items-center gap-3 rounded-full py-2 pl-2 pr-5 text-[14.5px] font-extrabold ${a.primary ? 'grad-padi' : 'bg-white text-ink shadow-[0_8px_20px_rgba(16,35,63,0.08)] ring-1 ring-black/5'}`}
          >
            <ArtIcon name={a.icon} size={38} />
            {a.title}
            <IconArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>
      <div className="mt-6 space-y-6">{children}</div>
    </div>
  );
}
