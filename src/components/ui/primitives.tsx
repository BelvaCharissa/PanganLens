'use client';

import Link from 'next/link';
import type { ComponentProps, KeyboardEvent, ReactNode } from 'react';
import { RISK } from '@/lib/risk';
import type { RiskLevel } from '@/lib/types';
import { pct } from '@/lib/format';
import { IconDown, IconInfo, IconUp } from './icons';

/* ---------- Button ---------- */
type Variant = 'primary' | 'padi' | 'secondary' | 'ghost' | 'onDark';
type Size = 'sm' | 'md' | 'lg';
const SIZE: Record<Size, string> = {
  sm: 'h-10 px-4 text-sm gap-1.5',
  md: 'h-11 px-5 text-[15px] gap-2',
  lg: 'h-13 px-7 text-base gap-2',
};
const VARIANT: Record<Variant, string> = {
  primary: 'grad-padi hover:-translate-y-px hover:brightness-105',
  padi: 'grad-padi hover:brightness-105',
  secondary: 'bg-card text-ink border border-line-strong hover:bg-sunken',
  ghost: 'text-ink-2 hover:bg-daun-100 hover:text-ink',
  onDark: 'bg-white/10 text-white border border-white/20 hover:bg-white/16',
};
export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra = '') {
  return `inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold transition-[background-color,color,filter] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-45 ${SIZE[size]} ${VARIANT[variant]} ${extra}`;
}
export function Button({ variant = 'primary', size = 'md', className = '', ...rest }: ComponentProps<'button'> & { variant?: Variant; size?: Size }) {
  return <button {...rest} className={buttonClass(variant, size, className)} />;
}
export function ButtonLink({ variant = 'primary', size = 'md', className = '', ...rest }: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link {...rest} className={buttonClass(variant, size, className)} />;
}

/* ---------- Card ---------- */
export function Card({ className = '', children, ...rest }: ComponentProps<'section'>) {
  return (
    <section {...rest} className={`rounded-[28px] bg-white p-5 shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5 ${className}`}>
      {children}
    </section>
  );
}
export function CardHead({ title, sub, right }: { title: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="text-[17px] font-extrabold text-ink">{title}</h3>
        {sub && <p className="mt-0.5 text-[14px] leading-snug text-ink-3">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

/* ---------- Roving radio: panah kiri/kanan/atas/bawah memindahkan pilihan, hanya satu tab-stop ---------- */
export function rovingKeys(e: KeyboardEvent<HTMLElement>) {
  const k = e.key;
  if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(k)) return;
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]'));
  const i = items.indexOf(document.activeElement as HTMLElement);
  if (i < 0) return;
  e.preventDefault();
  const n = k === 'Home' ? 0 : k === 'End' ? items.length - 1 : (i + (k === 'ArrowRight' || k === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
  items[n].focus();
  items[n].click();
}

/* ---------- Segmented ---------- */
export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
  size = 'md',
}: {
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  size?: 'sm' | 'md';
}) {
  return (
    <div role="radiogroup" aria-label={label} onKeyDown={rovingKeys} className="inline-flex w-fit rounded-full border border-line bg-sunken p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={`rounded-full font-semibold transition-colors ${size === 'sm' ? 'h-9 px-3.5 text-[13px]' : 'h-10 px-4 text-[14px]'} ${
              on ? 'bg-card text-ink shadow-[0_1px_2px_rgba(16, 38, 26,0.12)]' : 'text-ink-3 hover:text-ink'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Select ---------- */
export function Select({ label, className = '', children, ...rest }: ComponentProps<'select'> & { label: string }) {
  return (
    <label className={`flex min-w-0 flex-col gap-1 ${className}`}>
      <span className="text-[13px] font-semibold text-ink-2">{label}</span>
      <span className="relative">
        <select
          {...rest}
          className="h-11 w-full appearance-none rounded-xl border border-line-strong bg-card pl-3.5 pr-9 text-[14.5px] font-semibold text-ink hover:border-daun-600 focus:border-daun-600"
        >
          {children}
        </select>
        <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-3" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </span>
    </label>
  );
}

/* ---------- Badges ---------- */
export function RiskBadge({ level, score, size = 'md' }: { level: RiskLevel; score?: number; size?: 'sm' | 'md' }) {
  const r = RISK[level];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-bold ${size === 'sm' ? 'h-7 px-2.5 text-[12.5px]' : 'h-8 px-3 text-[13px]'}`}
      style={{ background: r.soft, color: r.ink }}
    >
      <span className="h-2 w-2 rounded-full" style={{ background: r.color }} />
      {r.label}
      {score != null && <span className="num font-semibold opacity-80">· {score}</span>}
    </span>
  );
}

export function Delta({ value, d = 1, invert = false, className = '' }: { value: number | null | undefined; d?: number; invert?: boolean; className?: string }) {
  if (value == null) return <span className="text-ink-3">–</span>;
  const up = value > 0.05;
  const down = value < -0.05;
  // untuk harga pangan, naik = buruk (merah) bagi konsumen
  const bad = invert ? down : up;
  const good = invert ? up : down;
  return (
    <span className={`num inline-flex items-center gap-0.5 font-semibold ${bad ? 'text-high-ink' : good ? 'text-low-ink' : 'text-ink-3'} ${className}`}>
      {up && <IconUp />}
      {down && <IconDown />}
      {pct(value, d)}
    </span>
  );
}

export function Tag({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'daun' | 'padi' | 'chili' }) {
  const t = {
    neutral: 'bg-sunken text-ink-2',
    daun: 'bg-daun-100 text-daun-700',
    padi: 'bg-padi-soft text-padi-deep',
    chili: 'bg-chili-soft text-chili',
  }[tone];
  return <span className={`inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-[11.5px] font-bold ${t}`}>{children}</span>;
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 text-[12.5px] leading-relaxed text-ink-3">
      <IconInfo size={15} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function Stat({ label, value, sub, accent = false }: { label: ReactNode; value: ReactNode; sub?: ReactNode; accent?: boolean }) {
  return (
    <div className={`rounded-2xl border p-4 ${accent ? 'border-transparent bg-daun-900 text-white' : 'border-line bg-card'}`}>
      <div className={`text-[12px] font-semibold ${accent ? 'text-white/70' : 'text-ink-3'}`}>{label}</div>
      <div className="num mt-1 text-[24px] font-extrabold leading-tight tracking-tight">{value}</div>
      {sub && <div className={`mt-1 text-[12.5px] ${accent ? 'text-white/75' : 'text-ink-3'}`}>{sub}</div>}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton rounded-xl ${className}`} />;
}
