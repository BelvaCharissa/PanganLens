/**
 * Sesi bertanda tangan (HMAC-SHA256) di cookie httpOnly. Dipakai proxy.ts (otorisasi halaman per peran di server)
 * dan /api/session. Hanya memakai Web Crypto sehingga jalan di runtime mana pun.
 */
export type Role = 'petani' | 'usaha' | 'pemerintah';
export const ROLES: Role[] = ['petani', 'usaha', 'pemerintah'];
export const ROLE_LABEL: Record<Role, string> = { petani: 'Petani', usaha: 'Pelaku Usaha', pemerintah: 'Pemerintah' };
export const ROLE_HOME: Record<Role, string> = { petani: '/petani', usaha: '/usaha', pemerintah: '/pemerintah' };
export const COOKIE = 'ps_session';
export const MAX_AGE = 60 * 60 * 24 * 14;

export interface SessionData {
  role: Role;
  name: string;
  /** akun demo: boleh berpindah peran satu klik */
  demo: boolean;
  exp: number;
}

const enc = new TextEncoder();
const secret = () => process.env.SESSION_SECRET || 'pangansense-demo-secret-ganti-di-produksi';

const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function hmac(data: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

export async function sign(s: Omit<SessionData, 'exp'>): Promise<string> {
  const body = b64(enc.encode(JSON.stringify({ ...s, exp: Date.now() + MAX_AGE * 1000 })));
  return `${body}.${b64(await hmac(body))}`;
}

export async function verify(token: string | undefined): Promise<SessionData | null> {
  if (!token) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  try {
    const expected = await hmac(body);
    const given = unb64(sig);
    if (given.length !== expected.length) return null;
    let diff = 0;
    for (let i = 0; i < given.length; i++) diff |= given[i] ^ expected[i];
    if (diff !== 0) return null;
    const data = JSON.parse(new TextDecoder().decode(unb64(body))) as SessionData;
    if (!ROLES.includes(data.role) || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

/** Akun demo (juri masuk tanpa mendaftar). Akun Pemerintah hanya dibuat admin, jadi hanya ada di sini. */
export const DEMO_ACCOUNTS: { email: string; password: string; role: Role; name: string }[] = [
  { email: 'petani@panganlens.id', password: 'demo123', role: 'petani', name: 'Pak Darsono' },
  { email: 'usaha@panganlens.id', password: 'demo123', role: 'usaha', name: 'Bu Rina (Warung & Katering)' },
  { email: 'pemerintah@panganlens.id', password: 'demo123', role: 'pemerintah', name: 'Dinas Pangan Indramayu' },
];
/** Alamat demo dari nama proyek yang lama tetap bisa dipakai masuk. */
export const normalEmail = (email: string) => email.trim().toLowerCase().replace(/@pangansense\.id$/, '@panganlens.id');
export const DEMO_NAME: Record<Role, string> = Object.fromEntries(DEMO_ACCOUNTS.map((a) => [a.role, a.name])) as Record<Role, string>;

/** Hanya alamat internal yang boleh jadi tujuan ?next=. */
export function safeNext(next: string | null | undefined, fallback = '/beranda'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return fallback;
  return next;
}
