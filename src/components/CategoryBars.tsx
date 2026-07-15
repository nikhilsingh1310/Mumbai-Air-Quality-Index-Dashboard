import type { AqiRow } from '../lib/types';
import { useStore } from '../store';
import { CATEGORIES } from '../lib/constants';
import { getAqiBand, resolveColor } from '../lib/aqi';
import { useScopeLabel } from '../hooks/useAqiData';
import { showTip, hideTip } from './Tooltip';

interface Props { rows: AqiRow[] }

export default function CategoryBars({ rows }: Props) {
  const scope = useScopeLabel();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  useStore(s => s.themeVersion);

  if (!rows.length) {
    return (
      <div className="card panel">
        <h3>Days by AQI category</h3>
        <div className="ps" id="cats-s"></div>
        <div id="cats"><div className="empty">No data in this filter</div></div>
      </div>
    );
  }

  const cnt: Record<string, number> = {};
  CATEGORIES.forEach(c => cnt[c] = 0);
  rows.forEach(r => cnt[getAqiBand(r.aqi).name]++);

  const W = 420, BH = 20, G = 8, P = { l: 88, r: 56, t: 4 };
  const H = P.t + CATEGORIES.length * (BH + G);
  const xmax = Math.max(...Object.values(cnt)) * 1.08 || 1;
  const x = (v: number) => P.l + v * (W - P.l - P.r) / xmax;

  const ink1 = resolveColor('--ink-1');
  const ink2 = resolveColor('--ink-2');
  const tot = rows.length;

  return (
    <div className="card panel">
      <h3>Days by AQI category</h3>
      <div className="ps" id="cats-s">Station-days per CPCB band · {scope}</div>
      <div id="cats">
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%' }}>
          {CATEGORIES.map((c, i) => {
            const v = cnt[c];
            const col = resolveColor(`--aqi-${c === 'Very Poor' ? 'vpoor' : c === 'Satisfactory' ? 'sat' : c === 'Moderate' ? 'mod' : c === 'Severe' ? 'sev' : c.toLowerCase()}`);
            const yb = P.t + i * (BH + G);
            const w = Math.max(x(v) - P.l, v ? 4 : 0);

            return (
              <g key={c}>
                <text x={P.l - 7} y={yb + BH / 2 + 3.5} textAnchor="end" fontSize="11" fill={ink2}>{c}</text>
                {v > 0 && (
                  <path 
                    d={`M${P.l},${yb} h${Math.max(w - 4, 0)} a4,4 0 0 1 4,4 v${BH - 8} a4,4 0 0 1 -4,4 h-${Math.max(w - 4, 0)} z`} 
                    fill={col} 
                    className="cbar" 
                    onMouseMove={e => showTip(e, `<b>${c}</b><br>${v.toLocaleString()} station-days · ${(v / tot * 100).toFixed(1)}%`)}
                    onMouseLeave={hideTip}
                  />
                )}
                <text x={P.l + w + 6} y={yb + BH / 2 + 3.5} fontSize="11" fontWeight="600" fill={ink1}>{v.toLocaleString()}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
