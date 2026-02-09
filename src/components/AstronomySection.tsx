'use client';

import { useState } from 'react';
import { WeatherData } from '@/types/weather';
import { 
  Moon, 
  Sun, 
  Sunrise, 
  Sunset, 
  Camera, 
  Star,
  Eye,
  Maximize2,
  Info,
  Clock
} from 'lucide-react';
import Modal from './Modal';

interface AstronomySectionProps {
  weather: WeatherData;
}

// Moon phase calculation
const getMoonPhase = (date: Date = new Date()): { phase: string; emoji: string; illumination: number; description: string } => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  
  // Calculate days since known new moon (Jan 6, 2000)
  const lp = 2551443; // Lunar period in seconds
  const newMoon = new Date(2000, 0, 6, 18, 14, 0);
  const diff = date.getTime() - newMoon.getTime();
  const days = diff / 1000 / 60 / 60 / 24;
  const phase = ((days % 29.530588853) / 29.530588853) * 100;
  
  // Determine phase name and emoji
  if (phase < 1.85 || phase >= 98.15) {
    return { phase: 'New Moon', emoji: '🌑', illumination: 0, description: 'Perfect for stargazing - darkest skies' };
  } else if (phase < 12.5) {
    return { phase: 'Waxing Crescent', emoji: '🌒', illumination: Math.round(phase * 2), description: 'Good for stargazing in late evening' };
  } else if (phase < 25) {
    return { phase: 'First Quarter', emoji: '🌓', illumination: 50, description: 'Moon sets around midnight' };
  } else if (phase < 37.5) {
    return { phase: 'Waxing Gibbous', emoji: '🌔', illumination: Math.round(50 + (phase - 25) * 2), description: 'Bright evening skies' };
  } else if (phase < 50) {
    return { phase: 'Full Moon', emoji: '🌕', illumination: 100, description: 'Brightest night - great for night photography' };
  } else if (phase < 62.5) {
    return { phase: 'Waning Gibbous', emoji: '🌖', illumination: Math.round(100 - (phase - 50) * 2), description: 'Moon rises late evening' };
  } else if (phase < 75) {
    return { phase: 'Last Quarter', emoji: '🌗', illumination: 50, description: 'Good for early morning stargazing' };
  } else {
    return { phase: 'Waning Crescent', emoji: '🌘', illumination: Math.round((98.15 - phase) * 2), description: 'Great for pre-dawn stargazing' };
  }
};

// Calculate golden hour times
const getGoldenHour = (sunrise: number, sunset: number): { morning: { start: string; end: string }; evening: { start: string; end: string } } => {
  const sunriseDate = new Date(sunrise * 1000);
  const sunsetDate = new Date(sunset * 1000);
  
  // Golden hour is roughly 1 hour after sunrise and 1 hour before sunset
  const morningStart = new Date(sunriseDate.getTime());
  const morningEnd = new Date(sunriseDate.getTime() + 60 * 60 * 1000);
  
  const eveningStart = new Date(sunsetDate.getTime() - 60 * 60 * 1000);
  const eveningEnd = new Date(sunsetDate.getTime());
  
  const formatTime = (date: Date) => date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  
  return {
    morning: { start: formatTime(morningStart), end: formatTime(morningEnd) },
    evening: { start: formatTime(eveningStart), end: formatTime(eveningEnd) }
  };
};

// Calculate stargazing conditions
const getStargazingConditions = (weather: WeatherData, moonIllumination: number): { rating: number; label: string; tips: string[] } => {
  let rating = 10;
  const tips: string[] = [];
  
  // Cloud cover impact
  const clouds = weather.clouds?.all || 0;
  if (clouds > 80) {
    rating -= 5;
    tips.push('Heavy cloud cover - poor visibility');
  } else if (clouds > 50) {
    rating -= 3;
    tips.push('Partial clouds may obstruct view');
  } else if (clouds > 20) {
    rating -= 1;
    tips.push('Some clouds present');
  } else {
    tips.push('Clear skies - excellent visibility');
  }
  
  // Moon brightness impact
  if (moonIllumination > 75) {
    rating -= 2;
    tips.push('Bright moon may wash out faint stars');
  } else if (moonIllumination < 25) {
    tips.push('Dark skies - great for deep sky objects');
  }
  
  // Visibility impact
  const visibility = weather.visibility || 10000;
  if (visibility < 5000) {
    rating -= 2;
    tips.push('Low atmospheric visibility');
  }
  
  // Humidity impact
  if (weather.main.humidity > 80) {
    rating -= 1;
    tips.push('High humidity may cause haze');
  }
  
  rating = Math.max(1, Math.min(10, rating));
  
  let label = 'Poor';
  if (rating >= 8) label = 'Excellent';
  else if (rating >= 6) label = 'Good';
  else if (rating >= 4) label = 'Fair';
  
  return { rating, label, tips };
};

