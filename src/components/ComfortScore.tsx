'use client';

import { useState } from 'react';
import { WeatherData } from '@/types/weather';
import { calculateComfortScore } from '@/utils/weatherAdvice';
import {
  Smile,
  Meh,
  Frown,
  ThermometerSun,
  Maximize2,
  Droplets,
  Wind,
  Sun,
  Thermometer,
  Activity,
  Info
} from 'lucide-react';
import Modal from './Modal';

interface ComfortScoreProps {
  weather: WeatherData;
}

export default function ComfortScore({ weather }: ComfortScoreProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { score, label, description, color } = calculateComfortScore(weather);
  
  // Get emoji based on score
  const getEmoji = (size: string = "w-8 h-8") => {
    if (score >= 7) return <Smile className={size} style={{ color }} />;
    if (score >= 4) return <Meh className={size} style={{ color }} />;
    return <Frown className={size} style={{ color }} />;
  };

  // Calculate progress bar width
  const progressWidth = (score / 10) * 100;

  // Calculate individual factor scores
  const getTempScore = () => {
    const temp = weather.main.temp;
    if (temp >= 18 && temp <= 24) return { score: 10, label: 'Ideal', color: 'text-green-500' };
    if (temp >= 15 && temp <= 26) return { score: 8, label: 'Good', color: 'text-green-400' };
    if (temp >= 10 && temp <= 30) return { score: 6, label: 'Fair', color: 'text-yellow-500' };
    if (temp >= 5 && temp <= 35) return { score: 4, label: 'Poor', color: 'text-orange-500' };
    return { score: 2, label: 'Extreme', color: 'text-red-500' };
  };

  const getHumidityScore = () => {
    const humidity = weather.main.humidity;
    if (humidity >= 40 && humidity <= 60) return { score: 10, label: 'Ideal', color: 'text-green-500' };
    if (humidity >= 30 && humidity <= 70) return { score: 8, label: 'Good', color: 'text-green-400' };
    if (humidity >= 20 && humidity <= 80) return { score: 6, label: 'Fair', color: 'text-yellow-500' };
    return { score: 4, label: 'Poor', color: 'text-orange-500' };
  };

  const getWindScore = () => {
    const wind = weather.wind.speed;
    if (wind < 3) return { score: 10, label: 'Calm', color: 'text-green-500' };
    if (wind < 7) return { score: 8, label: 'Light', color: 'text-green-400' };
    if (wind < 12) return { score: 6, label: 'Moderate', color: 'text-yellow-500' };
    if (wind < 20) return { score: 4, label: 'Strong', color: 'text-orange-500' };
    return { score: 2, label: 'Severe', color: 'text-red-500' };
  };

  const getWeatherScore = () => {
    const id = weather.weather[0].id;
    if (id === 800) return { score: 10, label: 'Clear', color: 'text-green-500' };
    if (id === 801) return { score: 9, label: 'Few Clouds', color: 'text-green-400' };
    if (id >= 802 && id <= 804) return { score: 7, label: 'Cloudy', color: 'text-yellow-500' };
    if (id >= 300 && id < 400) return { score: 5, label: 'Drizzle', color: 'text-orange-400' };
    if (id >= 500 && id < 600) return { score: 4, label: 'Rain', color: 'text-orange-500' };
    if (id >= 600 && id < 700) return { score: 3, label: 'Snow', color: 'text-blue-400' };
    if (id >= 200 && id < 300) return { score: 2, label: 'Storm', color: 'text-red-500' };
    return { score: 5, label: 'Other', color: 'text-gray-500' };
  };

  const tempScore = getTempScore();
  const humidityScore = getHumidityScore();
  const windScore = getWindScore();
  const weatherScore = getWeatherScore();

  const factors = [
    { name: 'Temperature', icon: Thermometer, ...tempScore, value: `${Math.round(weather.main.temp)}°C` },
    { name: 'Humidity', icon: Droplets, ...humidityScore, value: `${weather.main.humidity}%` },
    { name: 'Wind', icon: Wind, ...windScore, value: `${weather.wind.speed.toFixed(1)} m/s` },
    { name: 'Conditions', icon: Sun, ...weatherScore, value: weather.weather[0].main },
  ];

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
            <ThermometerSun className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00]" />
            <h3 className="font-semibold text-xs sm:text-sm md:text-base text-gray-700 dark:text-gray-200">Comfort Score</h3>
          </div>
          {getEmoji("w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8")}
        </div>
        
        {/* Score Display */}
        <div className="flex items-baseline gap-1 sm:gap-2 mb-2 sm:mb-3">
          <span className="text-2xl sm:text-3xl md:text-4xl font-bold" style={{ color }}>{score}</span>
          <span className="text-xs sm:text-sm text-gray-400 dark:text-gray-500">/10</span>
          <span className="ml-1 sm:ml-2 text-[10px] sm:text-xs md:text-sm font-medium px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full"
                style={{ backgroundColor: `${color}20`, color }}>
            {label}
          </span>
        </div>
        
        {/* Progress Bar */}
        <div className="neu-pressed rounded-full h-2 sm:h-2.5 md:h-3 mb-2 sm:mb-3 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${progressWidth}%`,
              background: `linear-gradient(90deg, ${color}80, ${color})`
            }}
          />
        </div>
        
        {/* Description */}
        <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{description}</p>
        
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
        title="Comfort Score"
      >
        <div className="space-y-3 sm:space-y-4 md:space-y-6">
          {/* Main Score */}
          <div className="text-center p-3 sm:p-4 md:p-6 neu-pressed rounded-xl sm:rounded-2xl">
            <div className="flex items-center justify-center gap-2 sm:gap-3 md:gap-4 mb-2 sm:mb-3 md:mb-4">
              {getEmoji("w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16")}
              <div>
                <div className="flex items-baseline gap-1 sm:gap-2">
                  <span className="text-4xl sm:text-5xl md:text-6xl font-bold" style={{ color }}>{score}</span>
                  <span className="text-lg sm:text-xl md:text-2xl text-gray-400">/10</span>
                </div>
                <span className="text-xs sm:text-sm md:text-lg font-medium px-2 sm:px-3 py-0.5 sm:py-1 rounded-full"
                      style={{ backgroundColor: `${color}20`, color }}>
                  {label}
                </span>
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-xs sm:text-sm md:text-lg">{description}</p>
          </div>

          {/* Factor Breakdown */}
          <div>
            <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2 sm:mb-3 md:mb-4 flex items-center gap-1.5 sm:gap-2">
              <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00]" />
              Score Breakdown
            </h3>
            <div className="space-y-2 sm:space-y-3">
              {factors.map((factor) => (
                <div key={factor.name} className="neu-concave rounded-lg sm:rounded-xl p-2.5 sm:p-3 md:p-4">
                  <div className="flex items-center justify-between mb-1.5 sm:mb-2">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="p-1.5 sm:p-2 rounded-lg bg-gray-100 dark:bg-gray-800">
                        <factor.icon className={`w-4 h-4 sm:w-5 sm:h-5 ${factor.color}`} />
                      </div>
                      <div>
                        <p className="font-medium text-xs sm:text-sm md:text-base text-gray-700 dark:text-gray-200">{factor.name}</p>
                        <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 dark:text-gray-400">{factor.value}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-700 dark:text-gray-200">{factor.score}/10</p>
                      <p className={`text-[10px] sm:text-xs md:text-sm ${factor.color}`}>{factor.label}</p>
                    </div>
                  </div>
                  {/* Mini progress bar */}
                  <div className="h-1.5 sm:h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500`}
                      style={{
                        width: `${factor.score * 10}%`,
                        backgroundColor: factor.color.includes('green') ? '#22c55e' :
                                        factor.color.includes('yellow') ? '#eab308' :
                                        factor.color.includes('orange') ? '#f97316' :
                                        factor.color.includes('red') ? '#ef4444' : '#3b82f6'
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tips */}
          <div className="p-2.5 sm:p-3 md:p-4 rounded-lg sm:rounded-xl bg-[#FF7A00]/10 border border-[#FF7A00]/20">
            <h4 className="font-semibold text-[#FF7A00] text-xs sm:text-sm md:text-base mb-1.5 sm:mb-2">💡 Tips for Today</h4>
            <ul className="text-[10px] sm:text-xs md:text-sm text-gray-600 dark:text-gray-300 space-y-0.5 sm:space-y-1">
              {score >= 8 && <li>• Perfect conditions for outdoor activities!</li>}
              {score >= 6 && score < 8 && <li>• Good day for a walk or light exercise outside</li>}
              {score >= 4 && score < 6 && <li>• Consider indoor activities or dress appropriately</li>}
              {score < 4 && <li>• Best to stay indoors if possible</li>}
              {weather.main.humidity > 70 && <li>• High humidity - stay hydrated</li>}
              {weather.wind.speed > 10 && <li>• Strong winds - secure loose items</li>}
              {weather.main.temp > 30 && <li>• Hot weather - avoid prolonged sun exposure</li>}
              {weather.main.temp < 10 && <li>• Cold weather - dress in layers</li>}
            </ul>
          </div>
        </div>
      </Modal>
    </>
  );
}
