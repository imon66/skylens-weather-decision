'use client';

import { TemperatureUnit } from '@/types/weather';

interface UnitToggleProps {
  unit: TemperatureUnit;
  onToggle: (unit: TemperatureUnit) => void;
}

export default function UnitToggle({ unit, onToggle }: UnitToggleProps) {
  return (
    <div className="neu-pressed rounded-full p-0.5 sm:p-1 flex items-center">
      <button
        onClick={() => onToggle('celsius')}
        className={`px-2.5 sm:px-4 md:px-5 py-1 sm:py-1.5 md:py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 ${
          unit === 'celsius'
            ? 'neu-button text-blue-500'
            : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
        }`}
      >
        °C
      </button>
      <button
        onClick={() => onToggle('fahrenheit')}
        className={`px-2.5 sm:px-4 md:px-5 py-1 sm:py-1.5 md:py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 ${
          unit === 'fahrenheit'
            ? 'neu-button text-blue-500'
            : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
        }`}
      >
        °F
      </button>
    </div>
  );
}
