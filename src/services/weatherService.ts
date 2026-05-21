export interface WeatherData {
    temperature: number;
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

    return {
        temperature: data.current.temperature_2m,
        windSpeed: data.current.wind_speed_10m,
        precipitation: data.current.precipitation,
        weatherCode: data.current.weather_code,
        description: data.current.weather_description,
    };
}

function describeCode(code: number): string {
    if (code === 0) return 'Clear sky';
    if (code <= 3) return 'Partly cloudy';
    if (code <= 67) return 'Rain';
    if (code <= 77) return 'Snow';
    if (code <= 82) return 'Rain showers';
    if (code <= 99) return 'Thunderstorm';
    return 'Unknown';
}