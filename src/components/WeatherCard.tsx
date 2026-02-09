'use client';

import { WeatherData, TemperatureUnit } from '@/types/weather';
import { getWindDirection, celsiusToFahrenheit, msToMph, metersToMiles, formatTime } from '@/services/weatherApi';
import {
  Sun,
  Moon,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudDrizzle,
  CloudFog,
  Wind,
  Droplets,
  Thermometer,
  Eye,
  Gauge,
  CloudSun,
  CloudMoon,
  Snowflake,
  Sunrise,
  Sunset,
  MapPin,
  Clock,
  TrendingUp,
  TrendingDown,
  Compass,
  Activity,
  Waves,
} from 'lucide-react';

interface WeatherCardProps {
  weather: WeatherData;
  unit: TemperatureUnit;
}

const getWeatherIcon = (weatherId: number, icon: string, size: number = 80) => {
  const iconProps = { size, strokeWidth: 1.5 };
  const isDay = icon.includes('d');
  
  if (weatherId >= 200 && weatherId < 300) {
    return <CloudLightning {...iconProps} className="text-yellow-400 drop-shadow-lg" />;
  }
  if (weatherId >= 300 && weatherId < 400) {
    return <CloudDrizzle {...iconProps} className="text-blue-400 drop-shadow-lg" />;
  }
  if (weatherId >= 500 && weatherId < 600) {
    return <CloudRain {...iconProps} className="text-blue-500 drop-shadow-lg" />;
  }
  if (weatherId >= 600 && weatherId < 700) {
    if (weatherId === 602 || weatherId === 622) {
      return <Snowflake {...iconProps} className="text-blue-200 drop-shadow-lg" />;
    }
    return <CloudSnow {...iconProps} className="text-blue-200 drop-shadow-lg" />;
  }
  if (weatherId >= 700 && weatherId < 800) {
    return <CloudFog {...iconProps} className="text-gray-400 drop-shadow-lg" />;
  }
  if (weatherId === 800) {
    return isDay ? (
      <Sun {...iconProps} className="text-[#FF7A00] drop-shadow-[0_0_15px_rgba(255,122,0,0.5)]" />
    ) : (
      <Moon {...iconProps} className="text-indigo-300 drop-shadow-[0_0_15px_rgba(165,180,252,0.5)]" />
    );
  }
  if (weatherId === 801) {
    return isDay ? (
      <CloudSun {...iconProps} className="text-[#FF7A00] drop-shadow-lg" />
    ) : (
      <CloudMoon {...iconProps} className="text-gray-400 drop-shadow-lg" />
    );
  }
  if (weatherId >= 802) {
    return <Cloud {...iconProps} className="text-gray-400 drop-shadow-lg" />;
  }
  return <Cloud {...iconProps} className="text-gray-400 drop-shadow-lg" />;
};

const getUVDescription = (temp: number): { level: string; color: string } => {
  if (temp > 30) return { level: 'Very High', color: 'text-red-500' };
  if (temp > 25) return { level: 'High', color: 'text-orange-500' };
  if (temp > 20) return { level: 'Moderate', color: 'text-yellow-500' };
  if (temp > 15) return { level: 'Low', color: 'text-green-500' };
  return { level: 'Minimal', color: 'text-blue-400' };
};

const getAirQuality = (visibility: number): { level: string; color: string } => {
  if (visibility >= 10000) return { level: 'Excellent', color: 'text-green-500' };
  if (visibility >= 5000) return { level: 'Good', color: 'text-green-400' };
  if (visibility >= 2000) return { level: 'Moderate', color: 'text-yellow-500' };
  if (visibility >= 1000) return { level: 'Poor', color: 'text-orange-500' };
  return { level: 'Very Poor', color: 'text-red-500' };
};

const getHumidityLevel = (humidity: number): { level: string; color: string } => {
  if (humidity >= 80) return { level: 'Very Humid', color: 'text-blue-500' };
  if (humidity >= 60) return { level: 'Humid', color: 'text-blue-400' };
  if (humidity >= 40) return { level: 'Comfortable', color: 'text-green-500' };
  if (humidity >= 20) return { level: 'Dry', color: 'text-yellow-500' };
  return { level: 'Very Dry', color: 'text-orange-500' };
};

