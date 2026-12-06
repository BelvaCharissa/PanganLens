'use client';

import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useSession } from '@/components/session/useSession';
import { IconInfo } from '@/components/ui/icons';
import { Button, Segmented } from '@/components/ui/primitives';
import { db, hashPassword, type LocalUser } from '@/lib/store';
import { ROLE_HOME } from '@/lib/session';
import { DEMO_COMMODITIES, KECAMATAN } from '@/lib/wilayah';

export default function RegisterView() {
  const router = useRouter();
  const { post } = useSession();
  const [role, setRole] = useState<'petani' | 'usaha'>('petani');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [kecamatan, setKecamatan] = useState('Indramayu');
  const [komoditas, setKomoditas] = useState<string[]>(['beras-medium']);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const toggle = (slug: string) => setKomoditas((k) => (k.includes(slug) ? k.filter((x) => x !== slug) : [...k, slug]));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    const mail = email.trim().toLowerCase();
    if (password.length < 6) return setErr('Sandi minimal 6 karakter.');
    if (!komoditas.length) return setErr('Pilih minimal satu komoditas.');
    if (db.findUser(mail) || mail.endsWith('@pangansense.id')) return setErr('Email ini sudah terdaftar.');
    setBusy(true);
    try {
      const salt = crypto.randomUUID();
      const user: LocalUser = { id: crypto.randomUUID(), email: mail, name: name.trim(), role, kecamatan, komoditas, salt, hash: await hashPassword(password, salt), createdAt: Date.now() };
      db.addUser(user);
      await post({ mode: 'local', role, name: user.name });
      router.push(ROLE_HOME[role]);
      router.refresh();
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const input = 'h-11 rounded-xl border border-line-strong bg-card px-3.5 text-[15px] focus:border-daun-600';
  return (
    <div className="min-h-dvh bg-[url('/art/hero.jpg')] bg-cover bg-bottom px-5 py-10 lg:py-14">
      <Link href="/" className="mx-auto mb-5 block max-w-[760px]"><Logo dark size={34} /></Link>
      <div className="mx-auto max-w-[760px] rounded-[28px] bg-white p-6 shadow-[0_24px_60px_rgba(8,40,90,0.3)] sm:p-8">
        <p className="text-[12.5px] font-bold uppercase tracking-[0.14em] text-daun-600">Daftar</p>
        <h1 className="mt-1.5 text-[28px] font-extrabold leading-tight text-ink">Buat akun Petani atau Pelaku Usaha</h1>
        <form onSubmit={submit} className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <span className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">Saya adalah</span>
            <Segmented label="Peran" value={role} onChange={setRole} options={[{ value: 'petani', label: 'Petani' }, { value: 'usaha', label: 'Pelaku Usaha' }]} />
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-semibold text-ink-2">{role === 'petani' ? 'Nama petani / kelompok tani' : 'Nama usaha'}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={60} className={input} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-semibold text-ink-2">Kecamatan</span>
            <select value={kecamatan} onChange={(e) => setKecamatan(e.target.value)} className={input}>
              {KECAMATAN.map((k) => (
                <option key={k.id}>{k.name}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-semibold text-ink-2">Email</span>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required autoComplete="email" className={input} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-semibold text-ink-2">Sandi</span>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required minLength={6} autoComplete="new-password" className={input} />
          </label>
          <fieldset className="sm:col-span-2">
            <legend className="mb-1.5 text-[12.5px] font-semibold text-ink-2">{role === 'petani' ? 'Komoditas yang ditanam atau diternak' : 'Komoditas yang dibutuhkan'}</legend>
            <div className="flex flex-wrap gap-2">
              {DEMO_COMMODITIES.filter((c) => role === 'usaha' || c.lapak).map((c) => {
                const on = komoditas.includes(c.slug);
                return (
                  <button type="button" key={c.slug} onClick={() => toggle(c.slug)} aria-pressed={on} className={`h-10 rounded-full border px-4 text-[13.5px] font-semibold transition-colors ${on ? 'border-daun-700 bg-daun-700 text-white' : 'border-line-strong bg-card text-ink-2 hover:border-daun-600'}`}>
                    {c.short}
                  </button>
                );
              })}
            </div>
          </fieldset>
          {err && (
            <p role="alert" className="rounded-xl bg-high-soft px-3.5 py-2.5 text-[13.5px] font-semibold text-high-ink sm:col-span-2">
              {err}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <Button type="submit" disabled={busy}>
              {busy ? 'Membuat akun…' : 'Daftar dan masuk'}
            </Button>
            <span className="text-[13.5px] text-ink-3">
              Sudah punya akun?{' '}
              <Link href="/masuk" className="font-bold text-daun-700 hover:underline">
                Masuk
              </Link>
            </span>
          </div>
        </form>
        <p className="mt-6 flex items-start gap-2 text-[12.5px] leading-relaxed text-ink-3">
          <IconInfo size={15} className="mt-0.5 shrink-0" />
          <span>Akun Pemerintah dibuat admin dan tidak bisa didaftarkan sendiri. Pada versi demo ini, akun yang kamu buat disimpan di perangkat ini; sandi disimpan dalam bentuk hash.</span>
        </p>
      </div>
    </div>
  );
}
