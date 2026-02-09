# 🌤️ Weather App

A beautiful, modern weather application built with Next.js 14, Tailwind CSS, and Lucide Icons featuring **Neumorphism/Soft UI design** with **Dark and Light modes**.

**Developed by: IMON DAS** 👨‍💻

## ✨ Features

- 🔍 **City Search** - Search for weather in any city worldwide (using Geocoding API)
- 📍 **Geolocation** - Get weather for your current location
- 🌡️ **Unit Toggle** - Switch between Celsius and Fahrenheit
- 📅 **5-Day Forecast** - View extended weather forecast
- 🌓 **Dark/Light Mode** - Toggle between themes
- 🎨 **Neumorphism Design** - Beautiful soft UI in both modes
- 🔥 **Orange Glow Accents** - Vibrant orange highlights in dark mode
- 📱 **Responsive Design** - Works beautifully on all devices
- ⚡ **Fast & Modern** - Built with Next.js 14 App Router
- 🎯 **Beautiful Icons** - Lucide React icons for weather conditions

## 🎨 Color Scheme

### Light Mode
- Background: `#e0e5ec`
- Shadows: Soft white and gray

### Dark Mode
- Background Gradient: `#0F0F0F → #1C1C1C`
- Accent Color: `#FF7A00` (Orange Glow)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed

### Installation

1. **Navigate to the project directory**
   ```bash
   cd weather-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) with App Router
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Language**: TypeScript
- **API**: [OpenWeatherMap](https://openweathermap.org/)

## 📡 API Integration

This app uses the following OpenWeatherMap APIs:

### 1. Geocoding API
- **Endpoint**: `https://api.openweathermap.org/geo/1.0/direct`
- **Purpose**: Convert city names to coordinates (lat/lon)
- **Docs**: https://openweathermap.org/api/geocoding-api

### 2. Current Weather API
- **Endpoint**: `https://api.openweathermap.org/data/2.5/weather`
- **Purpose**: Get current weather data
- **Docs**: https://openweathermap.org/current

### 3. 5-Day Forecast API
- **Endpoint**: `https://api.openweathermap.org/data/2.5/forecast`
- **Purpose**: Get 5-day / 3-hour forecast
- **Docs**: https://openweathermap.org/forecast5

### API Flow
```
User enters city name
        ↓
Geocoding API (city → lat/lon)
        ↓
Current Weather API (lat/lon → current weather)
        ↓
Forecast API (lat/lon → 5-day forecast)
        ↓
Display in UI
```

## 📁 Project Structure

```
weather-app/
├── src/
│   ├── app/
│   │   ├── globals.css      # Global styles & Neumorphism
│   │   ├── layout.tsx       # Root layout
│   │   └── page.tsx         # Main page component
│   ├── components/
│   │   ├── SearchInput.tsx  # Search bar component
│   │   ├── WeatherCard.tsx  # Current weather display
│   │   ├── Forecast.tsx     # 5-day forecast
│   │   ├── UnitToggle.tsx   # Temperature unit toggle
│   │   ├── ThemeToggle.tsx  # Dark/Light mode toggle
│   │   └── LoadingSkeleton.tsx # Loading state
│   ├── constants/
│   │   └── config.ts        # API configuration
│   ├── services/
│   │   └── weatherApi.ts    # API service functions
│   └── types/
│       └── weather.ts       # TypeScript interfaces
├── tailwind.config.js       # Tailwind configuration
├── tsconfig.json            # TypeScript configuration
└── package.json             # Dependencies
```

## 🎨 Features in Detail

### Weather Information Displayed

- Current temperature
- Feels like temperature
- Weather condition with icon
- Humidity percentage
- Wind speed and direction
- Visibility
- Atmospheric pressure
- Cloudiness percentage
- Sunrise and sunset times

### Neumorphism Design Elements

- **neu-card**: Main card containers with soft shadows
- **neu-button**: Soft buttons with hover effects
- **neu-input**: Inset input fields
- **neu-icon**: Icon containers with subtle depth
- **neu-pressed**: Pressed/inset elements
- **neu-concave**: Concave surfaces

## 📝 API Reference

### OpenWeatherMap Documentation
- **Main Docs**: https://openweathermap.org/api
- **Geocoding**: https://openweathermap.org/api/geocoding-api
- **Current Weather**: https://openweathermap.org/current
- **Forecast**: https://openweathermap.org/forecast5
- **One Call API 3.0**: https://openweathermap.org/api/one-call-3

### Free Tier Limits
- 60 calls/minute
- 1,000,000 calls/month

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Weather data provided by [OpenWeatherMap](https://openweathermap.org/)
- Icons by [Lucide](https://lucide.dev/)
- Built with [Next.js](https://nextjs.org/) and [Tailwind CSS](https://tailwindcss.com/)
# skylens-weather-decision
