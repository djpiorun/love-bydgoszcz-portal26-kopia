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
      <div className="rounded-2xl overflow-hidden border border-border shadow-sm h-[100px] bg-muted animate-pulse flex items-center justify-center">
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
      className="rounded-2xl overflow-hidden border border-border shadow-sm bg-gradient-to-br from-sky-500 to-blue-600 text-white p-4"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold text-white/70 uppercase tracking-wider mb-0.5">{w.city}</p>
          <div className="flex items-center gap-2">
            <span className="text-3xl font-black leading-none">{w.temp}°</span>
            <WeatherIcon icon={w.icon} size="md" />
          </div>
          <p className="text-xs text-white/90 mt-1 font-medium">{w.condition}</p>
        </div>
        
        <div className="flex flex-col gap-2 text-right">
          <div className="flex items-center justify-end gap-1.5 text-xs">
            <span className="text-white/80">Wiatr:</span>
            <span className="font-bold">{w.wind} km/h</span>
            <Wind className="w-3 h-3 text-white/70" />
          </div>
          <div className="flex items-center justify-end gap-1.5 text-xs">
            <span className="text-white/80">Wilg:</span>
            <span className="font-bold">{w.humidity}%</span>
            <Droplets className="w-3 h-3 text-white/70" />
          </div>
          {w.aqi > 0 && (
            <div className="flex items-center justify-end gap-1.5 text-xs mt-1">
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${w.aqi < 50 ? 'bg-green-500/80' : w.aqi < 100 ? 'bg-yellow-500/80' : 'bg-red-500/80'}`}>
                AQI: {w.aqi}
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}