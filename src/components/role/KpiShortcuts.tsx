import Link from 'next/link';
import { ArtIcon, type ArtIconName } from '@/components/ui/ArtIcon';
import { IconArrowRight } from '@/components/ui/icons';

export interface Kpi {
  href: string;
  label: string;
  value: string;
  hint: string;
  icon: ArtIconName;
  bg?: string;
}

/** Pintasan bernilai: kartu angka penting yang langsung membawa ke bagian terkait. */
export function KpiShortcuts({ items, tour = 'kpi' }: { items: Kpi[]; tour?: string }) {
  return (
    <ul data-tour={tour} className={`grid gap-3 sm:grid-cols-2 ${items.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
      {items.map((k) => (
        <li key={k.label}>
          <Link href={k.href} className={`lift group flex h-full items-center gap-3 rounded-[24px] p-4 shadow-[0_10px_26px_rgba(16,35,63,0.09)] ring-1 ring-black/5 ${k.bg ?? 'bg-white'}`}>
            <ArtIcon name={k.icon} size={48} />
            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] font-semibold text-ink-2">{k.label}</span>
              <span className="num block text-[22px] font-extrabold leading-tight text-ink">{k.value}</span>
              <span className="block truncate text-[13px] text-ink-2">{k.hint}</span>
            </span>
            <IconArrowRight size={16} className="shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
