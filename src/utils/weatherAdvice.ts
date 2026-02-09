import { WeatherData, HourlyForecast } from '@/types/weather';

// Calculate Comfort Score (0-10)
export function calculateComfortScore(weather: WeatherData): {
  score: number;
  label: string;
  description: string;
  color: string;
} {
  const temp = weather.main.temp;
  const humidity = weather.main.humidity;
  const windSpeed = weather.wind.speed;
  const clouds = weather.clouds.all;
  
  let score = 10;
  
  // Temperature factor (ideal: 18-24°C)
  if (temp < 10) score -= 3;
  else if (temp < 15) score -= 1.5;
  else if (temp < 18) score -= 0.5;
  else if (temp > 35) score -= 4;
  else if (temp > 30) score -= 2;
  else if (temp > 26) score -= 1;
  
  // Humidity factor (ideal: 40-60%)
  if (humidity > 85) score -= 2;
  else if (humidity > 70) score -= 1;
  else if (humidity < 30) score -= 1;
  
  // Wind factor (ideal: < 5 m/s)
  if (windSpeed > 15) score -= 2;
  else if (windSpeed > 10) score -= 1.5;
  else if (windSpeed > 7) score -= 0.5;
  
  // Weather condition factor
  const weatherId = weather.weather[0].id;
  if (weatherId >= 200 && weatherId < 300) score -= 3; // Thunderstorm
  else if (weatherId >= 300 && weatherId < 400) score -= 1; // Drizzle
  else if (weatherId >= 500 && weatherId < 600) score -= 2; // Rain
  else if (weatherId >= 600 && weatherId < 700) score -= 2; // Snow
  else if (weatherId >= 700 && weatherId < 800) score -= 1; // Atmosphere
  
  score = Math.max(0, Math.min(10, score));
  score = Math.round(score * 10) / 10;
  
  let label: string;
  let description: string;
  let color: string;
  
  if (score >= 8) {
    label = 'Perfect';
    description = 'Ideal conditions for any outdoor activity';
    color = '#22c55e';
  } else if (score >= 6) {
    label = 'Good';
    description = 'Pleasant weather, enjoy your day outside';
    color = '#84cc16';
  } else if (score >= 4) {
    label = 'Fair';
    description = 'Manageable conditions, plan accordingly';
    color = '#FF7A00';
  } else if (score >= 2) {
    label = 'Poor';
    description = 'Consider indoor activities';
    color = '#f97316';
  } else {
    label = 'Harsh';
    description = 'Stay indoors if possible';
    color = '#ef4444';
  }
  
  return { score, label, description, color };
}

