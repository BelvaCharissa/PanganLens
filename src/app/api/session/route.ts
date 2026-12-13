import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { COOKIE, DEMO_ACCOUNTS, DEMO_NAME, MAX_AGE, normalEmail, sign, verify, type Role } from '@/lib/session';

const Body = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('demo'), role: z.enum(['petani', 'usaha', 'pemerintah']) }),
  z.object({ mode: z.literal('switch'), role: z.enum(['petani', 'usaha', 'pemerintah']) }),
  z.object({ mode: z.literal('login'), email: z.string().max(120), password: z.string().max(120) }),
  // akun yang dibuat pengguna sendiri (disimpan di perangkat); hanya peran Petani dan Pelaku Usaha
  z.object({ mode: z.literal('local'), role: z.enum(['petani', 'usaha']), name: z.string().trim().min(2).max(60) }),
]);

const opts = { httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/', maxAge: MAX_AGE };

async function issue(role: Role, name: string, demo: boolean) {
  const jar = await cookies();
  jar.set(COOKIE, await sign({ role, name, demo }), opts);
  return NextResponse.json({ role, name, demo });
}

export async function GET() {
  const s = await verify((await cookies()).get(COOKIE)?.value);
  return NextResponse.json(s ? { role: s.role, name: s.name, demo: s.demo } : { role: null });
}

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: 'Permintaan tidak valid.' }, { status: 400 });
  const b = parsed.data;

  if (b.mode === 'demo') return issue(b.role, DEMO_NAME[b.role], true);

  if (b.mode === 'switch') {
    // pengalih peran hanya untuk sesi demo yang sudah ada
    const s = await verify((await cookies()).get(COOKIE)?.value);
    if (!s?.demo) return NextResponse.json({ message: 'Pengalih peran hanya untuk akun demo.' }, { status: 403 });
    return issue(b.role, DEMO_NAME[b.role], true);
  }

  if (b.mode === 'login') {
    const a = DEMO_ACCOUNTS.find((x) => x.email === normalEmail(b.email) && x.password === b.password);
    if (!a) return NextResponse.json({ message: 'Email atau sandi salah.' }, { status: 401 });
    return issue(a.role, a.name, true);
  }

  return issue(b.role, b.name, false);
}

export async function DELETE() {
  (await cookies()).delete(COOKIE);
  return NextResponse.json({ ok: true });
}

export const dynamic = 'force-dynamic';
