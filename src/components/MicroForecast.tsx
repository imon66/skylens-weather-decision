'use client';

import { useState } from 'react';
import { HourlyForecast } from '@/types/weather';
import { generateMicroForecast } from '@/utils/weatherAdvice';
import {
  Clock,
  Droplets,
  Wind,
  TrendingUp,
  TrendingDown,
  Minus,
  CloudRain,
  Maximize2,
  Info,
  Sun,
  Cloud,
  CloudSnow,
  CloudLightning
} from 'lucide-react';
import Modal from './Modal';

interface MicroForecastProps {
  hourlyForecast: HourlyForecast[];
}

interface TimeSlot {
  label: string;
  time: string;
  description: string;
  isNow: boolean;
}

export default function MicroForecast({ hourlyForecast }: MicroForecastProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const microForecast = generateMicroForecast(hourlyForecast);
  
  // Create time slots for display
  const timeSlots: TimeSlot[] = [
    { label: 'Now', time: 'Next 30 min', description: microForecast.next30min, isNow: true },
    { label: 'Soon', time: 'Next 90 min', description: microForecast.next90min, isNow: false },
    { label: 'Later', time: 'Next 3 hours', description: microForecast.next3hours, isNow: false },
  ];

  // Get trend icon
  const getTrendIcon = (size: string = "w-4 h-4") => {
    switch (microForecast.tempTrend) {
      case 'rising':
        return <TrendingUp className={`${size} text-red-400`} />;
      case 'falling':
        return <TrendingDown className={`${size} text-blue-400`} />;
      default:
        return <Minus className={`${size} text-gray-400`} />;
    }
  };

  const getTrendText = () => {
    switch (microForecast.tempTrend) {
      case 'rising':
        return 'Temperature rising';
      case 'falling':
        return 'Temperature falling';
      default:
        return 'Temperature stable';
    }
  };

  // Get weather icon based on condition
  const getWeatherIcon = (condition: string, size: string = "w-5 h-5") => {
    const lowerCondition = condition.toLowerCase();
    if (lowerCondition.includes('rain') || lowerCondition.includes('drizzle')) {
      return <CloudRain className={`${size} text-blue-400`} />;
    }
    if (lowerCondition.includes('snow')) {
      return <CloudSnow className={`${size} text-blue-200`} />;
    }
    if (lowerCondition.includes('thunder') || lowerCondition.includes('storm')) {
      return <CloudLightning className={`${size} text-yellow-400`} />;
    }
    if (lowerCondition.includes('cloud')) {
      return <Cloud className={`${size} text-gray-400`} />;
    }
    return <Sun className={`${size} text-[#FF7A00]`} />;
  };

  return (
    <>
      <div
        onClick={() => setIsModalOpen(true)}
        className="neu-card rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-5 animate-fade-in clickable-card relative group"
      >
        {/* Expand hint */}
        <div className="absolute top-2 sm:top-3 right-8 sm:right-12 opacity-0 group-hover:opacity-100 transition-opacity">
          <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400" />
        </div>

        <div className="flex items-center justify-between mb-2 sm:mb-3 md:mb-4">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00]" />
            <h3 className="font-semibold text-xs sm:text-sm md:text-base text-gray-700 dark:text-gray-200">Micro-Forecast</h3>
          </div>
          <div className="flex items-center gap-1 text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">
            {getTrendIcon("w-3 h-3 sm:w-4 sm:h-4")}
            <span className="hidden sm:inline">{getTrendText()}</span>
          </div>
        </div>
        
        {/* Rain Alerts */}
        {(microForecast.rainStart || microForecast.rainEnd) && (
          <div className="mb-2 sm:mb-3 md:mb-4 p-2 sm:p-3 rounded-lg sm:rounded-xl bg-blue-500/10 border border-blue-500/20">
            <div className="flex items-center gap-1.5 sm:gap-2 text-blue-400">
              <CloudRain className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              <span className="text-[10px] sm:text-xs md:text-sm font-medium truncate">
                {microForecast.rainStart && `Rain at ${microForecast.rainStart}`}
                {microForecast.rainStart && microForecast.rainEnd && ' • '}
                {microForecast.rainEnd && `Clear ${microForecast.rainEnd}`}
              </span>
            </div>
          </div>
        )}
        
        {/* Timeline */}
        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-[7px] sm:left-[9px] top-2 sm:top-3 bottom-2 sm:bottom-3 w-0.5 bg-gradient-to-b from-[#FF7A00] via-[#FF7A00]/50 to-gray-300 dark:to-gray-600" />
          
          <div className="space-y-2 sm:space-y-3 md:space-y-4">
            {timeSlots.map((slot, index) => (
              <div
                key={index}
                className="relative flex items-start gap-2 sm:gap-3 md:gap-4"
              >
                {/* Timeline Dot */}
                <div className={`relative z-10 w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                  slot.isNow
                    ? 'bg-[#FF7A00] shadow-lg shadow-[#FF7A00]/30'
                    : 'bg-gray-200 dark:bg-gray-700'
                }`}>
                  <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
                    slot.isNow ? 'bg-white' : 'bg-gray-400 dark:bg-gray-500'
                  }`} />
                </div>
                
                {/* Content */}
                <div className={`flex-1 neu-pressed rounded-lg sm:rounded-xl p-2 sm:p-3 ${
                  slot.isNow ? 'border border-[#FF7A00]/30' : ''
                }`}>
                  <div className="flex items-center justify-between mb-0.5 sm:mb-1">
                    <span className={`text-[9px] sm:text-[10px] md:text-xs font-semibold uppercase tracking-wider ${
                      slot.isNow ? 'text-[#FF7A00]' : 'text-gray-400 dark:text-gray-500'
                    }`}>
                      {slot.label}
                    </span>
                    <span className="text-[9px] sm:text-[10px] md:text-xs text-gray-400 dark:text-gray-500">
                      {slot.time}
                    </span>
                  </div>
                  
                  <p className="text-[10px] sm:text-xs md:text-sm text-gray-600 dark:text-gray-300 capitalize line-clamp-1">
                    {slot.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Click hint */}
        <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-400 dark:text-gray-500 mt-2 sm:mt-3 md:mt-4 flex items-center gap-1">
          <Info className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
          Tap for hourly details
        </p>
      </div>

      {/* Expanded Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Hourly Forecast"
      >
        <div className="space-y-3 sm:space-y-4 md:space-y-6">
          {/* Temperature Trend */}
          <div className="p-2.5 sm:p-3 md:p-4 neu-pressed rounded-xl sm:rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 sm:gap-3">
                {getTrendIcon("w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8")}
                <div>
                  <p className="font-semibold text-xs sm:text-sm md:text-base text-gray-700 dark:text-gray-200">{getTrendText()}</p>
                  <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 dark:text-gray-400">Over the next few hours</p>
                </div>
              </div>
            </div>
          </div>

          {/* Rain Alert */}
          {(microForecast.rainStart || microForecast.rainEnd) && (
            <div className="p-2.5 sm:p-3 md:p-4 rounded-lg sm:rounded-xl bg-blue-500/10 border border-blue-500/20">
              <div className="flex items-center gap-2 sm:gap-3">
                <CloudRain className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-blue-400 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-xs sm:text-sm md:text-base text-blue-400">Rain Alert</p>
                  <p className="text-[10px] sm:text-xs md:text-sm text-gray-600 dark:text-gray-300">
                    {microForecast.rainStart && `Starts at ${microForecast.rainStart}`}
                    {microForecast.rainStart && microForecast.rainEnd && ' • '}
                    {microForecast.rainEnd && `Clears by ${microForecast.rainEnd}`}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Hourly Breakdown */}
          <div>
            <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2 sm:mb-3 md:mb-4 flex items-center gap-1.5 sm:gap-2">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00]" />
              Next 8 Hours
            </h3>
            <div className="space-y-2 sm:space-y-3">
              {hourlyForecast.slice(0, 8).map((hour, index) => {
                const time = new Date(hour.dt * 1000);
                const timeStr = time.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
                const isNow = index === 0;
                
                return (
                  <div
                    key={hour.dt}
                    className={`neu-concave rounded-lg sm:rounded-xl p-2 sm:p-3 md:p-4 ${isNow ? 'border border-[#FF7A00]/30' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
                        <div className={`p-1.5 sm:p-2 rounded-lg ${isNow ? 'bg-[#FF7A00]/20' : 'bg-gray-100 dark:bg-gray-800'}`}>
                          {getWeatherIcon(hour.weather[0].main, "w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6")}
                        </div>
                        <div>
                          <p className={`font-semibold text-xs sm:text-sm md:text-base ${isNow ? 'text-[#FF7A00]' : 'text-gray-700 dark:text-gray-200'}`}>
                            {isNow ? 'Now' : timeStr}
                          </p>
                          <p className="text-[9px] sm:text-[10px] md:text-sm text-gray-500 dark:text-gray-400 capitalize">
                            {hour.weather[0].description}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-700 dark:text-gray-200">
                          {Math.round(hour.temp)}°
                        </p>
                        <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 dark:text-gray-400">
                          Feels {Math.round(hour.feels_like)}°
                        </p>
                      </div>
                    </div>
                    
                    {/* Additional details */}
                    <div className="flex items-center gap-2 sm:gap-3 md:gap-4 mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-1 text-[10px] sm:text-xs md:text-sm text-gray-500 dark:text-gray-400">
                        <Droplets className="w-3 h-3 sm:w-4 sm:h-4 text-blue-400" />
                        <span>{hour.humidity}%</span>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] sm:text-xs md:text-sm text-gray-500 dark:text-gray-400">
                        <Wind className="w-3 h-3 sm:w-4 sm:h-4 text-cyan-400" />
                        <span>{hour.wind_speed.toFixed(1)} m/s</span>
                      </div>
                      {hour.pop > 0 && (
                        <div className="flex items-center gap-1 text-[10px] sm:text-xs md:text-sm text-blue-400">
                          <CloudRain className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span>{Math.round(hour.pop)}%</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
