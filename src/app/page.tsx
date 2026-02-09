'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  CloudSun,
  AlertCircle,
  RefreshCw,
  Heart,
  Timer,
  Pause,
  Coffee,
  Mail,
  MapPin,
  Thermometer,
  Clock,
  Calendar,
  Moon,
  Map,
  Share2,
  Sparkles,
  Zap,
  Navigation
} from 'lucide-react';
import SearchInput from '@/components/SearchInput';
import WeatherCard from '@/components/WeatherCard';
import Forecast from '@/components/Forecast';
import UnitToggle from '@/components/UnitToggle';
import ThemeToggle from '@/components/ThemeToggle';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import ActionableGuidance from '@/components/ActionableGuidance';
import ComfortScore from '@/components/ComfortScore';
import MicroForecast from '@/components/MicroForecast';
import ThreeBackground from '@/components/ThreeBackground';
import TimeBasedSuggestions from '@/components/TimeBasedSuggestions';
import ContactModal from '@/components/ContactModal';
import AstronomySection from '@/components/AstronomySection';
import WeatherMap from '@/components/WeatherMap';
import ShareWeather from '@/components/ShareWeather';
import { CombinedWeatherData, TemperatureUnit } from '@/types/weather';
import { getWeatherByCity, getWeatherByCoords } from '@/services/weatherApi';

const AUTO_REFRESH_INTERVAL = 7; // seconds
const AUTO_LOCATION_DELAY = 5; // seconds

