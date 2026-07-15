import type { StationCoord, MetricDef, MetricKey } from './types';

/* ---------- Station coordinates ---------- */
export const STATIONS: StationCoord[] = [
  { name: 'BKC',        lat: 19.066, lon: 72.869 },
  { name: 'Bandra',     lat: 19.055, lon: 72.840 },
  { name: 'Borivali',   lat: 19.229, lon: 72.857 },
  { name: 'Chembur',    lat: 19.062, lon: 72.897 },
  { name: 'Colaba',     lat: 18.907, lon: 72.815 },
  { name: 'Kurla',      lat: 19.070, lon: 72.879 },
  { name: 'Malad',      lat: 19.186, lon: 72.848 },
  { name: 'Mulund',     lat: 19.172, lon: 72.956 },
  { name: 'Vasai',      lat: 19.391, lon: 72.830 },
  { name: 'Vile Parle', lat: 19.099, lon: 72.846 },
];

export const STATION_NAMES = STATIONS.map(s => s.name);

/* ---------- Station name normalization ---------- */
export const STATION_NORMALIZE: Record<string, string> = {
  VASAI: 'Vasai',
  Vasai: 'Vasai',
  Villeparle: 'Vile Parle',
  'Vile Parle': 'Vile Parle',
};

export function normalizeStation(raw: string): string {
  const trimmed = raw.trim();
  return STATION_NORMALIZE[trimmed] ?? trimmed;
}

/* ---------- Metric definitions ---------- */
export const POLLUTANT_METRICS: MetricDef[] = [
  { key: 'aqi',  label: 'AQI',    unit: '' },
  { key: 'pm25', label: 'PM2.5',  unit: 'µg/m³' },
  { key: 'pm10', label: 'PM10',   unit: 'µg/m³' },
  { key: 'no2',  label: 'NO₂',    unit: 'µg/m³' },
  { key: 'so2',  label: 'SO₂',    unit: 'µg/m³' },
  { key: 'co',   label: 'CO',     unit: 'mg/m³' },
  { key: 'o3',   label: 'O₃',     unit: 'µg/m³' },
  { key: 'nh3',  label: 'NH₃',    unit: 'µg/m³' },
];

export const WEATHER_METRICS: MetricDef[] = [
  { key: 'at', label: 'Temp',     unit: '°C' },
  { key: 'rh', label: 'Humidity', unit: '%' },
  { key: 'ws', label: 'Wind',     unit: 'm/s' },
];

export const ALL_METRICS: MetricDef[] = [...POLLUTANT_METRICS, ...WEATHER_METRICS];

export function getMetricDef(key: MetricKey): MetricDef {
  return ALL_METRICS.find(m => m.key === key)!;
}

/* ---------- Month names ---------- */
export const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* ---------- Seasons ---------- */
export const SEASONS = ['Winter', 'Summer', 'Monsoon', 'Post-Monsoon'] as const;

/* ---------- AQI band colors (CSS variable names) ---------- */
export const BAND_COLORS = {
  'Good':          '--aqi-good',
  'Satisfactory':  '--aqi-sat',
  'Moderate':      '--aqi-mod',
  'Poor':          '--aqi-poor',
  'Very Poor':     '--aqi-vpoor',
  'Severe':        '--aqi-sev',
} as const;

export const CATEGORIES = ['Good', 'Satisfactory', 'Moderate', 'Poor', 'Very Poor', 'Severe'] as const;

/* ---------- Weather scatter keys ---------- */
export const WEATHER_KEYS = [
  { key: 'ws' as const, label: 'Wind speed', unit: 'm/s' },
  { key: 'at' as const, label: 'Temperature', unit: '°C' },
  { key: 'rh' as const, label: 'Humidity', unit: '%' },
];

/* ---------- Value accessor ---------- */
export function getMetricValue(row: import('./types').AqiRow, key: MetricKey): number {
  return row[key] as number;
}
