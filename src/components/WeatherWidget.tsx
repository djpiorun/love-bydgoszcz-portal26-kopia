import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Cloud, Sun, CloudRain, Wind, Thermometer, Droplets } from "lucide-react";

// Static weather data for Bydgoszcz (would be replaced by real API)
const weatherData = {
  city: "Bydgoszcz",
  temp: 18,
  feelsLike: 16,
  condition: "Częściowe zachmurzenie",
  humidity: 65,
  wind: 12,
  icon: "partly-cloudy",
};

function WeatherIcon({ icon }: { icon: string }) {
  if (icon === "sunny") return <Sun className="w-8 h-8 text-yellow-500" />;
  if (icon === "rainy") return <CloudRain className="w-8 h-8 text-blue-500" />;
  return <Cloud className="w-8 h-8 text-gray-400" />;
}

export default function WeatherWidget() {
  const [weather] = useState(weatherData);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="bg-gradient-to-br from-blue-50 to-sky-100 rounded-2xl p-4 border border-blue-100 shadow-sm"
    >
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Pogoda</p>
          <p className="text-sm font-semibold text-foreground">{weather.city}</p>
        </div>
        <WeatherIcon icon={weather.icon} />
      </div>
      <div className="flex items-end gap-2 mb-3">
        <span className="text-4xl font-bold text-foreground">{weather.temp}°</span>
        <span className="text-sm text-muted-foreground mb-1">C</span>
      </div>
      <p className="text-sm text-muted-foreground mb-3">{weather.condition}</p>
      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className="flex items-center gap-1 text-muted-foreground">
          <Thermometer className="w-3 h-3" />
          <span>Odczuwalnie {weather.feelsLike}°</span>
        </div>
        <div className="flex items-center gap-1 text-muted-foreground">
          <Droplets className="w-3 h-3" />
          <span>{weather.humidity}%</span>
        </div>
        <div className="flex items-center gap-1 text-muted-foreground">
          <Wind className="w-3 h-3" />
          <span>{weather.wind} km/h</span>
        </div>
      </div>
    </motion.div>
  );
}