const getWindLevel = (speed: number): { level: string; color: string } => {
  if (speed >= 20) return { level: 'Strong', color: 'text-red-500' };
  if (speed >= 10) return { level: 'Moderate', color: 'text-orange-500' };
  if (speed >= 5) return { level: 'Light', color: 'text-yellow-500' };
  if (speed >= 1) return { level: 'Calm', color: 'text-green-500' };
  return { level: 'Still', color: 'text-blue-400' };
};

export default function WeatherCard({ weather, unit }: WeatherCardProps) {
  const temp = unit === 'celsius' ? weather.main.temp : celsiusToFahrenheit(weather.main.temp);
  const feelsLike = unit === 'celsius' ? weather.main.feels_like : celsiusToFahrenheit(weather.main.feels_like);
  const tempMin = unit === 'celsius' ? weather.main.temp_min : celsiusToFahrenheit(weather.main.temp_min);
  const tempMax = unit === 'celsius' ? weather.main.temp_max : celsiusToFahrenheit(weather.main.temp_max);
  const tempUnit = unit === 'celsius' ? '°C' : '°F';
  const windSpeedValue = unit === 'celsius' ? weather.wind.speed : msToMph(weather.wind.speed);
  const windSpeedUnit = unit === 'celsius' ? 'm/s' : 'mph';
  const visibility = unit === 'celsius' 
    ? `${(weather.visibility / 1000).toFixed(1)} km` 
    : `${metersToMiles(weather.visibility).toFixed(1)} mi`;
  const windDir = getWindDirection(weather.wind.deg);

  const uvInfo = getUVDescription(weather.main.temp);
  const airQuality = getAirQuality(weather.visibility);
  const humidityInfo = getHumidityLevel(weather.main.humidity);
  const windInfo = getWindLevel(weather.wind.speed);

  const localTime = new Date((weather.dt + weather.timezone) * 1000).toLocaleString('en-US', {
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC'
  });

  const daylightHours = ((weather.sys.sunset - weather.sys.sunrise) / 3600).toFixed(1);
  const currentTime = weather.dt;
  const isDay = currentTime > weather.sys.sunrise && currentTime < weather.sys.sunset;

  return (
    <div className="w-full animate-fade-in">
      <div className="neu-card rounded-2xl sm:rounded-3xl overflow-hidden">
        {/* Hero Section - Compact on mobile */}
        <div className={`relative p-4 sm:p-6 md:p-8 ${isDay ? 'bg-gradient-to-br from-[#FF7A00]/10 via-transparent to-blue-500/10' : 'bg-gradient-to-br from-indigo-900/20 via-transparent to-purple-900/20'}`}>
          {/* Location Header */}
          <div className="flex items-start justify-between mb-3 sm:mb-4 md:mb-6">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-1">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00] flex-shrink-0" />
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold gradient-text truncate">{weather.name}</h2>
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2">
                <span className="text-base sm:text-lg">{getCountryFlag(weather.sys.country)}</span>
                {weather.sys.country}
              </p>
            </div>
            <div className="text-right flex-shrink-0 ml-2">
              <div className="flex items-center justify-end gap-1 text-gray-400 dark:text-gray-500 text-[10px] sm:text-xs mb-0.5">
                <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>Local Time</span>
              </div>
              <p className="text-sm sm:text-base md:text-lg font-semibold text-gray-700 dark:text-gray-200 tabular-nums">{localTime}</p>
            </div>
          </div>

          {/* Main Temperature Display */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 sm:gap-4 md:gap-6">
              <div className="relative">
                <div className="absolute inset-0 blur-xl sm:blur-2xl opacity-30 bg-[#FF7A00] rounded-full" />
                <div className="relative neu-icon p-3 sm:p-4 md:p-6 rounded-full">
                  {getWeatherIcon(weather.weather[0].id, weather.weather[0].icon, typeof window !== 'undefined' && window.innerWidth < 640 ? 48 : 72)}
                </div>
              </div>
              <div>
                <div className="flex items-start">
                  <span className="text-5xl sm:text-6xl md:text-7xl font-bold text-gray-800 dark:text-white tracking-tight">
                    {Math.round(temp)}
                  </span>
                  <span className="text-lg sm:text-xl md:text-2xl text-gray-500 dark:text-gray-400 mt-1 sm:mt-2">{tempUnit}</span>
                </div>
                <p className="text-sm sm:text-base md:text-xl text-gray-600 dark:text-gray-300 capitalize font-medium">
                  {weather.weather[0].description}
                </p>
              </div>
            </div>
            
            {/* High/Low - Hidden on very small screens */}
            <div className="hidden sm:flex flex-col gap-1.5 sm:gap-2">
              <div className="flex items-center gap-1.5 sm:gap-2 neu-pressed rounded-lg sm:rounded-xl px-2 sm:px-3 md:px-4 py-1.5 sm:py-2">
                <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-red-400" />
                <span className="text-[10px] sm:text-xs md:text-sm text-gray-500 dark:text-gray-400">High</span>
                <span className="font-bold text-xs sm:text-sm md:text-base text-gray-700 dark:text-gray-200">{Math.round(tempMax)}°</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 neu-pressed rounded-lg sm:rounded-xl px-2 sm:px-3 md:px-4 py-1.5 sm:py-2">
                <TrendingDown className="w-3 h-3 sm:w-4 sm:h-4 text-blue-400" />
                <span className="text-[10px] sm:text-xs md:text-sm text-gray-500 dark:text-gray-400">Low</span>
                <span className="font-bold text-xs sm:text-sm md:text-base text-gray-700 dark:text-gray-200">{Math.round(tempMin)}°</span>
              </div>
            </div>
          </div>
        </div>

        {/* Weather Details Grid - Compact on mobile */}
        <div className="p-3 sm:p-4 md:p-6 pt-0">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 md:gap-4 mb-3 sm:mb-4 md:mb-6">
            {/* Feels Like */}
            <div className="neu-concave rounded-xl sm:rounded-2xl p-2.5 sm:p-3 md:p-4 group hover:scale-[1.02] transition-transform">
              <div className="flex items-center gap-2 sm:gap-3 mb-1.5 sm:mb-2">
                <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-orange-500/10">
                  <Thermometer className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
                </div>
                <span className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider">Feels Like</span>
              </div>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 dark:text-white">{Math.round(feelsLike)}{tempUnit}</p>
              <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 mt-0.5 sm:mt-1">
                {feelsLike > temp ? 'Warmer' : feelsLike < temp ? 'Cooler' : 'Same'}
              </p>
            </div>

            {/* Humidity */}
            <div className="neu-concave rounded-xl sm:rounded-2xl p-2.5 sm:p-3 md:p-4 group hover:scale-[1.02] transition-transform">
              <div className="flex items-center gap-2 sm:gap-3 mb-1.5 sm:mb-2">
                <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-blue-500/10">
                  <Droplets className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
                </div>
                <span className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider">Humidity</span>
              </div>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 dark:text-white">{weather.main.humidity}%</p>
              <p className={`text-[10px] sm:text-xs mt-0.5 sm:mt-1 ${humidityInfo.color}`}>{humidityInfo.level}</p>
            </div>

            {/* Wind */}
            <div className="neu-concave rounded-xl sm:rounded-2xl p-2.5 sm:p-3 md:p-4 group hover:scale-[1.02] transition-transform">
              <div className="flex items-center gap-2 sm:gap-3 mb-1.5 sm:mb-2">
                <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-cyan-500/10">
                  <Wind className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-500" />
                </div>
                <span className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider">Wind</span>
              </div>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 dark:text-white">{windSpeedValue.toFixed(1)}<span className="text-[10px] sm:text-sm text-gray-500 ml-0.5 sm:ml-1">{windSpeedUnit}</span></p>
              <div className="flex items-center gap-1 sm:gap-2 mt-0.5 sm:mt-1">
                <Compass className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gray-400" />
                <span className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">{windDir}</span>
                <span className={`text-[10px] sm:text-xs ${windInfo.color}`}>• {windInfo.level}</span>
              </div>
            </div>

            {/* Visibility */}
            <div className="neu-concave rounded-xl sm:rounded-2xl p-2.5 sm:p-3 md:p-4 group hover:scale-[1.02] transition-transform">
              <div className="flex items-center gap-2 sm:gap-3 mb-1.5 sm:mb-2">
                <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-purple-500/10">
                  <Eye className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500" />
                </div>
                <span className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider">Visibility</span>
              </div>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 dark:text-white">{visibility}</p>
              <p className={`text-[10px] sm:text-xs mt-0.5 sm:mt-1 ${airQuality.color}`}>Air: {airQuality.level}</p>
            </div>
          </div>

          {/* Secondary Stats - Compact on mobile */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-4 mb-3 sm:mb-4 md:mb-6">
            <div className="neu-pressed rounded-lg sm:rounded-xl p-2 sm:p-3 flex items-center gap-2 sm:gap-3">
              <Gauge className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500">Pressure</p>
                <p className="font-semibold text-xs sm:text-sm md:text-base text-gray-700 dark:text-gray-200 truncate">{weather.main.pressure} hPa</p>
              </div>
            </div>

            <div className="neu-pressed rounded-lg sm:rounded-xl p-2 sm:p-3 flex items-center gap-2 sm:gap-3">
              <Cloud className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500">Clouds</p>
                <p className="font-semibold text-xs sm:text-sm md:text-base text-gray-700 dark:text-gray-200">{weather.clouds.all}%</p>
              </div>
            </div>

            <div className="neu-pressed rounded-lg sm:rounded-xl p-2 sm:p-3 flex items-center gap-2 sm:gap-3">
              <Activity className={`w-4 h-4 sm:w-5 sm:h-5 ${uvInfo.color} flex-shrink-0`} />
              <div className="min-w-0">
                <p className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500">UV Index</p>
                <p className={`font-semibold text-xs sm:text-sm md:text-base ${uvInfo.color}`}>{uvInfo.level}</p>
              </div>
            </div>
          </div>

          {/* Sun Times - Compact on mobile */}
          <div className="neu-card rounded-xl sm:rounded-2xl p-3 sm:p-4 bg-gradient-to-r from-orange-500/5 via-transparent to-orange-500/5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
                <div className="p-2 sm:p-3 rounded-lg sm:rounded-xl bg-orange-500/10">
                  <Sunrise className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-orange-400" />
                </div>
                <div>
                  <p className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider">Sunrise</p>
                  <p className="text-sm sm:text-base md:text-xl font-bold text-gray-800 dark:text-white tabular-nums">{formatTime(weather.sys.sunrise, weather.timezone)}</p>
                </div>
              </div>
              
              {/* Daylight Progress Bar - Hidden on mobile */}
              <div className="hidden md:flex flex-col items-center flex-1 mx-4 lg:mx-8">
                <div className="w-full h-1.5 sm:h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-orange-400 via-yellow-400 to-orange-500 rounded-full transition-all"
                    style={{ 
                      width: isDay 
                        ? `${((currentTime - weather.sys.sunrise) / (weather.sys.sunset - weather.sys.sunrise)) * 100}%`
                        : '0%'
                    }}
                  />
                </div>
                <p className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 mt-1.5 sm:mt-2">
                  <Waves className="w-2.5 h-2.5 sm:w-3 sm:h-3 inline mr-0.5 sm:mr-1" />
                  {daylightHours}h daylight
                </p>
              </div>
              
              <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
                <div className="text-right">
                  <p className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider">Sunset</p>
                  <p className="text-sm sm:text-base md:text-xl font-bold text-gray-800 dark:text-white tabular-nums">{formatTime(weather.sys.sunset, weather.timezone)}</p>
                </div>
                <div className="p-2 sm:p-3 rounded-lg sm:rounded-xl bg-orange-500/10">
                  <Sunset className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-orange-500" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getCountryFlag(countryCode: string): string {
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}
