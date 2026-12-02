/* Sparkline SVG ringan (tanpa pustaka) untuk kartu komoditas. */
export function Spark({ values, width = 120, height = 36, color = '#13753a' }: { values: (number | null)[]; width?: number; height?: number; color?: string }) {
  const v = values.filter((x): x is number => x != null);
  if (v.length < 2) return <svg width={width} height={height} aria-hidden />;
  const min = Math.min(...v);
  const max = Math.max(...v);
  const span = max - min || 1;
  const pts: string[] = [];
  values.forEach((x, i) => {
    if (x == null) return;
    const px = (i / (values.length - 1)) * (width - 4) + 2;
    const py = height - 3 - ((x - min) / span) * (height - 6);
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  });
  const lastPt = pts[pts.length - 1].split(',');
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden>
      <polyline points={`2,${height} ${pts.join(' ')} ${width - 2},${height}`} fill={color} opacity="0.08" stroke="none" />
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lastPt[0]} cy={lastPt[1]} r="2.6" fill={color} />
    </svg>
  );
}
