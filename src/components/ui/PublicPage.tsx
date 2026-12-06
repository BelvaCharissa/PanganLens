import Image from 'next/image';
import type { ReactNode } from 'react';

/**
 * Kerangka halaman publik (Metodologi, Status data): hero ladang berkabut seperti landing,
 * lalu isi di atas latar gradasi hijau dengan kartu putih membulat.
 */
export function PublicPage({ eyebrow, title, sub, children }: { eyebrow: string; title: string; sub: string; children: ReactNode }) {
  return (
    <>
      <section className="relative -mt-[64px] h-[380px] overflow-hidden bg-[#f7f9ee]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/l-ladang.jpg" alt="" className="absolute left-0 top-0 h-[420px] w-full object-cover object-bottom" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(221,241,243,0.94)_0%,rgba(221,241,243,0.6)_40%,rgba(221,241,243,0)_75%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[200px] bg-[linear-gradient(180deg,rgba(247,249,238,0)_0%,rgba(247,249,238,0.35)_50%,#f7f9ee_100%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_62%,rgba(238,246,238,0.55)_0%,rgba(238,246,238,0.3)_50%,rgba(238,246,238,0)_100%)]" />
        <div className="relative z-10 mx-auto flex max-w-[860px] flex-col items-center px-5 pt-[112px] text-center lg:px-8">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-white shadow-[0_10px_30px_rgba(16,35,63,0.2)]">
            <Image src="/brand/mark.png" alt="" width={38} height={38} priority />
          </span>
          <p className="mt-4 text-[14px] font-extrabold text-daun-700">{eyebrow}</p>
          <h1 className="mt-1.5 text-[32px] font-extrabold leading-[1.1] text-[#12301f] sm:text-[44px]">{title}</h1>
          <p className="mx-auto mt-3 max-w-xl text-[16px] font-semibold leading-relaxed text-[#1c3a2a]">{sub}</p>
        </div>
      </section>
      <div className="bg-[linear-gradient(180deg,#f7f9ee_0%,#edf4e6_45%,#d9efc9_100%)] pb-24">
        <div className="mx-auto max-w-[1000px] px-5 pt-4 lg:px-8">{children}</div>
      </div>
    </>
  );
}

/** Kartu bagian bernomor, bentuk sama dengan kartu di landing. */
export function PublicSection({ n, title, children }: { n?: number; title: string; children: ReactNode }) {
  return (
    <section className="mt-6 rounded-[26px] bg-white/85 p-6 shadow-[0_12px_30px_rgba(40,80,40,0.12)] ring-1 ring-white backdrop-blur sm:p-7">
      <div className="mb-4 flex items-center gap-3">
        {n != null && <span className="num grid h-10 w-10 shrink-0 place-items-center rounded-full bg-daun-700 text-[15px] font-extrabold text-white" aria-hidden>{String(n).padStart(2, '0')}</span>}
        <h2 className="text-[20px] font-extrabold text-[#12301f]">{title}</h2>
      </div>
      {children}
    </section>
  );
}
