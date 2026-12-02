import type { Metadata } from 'next';
import { readSelection, type SP } from '@/lib/params';
import BasketView from './BasketView';

export const metadata: Metadata = { title: 'Simulasi biaya bahan baku UMKM' };

export default async function Page({ searchParams }: { searchParams: SP }) {
  return <BasketView initial={await readSelection(searchParams)} />;
}
