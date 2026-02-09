'use client';

import { useState, FormEvent, useEffect, useRef, useCallback } from 'react';
import { Search, MapPin, Loader2, X, MapPinned } from 'lucide-react';
import { OPENWEATHER_API_KEY } from '@/constants/config';

interface SearchInputProps {
  onSearch: (city: string) => void;
  onGetLocation: () => void;
  isLoading: boolean;
}

interface GeoLocation {
  name: string;
  local_names?: Record<string, string>;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

export default function SearchInput({ onSearch, onGetLocation, isLoading }: SearchInputProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeoLocation[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch city suggestions
  const fetchSuggestions = useCallback(async (searchQuery: string) => {
    if (searchQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(searchQuery)}&limit=5&appid=${OPENWEATHER_API_KEY}`
      );
      
      if (response.ok) {
        const data: GeoLocation[] = await response.json();
        setSuggestions(data);
        setShowSuggestions(data.length > 0);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (query.length >= 2) {
      debounceRef.current = setTimeout(() => {
        fetchSuggestions(query);
      }, 300);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query, fetchSuggestions]);

  // Handle click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setShowSuggestions(false);
    }
  };

  const handleSelectSuggestion = (suggestion: GeoLocation) => {
    const cityName = suggestion.state 
      ? `${suggestion.name}, ${suggestion.state}, ${suggestion.country}`
      : `${suggestion.name}, ${suggestion.country}`;
    setQuery(suggestion.name);
    onSearch(suggestion.name);
    setShowSuggestions(false);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSelectSuggestion(suggestions[selectedIndex]);
        } else if (query.trim()) {
          onSearch(query.trim());
          setShowSuggestions(false);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const clearQuery = () => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  // Get country flag emoji
  const getCountryFlag = (countryCode: string) => {
    const codePoints = countryCode
      .toUpperCase()
      .split('')
      .map(char => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-lg mx-auto">
      <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
        {/* Search Input Container */}
        <div className="relative flex-1">
          <div className="neu-input rounded-xl sm:rounded-2xl">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              onKeyDown={handleKeyDown}
              placeholder="Search city..."
              className="w-full px-3 sm:px-4 md:px-5 py-2.5 sm:py-3 md:py-4 pl-9 sm:pl-11 md:pl-14 pr-9 sm:pr-10 md:pr-12 bg-transparent text-gray-700 dark:text-gray-200 rounded-xl sm:rounded-2xl focus:outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500 text-sm sm:text-base md:text-lg"
              disabled={isLoading}
              autoComplete="off"
            />
            <Search className="absolute left-3 sm:left-4 md:left-5 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-4.5 sm:h-4.5 md:w-5 md:h-5 text-gray-400 dark:text-gray-500" />
            
            {/* Right side icons container */}
            <div className="absolute right-2 sm:right-3 md:right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 sm:gap-2">
              {/* Loading indicator */}
              {isSearching && (
                <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FF7A00] animate-spin" />
              )}
              
              {/* Clear button - only show when not searching and has query */}
              {query && !isSearching && (
                <button
                  type="button"
                  onClick={clearQuery}
                  className="p-0.5 sm:p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                </button>
              )}
            </div>
          </div>

          {/* Suggestions Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div
              ref={suggestionsRef}
              className="absolute top-full left-0 right-0 mt-1.5 sm:mt-2 neu-card rounded-xl sm:rounded-2xl overflow-hidden z-50 animate-fade-in"
            >
              <ul className="py-1 sm:py-2">
                {suggestions.map((suggestion, index) => (
                  <li key={`${suggestion.lat}-${suggestion.lon}`}>
                    <button
                      type="button"
                      onClick={() => handleSelectSuggestion(suggestion)}
                      className={`w-full px-2.5 sm:px-3 md:px-4 py-2 sm:py-2.5 md:py-3 flex items-center gap-2 sm:gap-3 transition-colors ${
                        index === selectedIndex
                          ? 'bg-[#FF7A00]/10 text-[#FF7A00]'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200'
                      }`}
                    >
                      <MapPinned className={`w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 ${
                        index === selectedIndex ? 'text-[#FF7A00]' : 'text-gray-400'
                      }`} />
                      <div className="flex-1 text-left min-w-0">
                        <div className="font-medium text-sm sm:text-base truncate">{suggestion.name}</div>
                        <div className="text-[10px] sm:text-xs md:text-sm text-gray-500 dark:text-gray-400 truncate">
                          {suggestion.state && `${suggestion.state}, `}
                          {suggestion.country}
                        </div>
                      </div>
                      <span className="text-lg sm:text-xl md:text-2xl">{getCountryFlag(suggestion.country)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        
        {/* Search Button */}
        <button
          type="submit"
          disabled={isLoading || !query.trim()}
          className="neu-button p-2 sm:p-3 md:p-4 rounded-xl sm:rounded-2xl text-gray-600 dark:text-gray-300 hover:text-[#FF7A00] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 animate-spin" />
          ) : (
            <Search className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
          )}
        </button>

        {/* Location Button */}
        <button
          type="button"
          onClick={onGetLocation}
          disabled={isLoading}
          className="neu-button p-2 sm:p-3 md:p-4 rounded-xl sm:rounded-2xl text-gray-600 dark:text-gray-300 hover:text-[#FF7A00] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          title="Use my location"
        >
          <MapPin className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
        </button>
      </div>
    </form>
  );
}
