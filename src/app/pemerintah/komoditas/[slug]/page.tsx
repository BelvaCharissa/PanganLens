import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LAPAK_COMMODITIES } from '@/lib/wilayah';
import KomoditasView from './KomoditasView';

export const metadata: Metadata = { title: 'Penjualan Komoditas' };

export function generateStaticParams() {
  return LAPAK_COMMODITIES.map((c) => ({ slug: c.slug }));
}

export default async function Page(props: PageProps<'/pemerintah/komoditas/[slug]'>) {
  const { slug } = await props.params;
  if (!LAPAK_COMMODITIES.some((c) => c.slug === slug)) notFound();
  return <KomoditasView slug={slug} />;
}
