import type { Settings } from '../db/types';

/**
 * Tahmini vücut yağ oranı.
 * - Boyun ölçüsü girildiyse (erkek): ABD Donanması formülü — bel, boyun, boy (±%3).
 * - Aksi halde RFM (Woolcott & Bergman 2018) — boy ve bel (±%3–4).
 *     Erkek: 64 − 20 × (boy / bel)   ·   Kadın: 76 − 20 × (boy / bel)
 */
export function estimateBodyFat(settings: Settings, waistCm: number | null | undefined): number | null {
  const h = settings.heightCm;
  if (!h || !waistCm || !settings.sex) return null;
  let v: number;
  if (bodyFatMethod(settings) === 'navy') {
    const diff = waistCm - settings.neckCm!;
    if (diff <= 0) return null;
    v = 495 / (1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(h)) - 450;
  } else {
    v = (settings.sex === 'female' ? 76 : 64) - 20 * (h / waistCm);
  }
  return Number.isFinite(v) && v > 2 && v < 70 ? Math.round(v * 10) / 10 : null;
}

/** Donanma formülü kadınlarda kalça da istediği için yalnızca erkekte kullanılır */
export function bodyFatMethod(settings: Settings): 'navy' | 'rfm' {
  return settings.sex === 'male' && settings.neckCm ? 'navy' : 'rfm';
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
