import type { Metadata } from 'next';
import { readSelection, type SP } from '@/lib/params';
import ForecastView from './ForecastView';

export const metadata: Metadata = { title: 'Prediksi harga AI' };

export default async function Page({ searchParams }: { searchParams: SP }) {
  return <ForecastView initial={await readSelection(searchParams)} />;
}