// Generate actionable weather advice
export function generateWeatherAdvice(weather: WeatherData): {
  mainAdvice: string;
  bestTime: string;
  clothing: string;
  alerts: string[];
} {
  const temp = weather.main.temp;
  const humidity = weather.main.humidity;
  const windSpeed = weather.wind.speed;
  const weatherId = weather.weather[0].id;
  const weatherMain = weather.weather[0].main.toLowerCase();
  
  const alerts: string[] = [];
  let mainAdvice = '';
  let bestTime = '';
  let clothing = '';
  
  // Main advice based on conditions
  if (weatherId >= 200 && weatherId < 300) {
    mainAdvice = 'Thunderstorm expected. Stay indoors and avoid open areas.';
    bestTime = 'Wait for the storm to pass';
    alerts.push('⚡ Lightning risk - avoid outdoor activities');
  } else if (weatherId >= 500 && weatherId < 600) {
    mainAdvice = 'Rain in the area. Carry an umbrella if heading out.';
    bestTime = 'Check hourly forecast for dry windows';
    alerts.push('🌧️ Carry an umbrella');
  } else if (weatherId >= 600 && weatherId < 700) {
    mainAdvice = 'Snowy conditions. Roads may be slippery.';
    bestTime = 'Midday when temperatures are warmest';
    alerts.push('❄️ Watch for icy surfaces');
  } else if (weatherId >= 700 && weatherId < 800) {
    mainAdvice = 'Reduced visibility due to atmospheric conditions.';
    bestTime = 'Wait for conditions to clear';
    alerts.push('🌫️ Drive carefully - low visibility');
  } else if (weatherId === 800) {
    mainAdvice = 'Clear skies! Perfect for outdoor activities.';
    bestTime = 'Anytime today is great';
  } else {
    mainAdvice = 'Partly cloudy with comfortable conditions.';
    bestTime = 'Most of the day looks good';
  }
  
  // Clothing recommendations
  if (temp < 5) {
    clothing = 'Heavy winter coat, gloves, and warm layers';
  } else if (temp < 10) {
    clothing = 'Warm jacket and layers';
  } else if (temp < 15) {
    clothing = 'Light jacket or sweater';
  } else if (temp < 20) {
    clothing = 'Long sleeves or light layers';
  } else if (temp < 25) {
    clothing = 'Light, comfortable clothing';
  } else if (temp < 30) {
    clothing = 'Light, breathable fabrics';
  } else {
    clothing = 'Minimal, loose-fitting clothes. Stay hydrated!';
  }
  
  // Additional alerts
  if (humidity > 80) {
    alerts.push('💧 High humidity - stay hydrated');
  }
  if (windSpeed > 10) {
    alerts.push('💨 Strong winds - secure loose items');
  }
  if (temp > 32) {
    alerts.push('🌡️ Heat advisory - limit outdoor exposure');
  }
  if (temp < 0) {
    alerts.push('🥶 Freezing temperatures - risk of frostbite');
  }
  
  return { mainAdvice, bestTime, clothing, alerts };
}

// Generate micro-forecast insights
export function generateMicroForecast(hourlyData: HourlyForecast[]): {
  next30min: string;
  next90min: string;
  next3hours: string;
  rainStart?: string;
  rainEnd?: string;
  tempTrend: 'rising' | 'falling' | 'stable';
} {
  if (!hourlyData || hourlyData.length < 3) {
    return {
      next30min: 'Data unavailable',
      next90min: 'Data unavailable',
      next3hours: 'Data unavailable',
      tempTrend: 'stable'
    };
  }
  
  const now = hourlyData[0];
  const hour1 = hourlyData[1];
  const hour3 = hourlyData[2] || hourlyData[1];
  
  // Temperature trend
  const tempDiff = hour3.temp - now.temp;
  let tempTrend: 'rising' | 'falling' | 'stable' = 'stable';
  if (tempDiff > 2) tempTrend = 'rising';
  else if (tempDiff < -2) tempTrend = 'falling';
  
  // Rain detection
  let rainStart: string | undefined;
  let rainEnd: string | undefined;
  let isCurrentlyRaining = now.weather[0].id >= 500 && now.weather[0].id < 600;
  
  for (let i = 0; i < Math.min(hourlyData.length, 12); i++) {
    const hour = hourlyData[i];
    const isRaining = hour.weather[0].id >= 500 && hour.weather[0].id < 600;
    
    if (!isCurrentlyRaining && isRaining && !rainStart) {
      const time = new Date(hour.dt * 1000);
      rainStart = time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    }
    
    if (isCurrentlyRaining && !isRaining && !rainEnd) {
      const time = new Date(hour.dt * 1000);
      rainEnd = time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    }
  }
  
  // Generate insights
  const next30min = `${Math.round(now.temp)}° - ${now.weather[0].description}`;
  const next90min = `${Math.round(hour1.temp)}° - ${hour1.weather[0].description}`;
  const next3hours = `${Math.round(hour3.temp)}° - ${hour3.weather[0].description}`;
  
  return {
    next30min,
    next90min,
    next3hours,
    rainStart,
    rainEnd,
    tempTrend
  };
}

// Get greeting based on time
export function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 6) return 'Good night';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Good night';
}

// Format time for display
export function formatTimeShort(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}
