import type { Metadata } from 'next';
import { readSelection, type SP } from '@/lib/params';
import DistributionView from './DistributionView';

export const metadata: Metadata = { title: 'Rekomendasi distribusi' };

export default async function Page({ searchParams }: { searchParams: SP }) {
  return <DistributionView initial={await readSelection(searchParams)} />;
}
