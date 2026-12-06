'use client';

import { useSyncExternalStore } from 'react';

/** Penanda "panduan Cara kerja sedang tampil/akan tampil", agar notifikasi menunggu panduan selesai dulu. */
let aktif = false;
const subs = new Set<() => void>();

export const tourState = {
  set(v: boolean) {
    if (aktif === v) return;
    aktif = v;
    subs.forEach((f) => f());
  },
  get: () => aktif,
};

export function useTourAktif() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => aktif,
    () => false,
  );
}
