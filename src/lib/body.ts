import type { Settings } from '../db/types';

/**
 * Tahmini vücut yağ oranı — RFM (Relative Fat Mass, Woolcott & Bergman 2018).
 * Yalnızca boy ve bel çevresi gerekir; DXA ölçümlerine karşı doğrulanmış, ±%3–4 hata payı.
 *   Erkek: 64 − 20 × (boy / bel)   ·   Kadın: 76 − 20 × (boy / bel)
 */
export function estimateBodyFat(settings: Settings, waistCm: number | null | undefined): number | null {
  const h = settings.heightCm;
  if (!h || !waistCm || !settings.sex) return null;
  const v = (settings.sex === 'female' ? 76 : 64) - 20 * (h / waistCm);
  return Number.isFinite(v) && v > 2 && v < 70 ? Math.round(v * 10) / 10 : null;
}

export function bodyFatReady(settings: Settings) {
  return !!settings.heightCm && !!settings.sex;
}

/** Kaba sınıflandırma (ACE tablosu) */
export function bodyFatLabel(settings: Settings, pct: number): string {
  const f = settings.sex === 'female';
  if (pct < (f ? 14 : 6)) return 'çok düşük';
  if (pct < (f ? 21 : 14)) return 'atletik';
  if (pct < (f ? 25 : 18)) return 'fit';
  if (pct < (f ? 32 : 25)) return 'ortalama';
  return 'yüksek';
}
