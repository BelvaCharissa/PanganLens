'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArtIcon } from '@/components/ui/ArtIcon';
import { ROLE_HOME, ROLE_LABEL, ROLES, type Role } from '@/lib/session';
import { useSession } from './useSession';

/** Pengalih peran satu klik untuk akun demo, bergaya tab bar iOS: kaca buram dengan ikon ilustrasi. */
export function RoleSwitcher({ layout = 'inline' }: { layout?: 'inline' | 'tabs' }) {
  const { session, post } = useSession();
  const router = useRouter();
  const [busy, setBusy] = useState<Role | null>(null);
  if (!session?.role || !session.demo) return null;

  async function go(role: Role) {
    if (role === session?.role || busy) return;
    setBusy(role);
    try {
      await post({ mode: 'switch', role });
      router.push(ROLE_HOME[role]);
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  const tabs = layout === 'tabs';
  return (
    <div role="radiogroup" aria-label="Pindah peran demo" className={`${tabs ? 'grid w-full grid-cols-3 gap-1 rounded-[22px] p-1.5' : 'hidden items-center gap-1 rounded-full p-1 md:inline-flex'} bg-white/25 ring-1 ring-white/50 backdrop-blur-xl`}>
      {ROLES.map((r) => {
        const on = r === session.role;
        return (
          <button
            key={r}
            role="radio"
            aria-checked={on}
            onClick={() => go(r)}
            disabled={busy !== null}
            className={`${tabs ? 'flex flex-col items-center gap-1 rounded-2xl px-1 py-2' : 'flex items-center gap-1.5 rounded-full py-1 pl-1 pr-3'} text-[11.5px] font-bold transition-all ${on ? 'bg-white/70 text-ink shadow-[0_6px_16px_rgba(10,50,110,0.2)] ring-1 ring-white' : 'text-ink-2 hover:bg-white/40'} ${tabs ? '' : 'text-[12.5px]'}`}
          >
            <ArtIcon name={r === 'petani' ? 'petani' : r === 'usaha' ? 'usaha' : 'pemerintah'} size={tabs ? 34 : 26} />
            {tabs && r === 'usaha' ? 'Usaha' : ROLE_LABEL[r]}
          </button>
        );
      })}
    </div>
  );
}