export default function AstronomySection({ weather }: AstronomySectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const moonData = getMoonPhase();
  const goldenHour = getGoldenHour(weather.sys.sunrise, weather.sys.sunset);
  const stargazing = getStargazingConditions(weather, moonData.illumination);
  
  const formatTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit', 
      hour12: true 
    });
  };

  return (
    <>
      <div 
        onClick={() => setIsModalOpen(true)}
        className="neu-card rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-5 animate-fade-in clickable-card relative group"
      >
        {/* Expand hint */}
        <div className="absolute top-2 sm:top-3 right-2 sm:right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400" />
        </div>

        <div className="flex items-center justify-between mb-2 sm:mb-3 md:mb-4">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00]" />
            <h3 className="font-semibold text-xs sm:text-sm md:text-base text-gray-700 dark:text-gray-200">Astronomy</h3>
          </div>
          <span className="text-xl sm:text-2xl">{moonData.emoji}</span>
        </div>
        
        {/* Moon Phase */}
        <div className="mb-3 sm:mb-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">Moon Phase</span>
            <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-200">{moonData.phase}</span>
          </div>
          <div className="neu-pressed rounded-full h-1.5 sm:h-2 overflow-hidden">
            <div 
              className="h-full rounded-full bg-gradient-to-r from-gray-400 to-gray-200 dark:from-gray-500 dark:to-gray-300"
              style={{ width: `${moonData.illumination}%` }}
            />
          </div>
          <p className="text-[9px] sm:text-[10px] text-gray-400 dark:text-gray-500 mt-1">{moonData.illumination}% illuminated</p>
        </div>
        
        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-2">
          <div className="neu-concave rounded-lg p-2">
            <div className="flex items-center gap-1 mb-1">
              <Camera className="w-3 h-3 text-[#FF7A00]" />
              <span className="text-[9px] sm:text-[10px] text-gray-500 dark:text-gray-400">Golden Hour</span>
            </div>
            <p className="text-[10px] sm:text-xs font-medium text-gray-700 dark:text-gray-200">{goldenHour.evening.start}</p>
          </div>
          <div className="neu-concave rounded-lg p-2">
            <div className="flex items-center gap-1 mb-1">
              <Star className="w-3 h-3 text-[#FF7A00]" />
              <span className="text-[9px] sm:text-[10px] text-gray-500 dark:text-gray-400">Stargazing</span>
            </div>
            <p className="text-[10px] sm:text-xs font-medium text-gray-700 dark:text-gray-200">{stargazing.label}</p>
          </div>
        </div>

        {/* Click hint */}
        <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-400 dark:text-gray-500 mt-2 sm:mt-3 flex items-center gap-1">
          <Info className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
          Tap for details
        </p>
      </div>

      {/* Expanded Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Astronomy"
      >
        <div className="space-y-3 sm:space-y-4 md:space-y-6">
          {/* Moon Phase Detail */}
          <div className="text-center p-3 sm:p-4 md:p-6 neu-pressed rounded-xl sm:rounded-2xl">
            <span className="text-4xl sm:text-5xl md:text-6xl mb-2 sm:mb-3 block">{moonData.emoji}</span>
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 dark:text-white mb-0.5 sm:mb-1">{moonData.phase}</h3>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">{moonData.illumination}% illuminated</p>
            <p className="text-[10px] sm:text-xs md:text-sm text-gray-600 dark:text-gray-300 mt-1 sm:mt-2">{moonData.description}</p>
          </div>

          {/* Sun Times */}
          <div>
            <h3 className="text-xs sm:text-sm md:text-base font-semibold text-gray-700 dark:text-gray-200 mb-2 sm:mb-3 flex items-center gap-1.5 sm:gap-2">
              <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00]" />
              Sun Times
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <div className="neu-concave rounded-lg sm:rounded-xl p-2 sm:p-3 md:p-4 text-center">
                <Sunrise className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-orange-400 mx-auto mb-1 sm:mb-2" />
                <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 dark:text-gray-400">Sunrise</p>
                <p className="text-xs sm:text-sm md:text-lg font-bold text-gray-700 dark:text-gray-200">{formatTime(weather.sys.sunrise)}</p>
              </div>
              <div className="neu-concave rounded-lg sm:rounded-xl p-2 sm:p-3 md:p-4 text-center">
                <Sunset className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-orange-500 mx-auto mb-1 sm:mb-2" />
                <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 dark:text-gray-400">Sunset</p>
                <p className="text-xs sm:text-sm md:text-lg font-bold text-gray-700 dark:text-gray-200">{formatTime(weather.sys.sunset)}</p>
              </div>
            </div>
          </div>

          {/* Golden Hour */}
          <div>
            <h3 className="text-xs sm:text-sm md:text-base font-semibold text-gray-700 dark:text-gray-200 mb-2 sm:mb-3 flex items-center gap-1.5 sm:gap-2">
              <Camera className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00]" />
              Golden Hour
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <div className="p-2 sm:p-3 md:p-4 rounded-lg sm:rounded-xl bg-gradient-to-br from-orange-100 to-yellow-50 dark:from-orange-900/30 dark:to-yellow-900/20 border border-orange-200 dark:border-orange-800/30">
                <p className="text-[9px] sm:text-[10px] md:text-xs text-orange-600 dark:text-orange-400 font-medium mb-0.5 sm:mb-1">Morning</p>
                <p className="text-[10px] sm:text-xs md:text-sm font-bold text-gray-800 dark:text-white">{goldenHour.morning.start}</p>
                <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 dark:text-gray-400">to {goldenHour.morning.end}</p>
              </div>
              <div className="p-2 sm:p-3 md:p-4 rounded-lg sm:rounded-xl bg-gradient-to-br from-orange-200 to-red-100 dark:from-orange-800/30 dark:to-red-900/20 border border-orange-300 dark:border-orange-700/30">
                <p className="text-[9px] sm:text-[10px] md:text-xs text-orange-700 dark:text-orange-300 font-medium mb-0.5 sm:mb-1">Evening</p>
                <p className="text-[10px] sm:text-xs md:text-sm font-bold text-gray-800 dark:text-white">{goldenHour.evening.start}</p>
                <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 dark:text-gray-400">to {goldenHour.evening.end}</p>
              </div>
            </div>
          </div>

          {/* Stargazing Conditions */}
          <div>
            <h3 className="text-xs sm:text-sm md:text-base font-semibold text-gray-700 dark:text-gray-200 mb-2 sm:mb-3 flex items-center gap-1.5 sm:gap-2">
              <Star className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00]" />
              Stargazing
            </h3>
            <div className="neu-concave rounded-lg sm:rounded-xl p-2.5 sm:p-3 md:p-4">
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <span className="text-[10px] sm:text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200">Tonight's Rating</span>
                <div className="flex items-center gap-1 sm:gap-2">
                  <span className="text-lg sm:text-xl md:text-2xl font-bold text-[#FF7A00]">{stargazing.rating}</span>
                  <span className="text-xs sm:text-sm text-gray-500">/10</span>
                </div>
              </div>
              <div className="neu-pressed rounded-full h-1.5 sm:h-2 mb-2 sm:mb-3 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF7A00] to-yellow-400"
                  style={{ width: `${stargazing.rating * 10}%` }}
                />
              </div>
              <div className="space-y-1 sm:space-y-2">
                {stargazing.tips.map((tip, index) => (
                  <div key={index} className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs md:text-sm text-gray-600 dark:text-gray-300">
                    <Eye className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Best Viewing Times */}
          <div className="p-2 sm:p-3 md:p-4 rounded-lg sm:rounded-xl bg-[#FF7A00]/10 border border-[#FF7A00]/20">
            <h4 className="font-semibold text-[#FF7A00] text-xs sm:text-sm md:text-base mb-1 sm:mb-2 flex items-center gap-1.5 sm:gap-2">
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Best Viewing Tonight
            </h4>
            <p className="text-[10px] sm:text-xs md:text-sm text-gray-600 dark:text-gray-300">
              {moonData.illumination < 50
                ? `Best stargazing after ${formatTime(weather.sys.sunset + 3600)} when the sky is fully dark.`
                : `Moon rises late - best viewing before ${formatTime(weather.sys.sunset + 7200)}.`
              }
            </p>
          </div>
        </div>
      </Modal>
    </>
  );
}
