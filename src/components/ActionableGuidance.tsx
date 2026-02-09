'use client';

import { useState } from 'react';
import { WeatherData } from '@/types/weather';
import { generateWeatherAdvice, getTimeGreeting } from '@/utils/weatherAdvice';
import { 
  Sun, 
  CloudRain, 
  Wind, 
  Umbrella, 
  Shirt, 
  Clock,
  Sparkles,
  AlertTriangle,
  Maximize2,
  Info,
  Thermometer,
  Droplets,
  Eye,
  Shield,
  Coffee,
  Bike,
  Home,
  Camera,
  Utensils,
  Heart
} from 'lucide-react';
import Modal from './Modal';

interface ActionableGuidanceProps {
  weather: WeatherData;
  cityName: string;
}

export default function ActionableGuidance({ weather, cityName }: ActionableGuidanceProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const advice = generateWeatherAdvice(weather);
  const greeting = getTimeGreeting();

  // Get activity recommendations based on weather
  const getActivityRecommendations = () => {
    const temp = weather.main.temp;
    const weatherId = weather.weather[0].id;
    const activities = [];

    // Clear weather activities
    if (weatherId === 800 || weatherId === 801) {
      if (temp >= 15 && temp <= 28) {
        activities.push({ icon: Bike, name: 'Cycling', rating: 'Perfect', color: 'text-green-500' });
        activities.push({ icon: Camera, name: 'Photography', rating: 'Excellent', color: 'text-green-500' });
      }
      if (temp >= 20 && temp <= 30) {
        activities.push({ icon: Coffee, name: 'Outdoor Café', rating: 'Great', color: 'text-green-400' });
      }
    }

    // Moderate weather
    if (weatherId >= 802 && weatherId <= 804) {
      activities.push({ icon: Bike, name: 'Walking', rating: 'Good', color: 'text-yellow-500' });
      activities.push({ icon: Utensils, name: 'Picnic', rating: 'Fair', color: 'text-yellow-500' });
    }

    // Rainy weather
    if (weatherId >= 500 && weatherId < 600) {
      activities.push({ icon: Home, name: 'Indoor Activities', rating: 'Recommended', color: 'text-blue-400' });
      activities.push({ icon: Coffee, name: 'Cozy Café', rating: 'Perfect', color: 'text-green-500' });
    }

    // Cold weather
    if (temp < 10) {
      activities.push({ icon: Coffee, name: 'Hot Drinks', rating: 'Essential', color: 'text-orange-500' });
      activities.push({ icon: Home, name: 'Stay Warm', rating: 'Recommended', color: 'text-blue-400' });
    }

    // Hot weather
    if (temp > 30) {
      activities.push({ icon: Home, name: 'Air Conditioning', rating: 'Recommended', color: 'text-blue-400' });
      activities.push({ icon: Droplets, name: 'Stay Hydrated', rating: 'Essential', color: 'text-blue-500' });
    }

    // Default activities
    if (activities.length === 0) {
      activities.push({ icon: Bike, name: 'Light Exercise', rating: 'Good', color: 'text-green-400' });
      activities.push({ icon: Coffee, name: 'Outdoor Time', rating: 'Fair', color: 'text-yellow-500' });
    }

    return activities;
  };

  // Get health tips
  const getHealthTips = () => {
    const tips = [];
    const temp = weather.main.temp;
    const humidity = weather.main.humidity;
    const weatherId = weather.weather[0].id;

    if (temp > 30) {
      tips.push({ icon: Droplets, text: 'Drink plenty of water to stay hydrated', priority: 'high' });
      tips.push({ icon: Sun, text: 'Apply sunscreen before going outside', priority: 'high' });
    }
    if (temp < 5) {
      tips.push({ icon: Shirt, text: 'Wear multiple layers to retain body heat', priority: 'high' });
      tips.push({ icon: Heart, text: 'Protect extremities from frostbite', priority: 'medium' });
    }
    if (humidity > 80) {
      tips.push({ icon: Droplets, text: 'High humidity may cause discomfort', priority: 'medium' });
    }
    if (weatherId >= 500 && weatherId < 600) {
      tips.push({ icon: Umbrella, text: 'Carry waterproof gear', priority: 'high' });
      tips.push({ icon: Eye, text: 'Be cautious of slippery surfaces', priority: 'medium' });
    }
    if (weatherId >= 200 && weatherId < 300) {
      tips.push({ icon: Shield, text: 'Avoid open areas during lightning', priority: 'high' });
      tips.push({ icon: Home, text: 'Seek shelter immediately if outdoors', priority: 'high' });
    }

    if (tips.length === 0) {
      tips.push({ icon: Heart, text: 'Great conditions for outdoor activities', priority: 'low' });
    }

    return tips;
  };

  const activities = getActivityRecommendations();
  const healthTips = getHealthTips();

  return (
    <>
      <div
        onClick={() => setIsModalOpen(true)}
        className="neu-card rounded-2xl sm:rounded-3xl p-3 sm:p-4 md:p-6 animate-fade-in relative overflow-hidden clickable-card group"
      >
        {/* Background Glow */}
        <div className="absolute top-0 right-0 w-32 sm:w-48 md:w-64 h-32 sm:h-48 md:h-64 bg-[#FF7A00]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        
        {/* Expand hint */}
        <div className="absolute top-2 sm:top-3 md:top-4 right-2 sm:right-3 md:right-4 opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <Maximize2 className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
        </div>
        
        {/* Header */}
        <div className="relative z-10">
          <div className="flex items-center gap-1.5 sm:gap-2 mb-1 sm:mb-2">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00]" />
            <span className="text-xs sm:text-sm font-medium text-[#FF7A00]">Weather Assistant</span>
          </div>
          
          <h2 className="text-base sm:text-xl md:text-2xl font-bold text-gray-800 dark:text-white mb-0.5 sm:mb-1">
            {greeting}, here&apos;s your brief
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-[10px] sm:text-xs md:text-sm mb-3 sm:mb-4 md:mb-6">
            {cityName} • Updated just now
          </p>

          {/* Main Advice */}
          <div className="neu-pressed rounded-xl sm:rounded-2xl p-2.5 sm:p-3 md:p-4 mb-3 sm:mb-4 md:mb-6">
            <p className="text-xs sm:text-sm md:text-lg text-gray-700 dark:text-gray-200 leading-relaxed">
              {advice.mainAdvice}
            </p>
          </div>

          {/* Best Time & Clothing */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3 md:gap-4 mb-3 sm:mb-4 md:mb-6">
            {/* Best Time */}
            <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 md:p-4 rounded-lg sm:rounded-xl bg-gradient-to-r from-[#FF7A00]/10 to-transparent border border-[#FF7A00]/20">
              <div className="p-1.5 sm:p-2 rounded-full bg-[#FF7A00]/20">
                <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 text-[#FF7A00]" />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 dark:text-gray-400">Best time</p>
                <p className="font-semibold text-gray-800 dark:text-white text-[10px] sm:text-xs md:text-sm truncate">{advice.bestTime}</p>
              </div>
            </div>

            {/* Clothing */}
            <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 md:p-4 rounded-lg sm:rounded-xl bg-gradient-to-r from-blue-500/10 to-transparent border border-blue-500/20">
              <div className="p-1.5 sm:p-2 rounded-full bg-blue-500/20">
                <Shirt className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 text-blue-500" />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 dark:text-gray-400">Wear</p>
                <p className="font-semibold text-gray-800 dark:text-white text-[10px] sm:text-xs md:text-sm truncate">{advice.clothing}</p>
              </div>
            </div>
          </div>

          {/* Alerts - Hidden on very small screens */}
          {advice.alerts.length > 0 && (
            <div className="hidden sm:block space-y-2">
              <h3 className="text-[10px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1.5 sm:gap-2">
                <AlertTriangle className="w-3 h-3 sm:w-4 sm:h-4" />
                Alerts
              </h3>
              
              <div className="space-y-1.5 sm:space-y-2">
                {advice.alerts.slice(0, 2).map((alert, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg sm:rounded-xl neu-pressed text-[10px] sm:text-xs md:text-sm text-gray-600 dark:text-gray-300"
                  >
                    <span>{alert}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Click hint */}
          <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-400 dark:text-gray-500 mt-2 sm:mt-3 md:mt-4 flex items-center gap-1">
            <Info className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            Tap for more
          </p>
        </div>
      </div>

      {/* Expanded Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Weather Guidance"
      >
        <div className="space-y-3 sm:space-y-4 md:space-y-6">
          {/* Greeting */}
          <div className="text-center p-3 sm:p-4 md:p-6 neu-pressed rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#FF7A00]/10 via-transparent to-[#FF7A00]/10">
            <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 text-[#FF7A00] mx-auto mb-2 sm:mb-3" />
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 dark:text-white mb-1 sm:mb-2">
              {greeting}!
            </h3>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 dark:text-gray-300">{advice.mainAdvice}</p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3 md:gap-4">
            <div className="neu-concave rounded-lg sm:rounded-xl p-2.5 sm:p-3 md:p-4 text-center">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-[#FF7A00] mx-auto mb-1 sm:mb-2" />
              <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 dark:text-gray-400">Best Time Outside</p>
              <p className="font-semibold text-[10px] sm:text-xs md:text-sm text-gray-700 dark:text-gray-200">{advice.bestTime}</p>
            </div>
            <div className="neu-concave rounded-lg sm:rounded-xl p-2.5 sm:p-3 md:p-4 text-center">
              <Shirt className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-blue-500 mx-auto mb-1 sm:mb-2" />
              <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 dark:text-gray-400">Recommended Wear</p>
              <p className="font-semibold text-[10px] sm:text-xs md:text-sm text-gray-700 dark:text-gray-200">{advice.clothing}</p>
            </div>
          </div>

          {/* Activity Recommendations */}
          <div>
            <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2 sm:mb-3 md:mb-4 flex items-center gap-1.5 sm:gap-2">
              <Bike className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00]" />
              Activities
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {activities.map((activity, index) => (
                <div key={index} className="neu-concave rounded-lg sm:rounded-xl p-2 sm:p-3 md:p-4 flex items-center gap-2 sm:gap-3">
                  <div className="p-1.5 sm:p-2 rounded-lg bg-gray-100 dark:bg-gray-800">
                    <activity.icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 ${activity.color}`} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-[10px] sm:text-xs md:text-sm text-gray-700 dark:text-gray-200 truncate">{activity.name}</p>
                    <p className={`text-[9px] sm:text-[10px] md:text-sm ${activity.color}`}>{activity.rating}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Health Tips */}
          <div>
            <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2 sm:mb-3 md:mb-4 flex items-center gap-1.5 sm:gap-2">
              <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" />
              Health Tips
            </h3>
            <div className="space-y-1.5 sm:space-y-2 md:space-y-3">
              {healthTips.map((tip, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-2 sm:gap-3 p-2 sm:p-3 md:p-4 rounded-lg sm:rounded-xl ${
                    tip.priority === 'high'
                      ? 'bg-red-500/10 border border-red-500/20'
                      : tip.priority === 'medium'
                      ? 'bg-yellow-500/10 border border-yellow-500/20'
                      : 'bg-green-500/10 border border-green-500/20'
                  }`}
                >
                  <tip.icon className={`w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 ${
                    tip.priority === 'high' ? 'text-red-500' :
                    tip.priority === 'medium' ? 'text-yellow-500' : 'text-green-500'
                  }`} />
                  <p className="text-[10px] sm:text-xs md:text-sm text-gray-700 dark:text-gray-200">{tip.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* All Alerts */}
          {advice.alerts.length > 0 && (
            <div>
              <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2 sm:mb-3 md:mb-4 flex items-center gap-1.5 sm:gap-2">
                <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
                Alerts
              </h3>
              <div className="space-y-1.5 sm:space-y-2">
                {advice.alerts.map((alert, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 md:p-4 rounded-lg sm:rounded-xl neu-pressed"
                  >
                    <span className="text-base sm:text-lg md:text-2xl">{alert.split(' ')[0]}</span>
                    <span className="text-[10px] sm:text-xs md:text-sm text-gray-700 dark:text-gray-200">{alert.split(' ').slice(1).join(' ')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
