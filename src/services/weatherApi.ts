import { WeatherData, ForecastData, DailyForecast, CombinedWeatherData, HourlyForecast } from '@/types/weather';
import { OPENWEATHER_API_KEY, OPENWEATHER_BASE_URL } from '@/constants/config';

// Geocoding API base URL
const GEO_BASE_URL = 'https://api.openweathermap.org/geo/1.0';

// Geocoding: Convert city name to coordinates
interface GeoLocation {
  name: string;
  local_names?: Record<string, string>;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

export async function geocodeCity(city: string): Promise<GeoLocation> {
  const response = await fetch(
    `${GEO_BASE_URL}/direct?q=${encodeURIComponent(city)}&limit=1&appid=${OPENWEATHER_API_KEY}`
  );

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('API key is invalid or not yet activated. Please verify your email and wait a few minutes for the key to activate.');
    }
    throw new Error('Failed to geocode city');
  }

  const data: GeoLocation[] = await response.json();
  
  if (data.length === 0) {
    throw new Error('City not found. Please check the spelling and try again.');
  }

  return data[0];
}

export async function getWeatherByCity(city: string): Promise<CombinedWeatherData> {
  // First, geocode the city to get coordinates
  const location = await geocodeCity(city);
  
  // Then get weather using coordinates
  return getWeatherByCoords(location.lat, location.lon);
}

export async function getWeatherByCoords(lat: number, lon: number): Promise<CombinedWeatherData> {
  // Get current weather
  const currentResponse = await fetch(
    `${OPENWEATHER_BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`
  );

  if (!currentResponse.ok) {
    if (currentResponse.status === 401) {
      throw new Error('API key is invalid or not yet activated. Please verify your email and wait a few minutes for the key to activate.');
    }
    throw new Error('Failed to fetch weather data');
  }

  const currentData: WeatherData = await currentResponse.json();

  // Get 5-day forecast
  const forecastResponse = await fetch(
    `${OPENWEATHER_BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`
  );

  if (!forecastResponse.ok) {
    throw new Error('Failed to fetch forecast data');
  }

  const forecastData: ForecastData = await forecastResponse.json();
  const dailyForecast = processForecastData(forecastData);
  const hourlyForecast = processHourlyData(forecastData);

  return {
    current: currentData,
    forecast: dailyForecast,
    hourly: hourlyForecast,
  };
}

// Process 3-hour forecast data into daily forecasts
function processForecastData(data: ForecastData): DailyForecast[] {
  const dailyMap = new Map<string, {
    temps: number[];
    conditions: { id: number; main: string; description: string; icon: string }[];
    pops: number[];
    humidities: number[];
    wind_speeds: number[];
    pressures: number[];
  }>();

  data.list.forEach((item) => {
    const date = item.dt_txt.split(' ')[0];
    
    if (!dailyMap.has(date)) {
      dailyMap.set(date, { temps: [], conditions: [], pops: [], humidities: [], wind_speeds: [], pressures: [] });
    }
    
    const day = dailyMap.get(date)!;
    day.temps.push(item.main.temp);
    day.conditions.push(item.weather[0]);
    day.pops.push(item.pop);
    day.humidities.push(item.main.humidity);
    day.wind_speeds.push(item.wind.speed);
    day.pressures.push(item.main.pressure);
  });

  const dailyForecasts: DailyForecast[] = [];
  
  // Get sunrise/sunset from city data
  const sunrise = data.city.sunrise;
  const sunset = data.city.sunset;
  
  dailyMap.forEach((value, date, map) => {
    const dayDate = new Date(date);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    let dayName: string;
    if (dayDate.toDateString() === today.toDateString()) {
      dayName = 'Today';
    } else if (dayDate.toDateString() === tomorrow.toDateString()) {
      dayName = 'Tomorrow';
    } else {
      dayName = dayDate.toLocaleDateString('en-US', { weekday: 'short' });
    }

    // Get the most common condition (usually midday)
    const middayIndex = Math.floor(value.conditions.length / 2);
    
    // Calculate day offset for sunrise/sunset (approximate)
    const dayIndex = Array.from(map.keys()).indexOf(date);
    const dayOffset = dayIndex * 24 * 60 * 60; // seconds per day
    
    dailyForecasts.push({
      date,
      dayName,
      temp_max: Math.max(...value.temps),
      temp_min: Math.min(...value.temps),
      condition: value.conditions[middayIndex] || value.conditions[0],
      pop: Math.max(...value.pops) * 100,
      humidity: Math.round(value.humidities.reduce((a, b) => a + b, 0) / value.humidities.length),
      wind_speed: value.wind_speeds.reduce((a, b) => a + b, 0) / value.wind_speeds.length,
      pressure: Math.round(value.pressures.reduce((a, b) => a + b, 0) / value.pressures.length),
      sunrise: sunrise + dayOffset,
      sunset: sunset + dayOffset,
    });
  });

  return dailyForecasts.slice(0, 7);
}

// Process 3-hour forecast data into hourly forecasts for micro-forecast
function processHourlyData(data: ForecastData): HourlyForecast[] {
  return data.list.slice(0, 8).map((item) => ({
    dt: item.dt,
    temp: item.main.temp,
    feels_like: item.main.feels_like,
    humidity: item.main.humidity,
    weather: item.weather,
    wind_speed: item.wind.speed,
    pop: item.pop * 100,
  }));
}

// Get wind direction from degrees
export function getWindDirection(deg: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(deg / 22.5) % 16;
  return directions[index];
}

// Convert Celsius to Fahrenheit
export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9/5) + 32;
}

// Convert m/s to mph
export function msToMph(ms: number): number {
  return ms * 2.237;
}

// Convert meters to miles
export function metersToMiles(meters: number): number {
  return meters / 1609.344;
}

// Format Unix timestamp to local time
export function formatTime(timestamp: number, timezone: number): string {
  const date = new Date((timestamp + timezone) * 1000);
  return date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC'
  });
}
