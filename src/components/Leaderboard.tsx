import type { AqiRow } from '../lib/types';
import { useStore } from '../store';
import { getMetricDef } from '../lib/constants';
import { getAqiBand, resolveColor, fmt } from '../lib/aqi';
import { getVal } from '../hooks/useAqiData';
import { showTip, hideTip } from './Tooltip';

interface Props { rows: AqiRow[] }

export default function Leaderboard({ rows }: Props) {
  const { metric, station, year, season, setStation } = useStore();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  useStore(s => s.themeVersion);
  const def = getMetricDef(metric);

  if (!rows.length) {
    return (
      <div className="card panel">
        <h3>Station leaderboard</h3>
        <div className="ps" id="board-s"></div>
        <div id="board"><div className="empty">No data in this filter</div></div>
      </div>
    );
  }

  const byStation: Record<string, { v: number; n: number; a: number }> = {};
  rows.forEach(r => {
    const st = r.station;
    if (!byStation[st]) byStation[st] = { v: 0, n: 0, a: 0 };
    byStation[st].v += getVal(r, metric);
    byStation[st].a += r.aqi;
    byStation[st].n++;
  });

  const boardRows = Object.entries(byStation)
    .map(([st, o]) => ({ st, v: o.v / o.n, aq: o.a / o.n }))
    .sort((a, b) => b.v - a.v);

  const W = 420, BH = 21, G = 8, P = { l: 78, r: 48, t: 4 };
  const H = P.t + boardRows.length * (BH + G);
  const xmax = Math.max(...boardRows.map(r => r.v)) * 1.1 || 1;
  const x = (v: number) => P.l + v * (W - P.l - P.r) / xmax;

  const blue = resolveColor('--blue');
  const ink1 = resolveColor('--ink-1');
  const ink2 = resolveColor('--ink-2');

  return (
    <div className="card panel">
      <h3>Station leaderboard</h3>
      <div className="ps" id="board-s">
        Average {def.label} by station, {year === 'All' ? '2023–25' : year}{season !== 'All' ? ` · ${season.toLowerCase()}` : ''} · worst first · click to select
      </div>
      <div id="board">
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%' }}>
          {boardRows.map((r, i) => {
            const col = metric === 'aqi' ? resolveColor(getAqiBand(r.v).colorVar) : blue;
            const dim = station !== 'All' && station !== r.st;
            const yb = P.t + i * (BH + G);
            const w = Math.max(x(r.v) - P.l, 4);

            return (
              <g key={r.st}>
                <text x={P.l - 7} y={yb + BH / 2 + 3.5} textAnchor="end" fontSize="11" fontWeight={station === r.st ? 700 : 400} fill={ink2}>{r.st}</text>
                <path 
                  d={`M${P.l},${yb} h${w - 4} a4,4 0 0 1 4,4 v${BH - 8} a4,4 0 0 1 -4,4 h-${w - 4} z`} 
                  fill={col} 
                  opacity={dim ? 0.3 : 1} 
                  className="bar" 
                  style={{ cursor: 'pointer' }}
                  onClick={() => setStation(station === r.st ? 'All' : r.st)}
                  onMouseMove={e => {
                    const extra = metric !== 'aqi' ? `<br>avg AQI ${fmt(r.aq, 0)} · ${getAqiBand(r.aq).name}` : ` · ${getAqiBand(r.v).name}`;
                    showTip(e, `<b>${r.st}</b><br>avg ${def.label} ${fmt(r.v)}${def.unit ? ' ' + def.unit : ''}${extra}<br><span style="opacity:.7">click to ${station === r.st ? 'clear' : 'select'}</span>`);
                  }}
                  onMouseLeave={hideTip}
                />
                <text x={P.l + w + 6} y={yb + BH / 2 + 3.5} fontSize="11" fontWeight="600" fill={ink1} opacity={dim ? 0.45 : 1}>{fmt(r.v)}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
