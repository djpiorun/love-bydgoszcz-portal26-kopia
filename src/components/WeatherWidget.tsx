import { motion } from "framer-motion";
import { Cloud, Sun, CloudRain, Wind, Droplets, Thermometer, Eye } from "lucide-react";

const weatherData = {
  city: "Bydgoszcz",
  temp: 18,
  feelsLike: 16,
  condition: "Częściowe zachmurzenie",
  humidity: 65,
  wind: 12,
  visibility: 10,
  icon: "partly-cloudy",
  forecast: [
    { day: "Wt", icon: "sunny", high: 21, low: 14 },
    { day: "Śr", icon: "cloudy", high: 17, low: 12 },
    { day: "Cz", icon: "rainy", high: 14, low: 10 },
    { day: "Pt", icon: "sunny", high: 22, low: 15 },
  ],
};

function WeatherIcon({ icon, size = "md" }: { icon: string; size?: "sm" | "md" | "lg" }) {
  const cls = size === "lg" ? "w-12 h-12" : size === "sm" ? "w-4 h-4" : "w-6 h-6";
  if (icon === "sunny") return <Sun className={`${cls} text-yellow-500`} />;
  if (icon === "rainy") return <CloudRain className={`${cls} text-blue-500`} />;
  return <Cloud className={`${cls} text-slate-400`} />;
}

export default function WeatherWidget() {
  const w = weatherData;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl overflow-hidden border border-border shadow-sm"
    >
      {/* Main weather */}
      <div className="bg-gradient-to-br from-sky-500 to-blue-600 p-5 text-white">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-xs font-semibold text-white/70 uppercase tracking-wider">Pogoda</p>
            <p className="text-sm font-bold">{w.city}</p>
          </div>
          <WeatherIcon icon={w.icon} size="lg" />
        </div>
        <div className="flex items-end gap-2 mb-1">
          <span className="text-5xl font-black">{w.temp}°</span>
          <span className="text-lg text-white/70 mb-1">C</span>
        </div>
        <p className="text-sm text-white/80">{w.condition}</p>
        
        <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/20">
          <div className="text-center">
            <Thermometer className="w-3.5 h-3.5 mx-auto mb-1 text-white/70" />
            <p className="text-[10px] text-white/70">Odczuwalnie</p>
            <p className="text-xs font-bold">{w.feelsLike}°C</p>
          </div>
          <div className="text-center">
            <Droplets className="w-3.5 h-3.5 mx-auto mb-1 text-white/70" />
            <p className="text-[10px] text-white/70">Wilgotność</p>
            <p className="text-xs font-bold">{w.humidity}%</p>
          </div>
          <div className="text-center">
            <Wind className="w-3.5 h-3.5 mx-auto mb-1 text-white/70" />
            <p className="text-[10px] text-white/70">Wiatr</p>
            <p className="text-xs font-bold">{w.wind} km/h</p>
          </div>
        </div>
      </div>

      {/* Forecast */}
      <div className="bg-card p-3">
        <div className="grid grid-cols-4 gap-1">
          {w.forecast.map((day) => (
            <div key={day.day} className="text-center py-2 px-1 rounded-xl hover:bg-muted transition-colors">
              <p className="text-[10px] font-semibold text-muted-foreground mb-1">{day.day}</p>
              <WeatherIcon icon={day.icon} size="sm" />
              <p className="text-xs font-bold mt-1">{day.high}°</p>
              <p className="text-[10px] text-muted-foreground">{day.low}°</p>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}