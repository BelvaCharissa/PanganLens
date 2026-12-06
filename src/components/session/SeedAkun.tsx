'use client';

import { useEffect } from 'react';
import { useSession } from '@/components/session/useSession';
import { db, ownerIdFor, useDb } from '@/lib/store';

/** Mengisi contoh pesanan untuk Petani/Pelaku Usaha yang belum punya, supaya Pesanan masuk dan Pesanan saya tidak kosong. */
export function SeedAkun() {
  const { session } = useSession();
  const d = useDb();
  const ready = !!d;
  const role = session?.role;
  const name = session?.name;
  useEffect(() => {
    if (!ready || !name || (role !== 'petani' && role !== 'usaha')) return;
    db.isiContoh(role, ownerIdFor(role, name), name);
  }, [ready, role, name]);
  return null;
}
