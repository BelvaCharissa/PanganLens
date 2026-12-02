import type { Metadata } from 'next';
import { readSelection, type SP } from '@/lib/params';
import RiskMapView from './RiskMapView';

export const metadata: Metadata = { title: 'Peta risiko pangan' };

export default async function Page({ searchParams }: { searchParams: SP }) {
  return <RiskMapView initial={await readSelection(searchParams)} />;
}
