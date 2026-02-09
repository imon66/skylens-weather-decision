'use client';

import { useState, useEffect } from 'react';
import { Clock, Sun, Moon, Coffee, Utensils, Dumbbell, BookOpen, Briefcase, Bed, Sparkles, Maximize2, Info, Target, Zap, Heart, Brain } from 'lucide-react';
import Modal from './Modal';

interface TimeBasedSuggestionsProps {
  weatherCondition?: string;
  temperature?: number;
}

interface TimeSuggestion {
  greeting: string;
  icon: React.ReactNode;
  suggestions: string[];
  productivityTip: string;
  mood: string;
  detailedTips: string[];
  focusLevel: number;
  energyLevel: number;
}

function getTimeSuggestions(hour: number, weatherCondition?: string, temp?: number): TimeSuggestion {
  const isGoodWeather = !weatherCondition || ['Clear', 'Clouds'].includes(weatherCondition);
  const isWarm = temp ? temp > 20 : true;
  
  if (hour >= 5 && hour < 8) {
    return {
      greeting: 'Good Morning',
      icon: <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" />,
      suggestions: [
        'Perfect time for morning meditation or yoga',
        isGoodWeather ? 'Great weather for a morning walk' : 'Indoor stretching recommended',
        'Plan your top 3 priorities for the day',
      ],
      productivityTip: 'Your brain is most creative in the morning. Tackle complex problems now!',
      mood: 'energizing',
      detailedTips: [
        'Drink a glass of water to rehydrate after sleep',
        'Avoid checking emails for the first hour',
        'Natural light exposure helps regulate your circadian rhythm',
        'Light breakfast with protein boosts morning energy',
      ],
      focusLevel: 7,
      energyLevel: 6,
    };
  }
  
  if (hour >= 8 && hour < 12) {
    return {
      greeting: 'Good Morning',
      icon: <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />,
      suggestions: [
        'Peak focus hours - tackle your hardest tasks',
        'Schedule important meetings or calls',
        isGoodWeather && isWarm ? 'Take a 5-min outdoor break' : 'Do desk stretches',
      ],
      productivityTip: 'This is your peak cognitive performance window!',
      mood: 'focused',
      detailedTips: [
        'Use the Pomodoro technique: 25 min work, 5 min break',
        'Tackle your most challenging task first (eat the frog)',
        'Minimize distractions - put phone on silent',
        'Stay hydrated - aim for 2-3 glasses of water',
      ],
      focusLevel: 10,
      energyLevel: 9,
    };
  }
  
  if (hour >= 12 && hour < 14) {
    return {
      greeting: 'Good Afternoon',
      icon: <Utensils className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />,
      suggestions: [
        'Take a proper lunch break away from screens',
        isGoodWeather ? 'A short walk after lunch boosts energy' : 'Light indoor movement',
        'Review morning accomplishments',
      ],
      productivityTip: 'Post-lunch dip is normal. Light activity helps!',
      mood: 'balanced',
      detailedTips: [
        'Avoid heavy carbs to prevent afternoon slump',
        'A 10-15 minute walk aids digestion and energy',
        'Social lunch can boost mood and creativity',
        'Light stretching prevents afternoon stiffness',
      ],
      focusLevel: 5,
      energyLevel: 6,
    };
  }
  
  if (hour >= 14 && hour < 17) {
    return {
      greeting: 'Good Afternoon',
      icon: <Coffee className="w-4 h-4 sm:w-5 sm:h-5 text-amber-700" />,
      suggestions: [
        'Good time for collaborative work',
        'Handle routine tasks and emails',
        isGoodWeather ? 'Step outside for fresh air' : 'Take a mental break',
      ],
      productivityTip: 'Afternoon is ideal for teamwork and communication.',
      mood: 'collaborative',
      detailedTips: [
        'If you need caffeine, have it before 3 PM',
        'Batch similar tasks together for efficiency',
        'Good time for brainstorming and meetings',
        'Take micro-breaks every 45-60 minutes',
      ],
      focusLevel: 7,
      energyLevel: 7,
    };
  }
  
  if (hour >= 17 && hour < 19) {
    return {
      greeting: 'Good Evening',
      icon: <Dumbbell className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />,
      suggestions: [
        'Wrap up work tasks and plan tomorrow',
        isGoodWeather && isWarm ? 'Perfect time for outdoor exercise' : 'Indoor workout',
        'Transition from work to personal time',
      ],
      productivityTip: 'Physical exercise now improves sleep quality.',
      mood: 'active',
      detailedTips: [
        'Write down tomorrow\'s top 3 priorities before leaving work',
        'Physical activity helps clear work stress',
        'Body temperature peaks - ideal for exercise performance',
        'Avoid starting new complex tasks',
      ],
      focusLevel: 6,
      energyLevel: 8,
    };
  }
  
  if (hour >= 19 && hour < 21) {
    return {
      greeting: 'Good Evening',
      icon: <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500" />,
      suggestions: [
        'Quality time with family or friends',
        'Read, learn, or pursue hobbies',
        'Start winding down screen time',
      ],
      productivityTip: 'Evening learning is retained well.',
      mood: 'relaxed',
      detailedTips: [
        'Dim lights to signal your body it\'s evening',
        'Avoid work emails to maintain work-life balance',
        'Light reading or podcasts are great for learning',
        'Prepare for tomorrow to reduce morning stress',
      ],
      focusLevel: 5,
      energyLevel: 5,
    };
  }
  
  if (hour >= 21 && hour < 23) {
    return {
      greeting: 'Good Night',
      icon: <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400" />,
      suggestions: [
        'Begin your bedtime routine',
        'Reduce blue light exposure',
        'Reflect on today\'s wins',
      ],
      productivityTip: 'Quality sleep is the foundation of productivity.',
      mood: 'calm',
      detailedTips: [
        'Use night mode on all devices',
        'Room temperature 65-68°F (18-20°C) is optimal for sleep',
        'Journaling can help process the day',
        'Avoid heavy meals and alcohol close to bedtime',
      ],
      focusLevel: 3,
      energyLevel: 3,
    };
  }
  
  return {
    greeting: 'Good Night',
    icon: <Bed className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400" />,
    suggestions: [
      'Time for rest and recovery',
      'If awake, try deep breathing',
      'Avoid screens and bright lights',
    ],
    productivityTip: 'Sleep consolidates learning and memories.',
    mood: 'restful',
    detailedTips: [
      'If you can\'t sleep, try the 4-7-8 breathing technique',
      'Keep the room dark and cool',
      'Avoid looking at the clock if you wake up',
      'White noise or sleep sounds can help',
    ],
    focusLevel: 1,
    energyLevel: 2,
  };
}

