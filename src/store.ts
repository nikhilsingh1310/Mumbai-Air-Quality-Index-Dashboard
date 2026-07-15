import { create } from 'zustand';
import type { MetricKey, WeatherKey } from './lib/types';

interface DashboardState {
  station: string;
  year: string;
  season: string;
  metric: MetricKey;
  wxKey: WeatherKey;
  /** Bumped on prefers-color-scheme change to force chart re-renders */
  themeVersion: number;
  setStation: (s: string) => void;
  setYear: (y: string) => void;
  setSeason: (s: string) => void;
  setMetric: (m: MetricKey) => void;
  setWxKey: (k: WeatherKey) => void;
  bumpTheme: () => void;
  reset: () => void;
}

export const useStore = create<DashboardState>((set) => ({
  station: 'All',
  year: 'All',
  season: 'All',
  metric: 'aqi',
  wxKey: 'ws',
  themeVersion: 0,
  setStation: (station) => set({ station }),
  setYear: (year) => set({ year }),
  setSeason: (season) => set({ season }),
  setMetric: (metric) => set({ metric }),
  setWxKey: (wxKey) => set({ wxKey }),
  bumpTheme: () => set((s) => ({ themeVersion: s.themeVersion + 1 })),
  reset: () => set({ station: 'All', year: 'All', season: 'All', metric: 'aqi', wxKey: 'ws' }),
}));
