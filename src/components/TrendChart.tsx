import { useRef } from 'react';
import type { AqiRow } from '../lib/types';
import { useStore } from '../store';
import { getMetricDef, MONTH_NAMES } from '../lib/constants';
import { average, fmt, getAqiBand, resolveColor } from '../lib/aqi';
import { useScopeLabel, getVal } from '../hooks/useAqiData';
import { showTip, hideTip } from './Tooltip';

interface Props { rows: AqiRow[] }

export default function TrendChart({ rows }: Props) {
  const { metric } = useStore();
  const scope = useScopeLabel();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  useStore(s => s.themeVersion);
  const def = getMetricDef(metric);
  const svgRef = useRef<SVGSVGElement>(null);

  const title = `${metric === 'aqi' ? 'AQI' : def.label} trend`;

  if (!rows.length) {
    return (
      <div className="card panel">
        <h3 id="trend-h">{title}</h3>
        <div className="ps" id="trend-s"></div>
        <div id="trend"><div className="empty">No data in this filter</div></div>
        <div className="legend" id="trend-l"></div>
      </div>
    );
  }

  const byMonth: Record<string, number[]> = {};
  rows.forEach(r => {
    const k = `${r.year}-${String(r.month).padStart(2, '0')}`;
    (byMonth[k] = byMonth[k] || []).push(getVal(r, metric));
  });

  const keys = Object.keys(byMonth).sort();
  const vals = keys.map(k => average(byMonth[k])!);

  const W = 640, H = 230, P = { l: 42, r: 12, t: 16, b: 26 };
  const vmax = Math.max(...vals);
  const ymax = Math.ceil(vmax * 1.15 / 10) * 10 || 10;
  
  const x = (i: number) => keys.length > 1 ? P.l + i * (W - P.l - P.r) / (keys.length - 1) : W / 2;
  const y = (v: number) => P.t + (1 - v / ymax) * (H - P.t - P.b);

  const step = ymax > 200 ? 100 : ymax > 80 ? 50 : ymax > 20 ? 10 : ymax > 8 ? 5 : 1;
  const yTicks = [];
  for (let g = 0; g <= ymax; g += step) yTicks.push(g);

  const pts = vals.map((v, i) => `${x(i)},${y(v)}`).join(' ');

  const pi = vals.indexOf(Math.max(...vals));
  const px = Math.min(Math.max(x(pi), P.l + 45), W - P.r - 45);

  const ink1 = resolveColor('--ink-1');
  const ink3 = resolveColor('--ink-3');
  const grid = resolveColor('--grid');
  const axis = resolveColor('--axis');
  const blue = resolveColor('--blue');
  const surface = resolveColor('--surface-1');

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!svgRef.current) return;
    const r = svgRef.current.getBoundingClientRect();
    const sx = (e.clientX - r.left) * W / r.width;
    const i = Math.max(0, Math.min(keys.length - 1, Math.round((sx - P.l) / ((W - P.l - P.r) / Math.max(keys.length - 1, 1)))));
    const [yy, mm] = keys[i].split('-');
    let extra = metric === 'aqi' ? ` · ${getAqiBand(vals[i]).name}` : (def.unit ? ` ${def.unit}` : '');
    showTip(e, `<b>${MONTH_NAMES[+mm - 1]} ${yy}</b><br>${def.label} ${fmt(vals[i])}${extra}`);

    let cross = svgRef.current.querySelector('#cross') as SVGLineElement;
    if (!cross) {
      cross = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      cross.id = 'cross';
      cross.setAttribute('stroke', axis);
      cross.setAttribute('stroke-dasharray', '3 3');
      const hit = svgRef.current.querySelector('#tr-hit');
      svgRef.current.insertBefore(cross, hit);
    }
    cross.setAttribute('x1', String(x(i)));
    cross.setAttribute('x2', String(x(i)));
    cross.setAttribute('y1', String(P.t));
    cross.setAttribute('y2', String(H - P.b));
  };

  const handleMouseLeave = () => {
    hideTip();
    if (svgRef.current) {
      const cross = svgRef.current.querySelector('#cross');
      if (cross) cross.remove();
    }
  };

  return (
    <div className="card panel">
      <h3 id="trend-h">{title}</h3>
      <div className="ps" id="trend-s">Monthly average {def.label}{def.unit ? ` (${def.unit})` : ''} · {scope} · hover for values</div>
      <div id="trend">
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%' }} ref={svgRef}>
          {keys.map((k, i) => {
            const m = +k.split('-')[1];
            if (m >= 6 && m <= 9) {
              const a = i ? (x(i) + x(i - 1)) / 2 : P.l;
              const b2 = i < keys.length - 1 ? (x(i) + x(i + 1)) / 2 : W - P.r;
              return <rect key={`shade-${i}`} x={a} y={P.t} width={b2 - a} height={H - P.t - P.b} fill={blue} opacity="0.06" />;
            }
            return null;
          })}
          {yTicks.map(g => (
            <g key={`grid-${g}`}>
              <line x1={P.l} x2={W - P.r} y1={y(g)} y2={y(g)} stroke={g ? grid : axis} strokeWidth="1" />
              <text x={P.l - 6} y={y(g) + 3.5} textAnchor="end" fontSize="10" fill={ink3}>{g}</text>
            </g>
          ))}
          <polyline points={pts} fill="none" stroke={blue} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          
          {keys.length <= 13 ? keys.map((k, i) => (
            <text key={`lbl-${i}`} x={x(i)} y={H - 8} fontSize="10" fill={ink3} textAnchor="middle">{MONTH_NAMES[+k.split('-')[1] - 1]}</text>
          )) : (() => {
            const yrs = [...new Set(keys.map(k => k.split('-')[0]))];
            return yrs.map(yr => {
              const idx = keys.map((k, i) => [k, i] as const).filter(p => (p[0] as string).startsWith(yr)).map(p => p[1] as number);
              return <text key={`yr-${yr}`} x={x(idx[Math.floor(idx.length / 2)])} y={H - 8} fontSize="10.5" fill={ink3} textAnchor="middle">{yr}</text>;
            });
          })()}

          <circle cx={x(pi)} cy={y(vals[pi])} r="4" fill={blue} stroke={surface} strokeWidth="2" />
          <text x={px} y={Math.max(y(vals[pi]) - 9, 11)} fontSize="10.5" fontWeight="600" fill={ink1} textAnchor="middle">
            {MONTH_NAMES[+keys[pi].split('-')[1] - 1]} ’{keys[pi].slice(2, 4)} peak · {fmt(vals[pi])}
          </text>
          <rect id="tr-hit" x={P.l} y={P.t} width={W - P.l - P.r} height={H - P.t - P.b} fill="transparent" 
                onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave} />
        </svg>
      </div>
      <div className="legend" id="trend-l">
        <span><span className="sw" style={{ background: blue }}></span>Monthly avg {def.label}</span>
        <span style={{ color: ink3 }}>Shaded = monsoon months</span>
      </div>
    </div>
  );
}
