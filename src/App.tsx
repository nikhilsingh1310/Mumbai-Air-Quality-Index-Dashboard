import { useEffect } from 'react';
import { useAqiData, useFilteredRows, useRowsIgnoringStation, useRowsIgnoringSeason } from './hooks/useAqiData';
import { useStore } from './store';

import FilterBar from './components/FilterBar';
import KpiRow from './components/KpiRow';
import SnapshotGrid from './components/SnapshotGrid';
import TrendChart from './components/TrendChart';
import Leaderboard from './components/Leaderboard';
import CategoryBars from './components/CategoryBars';
import StationMap from './components/StationMap';
import SeasonalChart from './components/SeasonalChart';
import WeatherScatter from './components/WeatherScatter';
import MeasureTiles from './components/MeasureTiles';
import Tooltip from './components/Tooltip';
import Footer from './components/Footer';

export default function App() {
  const { rows, loading } = useAqiData();
  const filteredRows = useFilteredRows(rows);
  const rowsIgnoringStation = useRowsIgnoringStation(rows);
  const rowsIgnoringSeason = useRowsIgnoringSeason(rows);
  const bumpTheme = useStore(s => s.bumpTheme);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => bumpTheme();
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [bumpTheme]);

  if (loading) {
    return (
      <div className="wrap">
        <header><h1>Mumbai Air Quality Dashboard</h1></header>
        <div className="empty">Loading dataset...</div>
      </div>
    );
  }

  return (
    <>
      <div className="wrap">
        <header><h1>Mumbai Air Quality Dashboard</h1></header>
        <div className="sub">10 CAAQM stations · Mumbai Metropolitan Region · daily data, 1 Jan 2023 – 31 Dec 2025 · CPCB National AQI method</div>

        <FilterBar />
        <KpiRow rows={filteredRows} />
        <SnapshotGrid rows={filteredRows} />

        <div className="grid2" style={{ marginTop: '20px' }}>
          <TrendChart rows={filteredRows} />
          <Leaderboard rows={rowsIgnoringStation} />
        </div>

        <div className="grid2b">
          <CategoryBars rows={filteredRows} />
          <StationMap rows={rowsIgnoringStation} />
        </div>

        <div className="grid2" style={{ gridTemplateColumns: '1fr 1fr', marginTop: '12px' }}>
          <SeasonalChart rows={rowsIgnoringSeason} />
          <WeatherScatter rows={filteredRows} />
        </div>

        <MeasureTiles rows={filteredRows} />
        <Footer />
      </div>
      <Tooltip />
    </>
  );
}
