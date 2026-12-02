import Link from 'next/link';
import { summary } from '@/lib/data';
import { dLong } from '@/lib/format';
import { Logo } from './Logo';

export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-card">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-12 md:grid-cols-12 lg:px-8">
        <div className="md:col-span-5">
          <Logo />
          <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-ink-2">
            Turning food data into smarter decisions. Prediksi harga, peta risiko, dan rekomendasi tindakan untuk ketahanan pangan Indonesia.
          </p>
          <p className="mt-4 text-[12.5px] text-ink-3">
            Alat bantu keputusan, bukan harga resmi. Data harga snapshot {dLong(summary.dataStart)} – {dLong(summary.dataEnd)}; harga terbaru diambil langsung dari Bapanas.
          </p>
        </div>
        <div className="md:col-span-3">
          <h4 className="text-[13px] font-bold uppercase tracking-wider text-ink-3">Fitur</h4>
          <ul className="mt-3 space-y-2 text-[14px] font-medium text-ink-2">
            <li><Link href="/dasbor" className="hover:text-daun-700">Dasbor harga</Link></li>
            <li><Link href="/peta" className="hover:text-daun-700">Peta risiko</Link></li>
            <li><Link href="/prediksi" className="hover:text-daun-700">Prediksi AI</Link></li>
            <li><Link href="/distribusi" className="hover:text-daun-700">Rekomendasi distribusi</Link></li>
            <li><Link href="/simulasi" className="hover:text-daun-700">Simulasi biaya UMKM</Link></li>
            <li><Link href="/asisten" className="hover:text-daun-700">Asisten AI</Link></li>
          </ul>
        </div>
        <div className="md:col-span-4">
          <h4 className="text-[13px] font-bold uppercase tracking-wider text-ink-3">Sumber data</h4>
          <ul className="mt-3 space-y-2 text-[14px] text-ink-2">
            <li>
              <a className="font-medium hover:text-daun-700" href="https://panelharga.badanpangan.go.id" target="_blank" rel="noreferrer">
                Panel Harga Pangan, Badan Pangan Nasional
              </a>
            </li>
            <li>
              <a className="font-medium hover:text-daun-700" href="https://open-meteo.com" target="_blank" rel="noreferrer">
                Open-Meteo (ERA5) — curah hujan, CC BY 4.0
              </a>
            </li>
            <li>
              <Link className="font-medium hover:text-daun-700" href="/metodologi">
                Metodologi & keterbatasan
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
