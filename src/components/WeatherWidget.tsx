import { motion } from "framer-motion";
import { Cloud, Sun, CloudRain, Wind, Droplets, Thermometer, Eye, Leaf } from "lucide-react";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect, useState } from "react";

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
  const getWeather = useAction(api.weather.get);
  const [weatherData, setWeatherData] = useState<any>(null);

  useEffect(() => {
    async function fetchWeather() {
      try {
        const data = await getWeather({});
        if (data && data.weather && data.weather.current) {
          const code = data.weather.current.weather_code;
          let icon = "cloudy";
          let condition = "Pochmurno";
          if (code <= 1) { icon = "sunny"; condition = "Słonecznie"; }
          else if (code <= 3) { icon = "partly-cloudy"; condition = "Częściowe zachmurzenie"; }
          else if (code >= 51 && code <= 67) { icon = "rainy"; condition = "Deszczowo"; }
          else if (code >= 71) { icon = "rainy"; condition = "Śnieg"; }

          const forecast = data.weather.daily.time.slice(1, 5).map((time: string, i: number) => {
            const dCode = data.weather.daily.weather_code[i + 1];
            let dIcon = "cloudy";
            if (dCode <= 1) dIcon = "sunny";
            else if (dCode >= 51) dIcon = "rainy";
            
            const date = new Date(time);
            const days = ["Ndz", "Pon", "Wt", "Śr", "Cz", "Pt", "Sob"];
            
            return {
              day: days[date.getDay()],
              icon: dIcon,
              high: Math.round(data.weather.daily.temperature_2m_max[i + 1]),
              low: Math.round(data.weather.daily.temperature_2m_min[i + 1])
            };
          });

          setWeatherData({
            city: "Bydgoszcz",
            temp: Math.round(data.weather.current.temperature_2m),
            feelsLike: Math.round(data.weather.current.apparent_temperature),
            condition,
            humidity: data.weather.current.relative_humidity_2m,
            wind: Math.round(data.weather.current.wind_speed_10m),
            icon,
            forecast,
            aqi: data.aqi?.current?.european_aqi || 0,
          });
        }
      } catch (error) {
        console.error("Weather fetch error:", error);
      }
    }
    fetchWeather();
  }, [getWeather]);

  if (!weatherData) {
    return (
      <div className="rounded-2xl overflow-hidden border border-border shadow-sm h-[300px] bg-muted animate-pulse flex items-center justify-center">
        <Cloud className="w-8 h-8 text-muted-foreground opacity-50" />
      </div>
    );
  }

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
          
          {w.aqi > 0 && (
            <div className="col-span-3 mt-2 pt-2 border-t border-white/10 flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <Leaf className="w-3.5 h-3.5 text-white/80" />
                <span className="text-[10px] text-white/80 uppercase tracking-wider font-semibold">Jakość powietrza (AQI)</span>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${w.aqi < 50 ? 'bg-green-500/80' : w.aqi < 100 ? 'bg-yellow-500/80' : 'bg-red-500/80'}`}>
                {w.aqi} {w.aqi < 50 ? '(Dobra)' : w.aqi < 100 ? '(Umiarkowana)' : '(Zła)'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Forecast */}
      <div className="bg-card p-3">
        <div className="grid grid-cols-4 gap-1">
          {w.forecast.map((day: any) => (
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