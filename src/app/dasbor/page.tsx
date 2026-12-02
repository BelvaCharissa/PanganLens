import type { Metadata } from 'next';
import { readSelection, type SP } from '@/lib/params';
import Dashboard from './Dashboard';

export const metadata: Metadata = { title: 'Dasbor harga pangan' };

export default async function Page({ searchParams }: { searchParams: SP }) {
  const sel = await readSelection(searchParams);
  return <Dashboard initial={sel} />;
}
