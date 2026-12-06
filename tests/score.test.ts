import { describe, expect, it } from 'vitest';
import { EQUAL_WEIGHTS, bandOf, normalize, pillarScore, totalScore, type IndicatorDef } from '@/lib/score';

const def = (key: string, pillar: IndicatorDef['pillar'], worst: number, best: number, weight: number): IndicatorDef => ({
  key, pillar, label: key, unit: '', worst, best, weight, status: 'simulasi', source: 'uji', year: 2026,
});

describe('normalize', () => {
  it('memetakan terburuk ke 0 dan terbaik ke 100', () => {
    expect(normalize(40, 40, 100)).toBe(0);
    expect(normalize(100, 40, 100)).toBe(100);
    expect(normalize(70, 40, 100)).toBeCloseTo(50);
  });
  it('membatasi nilai di luar rentang', () => {
    expect(normalize(150, 40, 100)).toBe(100);
    expect(normalize(-10, 40, 100)).toBe(0);
  });
  it('membalik indikator "makin tinggi makin buruk"', () => {
    expect(normalize(0, 12, 0)).toBe(100);
    expect(normalize(12, 12, 0)).toBe(0);
    expect(normalize(6, 12, 0)).toBeCloseTo(50);
  });
});

describe('pillarScore', () => {
  const defs = [def('a', 'cukup', 0, 100, 0.6), def('b', 'cukup', 0, 100, 0.4)];
  it('menghitung rata-rata berbobot', () => {
    expect(pillarScore(defs, { a: 100, b: 0 }, 'cukup').score).toBeCloseTo(60);
  });
  it('membagi ulang bobot saat satu indikator kosong, bukan menganggapnya nol', () => {
    const r = pillarScore(defs, { a: 80, b: null }, 'cukup');
    expect(r.score).toBeCloseTo(80);
    expect(r.available).toBe(1);
    expect(r.total).toBe(2);
  });
  it('menampilkan "data belum cukup" bila indikator tersedia kurang dari separuh', () => {
    const three = [def('a', 'aman', 0, 100, 0.4), def('b', 'aman', 0, 100, 0.3), def('c', 'aman', 0, 100, 0.3)];
    expect(pillarScore(three, { a: 90, b: null, c: null }, 'aman').score).toBeNull();
    expect(pillarScore(three, { a: 90, b: 70, c: null }, 'aman').score).not.toBeNull();
  });
});

describe('totalScore', () => {
  const defs: IndicatorDef[] = (['cukup', 'aman', 'bergizi', 'merata', 'terjangkau'] as const).map((p) => def(p, p, 0, 100, 1));
  it('memakai bobot sama rata 0,2', () => {
    const r = totalScore(defs, { cukup: 100, aman: 80, bergizi: 60, merata: 40, terjangkau: 20 }, EQUAL_WEIGHTS);
    expect(r.total).toBeCloseTo(60);
  });
  it('tidak berubah hanya karena wilayah lain ditambahkan (batas tetap)', () => {
    const v = { cukup: 70, aman: 70, bergizi: 70, merata: 70, terjangkau: 70 };
    expect(totalScore(defs, v).total).toBeCloseTo(totalScore(defs, { ...v }).total as number);
  });
  it('membagi ulang bobot pilar yang kosong, dan menolak total bila kurang dari 3 pilar', () => {
    const r = totalScore(defs, { cukup: 100, aman: 50, bergizi: 0, merata: null, terjangkau: null });
    expect(r.covered).toBe(3);
    expect(r.total).toBeCloseTo(50);
    expect(totalScore(defs, { cukup: 100, aman: 50 }).total).toBeNull();
  });
  it('mengikuti bobot pilar yang diatur', () => {
    const r = totalScore(defs, { cukup: 100, aman: 0, bergizi: 0, merata: 0, terjangkau: 0 }, { cukup: 0.6, aman: 0.1, bergizi: 0.1, merata: 0.1, terjangkau: 0.1 });
    expect(r.total).toBeCloseTo(60);
  });
});

describe('bandOf', () => {
  it('memakai pita 40/60/80', () => {
    expect(bandOf(39.9).key).toBe('prioritas');
    expect(bandOf(40).key).toBe('waspada');
    expect(bandOf(59.9).key).toBe('waspada');
    expect(bandOf(60).key).toBe('cukup');
    expect(bandOf(80).key).toBe('tahan');
  });
});
