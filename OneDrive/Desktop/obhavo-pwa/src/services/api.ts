import type { AirQualityResponse, WeatherResponse } from '../types/weather';

export async function fetchWithTimeout<T>(url: string, timeoutMs = 10000): Promise<T> {
  if (!navigator.onLine) {
    throw new Error('OFFLINE');
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchWeatherAndAir(lat: number, lon: number): Promise<{ weather: WeatherResponse; air: AirQualityResponse }> {
  const wUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,surface_pressure,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max&timezone=auto&forecast_days=7`;
  const aUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,european_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone&hourly=pm10,pm2_5,us_aqi,european_aqi&timezone=auto&forecast_days=2`;
  const [weather, air] = await Promise.all([
    fetchWithTimeout<WeatherResponse>(wUrl),
    fetchWithTimeout<AirQualityResponse>(aUrl)
  ]);
  return { weather, air };
}

export interface GeocodingResult {
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export async function searchCities(query: string): Promise<GeocodingResult[]> {
  if (query.trim().length < 2) return [];
  const data = await fetchWithTimeout<{ results?: GeocodingResult[] }>(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=8&language=uz&format=json`
  );
  return data.results ?? [];
}

export async function reverseGeocode(lat: number, lon: number, fallbackCountry = ''): Promise<{ city: string; country: string }> {
  try {
    const data = await fetchWithTimeout<{ city?: string; locality?: string; principalSubdivision?: string; countryName?: string }>(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=uz`,
      6000
    );
    return {
      city: data.city || data.locality || data.principalSubdivision || fallbackCountry || 'Tanlangan nuqta',
      country: data.countryName || fallbackCountry || 'Xalqaro hudud'
    };
  } catch {
    return { city: fallbackCountry || 'Tanlangan nuqta', country: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°` };
  }
}
