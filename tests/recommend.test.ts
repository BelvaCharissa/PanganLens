import { describe, expect, it } from 'vitest';
import { decide, pickForecast, type PickedForecast } from '@/lib/recommend';
import type { ForecastPoint } from '@/lib/types';

const fc = (mid: number, lo: number, hi: number): ForecastPoint[] => Array.from({ length: 14 }, () => [mid, lo, hi] as ForecastPoint);
const metrics = (model: number, naive: number, n = 700) => ({ '7': { mape_model: model, mape_naive: naive, n } });

describe('pickForecast', () => {
  it('memakai model bila MAPE-nya lebih kecil dari baseline', () => {
    const r = pickForecast(100, fc(104, 100, 108), metrics(2, 3), 7)!;
    expect(r.source).toBe('model');
    expect(r.mid).toBe(104);
    expect(r.lo80).toBe(100);
  });
  it('otomatis mengganti ke baseline berlabel bila model kalah', () => {
    const r = pickForecast(100, fc(104, 100, 108), metrics(3, 2), 7)!;
    expect(r.source).toBe('baseline');
    expect(r.mid).toBe(100);
    expect(r.changePct).toBe(0);
  });
  it('interval 95% lebih lebar dari 80%', () => {
    const r = pickForecast(100, fc(100, 96, 104), metrics(1, 2), 7)!;
    expect(r.hi95 - r.lo95).toBeGreaterThan(r.hi80 - r.lo80);
    expect(r.hi95 - r.lo95).toBeCloseTo((r.hi80 - r.lo80) * (1.96 / 1.2816), 5);
  });
  it('menandai keyakinan rendah bila interval lebar', () => {
    expect(pickForecast(100, fc(100, 70, 130), metrics(1, 2), 7)!.confidence).toBe('rendah');
    expect(pickForecast(100, fc(100, 97, 103), metrics(1, 2), 7)!.confidence).toBe('normal');
  });
  it('menandai keyakinan rendah bila data uji sedikit', () => {
    expect(pickForecast(100, fc(100, 97, 103), metrics(1, 2, 50), 7)!.confidence).toBe('rendah');
  });
  it('mengembalikan null bila tidak ada backtest', () => {
    expect(pickForecast(100, fc(100, 97, 103), {}, 7)).toBeNull();
  });
});

const f = (over: Partial<PickedForecast>): PickedForecast => ({
  horizon: 7, base: 100, mid: 100, lo80: 95, hi80: 105, lo95: 92, hi95: 108, source: 'model', mapeModel: 1, mapeBaseline: 2, confidence: 'normal', changePct: 0, ...over,
});

describe('decide', () => {
  it('petani: tahan bila batas bawah 80% di atas harga sekarang', () => {
    expect(decide('petani', f({ lo80: 104, mid: 110, hi80: 116, changePct: 10 }), 'Cabai').action).toBe('Tahan dulu, jangan buru-buru jual');
  });
  it('petani: jual lebih awal bila batas atas 80% di bawah harga sekarang', () => {
    expect(decide('petani', f({ lo80: 84, mid: 90, hi80: 96, changePct: -10 }), 'Cabai').action).toBe('Jual sekarang');
  });
  it('usaha: beli sekarang bila naik lebih dari 10%, tunggu bila turun lebih dari 10%', () => {
    expect(decide('usaha', f({ changePct: 11 }), 'Cabai').action).toBe('Beli stok sekarang');
    expect(decide('usaha', f({ changePct: -11 }), 'Cabai').action).toBe('Tunda beli, harga akan turun');
    expect(decide('usaha', f({ changePct: 4 }), 'Cabai').action).toBe('Beli seperlunya');
  });
  it('pemerintah: waspada lonjakan bila melewati ambang', () => {
    expect(decide('pemerintah', f({ changePct: 12 }), 'Cabai').action).toBe('Waspada lonjakan');
    expect(decide('pemerintah', f({ changePct: 3 }), 'Cabai').action).toBe('Pantau');
  });
  it('semua peran: keyakinan rendah tanpa saran tegas', () => {
    for (const r of ['petani', 'usaha', 'pemerintah'] as const) {
      const d = decide(r, f({ confidence: 'rendah', changePct: 30 }), 'Cabai');
      expect(d.confidence).toBe('rendah');
      expect(d.action).toBe('Belum bisa disarankan');
    }
  });
});
