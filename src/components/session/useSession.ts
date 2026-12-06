'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';
import type { Role } from '@/lib/session';

export interface SessionInfo {
  role: Role | null;
  name?: string;
  demo?: boolean;
}

let current: SessionInfo | undefined;
let inflight: Promise<void> | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((s) => s());

function load(force = false) {
  if (inflight && !force) return inflight;
  inflight = fetch('/api/session', { cache: 'no-store' })
    .then((r) => r.json() as Promise<SessionInfo>)
    .catch(() => ({ role: null }) as SessionInfo)
    .then((s) => {
      current = s;
      inflight = null;
      emit();
    });
  return inflight;
}

/** undefined = belum dimuat; { role: null } = tamu. */
export function useSession() {
  const s = useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => current,
    () => undefined,
  );
  useEffect(() => {
    if (current === undefined) void load();
  }, []);

  const post = useCallback(async (body: Record<string, unknown>) => {
    const res = await fetch('/api/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const data = (await res.json()) as SessionInfo & { message?: string };
    if (!res.ok) throw new Error(data.message ?? 'Gagal masuk.');
    current = { role: data.role, name: data.name, demo: data.demo };
    emit();
    return current;
  }, []);

  const logout = useCallback(async () => {
    await fetch('/api/session', { method: 'DELETE' });
    current = { role: null };
    emit();
  }, []);

  return { session: s, post, logout, refresh: () => load(true) };
}