export default function Home() {
  const [weather, setWeather] = useState<CombinedWeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unit, setUnit] = useState<TemperatureUnit>('celsius');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [countdown, setCountdown] = useState(AUTO_REFRESH_INTERVAL);
  const [lastCity, setLastCity] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [autoLocationCountdown, setAutoLocationCountdown] = useState(AUTO_LOCATION_DELAY);
  const [hasAttemptedAutoLocation, setHasAttemptedAutoLocation] = useState(false);
  
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const autoLocationRef = useRef<NodeJS.Timeout | null>(null);

  // Silent refresh (doesn't show loading skeleton)
  const silentRefresh = useCallback(async () => {
    if (!lastCity || loading) return;
    
    setIsRefreshing(true);
    try {
      const data = await getWeatherByCity(lastCity);
      setWeather(data);
      setError(null);
    } catch (err) {
      // Don't show error on silent refresh, just log it
      console.error('Silent refresh failed:', err);
    } finally {
      setIsRefreshing(false);
      setCountdown(AUTO_REFRESH_INTERVAL);
    }
  }, [lastCity, loading]);

  // Auto-refresh countdown
  useEffect(() => {
    if (!weather || !autoRefresh) {
      setCountdown(AUTO_REFRESH_INTERVAL);
      return;
    }

    countdownRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          silentRefresh();
          return AUTO_REFRESH_INTERVAL;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
    };
  }, [weather, autoRefresh, silentRefresh]);

  // Auto-location fetch on first load
  useEffect(() => {
    if (weather || loading || hasAttemptedAutoLocation) return;

    autoLocationRef.current = setInterval(() => {
      setAutoLocationCountdown(prev => {
        if (prev <= 1) {
          setHasAttemptedAutoLocation(true);
          if (autoLocationRef.current) {
            clearInterval(autoLocationRef.current);
          }
          // Trigger location fetch
          handleGetLocation();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (autoLocationRef.current) {
        clearInterval(autoLocationRef.current);
      }
    };
  }, [weather, loading, hasAttemptedAutoLocation]);

  // Cancel auto-location if user interacts
  const cancelAutoLocation = () => {
    setHasAttemptedAutoLocation(true);
    if (autoLocationRef.current) {
      clearInterval(autoLocationRef.current);
    }
  };

  // Get weather by city name
  const handleSearch = async (city: string) => {
    cancelAutoLocation(); // Cancel auto-location when user searches
    setLoading(true);
    setError(null);
    setLastCity(city);
    try {
      const data = await getWeatherByCity(city);
      setWeather(data);
      setCountdown(AUTO_REFRESH_INTERVAL);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch weather data');
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  // Get weather by user's location
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const data = await getWeatherByCoords(
            position.coords.latitude,
            position.coords.longitude
          );
          setWeather(data);
          setLastCity(data.current.name);
          setCountdown(AUTO_REFRESH_INTERVAL);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to fetch weather data');
          setWeather(null);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setLoading(false);
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setError('Location permission denied. Please enable location access.');
            break;
          case err.POSITION_UNAVAILABLE:
            setError('Location information is unavailable.');
            break;
          case err.TIMEOUT:
            setError('Location request timed out.');
            break;
          default:
            setError('An unknown error occurred while getting location.');
        }
      }
    );
  };

  // Manual refresh
  const handleRefresh = () => {
    if (weather && lastCity) {
      handleSearch(lastCity);
    }
  };

  // Toggle auto-refresh
  const toggleAutoRefresh = () => {
    setAutoRefresh(prev => !prev);
    setCountdown(AUTO_REFRESH_INTERVAL);
  };

  // Check if it's daytime based on sunrise/sunset
  const isDay = weather
    ? Date.now() / 1000 > weather.current.sys.sunrise && Date.now() / 1000 < weather.current.sys.sunset
    : true;

  return (
    <>
      {/* Dynamic 3D Weather Background - Always visible, shows ambient when no weather */}
      <ThreeBackground
        weatherId={weather?.current.weather[0].id ?? null}
        isDay={weather ? isDay : true}
      />
      
      <main className="min-h-screen py-4 sm:py-6 md:py-8 px-3 sm:px-4 transition-colors duration-300 relative z-10">
        <div className="container mx-auto max-w-4xl">
        {/* Header */}
        <header className="text-center mb-6 sm:mb-8 md:mb-10">
          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-2 sm:mb-3">
            <div className="neu-icon p-2 sm:p-3 rounded-xl sm:rounded-2xl">
              <CloudSun className="w-6 h-6 sm:w-8 sm:h-8 text-[#FF7A00]" />
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold gradient-text">Skylens</h1>
          </div>
          <p className="text-xs sm:text-sm md:text-base text-gray-500 dark:text-gray-400">Your personal weather decision guide</p>
        </header>

        {/* Search and Controls */}
        <div className="flex flex-col items-center gap-3 sm:gap-4 md:gap-6 mb-6 sm:mb-8 md:mb-10">
          <SearchInput
            onSearch={handleSearch}
            onGetLocation={handleGetLocation}
            isLoading={loading}
          />
          
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
            <UnitToggle unit={unit} onToggle={setUnit} />
            <ThemeToggle />
            
            {weather && (
              <>
                <button
                  onClick={toggleAutoRefresh}
                  className={`neu-button p-2 sm:p-3 rounded-lg sm:rounded-xl flex items-center gap-1.5 sm:gap-2 transition-all duration-200 ${
                    autoRefresh ? 'text-[#FF7A00]' : 'text-gray-500 dark:text-gray-400'
                  }`}
                  title={autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
                >
                  {autoRefresh ? (
                    <>
                      <Timer className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span className="text-[10px] sm:text-xs tabular-nums w-3 sm:w-4">{countdown}</span>
                    </>
                  ) : (
                    <Pause className="w-4 h-4 sm:w-5 sm:h-5" />
                  )}
                </button>

                <button
                  onClick={handleRefresh}
                  disabled={loading || isRefreshing}
                  className="neu-button p-2 sm:p-3 rounded-lg sm:rounded-xl text-gray-500 dark:text-gray-400 hover:text-[#FF7A00] disabled:opacity-50 transition-all duration-200"
                  title="Refresh weather"
                >
                  <RefreshCw className={`w-4 h-4 sm:w-5 sm:h-5 ${(loading || isRefreshing) ? 'animate-spin' : ''}`} />
                </button>

                {/* Share Button */}
                <ShareWeather weather={weather.current} />
              </>
            )}
          </div>
          
          {weather && autoRefresh && (
            <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-gray-400 dark:text-gray-500">
              <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-green-500 animate-pulse" />
              <span>Auto-refresh {AUTO_REFRESH_INTERVAL}s</span>
              {isRefreshing && <span className="text-[#FF7A00]">• Updating</span>}
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="max-w-md mx-auto mb-4 sm:mb-6 md:mb-8 animate-fade-in">
            <div className="neu-pressed rounded-xl sm:rounded-2xl p-3 sm:p-4 flex items-center gap-2 sm:gap-3 text-red-500">
              <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
              <p className="text-xs sm:text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && <LoadingSkeleton />}

        {/* Weather Display */}
        {!loading && weather && (
          <div className="space-y-3 sm:space-y-4 md:space-y-6">
            <WeatherCard weather={weather.current} unit={unit} />

            <ActionableGuidance
              weather={weather.current}
              cityName={weather.current.name}
            />

            <TimeBasedSuggestions
              weatherCondition={weather.current.weather[0].main}
              temperature={weather.current.main.temp}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
              <ComfortScore weather={weather.current} />
              {weather.hourly && weather.hourly.length > 0 && (
                <MicroForecast hourlyForecast={weather.hourly} />
              )}
            </div>

            {/* Astronomy & Weather Map Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
              <AstronomySection weather={weather.current} />
              <WeatherMap
                lat={weather.current.coord.lat}
                lon={weather.current.coord.lon}
                cityName={weather.current.name}
              />
            </div>
            
            {weather.forecast && weather.forecast.length > 0 && (
              <Forecast forecast={weather.forecast} unit={unit} />
            )}
          </div>
        )}

        {/* Empty State - Welcome Screen */}
        {!loading && !weather && !error && (
          <div className="animate-fade-in">
            {/* Auto-location countdown */}
            {!hasAttemptedAutoLocation && autoLocationCountdown > 0 && (
              <div className="text-center mb-4 sm:mb-6">
                <div className="inline-flex items-center gap-2 sm:gap-3 px-4 sm:px-6 py-2 sm:py-3 rounded-full bg-[#FF7A00]/10 border border-[#FF7A00]/30">
                  <Navigation className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00] animate-pulse" />
                  <span className="text-xs sm:text-sm text-gray-700 dark:text-gray-300">
                    Auto-detecting location in <span className="font-bold text-[#FF7A00]">{autoLocationCountdown}s</span>
                  </span>
                  <button
                    onClick={cancelAutoLocation}
                    className="text-[10px] sm:text-xs text-gray-500 hover:text-[#FF7A00] underline"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Welcome Hero - Glassmorphism style */}
            <div className="backdrop-blur-md bg-white/5 dark:bg-white/5 border border-white/10 dark:border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 mb-4 sm:mb-6 shadow-xl">
              <div className="text-center mb-4 sm:mb-6">
                <div className="backdrop-blur-sm bg-white/10 dark:bg-white/10 border border-white/20 p-3 sm:p-4 md:p-5 rounded-2xl w-14 h-14 sm:w-18 sm:h-18 md:w-20 md:h-20 mx-auto mb-3 sm:mb-4 flex items-center justify-center">
                  <Sparkles className="w-7 h-7 sm:w-9 sm:h-9 md:w-10 md:h-10 text-[#FF7A00]" />
                </div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold gradient-text mb-2">
                  Welcome to Skylens
                </h2>
                <p className="text-xs sm:text-sm md:text-base text-gray-300 dark:text-gray-300 max-w-md mx-auto">
                  Your intelligent weather companion with actionable insights, productivity tips, and beautiful visualizations.
                </p>
              </div>

              {/* Quick Start */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                <button
                  onClick={() => {
                    cancelAutoLocation();
                    handleGetLocation();
                  }}
                  className="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FF9A40] text-white font-medium text-sm sm:text-base flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-[#FF7A00]/30 transition-all"
                >
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
                  Use My Location
                </button>
                <span className="text-xs sm:text-sm text-gray-400">or search above</span>
              </div>
            </div>

            {/* Features Grid - Glassmorphism style */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3 md:gap-4">
              {/* Feature 1 */}
              <div className="backdrop-blur-md bg-white/5 dark:bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-4 hover:bg-white/10 transition-all duration-300">
                <div className="flex items-center gap-2 sm:gap-3 mb-2">
                  <div className="p-1.5 sm:p-2 rounded-lg bg-[#FF7A00]/20 backdrop-blur-sm">
                    <Thermometer className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00]" />
                  </div>
                  <h3 className="font-semibold text-xs sm:text-sm text-white/90">Real-time Weather</h3>
                </div>
                <p className="text-[10px] sm:text-xs text-gray-400">
                  Current conditions, feels like, humidity, wind & more
                </p>
              </div>

              {/* Feature 2 */}
              <div className="backdrop-blur-md bg-white/5 dark:bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-4 hover:bg-white/10 transition-all duration-300">
                <div className="flex items-center gap-2 sm:gap-3 mb-2">
                  <div className="p-1.5 sm:p-2 rounded-lg bg-blue-500/20 backdrop-blur-sm">
                    <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400" />
                  </div>
                  <h3 className="font-semibold text-xs sm:text-sm text-white/90">Smart Guidance</h3>
                </div>
                <p className="text-[10px] sm:text-xs text-gray-400">
                  Actionable advice based on weather conditions
                </p>
              </div>

              {/* Feature 3 */}
              <div className="backdrop-blur-md bg-white/5 dark:bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-4 hover:bg-white/10 transition-all duration-300">
                <div className="flex items-center gap-2 sm:gap-3 mb-2">
                  <div className="p-1.5 sm:p-2 rounded-lg bg-purple-500/20 backdrop-blur-sm">
                    <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400" />
                  </div>
                  <h3 className="font-semibold text-xs sm:text-sm text-white/90">Productivity Tips</h3>
                </div>
                <p className="text-[10px] sm:text-xs text-gray-400">
                  Time-based suggestions for optimal performance
                </p>
              </div>

              {/* Feature 4 */}
              <div className="backdrop-blur-md bg-white/5 dark:bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-4 hover:bg-white/10 transition-all duration-300">
                <div className="flex items-center gap-2 sm:gap-3 mb-2">
                  <div className="p-1.5 sm:p-2 rounded-lg bg-green-500/20 backdrop-blur-sm">
                    <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" />
                  </div>
                  <h3 className="font-semibold text-xs sm:text-sm text-white/90">7-Day Forecast</h3>
                </div>
                <p className="text-[10px] sm:text-xs text-gray-400">
                  Plan ahead with detailed daily forecasts
                </p>
              </div>

              {/* Feature 5 */}
              <div className="backdrop-blur-md bg-white/5 dark:bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-4 hover:bg-white/10 transition-all duration-300">
                <div className="flex items-center gap-2 sm:gap-3 mb-2">
                  <div className="p-1.5 sm:p-2 rounded-lg bg-indigo-500/20 backdrop-blur-sm">
                    <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400" />
                  </div>
                  <h3 className="font-semibold text-xs sm:text-sm text-white/90">Astronomy</h3>
                </div>
                <p className="text-[10px] sm:text-xs text-gray-400">
                  Moon phase, golden hour & stargazing conditions
                </p>
              </div>

              {/* Feature 6 */}
              <div className="backdrop-blur-md bg-white/5 dark:bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-4 hover:bg-white/10 transition-all duration-300">
                <div className="flex items-center gap-2 sm:gap-3 mb-2">
                  <div className="p-1.5 sm:p-2 rounded-lg bg-cyan-500/20 backdrop-blur-sm">
                    <Map className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
                  </div>
                  <h3 className="font-semibold text-xs sm:text-sm text-white/90">Weather Map</h3>
                </div>
                <p className="text-[10px] sm:text-xs text-gray-400">
                  Interactive map with clouds, rain & temperature
                </p>
              </div>
            </div>

            {/* Additional Info */}
            <div className="mt-4 sm:mt-6 text-center">
              <p className="text-[10px] sm:text-xs text-gray-400 flex items-center justify-center gap-1.5">
                <Share2 className="w-3 h-3" />
                Share weather • Download cards • Auto-refresh every 7s
              </p>
            </div>
          </div>
        )}

          {/* Footer */}
          <footer className="text-center mt-6 sm:mt-8 md:mt-12">
            {/* Contact & Support Buttons */}
            <div className="flex items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4">
              <button
                onClick={() => setIsContactOpen(true)}
                className="neu-button px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-[#FF7A00] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Contact</span>
              </button>
              <button
                onClick={() => setIsContactOpen(true)}
                className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium bg-gradient-to-r from-[#FF7A00] to-[#FF9A40] text-white hover:shadow-lg hover:shadow-[#FF7A00]/30 transition-all"
              >
                <Coffee className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Buy Me a Coffee</span>
              </button>
            </div>
            
            {/* Made with love */}
            <p className="flex items-center justify-center gap-1.5 sm:gap-2 font-bold text-xs sm:text-sm md:text-base">
              <span className="text-gray-700 dark:text-gray-300 drop-shadow-[0_0_8px_rgba(255,122,0,0.6)]">Made with</span>
              <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00] fill-[#FF7A00] animate-pulse drop-shadow-[0_0_12px_rgba(255,122,0,0.9)]" />
              <span className="text-[#FF7A00] drop-shadow-[0_0_15px_rgba(255,122,0,0.8)] tracking-wide">by IMON DAS</span>
            </p>
          </footer>
        </div>
      </main>

      {/* Contact Modal */}
      <ContactModal isOpen={isContactOpen} onClose={() => setIsContactOpen(false)} />
    </>
  );
}
