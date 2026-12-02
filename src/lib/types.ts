export type RiskLevel = 'rendah' | 'sedang' | 'tinggi';
export type FactorKey = 'forecast' | 'hap' | 'momentum' | 'volatility' | 'disparity';

export interface Province {
  id: number;
  name: string;
  code: string;
  lat: number;
  lon: number;
  island: string;
}

export interface Hap {
  lo: number | null;
  hi: number | null;
  text: string | null;
}

export interface CommoditySummary {
  id: number;
  slug: string;
  name: string;
  hap: Hap;
  national: number;
  nationalD7: number;
  nationalD30: number;
  nationalF7: number | null;
  spark: (number | null)[];
  mape7: number | null;
  mapeNaive7: number | null;
  provinceCount: number;
  high: number;
  medium: number;
  hasProducer: boolean;
}

export interface RiskRow {
  c: string;
  p: number;
  score: number;
  level: RiskLevel;
  last: number;
  d7: number;
  f7: number;
  vsHap: number | null;
  disp: number;
}

export interface Summary {
  generatedAt: string;
  dataStart: string;
  dataEnd: string;
  days: number;
  source: string;
  commodities: CommoditySummary[];
  provinces: Province[];
  risk: RiskRow[];
  rows: number;
}

/** [tengah, bawah, atas] per horizon 1..14 */
export type ForecastPoint = [number, number, number];

export interface ProvinceSeries {
  prices: (number | null)[];
  observed: boolean[];
  forecast: ForecastPoint[] | null;
  producer: (number | null)[] | null;
  kpi: {
    last: number;
    d7: number;
    d14: number;
    d30: number;
    cv30: number;
    vsHap: number | null;
    disp: number;
    f7: number;
    f14: number | null;
    coverage: number;
  };
  risk: { score: number; level: RiskLevel; factors: Record<FactorKey, number> };
  rain: { mm30: number | null; mean30: number | null; extreme: boolean };
  anomalies: number[];
}

export interface CommodityDetail {
  id: number;
  slug: string;
  name: string;
  unit: string;
  hap: Hap;
  dates: string[];
  national: (number | null)[];
  nationalForecast: number[] | null;
  metrics: Record<string, { mape_model: number; mape_naive: number; n: number }>;
  producerName: string | null;
  provinces: Record<string, ProvinceSeries>;
}

export interface LivePrice {
  date: string;
  national: number | null;
  status: string | null;
  provinces: Record<string, number>;
  fetchedAt: string;
  ok: boolean;
}
