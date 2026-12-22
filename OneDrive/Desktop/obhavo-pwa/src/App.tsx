import { useEffect, useState } from 'react';
import { CloudSun, Globe, LocateFixed, RefreshCw, Search, Wind } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { fetchWeatherAndAir, reverseGeocode, searchCities, type GeocodingResult } from './services/api';
import { readStorage, writeStorage } from './services/storage';
import { getWmo } from './utils/wmo';
import { getAqiMeta } from './utils/aqi';
import { OfflineBanner } from './components/OfflineBanner';
import { SkeletonLoader } from './components/SkeletonLoader';
import { GlobeView } from './components/GlobeView';
import type { AirQualityResponse, AqiStandard, CityLocation, TabId, TempUnit, WeatherResponse } from './types/weather';

const DEFAULT_CITY: CityLocation = { name: 'Toshkent', country: 'O‘zbekiston', lat: 41.2995, lon: 69.2401 };

export default function App() {
  const [tab, setTab] = useState<TabId>('weather');
  const [city, setCity] = useState<CityLocation>(() => readStorage('havouz_city', DEFAULT_CITY));
  const [unit, setUnit] = useState<TempUnit>(() => readStorage('havouz_unit', 'C'));
  const [aqiStd, setAqiStd] = useState<AqiStandard>(() => readStorage('havouz_std', 'us'));
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [air, setAir] = useState<AirQualityResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [offlineMsg, setOfflineMsg] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodingResult[]>([]);

  const fmt = (c?: number) => c === undefined ? '--' : Math.round(unit === 'F' ? c * 9 / 5 + 32 : c);

  const load = async (target: CityLocation) => {
    setCity(target);
    writeStorage('havouz_city', target);
    setLoading(true);
    try {
      const data = await fetchWeatherAndAir(target.lat, target.lon);
      setWeather(data.weather);
      setAir(data.air);
      setOfflineMsg(null);
      writeStorage('havouz_cache', { weather: data.weather, air: data.air, city: target });
    } catch {
      const cached = readStorage<{ weather: WeatherResponse; air: AirQualityResponse } | null>('havouz_cache', null);
      if (cached) {
        setWeather(cached.weather);
        setAir(cached.air);
        setOfflineMsg('Oxirgi saqlangan ma’lumot (offline)');
      } else {
        setOfflineMsg('Internet aloqasini tekshiring va qayta urinib ko‘ring.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const rev = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
          load({ name: rev.city, country: rev.country, lat: pos.coords.latitude, lon: pos.coords.longitude });
        },
        () => load(city),
        { timeout: 5000 }
      );
    } else {
      load(city);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(async () => {
      if (query.trim().length < 2) { setResults([]); return; }
      try { setResults(await searchCities(query)); } catch { setResults([]); }
    }, 350);
    return () => clearTimeout(t);
  }, [query]);

  const hourlyData = weather?.hourly.time.slice(0, 24).map((t, i) => ({
    time: t.slice(11, 16),
    temp: fmt(weather.hourly.temperature_2m[i]),
    precip: weather.hourly.precipitation_probability[i]
  })) ?? [];

  const aqiData = air?.hourly.time.slice(0, 24).map((t, i) => ({
    time: t.slice(11, 16),
    aqi: aqiStd === 'eu' ? air.hourly.european_aqi[i] : air.hourly.us_aqi[i],
    pm25: air.hourly.pm2_5[i],
    pm10: air.hourly.pm10[i]
  })) ?? [];

  const aqiVal = air?.current ? (aqiStd === 'eu' ? air.current.european_aqi : air.current.us_aqi) : undefined;
  const aqiMeta = getAqiMeta(aqiVal, aqiStd);
  const navItems: { id: TabId; label: string; icon: typeof CloudSun }[] = [
    { id: 'weather', label: 'Ob-havo', icon: CloudSun },
    { id: 'aqi', label: 'Havo sifati', icon: Wind },
    { id: 'globe', label: 'Globus', icon: Globe },
    { id: 'search', label: 'Qidiruv', icon: Search }
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="hidden md:flex flex-col w-64 p-4 border-r border-white/10 bg-slate-950/35">
        <div className="flex items-center gap-3 px-2 py-2 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center"><CloudSun className="w-5 h-5 text-white" /></div>
          <div><h1 className="font-bold text-white">HavoUZ PWA</h1><p className="text-[11px] text-slate-400">Open-Meteo</p></div>
        </div>
        <nav className="space-y-1.5 flex-1">
          {navItems.map((n) => (
            <button key={n.id} onClick={() => setTab(n.id)} className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${tab === n.id ? 'bg-sky-500/20 text-white border border-sky-400/40' : 'text-slate-300 hover:bg-white/5'}`}>
              <n.icon className="w-4 h-4" /> {n.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 pb-24 md:pb-8 px-4 md:px-7 pt-4 max-w-6xl mx-auto w-full space-y-4">
        <header className="flex items-center justify-between glass rounded-2xl px-4 py-3">
          <div>
            <h2 className="font-bold text-lg text-white">{city.name}</h2>
            <p className="text-xs text-slate-400">{city.country}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => { const u = unit === 'C' ? 'F' : 'C'; setUnit(u); writeStorage('havouz_unit', u); }} className="px-2.5 py-1.5 rounded-xl glass-soft text-xs font-semibold">°{unit}</button>
            <button onClick={() => load(city)} className="p-2 rounded-xl glass-soft"><RefreshCw className="w-4 h-4" /></button>
            <button onClick={() => navigator.geolocation?.getCurrentPosition(async (p) => { const r = await reverseGeocode(p.coords.latitude, p.coords.longitude); load({ name: r.city, country: r.country, lat: p.coords.latitude, lon: p.coords.longitude }); })} className="p-2 rounded-xl glass-soft text-sky-300"><LocateFixed className="w-4 h-4" /></button>
          </div>
        </header>

        {offlineMsg && <OfflineBanner title={offlineMsg} message="Internet aloqasini tekshiring yoki qayta urining." onRetry={() => load(city)} />}
        {loading && (tab === 'weather' || tab === 'aqi') && <SkeletonLoader />}

        {!loading && tab === 'weather' && weather && (
          <div className="space-y-4">
            <div className="glass rounded-3xl p-6 flex flex-col sm:flex-row justify-between gap-4">
              <div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-200">{getWmo(weather.current.weather_code).text}</span>
                <p className="text-6xl font-extrabold text-white mt-3">{fmt(weather.current.temperature_2m)}°{unit}</p>
                <p className="text-sm text-slate-300 mt-1">His qilinishi: {fmt(weather.current.apparent_temperature)}°{unit}</p>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:w-64">
                <div className="glass-soft rounded-2xl p-3"><p className="text-[11px] text-slate-400">Namlik</p><p className="font-bold text-lg">{weather.current.relative_humidity_2m}%</p></div>
                <div className="glass-soft rounded-2xl p-3"><p className="text-[11px] text-slate-400">Shamol</p><p className="font-bold text-lg">{Math.round(weather.current.wind_speed_10m)} km/s</p></div>
                <div className="glass-soft rounded-2xl p-3"><p className="text-[11px] text-slate-400">Bosim</p><p className="font-bold text-lg">{Math.round(weather.current.surface_pressure)}</p></div>
                <div className="glass-soft rounded-2xl p-3"><p className="text-[11px] text-slate-400">AQI</p><p className="font-bold text-lg" style={{ color: aqiMeta.color }}>{aqiVal ?? '--'}</p></div>
              </div>
            </div>
            <div className="glass rounded-3xl p-5 h-80">
              <h3 className="font-bold text-sm mb-3">24 soatlik harorat prognozi</h3>
              <ResponsiveContainer width="100%" height="88%">
                <AreaChart data={hourlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} />
                  <Area type="monotone" dataKey="temp" stroke="#38bdf8" fill="rgba(56,189,248,0.25)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {!loading && tab === 'aqi' && air && (
          <div className="space-y-4">
            <div className="glass rounded-3xl p-6 flex flex-col sm:flex-row justify-between gap-4">
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">{aqiStd === 'eu' ? 'European AQI' : 'US AQI'}</p>
                <p className="text-5xl font-extrabold mt-1" style={{ color: aqiMeta.color }}>{aqiVal ?? '--'}</p>
                <p className="font-semibold text-white mt-1">{aqiMeta.label}</p>
                <p className="text-xs text-slate-300 mt-1 max-w-md">{aqiMeta.advice}</p>
              </div>
              <div className="flex gap-1 self-start p-1 rounded-xl bg-slate-900/60 border border-white/10">
                <button onClick={() => { setAqiStd('us'); writeStorage('havouz_std', 'us'); }} className={`px-3 py-1 rounded-lg text-xs font-semibold ${aqiStd === 'us' ? 'bg-sky-500/30 text-white' : 'text-slate-400'}`}>US AQI</button>
                <button onClick={() => { setAqiStd('eu'); writeStorage('havouz_std', 'eu'); }} className={`px-3 py-1 rounded-lg text-xs font-semibold ${aqiStd === 'eu' ? 'bg-sky-500/30 text-white' : 'text-slate-400'}`}>EU AQI</button>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              {[['PM2.5', air.current.pm2_5], ['PM10', air.current.pm10], ['NO₂', air.current.nitrogen_dioxide], ['O₃', air.current.ozone], ['SO₂', air.current.sulphur_dioxide], ['CO', air.current.carbon_monoxide]].map(([lbl, v]) => (
                <div key={String(lbl)} className="glass-soft rounded-2xl p-3">
                  <p className="text-xs text-slate-400">{lbl}</p>
                  <p className="text-lg font-bold text-white mt-1">{Number(v).toFixed(1)}</p>
                  <p className="text-[10px] text-slate-400">µg/m³</p>
                </div>
              ))}
            </div>
            <div className="glass rounded-3xl p-5 h-80">
              <h3 className="font-bold text-sm mb-3">24 soatlik AQI / PM2.5 / PM10</h3>
              <ResponsiveContainer width="100%" height="88%">
                <LineChart data={aqiData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} />
                  <Line type="monotone" dataKey="aqi" stroke={aqiMeta.color} strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="pm25" stroke="#38bdf8" dot={false} />
                  <Line type="monotone" dataKey="pm10" stroke="#a78bfa" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {tab === 'globe' && <GlobeView unit={unit} aqiStd={aqiStd} onSelectCity={(c) => { load(c); setTab('weather'); }} />}

        {tab === 'search' && (
          <div className="glass rounded-3xl p-5 space-y-3">
            <h3 className="font-bold text-white">Shahar qidirish (Open-Meteo Geocoding)</h3>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Masalan: Samarqand, Buxoro, London..." className="w-full px-4 py-2.5 rounded-xl bg-slate-950/60 border border-white/15 text-sm text-white" />
            <div className="space-y-2">
              {results.map((r) => (
                <button key={`${r.latitude}-${r.longitude}`} onClick={() => { load({ name: r.name, country: r.country ?? '', lat: r.latitude, lon: r.longitude }); setTab('weather'); }} className="w-full text-left glass-soft rounded-xl px-4 py-2.5 hover:bg-sky-500/15">
                  <p className="font-semibold text-sm text-white">{r.name}</p>
                  <p className="text-xs text-slate-400">{[r.admin1, r.country].filter(Boolean).join(', ')}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-slate-950/90 backdrop-blur-xl border-t border-white/10 grid grid-cols-4 py-2">
        {navItems.map((n) => (
          <button key={n.id} onClick={() => setTab(n.id)} className={`flex flex-col items-center gap-0.5 text-[10px] ${tab === n.id ? 'text-sky-400 font-semibold' : 'text-slate-400'}`}>
            <n.icon className="w-5 h-5" />
            {n.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
