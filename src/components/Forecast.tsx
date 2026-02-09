'use client';

import { useState } from 'react';
import { DailyForecast, TemperatureUnit } from '@/types/weather';
import { celsiusToFahrenheit } from '@/services/weatherApi';
import {
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudDrizzle,
  CloudFog,
  CloudSun,
  Snowflake,
  Droplets,
  Wind,
  Thermometer,
  TrendingUp,
  TrendingDown,
  Calendar,
  Maximize2,
  Info,
  Sunrise,
  Sunset,
  Gauge
} from 'lucide-react';
import Modal from './Modal';

interface ForecastProps {
  forecast: DailyForecast[];
  unit: TemperatureUnit;
}

const getWeatherIcon = (weatherId: number, size: number = 32) => {
  const iconProps = { size, strokeWidth: 1.5 };
  
  // Thunderstorm (200-299)
  if (weatherId >= 200 && weatherId < 300) {
    return <CloudLightning {...iconProps} className="text-yellow-400" />;
  }
  
  // Drizzle (300-399)
  if (weatherId >= 300 && weatherId < 400) {
    return <CloudDrizzle {...iconProps} className="text-blue-400" />;
  }
  
  // Rain (500-599)
  if (weatherId >= 500 && weatherId < 600) {
    return <CloudRain {...iconProps} className="text-blue-500" />;
  }
  
  // Snow (600-699)
  if (weatherId >= 600 && weatherId < 700) {
    if (weatherId === 602 || weatherId === 622) {
      return <Snowflake {...iconProps} className="text-blue-200" />;
    }
    return <CloudSnow {...iconProps} className="text-blue-200" />;
  }
  
  // Atmosphere (700-799)
  if (weatherId >= 700 && weatherId < 800) {
    return <CloudFog {...iconProps} className="text-gray-400" />;
  }
  
  // Clear (800)
  if (weatherId === 800) {
    return <Sun {...iconProps} className="text-[#FF7A00]" />;
  }
  
  // Clouds (801-804)
  if (weatherId === 801) {
    return <CloudSun {...iconProps} className="text-[#FF7A00]" />;
  }
  
  if (weatherId >= 802) {
    return <Cloud {...iconProps} className="text-gray-400" />;
  }
  
  return <Cloud {...iconProps} className="text-gray-400" />;
};

// Get weather description
const getWeatherDescription = (weatherId: number): string => {
  if (weatherId >= 200 && weatherId < 300) return 'Thunderstorm';
  if (weatherId >= 300 && weatherId < 400) return 'Drizzle';
  if (weatherId >= 500 && weatherId < 600) return 'Rainy';
  if (weatherId >= 600 && weatherId < 700) return 'Snowy';
  if (weatherId >= 700 && weatherId < 800) return 'Foggy';
  if (weatherId === 800) return 'Clear Sky';
  if (weatherId === 801) return 'Few Clouds';
  if (weatherId === 802) return 'Scattered';
  if (weatherId >= 803) return 'Cloudy';
  return 'Unknown';
};

// Get temperature bar color
const getTempColor = (temp: number): string => {
  if (temp <= 0) return 'from-blue-400 to-blue-600';
  if (temp <= 10) return 'from-cyan-400 to-blue-500';
  if (temp <= 20) return 'from-green-400 to-cyan-500';
  if (temp <= 25) return 'from-yellow-400 to-green-500';
  if (temp <= 30) return 'from-orange-400 to-yellow-500';
  return 'from-red-500 to-orange-500';
};

