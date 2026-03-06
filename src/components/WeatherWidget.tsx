import { motion } from "framer-motion";
import { Cloud, Sun, Moon, CloudRain, Wind, Droplets } from "lucide-react";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect, useState } from "react";

function WeatherIcon({ icon, isDay = true, size = "md" }: { icon: string; isDay?: boolean; size?: "sm" | "md" | "lg" }) {
  const cls = size === "lg" ? "w-12 h-12" : size === "sm" ? "w-4 h-4" : "w-6 h-6";
  if (icon === "sunny") return isDay ? <Sun className={`${cls} text-yellow-300`} /> : <Moon className={`${cls} text-blue-100`} />;
  if (icon === "partly-cloudy") return isDay ? <Cloud className={`${cls} text-white`} /> : <Cloud className={`${cls} text-blue-100`} />;
  if (icon === "rainy") return <CloudRain className={`${cls} text-blue-100`} />;
  return <Cloud className={`${cls} text-white`} />;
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
      <div className="rounded-3xl overflow-hidden border border-slate-100 shadow-sm h-[120px] bg-slate-50 animate-pulse flex items-center justify-center">
        <Cloud className="w-8 h-8 text-slate-300" />
      </div>
    );
  }

  const w = weatherData;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`rounded-3xl overflow-hidden shadow-lg p-6 relative group hover:shadow-xl transition-all ${w.isDay ? 'bg-gradient-to-br from-blue-500 to-cyan-400 text-white' : 'bg-gradient-to-br from-indigo-900 to-slate-800 text-white'}`}
    >
      <div className="flex items-center justify-between relative z-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <p className="text-xs font-black text-white/80 uppercase tracking-widest">{w.city}</p>
            {w.aqi > 0 && (
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md text-white ${w.aqi < 50 ? 'bg-emerald-500/90' : w.aqi < 100 ? 'bg-amber-500/90' : 'bg-rose-500/90'}`}>
                AQI {w.aqi}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-5xl font-black tracking-tighter">{w.temp}°</span>
            <div className="p-2 bg-white/20 rounded-2xl shadow-inner backdrop-blur-sm">
              <WeatherIcon icon={w.icon} isDay={w.isDay} size="lg" />
            </div>
          </div>
          <p className="text-sm text-white/90 mt-2 font-bold">{w.condition}</p>
        </div>
        
        <div className="flex flex-col gap-3 text-right">
          <div className="flex items-center justify-end gap-2 text-sm bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-xl">
            <span className="text-white/80 font-medium">Wiatr</span>
            <span className="font-bold">{w.wind} km/h</span>
            <Wind className="w-4 h-4 text-white/90" />
          </div>
          <div className="flex items-center justify-end gap-2 text-sm bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-xl">
            <span className="text-white/80 font-medium">Wilg.</span>
            <span className="font-bold">{w.humidity}%</span>
            <Droplets className="w-4 h-4 text-white/90" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}