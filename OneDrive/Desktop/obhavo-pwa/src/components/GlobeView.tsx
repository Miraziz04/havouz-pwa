import { useEffect, useRef, useState } from 'react';
import { geoArea, geoCentroid, geoContains, geoDistance, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { Minus, Plus, RotateCw, Check } from 'lucide-react';
import { fetchWeatherAndAir, reverseGeocode } from '../services/api';
import { getAqiMeta } from '../utils/aqi';
import { getWmo } from '../utils/wmo';
import type { AqiStandard, CityLocation, TempUnit } from '../types/weather';

interface Props {
  unit: TempUnit;
  aqiStd: AqiStandard;
  onSelectCity: (city: CityLocation) => void;
}

export function GlobeView({ unit, aqiStd, onSelectCity }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotRef = useRef<[number, number, number]>([-69.24, -41.3, 0]);
  const scaleRef = useRef(190);
  const autoRef = useRef(true);
  const markerRef = useRef({ lat: 41.2995, lon: 69.2401 });
  const dragRef = useRef<{ active: boolean; x: number; y: number; r0: number; r1: number; moved: boolean }>({ active: false, x: 0, y: 0, r0: 0, r1: 0, moved: false });

  const [selected, setSelected] = useState<CityLocation>({ name: 'Toshkent', country: 'O‘zbekiston', lat: 41.2995, lon: 69.2401 });
  const [info, setInfo] = useState<{ temp?: number; desc?: string; aqi?: number; pm25?: number; pm10?: number; wind?: number }>({});
  const [loading, setLoading] = useState(false);

  const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
  const countries = feature(topo, topo.objects.countries);
  const borders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
  const graticule = geoGraticule10();

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.clientWidth || 600;
    const h = canvas.clientHeight || 420;
    const proj = geoOrthographic().clipAngle(90).translate([w / 2, h / 2]).scale(scaleRef.current).rotate(rotRef.current);
    const path = geoPath(proj, ctx);

    ctx.clearRect(0, 0, w, h);
    ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = '#0f2340'; ctx.fill(); ctx.strokeStyle = 'rgba(125,211,252,0.35)'; ctx.stroke();
    ctx.beginPath(); path(graticule); ctx.strokeStyle = 'rgba(148,163,184,0.12)'; ctx.lineWidth = 0.6; ctx.stroke();
    ctx.beginPath(); path(countries); ctx.fillStyle = '#1e3a52'; ctx.fill();
    ctx.beginPath(); path(borders); ctx.strokeStyle = 'rgba(125,211,252,0.52)'; ctx.lineWidth = 0.85; ctx.stroke();

    const center: [number, number] = [-rotRef.current[0], -rotRef.current[1]];
    ctx.font = '500 9px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(226,232,240,0.88)';
    countries.features.forEach((f) => {
      if (!f.properties?.name || geoArea(f) < 0.025) return;
      const c = geoCentroid(f);
      if (geoDistance(c, center) > 1.25) return;
      const pt = proj(c);
      if (pt) ctx.fillText(f.properties.name, pt[0], pt[1]);
    });

    const m = markerRef.current;
    if (geoDistance([m.lon, m.lat], center) < Math.PI / 2) {
      const mp = proj([m.lon, m.lat]);
      if (mp) {
        ctx.beginPath(); ctx.arc(mp[0], mp[1], 6, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
      }
    }
  };

  const inspectPoint = async (lat: number, lon: number) => {
    markerRef.current = { lat, lon };
    autoRef.current = false;
    setLoading(true);
    draw();
    const poly = countries.features.find((f) => geoContains(f, [lon, lat]));
    const loc = await reverseGeocode(lat, lon, poly?.properties?.name ?? '');
    setSelected({ name: loc.city, country: loc.country, lat, lon });
    try {
      const { weather, air } = await fetchWeatherAndAir(lat, lon);
      setInfo({
        temp: unit === 'F' ? weather.current.temperature_2m * 9 / 5 + 32 : weather.current.temperature_2m,
        desc: getWmo(weather.current.weather_code).text,
        aqi: aqiStd === 'eu' ? air.current.european_aqi : air.current.us_aqi,
        pm25: air.current.pm2_5,
        pm10: air.current.pm10,
        wind: weather.current.wind_speed_10m
      });
    } catch {
      setInfo({ desc: 'Offline / xatolik' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = (canvas.clientWidth || 600) * dpr;
    canvas.height = (canvas.clientHeight || 420) * dpr;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
    const id = requestAnimationFrame(function tick() {
      if (autoRef.current && !dragRef.current.active) { rotRef.current[0] += 0.1; draw(); }
      requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const aqiMeta = getAqiMeta(info.aqi, aqiStd);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-8 glass rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-white">Interaktiv 3D Globus</h3>
            <p className="text-xs text-slate-400">Davlat chegaralari va nomlari bilan</p>
          </div>
          <div className="flex gap-1.5">
            <button onClick={() => { scaleRef.current = Math.min(600, scaleRef.current * 1.25); draw(); }} className="p-2 rounded-xl glass-soft"><Plus className="w-4 h-4" /></button>
            <button onClick={() => { scaleRef.current = Math.max(100, scaleRef.current / 1.25); draw(); }} className="p-2 rounded-xl glass-soft"><Minus className="w-4 h-4" /></button>
            <button onClick={() => { autoRef.current = !autoRef.current; }} className="p-2 rounded-xl glass-soft text-sky-300"><RotateCw className="w-4 h-4" /></button>
          </div>
        </div>
        <canvas
          ref={canvasRef}
          className="w-full h-[400px] rounded-2xl bg-slate-950/60 border border-white/10 cursor-grab"
          onPointerDown={(e) => { dragRef.current = { active: true, x: e.clientX, y: e.clientY, r0: rotRef.current[0], r1: rotRef.current[1], moved: false }; }}
          onPointerMove={(e) => {
            if (!dragRef.current.active) return;
            const dx = e.clientX - dragRef.current.x;
            const dy = e.clientY - dragRef.current.y;
            if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragRef.current.moved = true;
            rotRef.current = [dragRef.current.r0 + dx * 0.35, Math.max(-85, Math.min(85, dragRef.current.r1 - dy * 0.35)), 0];
            draw();
          }}
          onPointerUp={(e) => {
            const wasMoved = dragRef.current.moved;
            dragRef.current.active = false;
            if (!wasMoved && canvasRef.current) {
              const rect = canvasRef.current.getBoundingClientRect();
              const proj = geoOrthographic().clipAngle(90).translate([rect.width / 2, rect.height / 2]).scale(scaleRef.current).rotate(rotRef.current);
              const coords = proj.invert?.([e.clientX - rect.left, e.clientY - rect.top]);
              if (coords) inspectPoint(coords[1], coords[0]);
            }
          }}
        />
      </div>
      <div className="lg:col-span-4 glass rounded-3xl p-5 space-y-4">
        <div>
          <p className="text-[11px] text-sky-300 uppercase font-semibold">Tanlangan nuqta</p>
          <h4 className="text-xl font-bold text-white mt-0.5">{selected.name}</h4>
          <p className="text-xs text-slate-400">{selected.country}</p>
        </div>
        {loading ? <p className="text-xs text-sky-300">Yuklanmoqda...</p> : (
          <div className="space-y-2.5 text-sm">
            <div className="glass-soft rounded-2xl p-3.5"><span className="text-3xl font-bold">{info.temp !== undefined ? Math.round(info.temp) : '--'}°{unit}</span><p className="text-xs text-slate-300 mt-1">{info.desc ?? '--'}</p></div>
            <div className="grid grid-cols-2 gap-2">
              <div className="glass-soft rounded-2xl p-3"><p className="text-[10px] text-slate-400">AQI</p><p className="font-bold" style={{ color: aqiMeta.color }}>{info.aqi ?? '--'}</p><p className="text-[10px] text-slate-300">{aqiMeta.label}</p></div>
              <div className="glass-soft rounded-2xl p-3"><p className="text-[10px] text-slate-400">PM2.5 / PM10</p><p className="font-bold text-white">{info.pm25?.toFixed(1) ?? '--'} / {info.pm10?.toFixed(1) ?? '--'}</p></div>
            </div>
          </div>
        )}
        <button onClick={() => onSelectCity(selected)} className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold flex items-center justify-center gap-1.5">
          <Check className="w-4 h-4" /> Asosiy shahar sifatida ochish
        </button>
      </div>
    </div>
  );
}
