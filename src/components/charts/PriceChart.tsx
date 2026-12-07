'use client';

import { Area, CartesianGrid, ComposedChart, Line, ReferenceArea, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { CommodityDetail } from '@/lib/types';
import { addDays, dShort, rp, rpShort } from '@/lib/format';

interface Row {
  date: string;
  actual?: number | null;
  national?: number | null;
  producer?: number | null;
  forecast?: number | null;
  band?: [number, number] | null;
}

export function PriceChart({
  detail,
  provinceId,
  days = 90,
  forecast = true,
  producer = false,
  national = true,
  height = 320,
  livePoint,
  showAnomalies = false,
}: {
  detail: CommodityDetail;
  provinceId: number;
  days?: number;
  forecast?: boolean;
  producer?: boolean;
  national?: boolean;
  height?: number;
  livePoint?: { date: string; price: number } | null;
  showAnomalies?: boolean;
}) {
  const s = detail.provinces[String(provinceId)];
  if (!s) return <div className="grid h-40 place-items-center text-sm text-ink-3">Data provinsi ini belum cukup untuk komoditas tersebut.</div>;
  const n = detail.dates.length;
  const start = Math.max(0, n - days);
  const rows: Row[] = [];
  for (let i = start; i < n; i++) {
    rows.push({
      date: detail.dates[i],
      actual: s.prices[i],
      national: national ? detail.national[i] : null,
      producer: producer && s.producer ? s.producer[i] : null,
    });
  }
  const last = detail.dates[n - 1];
  if (forecast && s.forecast) {
    rows[rows.length - 1].forecast = s.prices[n - 1];
    rows[rows.length - 1].band = s.prices[n - 1] != null ? [s.prices[n - 1]!, s.prices[n - 1]!] : null;
    s.forecast.forEach(([mid, lo, hi], h) => {
      rows.push({ date: addDays(last, h + 1), forecast: mid, band: [lo, hi], national: national && detail.nationalForecast ? null : null });
    });
  }
  const anomalyDates = showAnomalies ? s.anomalies.filter((i) => i >= start).map((i) => ({ date: detail.dates[i], v: s.prices[i] })) : [];
  const tickEvery = Math.max(1, Math.round(rows.length / 7));

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={rows} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
          <CartesianGrid stroke="rgba(16, 38, 26,0.08)" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={dShort}
            interval={tickEvery}
            tick={{ fontSize: 11.5, fill: '#63766a' }}
            axisLine={{ stroke: 'rgba(16, 38, 26,0.2)' }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => `${(Number(v) / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} rb`}
            width={54}
            tick={{ fontSize: 11.5, fill: '#63766a' }}
            axisLine={false}
            tickLine={false}
            domain={['auto', 'auto']}
          />
          {forecast && s.forecast && <ReferenceArea x1={last} x2={rows[rows.length - 1].date} fill="#e2562e" fillOpacity={0.04} />}
          {detail.hap.hi && <ReferenceLine y={detail.hap.hi} stroke="#a76f00" strokeDasharray="5 4" label={{ value: `Batas harga pemerintah (HAP) ${rpShort(detail.hap.hi)}`, position: 'insideBottomRight', fontSize: 11, fill: '#87570a' }} />}
          <Tooltip
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              const r = payload[0].payload as Row;
              return (
                <div className="rounded-xl bg-white ring-1 ring-black/5 shadow-[0_8px_22px_rgba(16,35,63,0.08)] px-3 py-2 text-[12.5px] shadow-[var(--shadow-float)]">
                  <div className="mb-1 font-bold text-ink">{dShort(String(label))}{r.forecast != null && r.actual == null ? ' · perkiraan' : ''}</div>
                  {r.actual != null && <Item color="#13753a" label="Harga Jawa Barat" v={rp(r.actual)} />}
                  {r.national != null && <Item color="#9aa59c" label="Rata-rata nasional" v={rp(r.national)} />}
                  {r.producer != null && <Item color="#a76f00" label="Produsen" v={rp(r.producer)} />}
                  {r.forecast != null && r.actual == null && <Item color="#e2562e" label="Perkiraan" v={rp(r.forecast)} />}
                  {r.band && r.actual == null && <div className="mt-0.5 text-ink-3">Kemungkinan: {rp(r.band[0])} – {rp(r.band[1])}</div>}
                </div>
              );
            }}
          />
          {forecast && <Area dataKey="band" stroke="none" fill="#e2562e" fillOpacity={0.14} isAnimationActive={false} connectNulls />}
          {national && <Line dataKey="national" stroke="#9aa59c" strokeWidth={1.6} strokeDasharray="4 3" dot={false} isAnimationActive={false} connectNulls />}
          {producer && <Line dataKey="producer" stroke="#a76f00" strokeWidth={2} dot={false} isAnimationActive={false} connectNulls />}
          <Line dataKey="actual" stroke="#13753a" strokeWidth={2.4} dot={false} isAnimationActive={false} connectNulls />
          {forecast && <Line dataKey="forecast" stroke="#e2562e" strokeWidth={2.4} strokeDasharray="6 4" dot={false} isAnimationActive={false} connectNulls />}
          {anomalyDates.map((a) => (a.v ? <ReferenceDot key={a.date} x={a.date} y={a.v} r={5} fill="#fff" stroke="#e2562e" strokeWidth={2.2} /> : null))}
          {livePoint && <ReferenceDot x={livePoint.date} y={livePoint.price} r={5} fill="#0f9488" stroke="#fff" strokeWidth={2} />}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

function Item({ color, label, v }: { color: string; label: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="inline-flex items-center gap-1.5 text-ink-2">
        <span className="h-2 w-2 rounded-full" style={{ background: color }} />
        {label}
      </span>
      <span className="num font-semibold text-ink">{v}</span>
    </div>
  );
}

export function ChartLegend({ items }: { items: { color: string; label: string; dashed?: boolean; band?: boolean }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-ink-2">
      {items.map((i) => (
        <span key={i.label} className="inline-flex items-center gap-1.5">
          {i.band ? (
            <span className="h-3 w-5 rounded-sm" style={{ background: i.color, opacity: 0.2 }} />
          ) : (
            <svg width="20" height="8" aria-hidden>
              <line x1="0" y1="4" x2="20" y2="4" stroke={i.color} strokeWidth="2.4" strokeDasharray={i.dashed ? '5 3' : undefined} />
            </svg>
          )}
          {i.label}
        </span>
      ))}
    </div>
  );
}
