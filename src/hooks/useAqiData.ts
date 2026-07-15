import { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import type { AqiRow, MetricKey } from '../lib/types';
import { normalizeStation } from '../lib/constants';
import { getSeason } from '../lib/aqi';
import { useStore } from '../store';

/** Parse DD-MM-YYYY to YYYY-MM-DD */
function parseDate(raw: string): string {
  const [d, m, y] = raw.split('-');
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

function num(v: unknown): number {
  const n = Number(v);
  return isNaN(n) ? 0 : n;
}

export function useAqiData() {
  const [rows, setRows] = useState<AqiRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const csvUrl = `${import.meta.env.BASE_URL}data/Mumbai_AQI_Final.csv`;
    Papa.parse(csvUrl, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete(results) {
        const parsed: AqiRow[] = (results.data as Record<string, string>[]).map(r => {
          const date = parseDate(r['Timestamp']);
          const month = parseInt(date.split('-')[1], 10);
          return {
            date,
            year: parseInt(date.split('-')[0], 10),
            month,
            season: getSeason(month),
            station: normalizeStation(r['Station']),
            aqi: num(r['AQI']),
            pm25: num(r['PM2.5 (µg/m³)']),
            pm10: num(r['PM10 (µg/m³)']),
            no2: num(r['NO2 (µg/m³)']),
            so2: num(r['SO2 (µg/m³)']),
            co: num(r['CO (mg/m³)']),
            o3: num(r['Ozone (µg/m³)']),
            nh3: num(r['NH3 (µg/m³)']),
            at: num(r['AT (°C)']),
            rh: num(r['RH (%)']),
            ws: num(r['WS (m/s)']),
            aqiCategory: (r['AQI_Category'] || '').trim(),
          };
        });
        setRows(parsed);
        setLoading(false);
      },
    });
  }, []);

  return { rows, loading };
}

/** Filter rows by the current store state */
export function useFilteredRows(rows: AqiRow[]): AqiRow[] {
  const { station, year, season } = useStore();
  return useMemo(() => {
    return rows.filter(r => {
      if (station !== 'All' && r.station !== station) return false;
      if (year !== 'All' && String(r.year) !== year) return false;
      if (season !== 'All' && r.season !== season) return false;
      return true;
    });
  }, [rows, station, year, season]);
}

/** Filter ignoring station (for leaderboard, map) */
export function useRowsIgnoringStation(rows: AqiRow[]): AqiRow[] {
  const { year, season } = useStore();
  return useMemo(() => {
    return rows.filter(r => {
      if (year !== 'All' && String(r.year) !== year) return false;
      if (season !== 'All' && r.season !== season) return false;
      return true;
    });
  }, [rows, year, season]);
}

/** Filter ignoring season (for seasonal chart) */
export function useRowsIgnoringSeason(rows: AqiRow[]): AqiRow[] {
  const { station, year } = useStore();
  return useMemo(() => {
    return rows.filter(r => {
      if (station !== 'All' && r.station !== station) return false;
      if (year !== 'All' && String(r.year) !== year) return false;
      return true;
    });
  }, [rows, station, year]);
}

/** Get metric value from a row */
export function getVal(row: AqiRow, key: MetricKey): number {
  return row[key] as number;
}

/** Scope label for display */
export function useScopeLabel(): string {
  const { station, year, season } = useStore();
  const parts: string[] = [];
  parts.push(station === 'All' ? 'all stations' : station);
  parts.push(year === 'All' ? '2023–25' : year);
  if (season !== 'All') parts.push(season.toLowerCase());
  return parts.join(' · ');
}
