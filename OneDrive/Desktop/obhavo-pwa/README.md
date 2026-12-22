# HavoUZ — Ob-havo va Havo Sifati PWA

Open-Meteo API asosida yaratilgan zamonaviy React + TypeScript + Vite + Tailwind CSS + PWA veb-ilovasi.

## O‘rnatish va ishga tushirish

```bash
npm install
npm run dev
```

## Production build (PWA bilan)

```bash
npm run build
npm run preview
```

## Imkoniyatlar
- Open-Meteo Weather Forecast API (joriy, 24 soatlik va 7 kunlik prognoz, WMO o‘zbekcha tavsiflari)
- Open-Meteo Air Quality API (US AQI / European AQI, PM2.5, PM10, NO₂, O₃, SO₂, CO)
- Geocoding API va Reverse Geocoding API
- `world-atlas` TopoJSON asosidagi interaktiv 3D Mini Globus (davlat chegaralari va nomlari)
- `localStorage` kesh, `AbortController` timeout, Offline UI va Skeleton Loader
- `vite-plugin-pwa` orqali to‘liq PWA qo‘llab-quvvatlovi
