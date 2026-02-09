'use client';

import { useState, useMemo } from 'react';
import { 
  Map, 
  Cloud, 
  Droplets, 
  Thermometer,
  Wind,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
  X,
  MapPin
} from 'lucide-react';
import { OPENWEATHER_API_KEY } from '@/constants/config';

interface WeatherMapProps {
  lat: number;
  lon: number;
  cityName: string;
}

type MapLayer = 'clouds' | 'precipitation' | 'temp' | 'wind';

const mapLayers: { id: MapLayer; name: string; icon: typeof Cloud; description: string }[] = [
  { id: 'clouds', name: 'Clouds', icon: Cloud, description: 'Cloud coverage' },
  { id: 'precipitation', name: 'Rain', icon: Droplets, description: 'Precipitation' },
  { id: 'temp', name: 'Temp', icon: Thermometer, description: 'Temperature' },
  { id: 'wind', name: 'Wind', icon: Wind, description: 'Wind speed' },
];

// Layer color legends
const layerLegends: Record<MapLayer, { colors: string[]; labels: string[] }> = {
  clouds: {
    colors: ['#ffffff00', '#ffffff40', '#ffffff80', '#ffffffc0', '#ffffffff'],
    labels: ['0%', '25%', '50%', '75%', '100%']
  },
  precipitation: {
    colors: ['#00000000', '#00ff0080', '#ffff0080', '#ff800080', '#ff0000c0'],
    labels: ['0', '1', '5', '10', '20+ mm']
  },
  temp: {
    colors: ['#0000ff', '#00ffff', '#00ff00', '#ffff00', '#ff8000', '#ff0000'],
    labels: ['-20°', '0°', '10°', '20°', '30°', '40°C']
  },
  wind: {
    colors: ['#00000000', '#00ff0080', '#ffff0080', '#ff800080', '#ff0000c0'],
    labels: ['0', '5', '15', '25', '50+ m/s']
  }
};

