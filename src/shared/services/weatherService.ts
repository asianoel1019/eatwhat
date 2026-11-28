import type { WeatherContext } from '@/shared/types';

const WEATHER_TTL_MS = 30 * 60 * 1000;
let cachedWeather: { key: string; data: WeatherContext } | null = null;

/**
 * Open-Meteo 免費即時氣象感知 (免 API Key、30 分鐘快取、離線 2 秒自動降級)
 */
export async function fetchLocalWeather(lat: number, lon: number): Promise<WeatherContext | null> {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  if (cachedWeather && cachedWeather.key === key && Date.now() - cachedWeather.data.fetchedAt < WEATHER_TTL_MS) {
    return cachedWeather.data;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&current=temperature_2m,precipitation,weather_code&timezone=auto`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) return null;
    const json = await res.json();
    const cur = json?.current;
    if (!cur) return null;

    const temperatureC = Math.round(Number(cur.temperature_2m ?? 25));
    const precipitationMm = Number(cur.precipitation ?? 0);
    const weatherCode = Number(cur.weather_code ?? 0);

    const isRainy = precipitationMm >= 0.3 || (weatherCode >= 51 && weatherCode <= 99);
    const isHot = temperatureC >= 31;
    const isCold = temperatureC <= 16;

    const label = isRainy
      ? `🌧️ ${temperatureC}°C 雨天模式`
      : isHot
        ? `🥵 ${temperatureC}°C 炎熱模式`
        : isCold
          ? `🥶 ${temperatureC}°C 天冷暖胃`
          : `🌤️ ${temperatureC}°C 舒適天氣`;

    const data: WeatherContext = {
      temperatureC,
      precipitationMm,
      weatherCode,
      isRainy,
      isHot,
      isCold,
      label,
      fetchedAt: Date.now(),
    };
    cachedWeather = { key, data };
    return data;
  } catch {
    return null;
  }
}
