import { motion } from "framer-motion";
import { Cloud, Sun, Moon, CloudRain, Wind, Droplets } from "lucide-react";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect, useState } from "react";

function WeatherIcon({ icon, isDay = true, size = "md" }: { icon: string; isDay?: boolean; size?: "sm" | "md" | "lg" }) {
  const cls = size === "lg" ? "w-12 h-12" : size === "sm" ? "w-4 h-4" : "w-6 h-6";
  if (icon === "sunny") return isDay ? <Sun className={`${cls} text-yellow-400`} /> : <Moon className={`${cls} text-slate-200`} />;
  if (icon === "partly-cloudy") return isDay ? <Cloud className={`${cls} text-slate-200`} /> : <Cloud className={`${cls} text-slate-400`} />;
  if (icon === "rainy") return <CloudRain className={`${cls} text-blue-300`} />;
  return <Cloud className={`${cls} text-slate-200`} />;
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
          const isDay = data.weather.current.is_day === 1;
          let icon = "cloudy";
          let condition = "Pochmurno";
          
          if (code <= 1) { 
            icon = "sunny"; 
            condition = isDay ? "Słonecznie" : "Bezchmurnie"; 
          }
          else if (code <= 3) { 
            icon = "partly-cloudy"; 
            condition = "Częściowe zachmurzenie"; 
          }
          else if (code >= 51 && code <= 67) { 
            icon = "rainy"; 
            condition = "Deszczowo"; 
          }
          else if (code >= 71) { 
            icon = "rainy"; 
            condition = "Śnieg"; 
          }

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
            isDay,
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
      <div className="rounded-2xl overflow-hidden border border-border shadow-sm h-[100px] bg-muted animate-pulse flex items-center justify-center">
        <Cloud className="w-8 h-8 text-muted-foreground opacity-50" />
      </div>
    );
  }

  const w = weatherData;

  const bgClass = w.isDay 
    ? "bg-gradient-to-br from-sky-400 to-blue-500" 
    : "bg-gradient-to-br from-slate-800 to-indigo-950";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`rounded-3xl overflow-hidden shadow-md ${bgClass} text-white p-6 relative`}
    >
      {/* Decorative background elements */}
      <div className="absolute -top-12 -right-12 w-40 h-40 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-black/10 rounded-full blur-2xl pointer-events-none"></div>
      
      <div className="flex items-center justify-between relative z-10">
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <p className="text-xs font-bold text-white/80 uppercase tracking-widest">{w.city}</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-5xl font-black tracking-tighter leading-none">{w.temp}°</span>
            <WeatherIcon icon={w.icon} isDay={w.isDay} size="lg" />
          </div>
          <p className="text-sm text-white/90 mt-2 font-medium">{w.condition}</p>
        </div>
        
        <div className="flex flex-col gap-2.5 text-right">
          <div className="flex items-center justify-end gap-2 text-sm">
            <span className="text-white/80">Wiatr:</span>
            <span className="font-bold">{w.wind} km/h</span>
            <Wind className="w-4 h-4 text-white/70" />
          </div>
          <div className="flex items-center justify-end gap-2 text-sm">
            <span className="text-white/80">Wilg:</span>
            <span className="font-bold">{w.humidity}%</span>
            <Droplets className="w-4 h-4 text-white/70" />
          </div>
          {w.aqi > 0 && (
            <div className="flex items-center justify-end gap-2 text-sm mt-1">
              <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${w.aqi < 50 ? 'bg-green-500/80' : w.aqi < 100 ? 'bg-yellow-500/80' : 'bg-red-500/80'}`}>
                AQI: {w.aqi}
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}