export default function WeatherMap({ lat, lon, cityName }: WeatherMapProps) {
  const [activeLayer, setActiveLayer] = useState<MapLayer>('temp');
  const [zoom, setZoom] = useState(5);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Calculate tile coordinates and position within tile
  const tileInfo = useMemo(() => {
    const n = Math.pow(2, zoom);
    const xTile = Math.floor((lon + 180) / 360 * n);
    const latRad = lat * Math.PI / 180;
    const yTile = Math.floor((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n);
    
    // Calculate position within the center tile (0-1)
    const xPos = ((lon + 180) / 360 * n) % 1;
    const yPos = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n) % 1;
    
    return { xTile, yTile, xPos, yPos, n };
  }, [lat, lon, zoom]);

  // Generate 3x3 grid of tiles centered on location
  const tiles = useMemo(() => {
    const { xTile, yTile, n } = tileInfo;
    const grid = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const x = (xTile + dx + n) % n;
        const y = Math.max(0, Math.min(n - 1, yTile + dy));
        grid.push({ x, y, dx, dy });
      }
    }
    return grid;
  }, [tileInfo]);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 1, 10));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 1, 2));

  // Calculate marker position in the 3x3 grid
  const markerPosition = useMemo(() => {
    const { xPos, yPos } = tileInfo;
    // Position in the center tile, offset by 1 tile (since we have -1, 0, 1 grid)
    const left = ((1 + xPos) / 3) * 100;
    const top = ((1 + yPos) / 3) * 100;
    return { left: `${left}%`, top: `${top}%` };
  }, [tileInfo]);

  const MapContent = ({ fullscreen = false }: { fullscreen?: boolean }) => {
    const tileSize = fullscreen ? 256 : 150;
    const gridSize = tileSize * 3;
    
    return (
      <div className={`relative overflow-hidden rounded-xl ${fullscreen ? 'h-full' : 'h-48 sm:h-56 md:h-64'}`}>
        {/* Tile Grid Container */}
        <div 
          className="absolute inset-0 flex items-center justify-center"
          style={{ backgroundColor: '#1a1a2e' }}
        >
          <div 
            className="relative grid grid-cols-3"
            style={{ 
              width: `${gridSize}px`, 
              height: `${gridSize}px`,
            }}
          >
            {/* Base Map Tiles */}
            {tiles.map((tile, i) => (
              <div
                key={`base-${i}`}
                className="relative"
                style={{ width: tileSize, height: tileSize }}
              >
                <img
                  src={`https://tile.openstreetmap.org/${zoom}/${tile.x}/${tile.y}.png`}
                  alt=""
                  className="w-full h-full object-cover"
                  style={{ display: 'block' }}
                  crossOrigin="anonymous"
                />
              </div>
            ))}
            
            {/* Weather Layer Overlay */}
            <div className="absolute inset-0 grid grid-cols-3 pointer-events-none">
              {tiles.map((tile, i) => (
                <div
                  key={`weather-${i}`}
                  className="relative"
                  style={{ width: tileSize, height: tileSize }}
                >
                  <img
                    src={`https://tile.openweathermap.org/map/${activeLayer}_new/${zoom}/${tile.x}/${tile.y}.png?appid=${OPENWEATHER_API_KEY}`}
                    alt=""
                    className="w-full h-full object-cover"
                    style={{ 
                      display: 'block',
                      opacity: 0.7,
                      mixBlendMode: 'screen'
                    }}
                    crossOrigin="anonymous"
                  />
                </div>
              ))}
            </div>
            
            {/* Location Marker */}
            <div 
              className="absolute z-10 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{ left: markerPosition.left, top: markerPosition.top }}
            >
              <div className="relative flex flex-col items-center">
                <div className={`${fullscreen ? 'w-6 h-6' : 'w-4 h-4'} bg-[#FF7A00] rounded-full border-2 border-white shadow-lg`}>
                  <div className="absolute inset-0 bg-[#FF7A00] rounded-full animate-ping opacity-50" />
                </div>
                <div className={`mt-1 whitespace-nowrap ${fullscreen ? 'text-xs' : 'text-[9px]'} font-semibold bg-white/95 dark:bg-gray-900/95 px-2 py-0.5 rounded-full shadow-lg text-gray-800 dark:text-white`}>
                  📍 {cityName}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Zoom Controls */}
        <div className="absolute top-2 right-2 flex flex-col gap-1 z-20">
          <button 
            onClick={handleZoomIn}
            disabled={zoom >= 10}
            className="p-1.5 sm:p-2 bg-white/95 dark:bg-gray-900/95 rounded-lg shadow-lg hover:bg-white dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            <ZoomIn className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700 dark:text-gray-200" />
          </button>
          <button 
            onClick={handleZoomOut}
            disabled={zoom <= 2}
            className="p-1.5 sm:p-2 bg-white/95 dark:bg-gray-900/95 rounded-lg shadow-lg hover:bg-white dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            <ZoomOut className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700 dark:text-gray-200" />
          </button>
        </div>
        
        {/* Layer indicator */}
        <div className="absolute bottom-2 left-2 z-20">
          <span className="text-[9px] sm:text-[10px] font-medium bg-white/95 dark:bg-gray-900/95 px-2 py-1 rounded-full shadow-lg text-gray-600 dark:text-gray-300 flex items-center gap-1">
            <Layers className="w-3 h-3" />
            {mapLayers.find(l => l.id === activeLayer)?.name}
          </span>
        </div>

        {/* Color Legend */}
        <div className="absolute bottom-2 right-2 z-20">
          <div className="bg-white/95 dark:bg-gray-900/95 rounded-lg shadow-lg p-1.5 sm:p-2">
            <div className="flex gap-0.5">
              {layerLegends[activeLayer].colors.map((color, i) => (
                <div
                  key={i}
                  className="w-3 h-3 sm:w-4 sm:h-4 rounded-sm"
                  style={{ backgroundColor: color, border: '1px solid rgba(0,0,0,0.2)' }}
                  title={layerLegends[activeLayer].labels[i]}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="neu-card rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-5 animate-fade-in">
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Map className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF7A00]" />
            <h3 className="font-semibold text-xs sm:text-sm md:text-base text-gray-700 dark:text-gray-200">Weather Map</h3>
          </div>
          <button 
            onClick={() => setIsFullscreen(true)}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            title="Fullscreen"
          >
            <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400" />
          </button>
        </div>
        
        {/* Layer Selector */}
        <div className="flex gap-1 sm:gap-2 mb-2 sm:mb-3 overflow-x-auto pb-1 scrollbar-hide">
          {mapLayers.map((layer) => {
            const Icon = layer.icon;
            return (
              <button
                key={layer.id}
                onClick={() => setActiveLayer(layer.id)}
                className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-medium transition-all whitespace-nowrap ${
                  activeLayer === layer.id
                    ? 'bg-[#FF7A00] text-white shadow-lg'
                    : 'neu-concave text-gray-600 dark:text-gray-300 hover:text-[#FF7A00]'
                }`}
              >
                <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                {layer.name}
              </button>
            );
          })}
        </div>
        
        {/* Map */}
        <MapContent />
        
        {/* Footer Info */}
        <div className="mt-2 sm:mt-3 flex items-center justify-between text-[9px] sm:text-[10px] text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {lat.toFixed(2)}°, {lon.toFixed(2)}°
          </span>
          <span>Zoom: {zoom}x • OpenWeatherMap</span>
        </div>
      </div>

      {/* Fullscreen Modal */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-3 sm:p-4 bg-gray-900/90 border-b border-gray-800">
            <div className="flex items-center gap-2">
              <Map className="w-5 h-5 text-[#FF7A00]" />
              <h3 className="font-semibold text-white text-sm sm:text-base">Weather Map</h3>
              <span className="text-gray-400 text-xs sm:text-sm">• {cityName}</span>
            </div>
            <button 
              onClick={() => setIsFullscreen(false)}
              className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
          
          {/* Layer Selector */}
          <div className="flex gap-2 p-3 sm:p-4 bg-gray-900/80 overflow-x-auto scrollbar-hide">
            {mapLayers.map((layer) => {
              const Icon = layer.icon;
              return (
                <button
                  key={layer.id}
                  onClick={() => setActiveLayer(layer.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                    activeLayer === layer.id
                      ? 'bg-[#FF7A00] text-white shadow-lg'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {layer.name}
                </button>
              );
            })}
          </div>
          
          {/* Full Map */}
          <div className="flex-1 relative overflow-hidden">
            <MapContent fullscreen />
          </div>
          
          {/* Footer */}
          <div className="p-3 sm:p-4 bg-gray-900/90 border-t border-gray-800">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {lat.toFixed(4)}°, {lon.toFixed(4)}°
                </span>
                <span>{mapLayers.find(l => l.id === activeLayer)?.description}</span>
              </div>
              <div className="flex items-center gap-4">
                <span>Zoom: {zoom}x</span>
                <span>Data: OpenWeatherMap</span>
              </div>
            </div>
            
            {/* Legend */}
            <div className="mt-2 flex items-center gap-2">
              <span className="text-[10px] text-gray-500">Legend:</span>
              <div className="flex items-center gap-1">
                {layerLegends[activeLayer].colors.map((color, i) => (
                  <div key={i} className="flex flex-col items-center">
                    <div
                      className="w-6 h-3 rounded-sm"
                      style={{ backgroundColor: color, border: '1px solid rgba(255,255,255,0.2)' }}
                    />
                    <span className="text-[8px] text-gray-500 mt-0.5">
                      {layerLegends[activeLayer].labels[i]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
