import { useMemo } from 'react';
import type { AqiRow } from '../lib/types';
import { useStore } from '../store';
import { ALL_METRICS } from '../lib/constants';
import { average, fmt } from '../lib/aqi';
import { getVal } from '../hooks/useAqiData';

interface Props { rows: AqiRow[] }

export default function MeasureTiles({ rows }: Props) {
  const { metric, setMetric } = useStore();

  const averages = useMemo(() => {
    if (!rows.length) return null;
    const res: Record<string, number | null> = {};
    ALL_METRICS.forEach(m => {
      res[m.key] = average(rows.map(r => getVal(r, m.key)));
    });
    return res;
  }, [rows]);

  if (!averages) {
    return (
      <>
        <h2>Pollutant & weather averages <span className="h2sub">within current filter · click a tile to chart that measure</span></h2>
        <div className="polls">
          <div className="card poll"><div className="empty">No data in this filter</div></div>
        </div>
      </>
    );
  }

  return (
    <>
      <h2>Pollutant & weather averages <span className="h2sub">within current filter · click a tile to chart that measure</span></h2>
      <div className="polls">
        {ALL_METRICS.map(m => (
          <div
            key={m.key}
            className={`card poll${metric === m.key ? ' on' : ''}`}
            onClick={() => setMetric(m.key)}
          >
            <div className="lbl">{m.label}</div>
            <div className="val">
              {fmt(averages[m.key])}
              <span className="unit"> {m.unit}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
