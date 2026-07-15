import { useEffect } from 'react';
import type { AqiRow } from '../lib/types';
import { useStore } from '../store';
import { STATIONS } from '../lib/constants';
import { getAqiBand, resolveColor, average, fmt } from '../lib/aqi';
import { showTip, hideTip } from './Tooltip';
import { MapContainer, TileLayer, CircleMarker, Tooltip as LeafletTooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Props { rows: AqiRow[] }

function MapFitter({ lats, lons }: { lats: number[], lons: number[] }) {
  const map = useMap();
  useEffect(() => {
    if (lats.length && lons.length) {
      const bounds = L.latLngBounds(
        [Math.min(...lats), Math.min(...lons)],
        [Math.max(...lats), Math.max(...lons)]
      );
      map.fitBounds(bounds, { padding: [25, 25] });
    }
  }, [map, lats, lons]);
  return null;
}

export default function StationMap({ rows }: Props) {
  const { station, setStation } = useStore();
  useStore(s => s.themeVersion); // Trigger re-render on theme change

  if (!rows.length) {
    return (
      <div className="card panel">
        <h3>Station map</h3>
        <div className="ps">Position by coordinates · color = avg AQI band in current filter · click a dot to select</div>
        <div id="map"><div className="empty">No data in this filter</div></div>
      </div>
    );
  }

  const byStation: Record<string, number[]> = {};
  rows.forEach(r => { (byStation[r.station] = byStation[r.station] || []).push(r.aqi); });

  const vs = Object.values(byStation).map(v => average(v)!);
  const vmin = Math.min(...vs), vmax = Math.max(...vs);
  
  const lats = STATIONS.map(s => s.lat);
  const lons = STATIONS.map(s => s.lon);

  const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const tileUrl = isDark 
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png' 
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

  const surface = resolveColor('--surface-1');

  // Fallback schematic map if Leaflet fails (e.g. SSR or missing DOM)
  const renderSvgFallback = () => {
    const W = 620, H = 290, P = 36;
    const la = [Math.min(...lats), Math.max(...lats)], lo = [Math.min(...lons), Math.max(...lons)];
    const x = (l: number) => P + (l - lo[0]) / (lo[1] - lo[0]) * (W - 2 * P);
    const y = (l: number) => H - P - (l - la[0]) / (la[1] - la[0]) * (H - 2 * P);
    const blue = resolveColor('--blue');
    const ink2 = resolveColor('--ink-2');
    const ink3 = resolveColor('--ink-3');

    return (
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%' }}>
        <rect x="1" y="1" width={W - 2} height={H - 2} rx="10" fill={blue} opacity="0.045" />
        <text x={W - 12} y={H - 12} textAnchor="end" fontSize="10" fill={ink3}>Arabian Sea → west · schematic position by lat/lon</text>
        {STATIONS.map((st) => {
          const vals = byStation[st.name];
          if (!vals) return null;
          const v = average(vals)!;
          const b = getAqiBand(v);
          const r = vmax > vmin ? 6 + (v - vmin) / (vmax - vmin) * 5 : 8;
          const dim = station !== 'All' && station !== st.name;
          
          let anch: 'start' | 'middle' | 'end' = (st.name === 'Mulund' || st.name === 'Chembur') ? 'end' : 'start';
          let off = anch === 'end' ? -11 : 11;
          let dyo = 3.5;
          if (st.name === 'Kurla') { off = 0; dyo = -12; anch = 'middle'; }
          if (st.name === 'BKC') { off = 0; dyo = 20; anch = 'middle'; }

          return (
            <g key={st.name}>
              <circle 
                cx={x(st.lon)} cy={y(st.lat)} r={r.toFixed(1)} 
                fill={resolveColor(b.colorVar)} opacity={dim ? 0.3 : 1} 
                stroke={surface} strokeWidth="2" 
                style={{ cursor: 'pointer' }}
                onClick={() => setStation(station === st.name ? 'All' : st.name)}
                onMouseMove={e => showTip(e, `<b>${st.name}</b><br>avg AQI ${fmt(v, 0)} · ${b.name}`)}
                onMouseLeave={hideTip}
              />
              <text x={x(st.lon) + off} y={y(st.lat) + dyo} fontSize="10.5" fill={ink2} opacity={dim ? 0.4 : 1} textAnchor={anch} fontWeight={station === st.name ? 700 : 400}>{st.name}</text>
            </g>
          );
        })}
      </svg>
    );
  };

  return (
    <div className="card panel">
      <h3>Station map</h3>
      <div className="ps">Position by coordinates · color = avg AQI band in current filter · click a dot to select the station</div>
      <div id="map" style={{ marginTop: '12px' }}>
        {typeof window !== 'undefined' ? (
          <MapContainer 
            center={[19.15, 72.87]} 
            zoom={10} 
            scrollWheelZoom={true}
          >
            <TileLayer
              key={tileUrl} // force remount on theme change
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url={tileUrl}
            />
            <MapFitter lats={lats} lons={lons} />
            
            {STATIONS.map((st) => {
              const vals = byStation[st.name];
              if (!vals) return null;
              
              const v = average(vals)!;
              const b = getAqiBand(v);
              const r = vmax > vmin ? 6 + (v - vmin) / (vmax - vmin) * 5 : 8;
              const dim = station !== 'All' && station !== st.name;
              
              let dir: 'right' | 'left' | 'top' | 'bottom' | 'center' = 'right';
              let off: [number, number] = [0, 0];
              
              if (st.name === 'Mulund' || st.name === 'Chembur') { dir = 'left'; off = [-4, 0]; }
              else if (st.name === 'Kurla') { dir = 'top'; off = [0, -4]; }
              else if (st.name === 'BKC') { dir = 'bottom'; off = [0, 4]; }
              else { off = [4, 0]; }

              return (
                <CircleMarker
                  key={st.name}
                  center={[st.lat, st.lon]}
                  radius={r}
                  pathOptions={{
                    fillColor: resolveColor(b.colorVar),
                    fillOpacity: dim ? 0.35 : 1,
                    color: surface,
                    weight: 2,
                    opacity: dim ? 0.4 : 1,
                  }}
                  eventHandlers={{
                    click: () => setStation(station === st.name ? 'All' : st.name),
                    mousemove: (e) => showTip(e.originalEvent as MouseEvent, `<b>${st.name}</b><br>avg AQI ${fmt(v, 0)} · ${b.name}<br><span style="opacity:.7">click to ${station === st.name ? 'clear' : 'select'}</span>`),
                    mouseout: () => hideTip(),
                  }}
                >
                  <LeafletTooltip 
                    permanent 
                    direction={dir}
                    offset={off}
                    className="perm-label"
                    interactive={false}
                  >
                    <span style={{ 
                      opacity: dim ? 0.4 : 1,
                      fontWeight: station === st.name ? 700 : 500 
                    }}>
                      {st.name}
                    </span>
                  </LeafletTooltip>
                </CircleMarker>
              );
            })}
          </MapContainer>
        ) : (
          renderSvgFallback()
        )}
      </div>
    </div>
  );
}
