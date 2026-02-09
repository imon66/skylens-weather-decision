'use client';

import { useState, useRef } from 'react';
import { WeatherData } from '@/types/weather';
import { 
  Share2, 
  Download, 
  Copy, 
  Check,
  Twitter,
  Facebook,
  MessageCircle,
  X
} from 'lucide-react';

interface ShareWeatherProps {
  weather: WeatherData;
}

export default function ShareWeather({ weather }: ShareWeatherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const getWeatherEmoji = (weatherId: number): string => {
    if (weatherId >= 200 && weatherId < 300) return '⛈️';
    if (weatherId >= 300 && weatherId < 400) return '🌧️';
    if (weatherId >= 500 && weatherId < 600) return '🌧️';
    if (weatherId >= 600 && weatherId < 700) return '❄️';
    if (weatherId >= 700 && weatherId < 800) return '🌫️';
    if (weatherId === 800) return '☀️';
    if (weatherId === 801) return '🌤️';
    if (weatherId >= 802) return '☁️';
    return '🌡️';
  };

  const weatherEmoji = getWeatherEmoji(weather.weather[0].id);
  const temp = Math.round(weather.main.temp);
  const feelsLike = Math.round(weather.main.feels_like);
  const description = weather.weather[0].description;
  const city = weather.name;
  const country = weather.sys.country;

  const shareText = `${weatherEmoji} Weather in ${city}, ${country}\n🌡️ ${temp}°C (Feels like ${feelsLike}°C)\n${description.charAt(0).toUpperCase() + description.slice(1)}\n💧 Humidity: ${weather.main.humidity}%\n💨 Wind: ${weather.wind.speed} m/s\n\nvia Skylens Weather App`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleShare = async (platform: string) => {
    const encodedText = encodeURIComponent(shareText);
    const url = encodeURIComponent(window.location.href);
    
    let shareUrl = '';
    
    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodedText}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?quote=${encodedText}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodedText}`;
        break;
      case 'native':
        if (navigator.share) {
          try {
            await navigator.share({
              title: `Weather in ${city}`,
              text: shareText,
              url: window.location.href,
            });
          } catch (err) {
            console.error('Share failed:', err);
          }
        }
        return;
    }
    
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
    }
  };

  const handleDownload = async () => {
    // Create a canvas-based image of the weather card
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = 600;
    canvas.height = 400;

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 600, 400);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(1, '#16213e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 600, 400);

    // Add decorative elements
    ctx.fillStyle = 'rgba(255, 122, 0, 0.1)';
    ctx.beginPath();
    ctx.arc(500, 80, 150, 0, Math.PI * 2);
    ctx.fill();

    // City name
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${city}, ${country}`, 40, 60);

    // Weather emoji and temp
    ctx.font = '80px system-ui';
    ctx.fillText(weatherEmoji, 40, 160);
    
    ctx.fillStyle = '#FF7A00';
    ctx.font = 'bold 72px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${temp}°`, 150, 155);

    // Description
    ctx.fillStyle = '#a0a0a0';
    ctx.font = '24px system-ui, -apple-system, sans-serif';
    ctx.fillText(description.charAt(0).toUpperCase() + description.slice(1), 40, 200);

    // Details
    ctx.fillStyle = '#ffffff';
    ctx.font = '18px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Feels like ${feelsLike}°C`, 40, 260);
    ctx.fillText(`💧 Humidity: ${weather.main.humidity}%`, 40, 295);
    ctx.fillText(`💨 Wind: ${weather.wind.speed} m/s`, 40, 330);

    // Branding
    ctx.fillStyle = '#FF7A00';
    ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
    ctx.fillText('Skylens Weather', 40, 375);
    
    ctx.fillStyle = '#666666';
    ctx.font = '14px system-ui, -apple-system, sans-serif';
    ctx.fillText(new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }), 200, 375);

    // Download
    const link = document.createElement('a');
    link.download = `weather-${city.toLowerCase()}-${new Date().toISOString().split('T')[0]}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <>
      {/* Share Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="neu-button p-2 sm:p-3 rounded-lg sm:rounded-xl text-gray-500 dark:text-gray-400 hover:text-[#FF7A00] transition-all duration-200"
        title="Share weather"
      >
        <Share2 className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>

      {/* Share Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Modal */}
          <div className="relative w-full max-w-md neu-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 animate-fade-in">
            {/* Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-full neu-button hover:text-[#FF7A00] transition-colors z-20"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <div className="text-center mb-4 sm:mb-6">
              <Share2 className="w-8 h-8 sm:w-10 sm:h-10 text-[#FF7A00] mx-auto mb-2" />
              <h2 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-white">Share Weather</h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Share current weather in {city}</p>
            </div>

            {/* Preview Card */}
            <div 
              ref={cardRef}
              className="mb-4 sm:mb-6 p-4 rounded-xl bg-gradient-to-br from-gray-900 to-gray-800 text-white"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-bold text-lg">{city}, {country}</h3>
                  <p className="text-xs text-gray-400">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
                </div>
                <span className="text-3xl">{weatherEmoji}</span>
              </div>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-4xl font-bold text-[#FF7A00]">{temp}°</span>
                <span className="text-sm text-gray-400">Feels {feelsLike}°</span>
              </div>
              <p className="text-sm text-gray-300 capitalize mb-3">{description}</p>
              <div className="flex gap-4 text-xs text-gray-400">
                <span>💧 {weather.main.humidity}%</span>
                <span>💨 {weather.wind.speed} m/s</span>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-700 flex items-center justify-between">
                <span className="text-[10px] text-[#FF7A00] font-medium">Skylens Weather</span>
              </div>
            </div>

            {/* Share Options */}
            <div className="space-y-3">
              {/* Social Share */}
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => handleShare('twitter')}
                  className="p-3 rounded-xl bg-[#1DA1F2]/10 hover:bg-[#1DA1F2]/20 transition-colors"
                  title="Share on Twitter"
                >
                  <Twitter className="w-5 h-5 text-[#1DA1F2]" />
                </button>
                <button
                  onClick={() => handleShare('facebook')}
                  className="p-3 rounded-xl bg-[#4267B2]/10 hover:bg-[#4267B2]/20 transition-colors"
                  title="Share on Facebook"
                >
                  <Facebook className="w-5 h-5 text-[#4267B2]" />
                </button>
                <button
                  onClick={() => handleShare('whatsapp')}
                  className="p-3 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 transition-colors"
                  title="Share on WhatsApp"
                >
                  <MessageCircle className="w-5 h-5 text-[#25D366]" />
                </button>
                <button
                  onClick={() => handleShare('native')}
                  className="p-3 rounded-xl bg-[#FF7A00]/10 hover:bg-[#FF7A00]/20 transition-colors"
                  title="More options"
                >
                  <Share2 className="w-5 h-5 text-[#FF7A00]" />
                </button>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleCopy}
                  className="flex items-center justify-center gap-2 p-3 rounded-xl neu-concave hover:bg-[#FF7A00]/5 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium text-green-500">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Copy Text</span>
                    </>
                  )}
                </button>
                <button
                  onClick={handleDownload}
                  className="flex items-center justify-center gap-2 p-3 rounded-xl bg-[#FF7A00] text-white hover:bg-[#FF8C1A] transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span className="text-sm font-medium">Download</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
