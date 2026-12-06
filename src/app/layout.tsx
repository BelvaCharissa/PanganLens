import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { Suspense } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import AppShell from '@/components/ui/AppShell';
import './globals.css';

// Satu keluarga huruf untuk semua teks (Plus Jakarta Sans, Tokotype); angka memakai tabular-nums.
const jakarta = Plus_Jakarta_Sans({ variable: '--font-jakarta', subsets: ['latin'], display: 'swap' });


export const metadata: Metadata = {
  title: {
    default: 'PanganLens — AI-Powered Food Security Intelligence',
    template: '%s · PanganLens',
  },
  description:
    'Prediksi harga, peta lapak panen, dan skor ketahanan pangan untuk Petani, Pelaku Usaha, dan Pemerintah di Indramayu.',
};

export const viewport: Viewport = { themeColor: '#1c93ea' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Suspense fallback={null}>
          <AppShell>{children}</AppShell>
        </Suspense>
      </body>
    </html>
  );
}
