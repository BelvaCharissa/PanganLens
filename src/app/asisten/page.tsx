import type { Metadata } from 'next';
import { readSelection, type SP } from '@/lib/params';
import Assistant from './Assistant';

export const metadata: Metadata = { title: 'Asisten keputusan AI' };

export default async function Page({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const sel = await readSelection(searchParams);
  return <Assistant initial={sel} hasContext={typeof sp.c === 'string' || typeof sp.p === 'string'} />;
}
