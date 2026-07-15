import type { AqiBand, SeasonKey } from './types';
import { BAND_COLORS } from './constants';

/* ---------- AQI Band classification ---------- */

const BAND_THRESHOLDS: [number, string][] = [
  [50,   'Good'],
  [100,  'Satisfactory'],
  [200,  'Moderate'],
  [300,  'Poor'],
  [400,  'Very Poor'],
  [Infinity, 'Severe'],
];

/**
 * Get the AQI band for a given AQI value.
 * CPCB bands: Good 0–50, Satisfactory 51–100, Moderate 101–200,
 * Poor 201–300, Very Poor 301–400, Severe 401+.
 */
export function getAqiBand(aqi: number): AqiBand {
  for (const [threshold, name] of BAND_THRESHOLDS) {
    if (aqi <= threshold) {
      return { name, colorVar: BAND_COLORS[name as keyof typeof BAND_COLORS] };
    }
  }
  return { name: 'Severe', colorVar: BAND_COLORS['Severe'] };
}

/**
 * Get the CSS color variable value from computed style.
 * Call this inside a component to resolve the current theme's color.
 */
export function resolveColor(colorVar: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(colorVar).trim();
}

/* ---------- Season mapping ---------- */

/**
 * Map a month number (1–12) to a season.
 * Winter = Dec(12), Jan(1), Feb(2)
 * Summer = Mar(3), Apr(4), May(5)
 * Monsoon = Jun(6), Jul(7), Aug(8), Sep(9)
 * Post-Monsoon = Oct(10), Nov(11)
 */
export function getSeason(month: number): SeasonKey {
  if (month === 12 || month <= 2) return 'Winter';
  if (month <= 5) return 'Summer';
  if (month <= 9) return 'Monsoon';
  return 'Post-Monsoon';
}

/* ---------- Aggregation helpers ---------- */

export function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((s, v) => s + v, 0) / values.length;
}

/**
 * Pearson correlation coefficient between two arrays.
 */
export function pearsonCorrelation(xs: number[], ys: number[]): number {
  const n = xs.length;
  if (n === 0) return 0;
  const mx = xs.reduce((s, v) => s + v, 0) / n;
  const my = ys.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sx2 = 0, sy2 = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sx2 += (xs[i] - mx) ** 2;
    sy2 += (ys[i] - my) ** 2;
  }
  return sxy / Math.sqrt(sx2 * sy2 || 1);
}

/* ---------- Formatting ---------- */

export function fmt(v: number | null, decimals?: number): string {
  if (v == null) return '–';
  const d = decimals ?? (v < 10 ? 2 : v < 100 ? 1 : 0);
  return v.toLocaleString(undefined, { maximumFractionDigits: d });
}

/**
 * Format a date string YYYY-MM-DD to "DD Mon YY" for display.
 */
export function fmtDate(dateStr: string): string {
  const MNAME = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const [y, m, d] = dateStr.split('-');
  return `${+d} ${MNAME[+m - 1]} ${y.slice(2)}`;
}
