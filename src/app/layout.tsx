import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { Suspense } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import SiteHeader from '@/components/ui/SiteHeader';
import SiteFooter from '@/components/ui/SiteFooter';
import './globals.css';

// Satu keluarga huruf untuk semua teks (Plus Jakarta Sans, Tokotype); angka memakai tabular-nums.
const jakarta = Plus_Jakarta_Sans({ variable: '--font-jakarta', subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = {
  title: {
    default: 'PanganLens — AI-Powered Food Security Intelligence',
    template: '%s · PanganLens',
  },
  description:
    'Prediksi harga pangan 7–14 hari, peta risiko 38 provinsi, rekomendasi pemasok, dan asisten AI berbasis data harian Panel Harga Pangan Bapanas.',
};

export const viewport: Viewport = { themeColor: '#0a3d22' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Suspense fallback={<div className="h-16 border-b border-line" />}>
          <SiteHeader />
        </Suspense>
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
