import { useMemo } from 'react';
import type { AqiRow } from '../lib/types';
import { useStore } from '../store';
import { getAqiBand, resolveColor, fmt, fmtDate } from '../lib/aqi';

interface Props { rows: AqiRow[] }

export default function SnapshotGrid({ rows }: Props) {
  const { station, setStation } = useStore();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  useStore(s => s.themeVersion);

  const data = useMemo(() => {
    if (!rows.length) return null;
    let lastDate = rows[0].date;
    rows.forEach(r => { if (r.date > lastDate) lastDate = r.date; });
    const lastRows = rows.filter(r => r.date === lastDate).sort((a, b) => b.aqi - a.aqi);
    return { date: lastDate, rows: lastRows };
  }, [rows]);

  if (!data) {
    return (
      <>
        <h2 id="snap-h">Latest day</h2>
        <div className="snap"></div>
      </>
    );
  }

  return (
    <>
      <h2 id="snap-h">
        Latest day in filter — {fmtDate(data.date)}
        <span className="h2sub">per-station snapshot · click a card to focus that station</span>
      </h2>
      <div className="snap">
        {data.rows.map(r => {
          const b = getAqiBand(r.aqi);
          const color = resolveColor(b.colorVar);
          return (
            <div
              key={r.station}
              className="st"
              data-st={r.station}
              style={{ borderTopColor: color }}
              onClick={() => setStation(station === r.station ? 'All' : r.station)}
            >
              <div className="nm">{r.station}</div>
              <div className="aq">{fmt(r.aqi, 0)}</div>
              <div className="ct" style={{ color }}>● {b.name}</div>
              <div className="pm">PM2.5 {fmt(r.pm25)} · PM10 {fmt(r.pm10)}</div>
            </div>
          );
        })}
      </div>
    </>
  );
}
