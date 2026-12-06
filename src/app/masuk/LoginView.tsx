'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { PERSONA } from '@/components/auth/personas';
import { useSession } from '@/components/session/useSession';
import { Logo } from '@/components/ui/Logo';
import { IconArrowRight, IconInfo } from '@/components/ui/icons';
import { Button } from '@/components/ui/primitives';
import { db, hashPassword } from '@/lib/store';
import { ROLES, ROLE_HOME, safeNext, type Role } from '@/lib/session';

export default function LoginView() {
  const router = useRouter();
  const sp = useSearchParams();
  const { post } = useSession();
  const next = sp.get('next');
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function done(role: Role) {
    router.push(safeNext(next, ROLE_HOME[role]));
    router.refresh();
  }

  async function demo(role: Role) {
    setBusy(role);
    setErr('');
    try {
      await post({ mode: 'demo', role });
      done(role);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(null);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy('form');
    setErr('');
    try {
      try {
        const s = await post({ mode: 'login', email, password });
        if (s.role) return done(s.role);
      } catch {
        /* bukan akun demo: cek akun yang dibuat di perangkat ini */
      }
      const u = db.findUser(email);
      if (u && (await hashPassword(password, u.salt)) === u.hash) {
        await post({ mode: 'local', role: u.role, name: u.name });
        return done(u.role);
      }
      setErr('Email atau sandi salah.');
    } finally {
      setBusy(null);
    }
  }

  const ART: Record<Role, { img: string; color: string }> = {
    petani: { img: '/art/beras-medium.jpg', color: '#e0a31b' },
    usaha: { img: '/art/bawang-merah.jpg', color: '#a23b8f' },
    pemerintah: { img: '/art/hero.jpg', color: '#1c93ea' },
  };
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <section className="relative hidden overflow-hidden lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b3a6e]/70 via-[#1272cc]/25 to-transparent" />
        <div className="relative flex h-full flex-col p-10">
          <Link href="/"><Logo dark size={36} /></Link>
          <h1 className="mt-10 max-w-md text-[40px] font-extrabold leading-[1.08] text-white drop-shadow-[0_2px_14px_rgba(5,40,90,0.45)]">
            Dari lahan sampai piring, data jadi keputusan.
          </h1>
          <p className="mt-4 max-w-sm text-[16px] font-medium text-white/90 drop-shadow">Masuk untuk menyimpan lapak, peta, dan skor wilayahmu.</p>
        </div>
      </section>

      <section className="relative flex flex-col justify-center bg-white px-6 py-10 sm:px-12 lg:px-14">
        <div className="mx-auto w-full max-w-[640px]">
          <Link href="/" className="mb-6 inline-block lg:hidden"><Logo size={32} /></Link>
          <h2 className="text-[30px] font-extrabold leading-tight text-ink">Selamat datang kembali</h2>
          <p className="mt-1 text-[15px] text-ink-3">Pilih peranmu untuk mencoba, atau masuk dengan akunmu.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {ROLES.map((r) => {
              const p = PERSONA[r];
              const a = ART[r];
              return (
                <button
                  key={r}
                  onClick={() => demo(r)}
                  disabled={busy !== null}
                  className="lift group overflow-hidden rounded-[22px] border-2 border-transparent bg-white text-left shadow-[0_10px_28px_rgba(16,35,63,0.12)] ring-1 ring-black/5 disabled:opacity-60"
                  style={{ ['--c' as string]: a.color }}
                >
                  <div className="relative h-24 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={a.img} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    <span className="absolute bottom-0 left-0 right-0 h-1.5" style={{ background: a.color }} />
                  </div>
                  <div className="p-3.5">
                    <span className="text-[16px] font-extrabold text-ink">{p.title}</span>
                    <p className="mt-0.5 text-[12px] leading-snug text-ink-3">{p.asks[0]}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-bold group-hover:gap-2" style={{ color: a.color }}>
                      {busy === r ? 'Masuk…' : 'Coba demo'} <IconArrowRight size={14} />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mx-auto my-7 flex max-w-[380px] items-center gap-3 text-[12px] font-semibold uppercase tracking-wider text-ink-3">
            <span className="h-px flex-1 bg-line" /> atau dengan email <span className="h-px flex-1 bg-line" />
          </div>

        <form onSubmit={submit} className="mx-auto flex w-full max-w-[380px] flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-semibold text-ink-2">Email</span>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required autoComplete="email" placeholder="petani@pangansense.id" className="h-11 rounded-xl border border-line-strong bg-card px-3.5 text-[15px] focus:border-daun-600" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-semibold text-ink-2">Sandi</span>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required autoComplete="current-password" placeholder="demo123" className="h-11 rounded-xl border border-line-strong bg-card px-3.5 text-[15px] focus:border-daun-600" />
          </label>
          {err && (
            <p role="alert" className="rounded-xl bg-high-soft px-3.5 py-2.5 text-[13.5px] font-semibold text-high-ink">
              {err}
            </p>
          )}
          <div className="flex flex-col items-center gap-3">
            <Button type="submit" disabled={busy !== null} className="w-full">
              {busy === 'form' ? 'Memeriksa…' : 'Masuk'}
            </Button>
            <span className="text-[13.5px] text-ink-3">
              Belum punya akun?{' '}
              <Link href="/daftar" className="font-bold text-daun-700 hover:underline">
                Daftar
              </Link>
            </span>
          </div>
        </form>
        <p className="mx-auto mt-5 flex max-w-[380px] items-start justify-center gap-2 text-center text-[12.5px] leading-relaxed text-ink-3">
          <IconInfo size={15} className="mt-0.5 shrink-0" />
          <span>
            Akun demo: petani@, usaha@, pemerintah@pangansense.id, sandi demo123.
          </span>
        </p>
        </div>
      </section>
    </div>
  );
}