export default function Forecast({ forecast, unit }: ForecastProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<DailyForecast | null>(null);
  const tempUnit = unit === 'celsius' ? '°C' : '°F';

  // Find min and max temps for the week for the temperature bar
  const allTemps = forecast.flatMap(d => [d.temp_max, d.temp_min]);
  const weekMin = Math.min(...allTemps);
  const weekMax = Math.max(...allTemps);
  const tempRange = weekMax - weekMin || 1;

  const handleDayClick = (day: DailyForecast) => {
    setSelectedDay(day);
    setIsModalOpen(true);
  };

  return (
    <>
      <div className="w-full animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between mb-3 sm:mb-4 md:mb-6 px-1 sm:px-2">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00]" />
            <h3 className="text-sm sm:text-lg md:text-xl font-bold gradient-text">7-Day Forecast</h3>
          </div>
          <div className="flex items-center gap-2 sm:gap-4 text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-0.5 sm:gap-1">
              <TrendingUp className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-red-400" />
              <span>Hi</span>
            </div>
            <div className="flex items-center gap-0.5 sm:gap-1">
              <TrendingDown className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-blue-400" />
              <span>Lo</span>
            </div>
          </div>
        </div>

        {/* Forecast Cards */}
        <div className="neu-card rounded-xl sm:rounded-2xl md:rounded-3xl p-2 sm:p-3 md:p-6">
          <div className="space-y-1.5 sm:space-y-2 md:space-y-3">
            {forecast.map((day, index) => {
              const maxTemp = unit === 'celsius' ? day.temp_max : celsiusToFahrenheit(day.temp_max);
              const minTemp = unit === 'celsius' ? day.temp_min : celsiusToFahrenheit(day.temp_min);
              const avgTemp = (day.temp_max + day.temp_min) / 2;
              
              // Calculate position for temperature bar
              const minPos = ((day.temp_min - weekMin) / tempRange) * 100;
              const maxPos = ((day.temp_max - weekMin) / tempRange) * 100;
              const barWidth = maxPos - minPos;
              
              const isToday = day.dayName === 'Today';
              
              return (
                <div
                  key={day.date}
                  onClick={() => handleDayClick(day)}
                  className={`group relative overflow-hidden rounded-lg sm:rounded-xl md:rounded-2xl transition-all duration-300 hover:scale-[1.01] cursor-pointer ${
                    isToday
                      ? 'bg-gradient-to-r from-[#FF7A00]/10 to-transparent border border-[#FF7A00]/30'
                      : 'neu-concave'
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="p-2 sm:p-3 md:p-4 flex items-center gap-2 sm:gap-3 md:gap-4">
                    {/* Day Name */}
                    <div className="w-14 sm:w-16 md:w-20 flex-shrink-0">
                      <span className={`font-semibold text-xs sm:text-sm md:text-base ${isToday ? 'text-[#FF7A00]' : 'text-gray-700 dark:text-gray-200'}`}>
                        {day.dayName === 'Today' ? 'Today' :
                         day.dayName === 'Tomorrow' ? 'Tmrw' :
                         day.dayName.slice(0, 3)}
                      </span>
                      <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-400 dark:text-gray-500 mt-0.5 hidden sm:block">
                        {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    
                    {/* Weather Icon & Condition */}
                    <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3 w-10 sm:w-20 md:w-32 flex-shrink-0">
                      <div className={`p-1 sm:p-1.5 md:p-2 rounded-lg sm:rounded-xl ${isToday ? 'bg-[#FF7A00]/20' : 'neu-icon'}`}>
                        {getWeatherIcon(day.condition.id, typeof window !== 'undefined' && window?.innerWidth < 640 ? 18 : 32)}
                      </div>
                      <div className="hidden md:block">
                        <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-300">
                          {getWeatherDescription(day.condition.id)}
                        </p>
                      </div>
                    </div>
                    
                    {/* Precipitation */}
                    <div className="w-10 sm:w-12 md:w-16 flex-shrink-0 hidden sm:flex items-center gap-0.5 sm:gap-1">
                      <Droplets className={`w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 ${day.pop > 50 ? 'text-blue-500' : 'text-blue-300'}`} />
                      <span className={`text-[10px] sm:text-xs md:text-sm ${day.pop > 50 ? 'text-blue-500 font-medium' : 'text-gray-400'}`}>
                        {Math.round(day.pop)}%
                      </span>
                    </div>
                    
                    {/* Temperature Bar */}
                    <div className="flex-1 hidden lg:block px-2 md:px-4">
                      <div className="relative h-1.5 md:h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className={`absolute h-full rounded-full bg-gradient-to-r ${getTempColor(avgTemp)}`}
                          style={{
                            left: `${minPos}%`,
                            width: `${Math.max(barWidth, 5)}%`,
                          }}
                        />
                      </div>
                    </div>
                    
                    {/* Temperatures */}
                    <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 ml-auto">
                      <div className="text-right">
                        <div className="flex items-center gap-0.5 sm:gap-1">
                          <TrendingUp className="w-2 h-2 sm:w-2.5 sm:h-2.5 md:w-3 md:h-3 text-red-400" />
                          <span className="font-bold text-gray-800 dark:text-white text-xs sm:text-sm md:text-lg">
                            {Math.round(maxTemp)}°
                          </span>
                        </div>
                      </div>
                      <div className="w-px h-4 sm:h-6 md:h-8 bg-gray-200 dark:bg-gray-700" />
                      <div className="text-right">
                        <div className="flex items-center gap-0.5 sm:gap-1">
                          <TrendingDown className="w-2 h-2 sm:w-2.5 sm:h-2.5 md:w-3 md:h-3 text-blue-400" />
                          <span className="text-gray-400 dark:text-gray-500 text-xs sm:text-sm md:text-lg">
                            {Math.round(minTemp)}°
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Expand hint */}
                    <Maximize2 className="w-3 h-3 sm:w-4 sm:h-4 text-gray-300 dark:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                  </div>
                  
                  {/* Hover Details */}
                  <div className="absolute inset-0 bg-gradient-to-r from-[#FF7A00]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                </div>
              );
            })}
          </div>
          
          {/* Summary Footer */}
          <div className="mt-3 sm:mt-4 md:mt-6 pt-2 sm:pt-3 md:pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between text-[10px] sm:text-xs md:text-sm">
              <div className="flex items-center gap-2 sm:gap-4">
                <div className="flex items-center gap-1 sm:gap-2">
                  <Thermometer className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-[#FF7A00]" />
                  <span className="text-gray-500 dark:text-gray-400">
                    Avg: <span className="font-semibold text-gray-700 dark:text-gray-200">
                      {Math.round(forecast.reduce((acc, d) => acc + (d.temp_max + d.temp_min) / 2, 0) / forecast.length)}
                      {tempUnit}
                    </span>
                  </span>
                </div>
              </div>
              <p className="text-[9px] sm:text-[10px] text-gray-400 dark:text-gray-500 flex items-center gap-1">
                <Info className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                Tap day for details
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Day Detail Modal */}
      {selectedDay && (
        <Modal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)}
          title={selectedDay.dayName === 'Today' ? 'Today' : selectedDay.dayName === 'Tomorrow' ? 'Tomorrow' : selectedDay.dayName}
        >
          <div className="space-y-3 sm:space-y-4 md:space-y-6">
            {/* Date & Weather */}
            <div className="text-center p-3 sm:p-4 md:p-6 neu-pressed rounded-xl sm:rounded-2xl">
              <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 dark:text-gray-400 mb-2 sm:mb-3">
                {new Date(selectedDay.date).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
              <div className="flex items-center justify-center gap-3 sm:gap-4 mb-2 sm:mb-3">
                <div className="p-2 sm:p-3 md:p-4 rounded-xl sm:rounded-2xl bg-[#FF7A00]/10">
                  {getWeatherIcon(selectedDay.condition.id, typeof window !== 'undefined' && window?.innerWidth < 640 ? 40 : 56)}
                </div>
                <div className="text-left">
                  <p className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 dark:text-white">
                    {Math.round(unit === 'celsius' ? selectedDay.temp_max : celsiusToFahrenheit(selectedDay.temp_max))}°
                    <span className="text-lg sm:text-xl md:text-2xl text-gray-400">
                      /{Math.round(unit === 'celsius' ? selectedDay.temp_min : celsiusToFahrenheit(selectedDay.temp_min))}°
                    </span>
                  </p>
                  <p className="text-xs sm:text-sm md:text-base text-gray-600 dark:text-gray-300 capitalize">
                    {selectedDay.condition.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Weather Details Grid */}
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {/* Rain Chance */}
              <div className="neu-concave rounded-lg sm:rounded-xl p-2.5 sm:p-3 md:p-4">
                <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                  <div className="p-1.5 sm:p-2 rounded-lg bg-blue-500/10">
                    <Droplets className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
                  </div>
                  <span className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 uppercase">Rain</span>
                </div>
                <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 dark:text-white">{Math.round(selectedDay.pop)}%</p>
                <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 dark:text-gray-400">
                  {selectedDay.pop > 70 ? 'Very likely' : selectedDay.pop > 40 ? 'Possible' : 'Unlikely'}
                </p>
              </div>

              {/* Humidity */}
              <div className="neu-concave rounded-lg sm:rounded-xl p-2.5 sm:p-3 md:p-4">
                <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                  <div className="p-1.5 sm:p-2 rounded-lg bg-cyan-500/10">
                    <Droplets className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-500" />
                  </div>
                  <span className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 uppercase">Humidity</span>
                </div>
                <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 dark:text-white">{selectedDay.humidity}%</p>
                <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 dark:text-gray-400">
                  {selectedDay.humidity > 70 ? 'Humid' : selectedDay.humidity > 40 ? 'Comfortable' : 'Dry'}
                </p>
              </div>

              {/* Wind */}
              <div className="neu-concave rounded-lg sm:rounded-xl p-2.5 sm:p-3 md:p-4">
                <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                  <div className="p-1.5 sm:p-2 rounded-lg bg-green-500/10">
                    <Wind className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                  </div>
                  <span className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 uppercase">Wind</span>
                </div>
                <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 dark:text-white">
                  {selectedDay.wind_speed.toFixed(1)}
                  <span className="text-xs sm:text-sm text-gray-500 ml-0.5">m/s</span>
                </p>
                <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 dark:text-gray-400">
                  {selectedDay.wind_speed > 10 ? 'Strong' : selectedDay.wind_speed > 5 ? 'Moderate' : 'Light'}
                </p>
              </div>

              {/* Pressure */}
              <div className="neu-concave rounded-lg sm:rounded-xl p-2.5 sm:p-3 md:p-4">
                <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                  <div className="p-1.5 sm:p-2 rounded-lg bg-purple-500/10">
                    <Gauge className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500" />
                  </div>
                  <span className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 uppercase">Pressure</span>
                </div>
                <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 dark:text-white">
                  {selectedDay.pressure}
                  <span className="text-xs sm:text-sm text-gray-500 ml-0.5">hPa</span>
                </p>
                <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 dark:text-gray-400">
                  {selectedDay.pressure > 1020 ? 'High' : selectedDay.pressure > 1000 ? 'Normal' : 'Low'}
                </p>
              </div>
            </div>

            {/* Sun Times */}
            <div className="neu-card rounded-lg sm:rounded-xl p-2.5 sm:p-3 md:p-4 bg-gradient-to-r from-orange-500/5 via-transparent to-orange-500/5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="p-1.5 sm:p-2 rounded-lg bg-orange-500/10">
                    <Sunrise className="w-4 h-4 sm:w-5 sm:h-5 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-400 dark:text-gray-500 uppercase">Sunrise</p>
                    <p className="text-sm sm:text-base md:text-lg font-bold text-gray-800 dark:text-white">
                      {new Date(selectedDay.sunrise * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="text-right">
                    <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-400 dark:text-gray-500 uppercase">Sunset</p>
                    <p className="text-sm sm:text-base md:text-lg font-bold text-gray-800 dark:text-white">
                      {new Date(selectedDay.sunset * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                    </p>
                  </div>
                  <div className="p-1.5 sm:p-2 rounded-lg bg-orange-500/10">
                    <Sunset className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
                  </div>
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="p-2.5 sm:p-3 md:p-4 rounded-lg sm:rounded-xl bg-[#FF7A00]/10 border border-[#FF7A00]/20">
              <h4 className="font-semibold text-[#FF7A00] text-xs sm:text-sm md:text-base mb-1 sm:mb-2">📋 Summary</h4>
              <p className="text-[10px] sm:text-xs md:text-sm text-gray-600 dark:text-gray-300">
                {getWeatherDescription(selectedDay.condition.id)} with temperatures between {Math.round(unit === 'celsius' ? selectedDay.temp_min : celsiusToFahrenheit(selectedDay.temp_min))}° and {Math.round(unit === 'celsius' ? selectedDay.temp_max : celsiusToFahrenheit(selectedDay.temp_max))}°{tempUnit}. 
                {selectedDay.pop > 50 ? ` ${Math.round(selectedDay.pop)}% chance of rain.` : ''} 
                {selectedDay.wind_speed > 7 ? ' Expect moderate to strong winds.' : ''}
              </p>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
