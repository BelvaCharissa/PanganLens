import { PERSONA_LABEL, type ActionItem } from '@/lib/actions';

const URG = {
  segera: { label: 'Segera', cls: 'bg-high-soft text-high-ink' },
  pantau: { label: 'Pantau', cls: 'bg-mid-soft text-mid-ink' },
  rutin: { label: 'Rutin', cls: 'bg-low-soft text-low-ink' },
};

export function ActionList({ items, limit }: { items: ActionItem[]; limit?: number }) {
  const list = limit ? items.slice(0, limit) : items;
  return (
    <ol className="space-y-2.5">
      {list.map((a, i) => (
        <li key={i} className="rounded-2xl border border-line bg-paper/60 p-3.5">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${URG[a.urgency].cls}`}>{URG[a.urgency].label}</span>
            <span className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">{PERSONA_LABEL[a.persona]}</span>
          </div>
          <p className="text-[14px] font-bold leading-snug text-ink">{a.title}</p>
          <p className="mt-0.5 text-[13px] leading-snug text-ink-2">{a.why}</p>
        </li>
      ))}
    </ol>
  );
}
