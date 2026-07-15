import type { AqiRow } from '../lib/types';
import { useStore } from '../store';
import { SEASONS, getMetricDef } from '../lib/constants';
import { getAqiBand, resolveColor, average, fmt } from '../lib/aqi';
import { getVal } from '../hooks/useAqiData';
import { showTip, hideTip } from './Tooltip';

interface Props { rows: AqiRow[] }

export default function SeasonalChart({ rows }: Props) {
  const { metric, station, year, season, setSeason } = useStore();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  useStore(s => s.themeVersion);
  const def = getMetricDef(metric);

  if (!rows.length) {
    return (
      <div className="card panel">
        <h3 id="season-h">Seasonal pattern</h3>
        <div className="ps" id="season-s"></div>
        <div id="season"><div className="empty">No data in this filter</div></div>
      </div>
    );
  }

  const bySeason: Record<string, number[]> = {};
  rows.forEach(r => { (bySeason[r.season] = bySeason[r.season] || []).push(getVal(r, metric)); });

  const seasonRows = SEASONS.map(se => [se, bySeason[se] ? average(bySeason[se]) : null] as const).filter(r => r[1] != null);

  const W = 520, H = 180, P = { l: 42, r: 12, t: 18, b: 26 }, n = seasonRows.length;
  const vmax = Math.max(...seasonRows.map(r => r[1] as number));
  const ymax = Math.ceil(vmax * 1.2 / 10) * 10 || 10;
  const bw = Math.min(90, (W - P.l - P.r) / n * 0.6);
  
  const x = (i: number) => P.l + (i + .5) * (W - P.l - P.r) / n - bw / 2;
  const y = (v: number) => P.t + (1 - v / ymax) * (H - P.t - P.b);

  const step = ymax > 80 ? 50 : ymax > 20 ? 10 : 5;
  const yTicks = [];
  for (let g = 0; g <= ymax; g += step) yTicks.push(g);

  const blue = resolveColor('--blue');
  const ink1 = resolveColor('--ink-1');
  const ink2 = resolveColor('--ink-2');
  const ink3 = resolveColor('--ink-3');
  const grid = resolveColor('--grid');
  const axis = resolveColor('--axis');

  return (
    <div className="card panel">
      <h3 id="season-h">Seasonal pattern</h3>
      <div className="ps" id="season-s">
        Average {def.label} by season · {station === 'All' ? 'all stations' : station}, {year === 'All' ? '2023–25' : year} · click to filter
      </div>
      <div id="season">
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%' }}>
          {yTicks.map(g => (
            <g key={g}>
              <line x1={P.l} x2={W - P.r} y1={y(g)} y2={y(g)} stroke={g ? grid : axis} />
              <text x={P.l - 6} y={y(g) + 3.5} textAnchor="end" fontSize="10" fill={ink3}>{g}</text>
            </g>
          ))}
          {seasonRows.map(([se, v], i) => {
            const val = v as number;
            const col = metric === 'aqi' ? resolveColor(getAqiBand(val).colorVar) : blue;
            const dim = season !== 'All' && season !== se;
            const bx = x(i), by2 = y(val), bh = y(0) - by2;

            return (
              <g key={se}>
                <path 
                  d={`M${bx},${y(0)} v-${Math.max(bh - 4, 0)} a4,4 0 0 1 4,-4 h${bw - 8} a4,4 0 0 1 4,4 v${Math.max(bh - 4, 0)} z`} 
                  fill={col} 
                  opacity={dim ? 0.3 : 1} 
                  className="sbar" 
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSeason(season === se ? 'All' : se)}
                  onMouseMove={e => showTip(e, `<b>${se}</b><br>avg ${def.label} ${fmt(val)}${def.unit ? ' ' + def.unit : ''}${metric === 'aqi' ? ' · ' + getAqiBand(val).name : ''}<br><span style="opacity:.7">click to ${season === se ? 'clear' : 'filter'}</span>`)}
                  onMouseLeave={hideTip}
                />
                <text x={bx + bw / 2} y={Math.max(by2 - 7, 11)} textAnchor="middle" fontSize="11.5" fontWeight="600" fill={ink1} opacity={dim ? 0.5 : 1}>{fmt(val)}</text>
                <text x={bx + bw / 2} y={H - 6} textAnchor="middle" fontSize="11" fill={ink2} fontWeight={season === se ? 700 : 400}>{se}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
