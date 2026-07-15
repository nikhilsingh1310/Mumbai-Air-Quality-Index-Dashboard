/** Shape of a single parsed CSV row, all values pre-parsed as numbers. */
export interface AqiRow {
  /** Date index (YYYY-MM-DD string) */
  date: string;
  /** Parsed year */
  year: number;
  /** Parsed month (1–12) */
  month: number;
  /** Computed season */
  season: SeasonKey;
  /** Station name (normalized) */
  station: string;
  /** AQI value */
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  so2: number;
  co: number;
  o3: number;
  nh3: number;
  /** Temperature °C */
  at: number;
  /** Relative humidity % */
  rh: number;
  /** Wind speed m/s */
  ws: number;
  /** AQI_Category from CSV (for parity testing) */
  aqiCategory: string;
}

export type SeasonKey = 'Winter' | 'Summer' | 'Monsoon' | 'Post-Monsoon';

export type MetricKey =
  | 'aqi' | 'pm25' | 'pm10' | 'no2' | 'so2' | 'co' | 'o3' | 'nh3'
  | 'at' | 'rh' | 'ws';

export type WeatherKey = 'ws' | 'at' | 'rh';

export interface StationCoord {
  name: string;
  lat: number;
  lon: number;
}

export interface AqiBand {
  name: string;
  colorVar: string;
}

export interface MetricDef {
  key: MetricKey;
  label: string;
  unit: string;
}

export interface FilterState {
  station: string;  // 'All' or station name
  year: string;     // 'All' | '2023' | '2024' | '2025'
  season: string;   // 'All' | SeasonKey
  metric: MetricKey;
}
