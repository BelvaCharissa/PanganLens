import Link from 'next/link';
import { Logo } from './Logo';

export default function SiteFooter() {
  return (
    <footer className="bg-[#e7ebd9]">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 py-8 lg:px-8">
        <Logo />
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-[14px] font-medium text-ink-2" aria-label="Tautan kaki">
          <Link href="/metodologi" className="hover:text-daun-700">Metodologi</Link>
          <Link href="/status" className="hover:text-daun-700">Status data</Link>
          <a href="https://panelharga.badanpangan.go.id" target="_blank" rel="noreferrer" className="hover:text-daun-700">Sumber: Bapanas</a>
        </nav>
        <p className="w-full text-[12.5px] text-ink-3">Alat bantu keputusan, bukan harga resmi. Data contoh berlabel simulasi.</p>
      </div>
    </footer>
  );
}
