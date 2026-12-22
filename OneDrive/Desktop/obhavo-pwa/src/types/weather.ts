export interface CityLocation {
  name: string;
  country: string;
  lat: number;
  lon: number;
}

export interface WeatherResponse {
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    precipitation: number;
    weather_code: number;
    surface_pressure: number;
    wind_speed_10m: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: number[];
    weather_code: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    uv_index_max: number[];
  };
}

export interface AirQualityResponse {
  current: {
    us_aqi: number;
    european_aqi: number;
    pm10: number;
    pm2_5: number;
    carbon_monoxide: number;
    nitrogen_dioxide: number;
    sulphur_dioxide: number;
    ozone: number;
  };
  hourly: {
    time: string[];
    pm10: number[];
    pm2_5: number[];
    us_aqi: number[];
    european_aqi: number[];
  };
}

export type TabId = 'weather' | 'aqi' | 'globe' | 'search';
export type TempUnit = 'C' | 'F';
export type AqiStandard = 'us' | 'eu';
