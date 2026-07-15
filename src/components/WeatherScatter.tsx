import type { AqiRow } from '../lib/types';
import { useStore } from '../store';
import { WEATHER_KEYS } from '../lib/constants';
import { resolveColor, average, pearsonCorrelation } from '../lib/aqi';
import { useScopeLabel, getVal } from '../hooks/useAqiData';

interface Props { rows: AqiRow[] }

export default function WeatherScatter({ rows }: Props) {
  const { wxKey, setWxKey } = useStore();
  const scope = useScopeLabel();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  useStore(s => s.themeVersion);

  const activeWx = WEATHER_KEYS.find(w => w.key === wxKey)!;

  const handleWxClick = (e: React.MouseEvent<HTMLAnchorElement>, key: typeof wxKey) => {
    e.preventDefault();
    setWxKey(key);
  };

  if (!rows.length) {
    return (
      <div className="card panel">
        <h3 id="wx-h">Weather vs AQI</h3>
        <div className="ps" id="wx-s">
          Daily {activeWx.label.toLowerCase()} vs AQI · {scope} · switch: {' '}
          {WEATHER_KEYS.map((w, i) => (
            <span key={w.key}>
              <a href="#" onClick={(e) => handleWxClick(e, w.key)} style={{ color: w.key === wxKey ? resolveColor('--blue') : resolveColor('--ink-3'), fontWeight: w.key === wxKey ? 700 : 400, textDecoration: 'none' }}>
                {w.label}
              </a>
              {i < WEATHER_KEYS.length - 1 ? ' · ' : ''}
            </span>
          ))}
        </div>
        <div id="wx"><div className="empty">No data in this filter</div></div>
      </div>
    );
  }

  const W = 520, H = 180, P = { l: 42, r: 12, t: 10, b: 28 };
  const xs = rows.map(r => getVal(r, wxKey));
  const ys = rows.map(r => r.aqi);

  const xmin = Math.min(...xs), xmax = Math.max(...xs), ymax = Math.max(...ys) * 1.05;
  const x = (v: number) => P.l + (v - xmin) / (xmax - xmin || 1) * (W - P.l - P.r);
  const y = (v: number) => P.t + (1 - v / ymax) * (H - P.t - P.b);

  const step = ymax > 300 ? 200 : 100;
  const yTicks = [];
  for (let g = 0; g <= ymax; g += step) yTicks.push(g);

  // sample up to ~900 points
  const stp = Math.max(1, Math.floor(rows.length / 900));
  const sampled = [];
  for (let i = 0; i < rows.length; i += stp) sampled.push(rows[i]);

  const rr = pearsonCorrelation(xs, ys);
  const mx = average(xs)!, my = average(ys)!;
  let sxy = 0, sx2 = 0;
  for (let i = 0; i < xs.length; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sx2 += (xs[i] - mx) ** 2;
  }
  const bslope = sxy / (sx2 || 1), bint = my - bslope * mx;

  const ystart = Math.max(0, Math.min(ymax, bint + bslope * xmin));
  const yend = Math.max(0, Math.min(ymax, bint + bslope * xmax));

  const blue = resolveColor('--blue');
  const ink1 = resolveColor('--ink-1');
  const ink3 = resolveColor('--ink-3');
  const grid = resolveColor('--grid');
  const axis = resolveColor('--axis');

  return (
    <div className="card panel">
      <h3 id="wx-h">Weather vs AQI</h3>
      <div className="ps" id="wx-s">
        Daily {activeWx.label.toLowerCase()} vs AQI · {scope} · switch: {' '}
        {WEATHER_KEYS.map((w, i) => (
          <span key={w.key}>
            <a href="#" onClick={(e) => handleWxClick(e, w.key)} style={{ color: w.key === wxKey ? blue : ink3, fontWeight: w.key === wxKey ? 700 : 400, textDecoration: 'none' }}>
              {w.label}
            </a>
            {i < WEATHER_KEYS.length - 1 ? ' · ' : ''}
          </span>
        ))}
      </div>
      <div id="wx">
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%' }}>
          {yTicks.map(g => (
            <g key={g}>
              <line x1={P.l} x2={W - P.r} y1={y(g)} y2={y(g)} stroke={g ? grid : axis} />
              <text x={P.l - 6} y={y(g) + 3.5} textAnchor="end" fontSize="10" fill={ink3}>{g}</text>
            </g>
          ))}
          
          {sampled.map((r, i) => (
            <circle key={i} cx={x(getVal(r, wxKey)).toFixed(1)} cy={y(r.aqi).toFixed(1)} r="2.4" fill={blue} opacity="0.35" />
          ))}

          <line 
            x1={x(xmin)} y1={y(ystart)} 
            x2={x(xmax)} y2={y(yend)} 
            stroke={ink1} strokeWidth="1.5" strokeDasharray="5 4" opacity="0.7" 
          />
          
          <text x={W - P.r} y={P.t + 10} textAnchor="end" fontSize="11" fontWeight="600" fill={ink1}>r = {rr.toFixed(2)}</text>
          <text x={(P.l + W - P.r) / 2} y={H - 6} textAnchor="middle" fontSize="10.5" fill={ink3}>{activeWx.label} ({activeWx.unit}) →</text>
        </svg>
      </div>
    </div>
  );
}
