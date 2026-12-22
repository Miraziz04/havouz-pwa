export interface WmoMeta {
  text: string;
  icon: 'sun' | 'cloud-sun' | 'cloud' | 'cloud-fog' | 'cloud-drizzle' | 'cloud-rain' | 'cloud-snow' | 'cloud-lightning';
  color: string;
}

export const WMO_UZ: Record<number, WmoMeta> = {
  0: { text: 'Ochiq havo', icon: 'sun', color: '#fbbf24' },
  1: { text: 'Asosan ochiq', icon: 'sun', color: '#fcd34d' },
  2: { text: 'Qisman bulutli', icon: 'cloud-sun', color: '#93c5fd' },
  3: { text: 'Bulutli', icon: 'cloud', color: '#cbd5e1' },
  45: { text: 'Tuman', icon: 'cloud-fog', color: '#94a3b8' },
  48: { text: 'Qirovli tuman', icon: 'cloud-fog', color: '#cbd5e1' },
  51: { text: 'Yengil mayda yomg‘ir', icon: 'cloud-drizzle', color: '#60a5fa' },
  53: { text: 'Mayda yomg‘ir', icon: 'cloud-drizzle', color: '#60a5fa' },
  55: { text: 'Qalin mayda yomg‘ir', icon: 'cloud-drizzle', color: '#3b82f6' },
  61: { text: 'Yengil yomg‘ir', icon: 'cloud-rain', color: '#60a5fa' },
  63: { text: 'Yomg‘ir', icon: 'cloud-rain', color: '#3b82f6' },
  65: { text: 'Kuchli yomg‘ir', icon: 'cloud-rain', color: '#2563eb' },
  71: { text: 'Yengil qor', icon: 'cloud-snow', color: '#bae6fd' },
  73: { text: 'Qor', icon: 'cloud-snow', color: '#7dd3fc' },
  75: { text: 'Kuchli qor', icon: 'cloud-snow', color: '#e0f2fe' },
  80: { text: 'Qisqa yomg‘ir', icon: 'cloud-rain', color: '#60a5fa' },
  81: { text: 'Jala yomg‘ir', icon: 'cloud-rain', color: '#3b82f6' },
  82: { text: 'Kuchli jala', icon: 'cloud-lightning', color: '#a78bfa' },
  95: { text: 'Momaqaldiroq', icon: 'cloud-lightning', color: '#a78bfa' },
  96: { text: 'Do‘lli momaqaldiroq', icon: 'cloud-lightning', color: '#c4b5fd' },
  99: { text: 'Kuchli do‘l va momaqaldiroq', icon: 'cloud-lightning', color: '#c4b5fd' }
};

export const getWmo = (code: number): WmoMeta =>
  WMO_UZ[code] ?? { text: 'O‘zgaruvchan ob-havo', icon: 'cloud', color: '#94a3b8' };
