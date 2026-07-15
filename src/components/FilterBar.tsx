import { useStore } from '../store';
import { STATION_NAMES, ALL_METRICS, SEASONS } from '../lib/constants';
import type { MetricKey } from '../lib/types';

export default function FilterBar() {
  const { station, year, season, metric, setStation, setYear, setSeason, setMetric, reset } = useStore();

  return (
    <div className="filters">
      <select
        className="chip"
        value={station}
        onChange={e => setStation(e.target.value)}
        aria-label="Station"
      >
        <option value="All">Station: All</option>
        {STATION_NAMES.map(s => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      {['All', '2023', '2024', '2025'].map(y => (
        <span
          key={y}
          className={`chip yr${year === y ? ' on' : ''}`}
          onClick={() => setYear(y)}
        >
          {y === 'All' ? 'All years' : y}
        </span>
      ))}

      <select
        className="chip"
        value={season}
        onChange={e => setSeason(e.target.value)}
        aria-label="Season"
      >
        <option value="All">Season: All</option>
        {SEASONS.map(s => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      <select
        className="chip"
        value={metric}
        onChange={e => setMetric(e.target.value as MetricKey)}
        aria-label="Metric"
      >
        {ALL_METRICS.map(m => (
          <option key={m.key} value={m.key}>Chart: {m.label}</option>
        ))}
      </select>

      <span className="chip reset" onClick={reset}>Reset</span>
    </div>
  );
}
