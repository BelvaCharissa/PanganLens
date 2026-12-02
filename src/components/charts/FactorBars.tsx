import { FACTORS } from '@/lib/risk';
import type { FactorKey } from '@/lib/types';

/** Kontribusi tiap faktor ke skor risiko (poin dari 100). */
export function FactorBars({ factors }: { factors: Record<FactorKey, number> }) {
  const keys = (Object.keys(FACTORS) as FactorKey[]).sort((a, b) => factors[b] * FACTORS[b].weight - factors[a] * FACTORS[a].weight);
  return (
    <ul className="space-y-3">
      {keys.map((k) => {
        const pts = factors[k] * FACTORS[k].weight * 100;
        const max = FACTORS[k].weight * 100;
        return (
          <li key={k}>
            <div className="mb-1 flex items-baseline justify-between gap-2 text-[13px]">
              <span className="font-semibold text-ink-2">{FACTORS[k].label}</span>
              <span className="num text-ink-3">
                <b className="text-ink">{pts.toFixed(0)}</b> / {max}
              </span>
            </div>
            <div className="relative h-2 overflow-hidden rounded-full bg-sunken" title={FACTORS[k].hint}>
              <div className="absolute inset-y-0 left-0 rounded-full bg-sunken" style={{ width: '100%' }} />
              <div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ width: `${(pts / max) * 100}%`, background: factors[k] > 0.66 ? '#d7402b' : factors[k] > 0.33 ? '#e39b0b' : '#0f9488' }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function ScoreRing({ score, color, size = 92 }: { score: number; color: string; size?: number }) {
  const r = (size - 12) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Skor risiko ${score} dari 100`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(16, 38, 26,0.08)" strokeWidth="9" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray={`${(score / 100) * c} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" className="num" style={{ fontSize: size * 0.3, fontWeight: 800, fill: '#10261a' }}>
        {score}
      </text>
    </svg>
  );
}
