import { WeatherCondition, WeatherData } from '../types/transit';

const PUNE_LAT = 18.5204;
const PUNE_LNG = 73.8567;

export function buildWeatherFromMetrics(
  tempC: number,
  feelsLikeC: number,
  rainProb: number,
  windKmh: number,
  humidity: number,
  wmoCode: number | undefined,
  source: WeatherData['source']
): WeatherData {
  let condition: WeatherCondition = 'clear';
  let conditionLabel = 'Clear Pune Sky';

  if (wmoCode !== undefined) {
    if ([61, 63, 80, 81, 51, 53, 55].includes(wmoCode)) {
      condition = 'rain';
      conditionLabel = 'Light to Moderate Rain';
    } else if ([65, 82, 95, 96, 99].includes(wmoCode)) {
      condition = 'heavy-rain';
      conditionLabel = 'Monsoon Heavy Rain';
    } else if ([1, 2, 3, 45, 48].includes(wmoCode)) {
      condition = 'partly-cloudy';
      conditionLabel = 'Partly Cloudy';
    }
  }

  if (tempC >= 36 && condition !== 'rain' && condition !== 'heavy-rain') {
    condition = 'extreme-heat';
    conditionLabel = 'Extreme Afternoon Heat';
  } else if (rainProb >= 70 && condition === 'clear') {
    condition = 'rain';
    conditionLabel = 'Showers Expected';
  }

  return decorateWeatherAdvisory({
    temperatureC: Math.round(tempC),
    feelsLikeC: Math.round(feelsLikeC),
    condition,
    conditionLabel,
    rainProbability: Math.round(rainProb),
    windSpeedKmh: Math.round(windKmh),
    humidity: Math.round(humidity),
    smartSuggestion: '',
    source,
    updatedAt: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
  });
}

export function decorateWeatherAdvisory(base: WeatherData): WeatherData {
  if (base.condition === 'heavy-rain' || base.condition === 'rain') {
    return {
      ...base,
      alertTitle:
        base.condition === 'heavy-rain'
          ? 'IMD Pune Rain & Waterlogging Advisory'
          : 'Rain Alert Across Pune Corridors',
      alertMessage:
        'Expect slower surface traffic near Deccan, Swargate & Nagar Road. Prefer covered Metro or AC Cab.',
      alertSeverity: base.condition === 'heavy-rain' ? 'danger' : 'warning',
      smartSuggestion:
        'It is raining — PuneriPaths is prioritizing covered Pune Metro, AC Cab & routes with minimal walking.',
    };
  }

  if (base.condition === 'extreme-heat' || base.temperatureC >= 35) {
    return {
      ...base,
      alertTitle: 'High UV & Heat Advisory',
      alertMessage: `Temperatures reaching ${base.temperatureC}°C. Avoid prolonged outdoor walking or midday two-wheeler rides.`,
      alertSeverity: 'warning',
      smartSuggestion:
        'High afternoon heat — shaded AC Pune Metro & Cab routes are boosted for comfort.',
    };
  }

  return {
    ...base,
    alertTitle: 'Smooth Commute Conditions',
    alertMessage: 'No weather disruptions reported across Purple & Aqua Metro lines or PMPML routes.',
    alertSeverity: 'info',
    smartSuggestion:
      'Pleasant weather in Pune — walking, two-wheelers, Metro & PMPML are all great choices.',
  };
}

export function createScenarioWeather(scenario: WeatherCondition): WeatherData {
  const now = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  switch (scenario) {
    case 'heavy-rain':
      return decorateWeatherAdvisory({
        temperatureC: 23,
        feelsLikeC: 24,
        condition: 'heavy-rain',
        conditionLabel: 'Heavy Monsoon Downpour',
        rainProbability: 92,
        windSpeedKmh: 28,
        humidity: 91,
        smartSuggestion: '',
        source: 'simulated',
        updatedAt: now,
      });
    case 'rain':
      return decorateWeatherAdvisory({
        temperatureC: 24,
        feelsLikeC: 25,
        condition: 'rain',
        conditionLabel: 'Passing Pune Showers',
        rainProbability: 78,
        windSpeedKmh: 19,
        humidity: 84,
        smartSuggestion: '',
        source: 'simulated',
        updatedAt: now,
      });
    case 'extreme-heat':
      return decorateWeatherAdvisory({
        temperatureC: 39,
        feelsLikeC: 42,
        condition: 'extreme-heat',
        conditionLabel: 'Peak Summer Heat',
        rainProbability: 5,
        windSpeedKmh: 14,
        humidity: 26,
        smartSuggestion: '',
        source: 'simulated',
        updatedAt: now,
      });
    case 'partly-cloudy':
      return decorateWeatherAdvisory({
        temperatureC: 27,
        feelsLikeC: 28,
        condition: 'partly-cloudy',
        conditionLabel: 'Breezy & Partly Cloudy',
        rainProbability: 20,
        windSpeedKmh: 16,
        humidity: 58,
        smartSuggestion: '',
        source: 'simulated',
        updatedAt: now,
      });
    default:
      return decorateWeatherAdvisory({
        temperatureC: 26,
        feelsLikeC: 26,
        condition: 'clear',
        conditionLabel: 'Pleasant Pune Evening',
        rainProbability: 10,
        windSpeedKmh: 12,
        humidity: 48,
        smartSuggestion: '',
        source: 'simulated',
        updatedAt: now,
      });
  }
}

