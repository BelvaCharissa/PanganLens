import type { FactorKey, RiskLevel } from './types';

export const RISK: Record<RiskLevel, { label: string; color: string; soft: string; ink: string }> = {
  rendah: { label: 'Rendah', color: '#0f9488', soft: '#dff3f0', ink: '#0b6b63' },
  sedang: { label: 'Sedang', color: '#e39b0b', soft: '#fcf1d6', ink: '#87570a' },
  tinggi: { label: 'Tinggi', color: '#d7402b', soft: '#fbe4df', ink: '#a3291a' },
};

export const FACTORS: Record<FactorKey, { label: string; weight: number; hint: string }> = {
  forecast: { label: 'Prediksi kenaikan 7 hari', weight: 0.3, hint: '0% → 0, ≥15% → penuh' },
  hap: { label: 'Di atas harga acuan (HAP)', weight: 0.25, hint: '0% → 0, ≥40% di atas batas atas → penuh' },
  momentum: { label: 'Kenaikan 14 hari terakhir', weight: 0.15, hint: '0% → 0, ≥20% → penuh' },
  volatility: { label: 'Gejolak harga 30 hari', weight: 0.15, hint: 'CV ≤2% → 0, ≥12% → penuh' },
  disparity: { label: 'Lebih mahal dari median nasional', weight: 0.15, hint: '0% → 0, ≥50% → penuh' },
};

export const levelOf = (score: number): RiskLevel => (score >= 60 ? 'tinggi' : score >= 35 ? 'sedang' : 'rendah');
