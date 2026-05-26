export interface WeatherData {
  temperature: number;
  windSpeed: number;
  precipitation: number;
  weatherCode: number;
  description: string;
}

export interface ForecastDay {
  date: string;
  maxTemp: number;
  minTemp: number;
  windSpeed: number;
  precipitation: number;
  weatherCode: number;
  description: string;
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,wind_speed_10m,precipitation,weather_code` +
    `&temperature_unit=celsius&wind_speed_unit=kmh`;

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(`Error fetching weather data: ${data.message}`);
  }

  const code: number = data.current.weather_code;

  return {
    temperature: data.current.temperature_2m,
    windSpeed: data.current.wind_speed_10m,
    precipitation: data.current.precipitation,
    weatherCode: code,
    description: describeCode(code),
  };
}

export async function fetchForecast(lat: number, lon: number): Promise<ForecastDay[]> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&daily=temperature_2m_max,temperature_2m_min,wind_speed_10m_max,precipitation_sum,weather_code` +
    `&temperature_unit=celsius&wind_speed_unit=kmh&timezone=auto`;

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(`Error fetching forecast: ${data.message}`);
  }

  const { daily } = data;
  return (daily.time as string[]).map((date: string, i: number) => ({
    date,
    maxTemp: daily.temperature_2m_max[i],
    minTemp: daily.temperature_2m_min[i],
    windSpeed: daily.wind_speed_10m_max[i],
    precipitation: daily.precipitation_sum[i],
    weatherCode: daily.weather_code[i],
    description: describeCode(daily.weather_code[i]),
  }));
}

export function describeCode(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code <= 9) return 'Overcast';
  if (code <= 19) return 'Fog';
  if (code <= 29) return 'Drizzle';
  if (code <= 39) return 'Rain';
  if (code <= 49) return 'Freezing rain';
  if (code <= 59) return 'Snow fall';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain showers';
  if (code <= 86) return 'Snow showers';
  if (code <= 99) return 'Thunderstorm';
  return 'Unknown';
}