export default function TimeBasedSuggestions({ weatherCondition, temperature }: TimeBasedSuggestionsProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!mounted) {
    return (
      <div className="neu-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 animate-pulse">
        <div className="h-24 sm:h-32 bg-gray-200 dark:bg-gray-700 rounded-xl" />
      </div>
    );
  }

  const hour = currentTime.getHours();
  const suggestions = getTimeSuggestions(hour, weatherCondition, temperature);
  
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const getMoodColor = (mood: string) => {
    const colors: Record<string, string> = {
      energizing: 'from-amber-500/20 to-orange-500/20',
      focused: 'from-blue-500/20 to-indigo-500/20',
      balanced: 'from-green-500/20 to-teal-500/20',
      collaborative: 'from-purple-500/20 to-pink-500/20',
      active: 'from-emerald-500/20 to-green-500/20',
      relaxed: 'from-violet-500/20 to-purple-500/20',
      calm: 'from-indigo-500/20 to-blue-500/20',
      restful: 'from-slate-500/20 to-gray-500/20',
    };
    return colors[mood] || 'from-gray-500/20 to-slate-500/20';
  };

  return (
    <>
      <div 
        onClick={() => setIsModalOpen(true)}
        className={`neu-card rounded-2xl sm:rounded-3xl p-3 sm:p-4 md:p-6 bg-gradient-to-br ${getMoodColor(suggestions.mood)} clickable-card relative group`}
      >
        {/* Expand hint */}
        <div className="absolute top-2 sm:top-3 right-2 sm:right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400" />
        </div>

        <div className="flex items-center justify-between mb-2 sm:mb-3 md:mb-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="neu-icon p-2 sm:p-3 rounded-lg sm:rounded-xl">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00]" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-gray-800 dark:text-white flex items-center gap-1.5 sm:gap-2">
                {suggestions.greeting} {suggestions.icon}
              </h3>
              <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">{formatDate(currentTime)}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg sm:text-xl md:text-2xl font-semibold text-[#FF7A00] tracking-wide tabular-nums">
              {formatTime(currentTime)}
            </p>
          </div>
        </div>

        <div className="mb-2 sm:mb-3 md:mb-4 p-2 sm:p-3 rounded-lg sm:rounded-xl bg-white/50 dark:bg-black/20 border border-[#FF7A00]/20">
          <div className="flex items-start gap-1.5 sm:gap-2">
            <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-[#FF7A00] mt-0.5 flex-shrink-0" />
            <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 font-medium">
              {suggestions.productivityTip}
            </p>
          </div>
        </div>

        <div className="space-y-1.5 sm:space-y-2">
          <p className="text-[10px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Suggestions
          </p>
          <ul className="space-y-1 sm:space-y-1.5 md:space-y-2">
            {suggestions.suggestions.map((suggestion, index) => (
              <li 
                key={index}
                className="flex items-start gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-600 dark:text-gray-300"
              >
                <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-[#FF7A00] mt-1.5 sm:mt-2 flex-shrink-0" />
                {suggestion}
              </li>
            ))}
          </ul>
        </div>

        {/* Click hint */}
        <p className="text-[9px] sm:text-[10px] text-gray-400 dark:text-gray-500 mt-2 sm:mt-3 flex items-center gap-1">
          <Info className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
          Tap for more tips
        </p>
      </div>

      {/* Expanded Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title="Productivity Guide"
      >
        <div className="space-y-3 sm:space-y-4 md:space-y-6">
          {/* Time & Greeting */}
          <div className={`text-center p-3 sm:p-4 md:p-6 neu-pressed rounded-xl sm:rounded-2xl bg-gradient-to-br ${getMoodColor(suggestions.mood)}`}>
            <div className="flex items-center justify-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              {suggestions.icon}
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 dark:text-white">
                {suggestions.greeting}!
              </h3>
            </div>
            <p className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FF7A00] tabular-nums mb-1 sm:mb-2">
              {formatTime(currentTime)}
            </p>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">{formatDate(currentTime)}</p>
          </div>

          {/* Energy & Focus Levels */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <div className="neu-concave rounded-lg sm:rounded-xl p-2.5 sm:p-3 md:p-4">
              <div className="flex items-center gap-2 mb-1.5 sm:mb-2">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500" />
                <span className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 uppercase">Energy</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 sm:h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full transition-all"
                    style={{ width: `${suggestions.energyLevel * 10}%` }}
                  />
                </div>
                <span className="text-sm sm:text-base font-bold text-gray-700 dark:text-gray-200">{suggestions.energyLevel}/10</span>
              </div>
            </div>
            <div className="neu-concave rounded-lg sm:rounded-xl p-2.5 sm:p-3 md:p-4">
              <div className="flex items-center gap-2 mb-1.5 sm:mb-2">
                <Brain className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500" />
                <span className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 uppercase">Focus</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 sm:h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-400 to-indigo-500 rounded-full transition-all"
                    style={{ width: `${suggestions.focusLevel * 10}%` }}
                  />
                </div>
                <span className="text-sm sm:text-base font-bold text-gray-700 dark:text-gray-200">{suggestions.focusLevel}/10</span>
              </div>
            </div>
          </div>

          {/* Main Tip */}
          <div className="p-2.5 sm:p-3 md:p-4 rounded-lg sm:rounded-xl bg-[#FF7A00]/10 border border-[#FF7A00]/20">
            <div className="flex items-start gap-2 sm:gap-3">
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-[#FF7A00] flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-[#FF7A00] text-xs sm:text-sm md:text-base mb-1">Key Insight</h4>
                <p className="text-xs sm:text-sm md:text-base text-gray-700 dark:text-gray-300">{suggestions.productivityTip}</p>
              </div>
            </div>
          </div>

          {/* Suggestions */}
          <div>
            <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2 sm:mb-3 flex items-center gap-1.5 sm:gap-2">
              <Target className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00]" />
              Recommended Actions
            </h3>
            <div className="space-y-1.5 sm:space-y-2">
              {suggestions.suggestions.map((suggestion, index) => (
                <div 
                  key={index}
                  className="flex items-start gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg sm:rounded-xl neu-concave"
                >
                  <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#FF7A00]/20 flex items-center justify-center text-[10px] sm:text-xs font-bold text-[#FF7A00] flex-shrink-0">
                    {index + 1}
                  </span>
                  <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-200">{suggestion}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Detailed Tips */}
          <div>
            <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2 sm:mb-3 flex items-center gap-1.5 sm:gap-2">
              <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" />
              Wellness Tips
            </h3>
            <div className="space-y-1.5 sm:space-y-2">
              {suggestions.detailedTips.map((tip, index) => (
                <div 
                  key={index}
                  className="flex items-start gap-2 p-2 sm:p-2.5 rounded-lg bg-gray-50 dark:bg-gray-800/50"
                >
                  <span className="text-[#FF7A00]">•</span>
                  <p className="text-[10px] sm:text-xs md:text-sm text-gray-600 dark:text-gray-300">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
