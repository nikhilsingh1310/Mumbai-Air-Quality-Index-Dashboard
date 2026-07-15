import { useMemo } from 'react';
import type { AqiRow } from '../lib/types';
import { useStore } from '../store';
import { getAqiBand, resolveColor, average, fmt, fmtDate } from '../lib/aqi';
import { useScopeLabel } from '../hooks/useAqiData';

interface Props { rows: AqiRow[] }

export default function KpiRow({ rows }: Props) {
  const { station } = useStore();
  const scope = useScopeLabel();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  useStore(s => s.themeVersion);

  const data = useMemo(() => {
    if (!rows.length) return null;

    const aqis = rows.map(r => r.aqi);
    const avgAqi = average(aqis)!;
    const band = getAqiBand(avgAqi);
    const gs = rows.filter(r => r.aqi <= 100).length;
    const sev = rows.filter(r => r.aqi > 400).length;

    let k2: { l: string; v: string; s: string };
    let k3: { l: string; v: string; s: string };

    if (station === 'All') {
      const byStation: Record<string, number[]> = {};
      rows.forEach(r => {
        (byStation[r.station] = byStation[r.station] || []).push(r.aqi);
      });
      const ranked = Object.entries(byStation)
        .map(([name, vals]) => ({ name, avg: average(vals)! }))
        .sort((a, b) => a.avg - b.avg);
      k2 = { l: 'Cleanest station', v: ranked[0].name, s: `avg AQI ${fmt(ranked[0].avg, 0)}` };
      k3 = { l: 'Most polluted', v: ranked[ranked.length - 1].name, s: `avg AQI ${fmt(ranked[ranked.length - 1].avg, 0)}` };
    } else {
      let best = rows[0], worst = rows[0];
      rows.forEach(r => {
        if (r.aqi < best.aqi) best = r;
        if (r.aqi > worst.aqi) worst = r;
      });
      k2 = { l: 'Best day', v: fmt(best.aqi, 0), s: `${fmtDate(best.date)} · ${getAqiBand(best.aqi).name}` };
      k3 = { l: 'Worst day', v: fmt(worst.aqi, 0), s: `${fmtDate(worst.date)} · ${getAqiBand(worst.aqi).name}` };
    }

    return { avgAqi, band, gs, sev, k2, k3, total: rows.length };
  }, [rows, station]);

  if (!data) {
    return (
      <div className="kpis">
        <div className="card kpi"><div className="empty">No data in this filter</div></div>
      </div>
    );
  }

  const bandColor = resolveColor(data.band.colorVar);

  return (
    <div className="kpis">
      <div className="card kpi">
        <div className="lbl">Average AQI</div>
        <div className="val" style={{ color: bandColor }}>{fmt(data.avgAqi, 0)}</div>
        <div className="sub2">{data.band.name} · {scope}</div>
      </div>
      <div className="card kpi">
        <div className="lbl">{data.k2.l}</div>
        <div className="val">{data.k2.v}</div>
        <div className="sub2">{data.k2.s}</div>
      </div>
      <div className="card kpi">
        <div className="lbl">{data.k3.l}</div>
        <div className="val">{data.k3.v}</div>
        <div className="sub2">{data.k3.s}</div>
      </div>
      <div className="card kpi">
        <div className="lbl">Good + Satisfactory days</div>
        <div className="val">
          {fmt(data.gs / data.total * 100, 0)}<span className="unit">%</span>
        </div>
        <div className="sub2">{data.gs.toLocaleString()} of {data.total.toLocaleString()} station-days</div>
      </div>
      <div className="card kpi">
        <div className="lbl">Severe episodes</div>
        <div className="val">{data.sev}</div>
        <div className="sub2">station-days above AQI 400</div>
      </div>
    </div>
  );
}