const WEATHER_CACHE_KEY = 'puneripaths_weather_cache';
const WEATHER_CACHE_TTL_MS = 5 * 60 * 1000;

export function getCachedPuneWeather(): WeatherData | null {
  try {
    const raw = sessionStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { timestamp: number; data: WeatherData };
    if (Date.now() - parsed.timestamp <= WEATHER_CACHE_TTL_MS && parsed.data) {
      return parsed.data;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function cachePuneWeather(data: WeatherData): WeatherData {
  try {
    sessionStorage.setItem(
      WEATHER_CACHE_KEY,
      JSON.stringify({ timestamp: Date.now(), data })
    );
  } catch {
    // Ignore storage errors
  }
  return data;
}

async function fetchWithTimeout(url: string, timeoutMs = 3500): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchLivePuneWeather(
  openWeatherApiKey?: string
): Promise<WeatherData> {
  // 1. Use OpenWeatherMap if user configured an API key
  if (openWeatherApiKey && openWeatherApiKey.trim().length > 8) {
    try {
      const res = await fetchWithTimeout(
        `https://api.openweathermap.org/data/2.5/weather?lat=${PUNE_LAT}&lon=${PUNE_LNG}&units=metric&appid=${encodeURIComponent(
          openWeatherApiKey.trim()
        )}`
      );
      if (res.ok) {
        const data = await res.json();
        const weatherId = Number(data.weather?.[0]?.id ?? 800);
        const isHeavyRain = weatherId >= 200 && weatherId <= 504 && weatherId !== 500;
        const isRain = weatherId >= 300 && weatherId < 600;
        const temp = Number(data.main?.temp ?? 26);
        const feels = Number(data.main?.feels_like ?? temp);
        const windKmh = Number(data.wind?.speed ?? 3.5) * 3.6;
        const humidity = Number(data.main?.humidity ?? 55);

        let condition: WeatherCondition = 'clear';
        if (isHeavyRain) condition = 'heavy-rain';
        else if (isRain) condition = 'rain';
        else if (temp >= 36) condition = 'extreme-heat';
        else if (weatherId > 800) condition = 'partly-cloudy';

        return cachePuneWeather(
          decorateWeatherAdvisory({
            temperatureC: Math.round(temp),
            feelsLikeC: Math.round(feels),
            condition,
            conditionLabel: String(data.weather?.[0]?.description ?? 'Clear')
              .replace(/\b\w/g, (c) => c.toUpperCase()),
            rainProbability: isHeavyRain ? 90 : isRain ? 70 : 12,
            windSpeedKmh: Math.round(windKmh),
            humidity: Math.round(humidity),
            smartSuggestion: '',
            source: 'openweathermap',
            updatedAt: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
          })
        );
      }
    } catch {
      // Fallback to Open-Meteo
    }
  }

  // 2. Open-Meteo live free weather API for Pune (no API key required)
  try {
    const res = await fetchWithTimeout(
      `https://api.open-meteo.com/v1/forecast?latitude=${PUNE_LAT}&longitude=${PUNE_LNG}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=precipitation_probability&forecast_days=1&timezone=Asia%2FKolkata`
    );
    if (res.ok) {
      const data = await res.json();
      const cur = data.current;
      const rainProb = Number(data.hourly?.precipitation_probability?.[0] ?? 15);
      return cachePuneWeather(
        buildWeatherFromMetrics(
          Number(cur.temperature_2m ?? 26),
          Number(cur.apparent_temperature ?? 26),
          rainProb,
          Number(cur.wind_speed_10m ?? 12),
          Number(cur.relative_humidity_2m ?? 50),
          Number(cur.weather_code ?? 1),
          'open-meteo'
        )
      );
    }
  } catch {
    // Fallback below
  }

  return createScenarioWeather('partly-cloudy');
}
