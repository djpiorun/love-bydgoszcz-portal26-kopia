import { motion } from "framer-motion";
import { Cloud, Sun, Moon, CloudRain, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { fetchBydgoszczWeather, toWeatherSummary, type WeatherSummary } from "@/lib/weather";

function WeatherIcon({ icon, isDay = true, size = "md" }: { icon: string; isDay?: boolean; size?: "sm" | "md" | "lg" }) {
  const cls = size === "lg" ? "w-12 h-12" : size === "sm" ? "w-4 h-4" : "w-8 h-8";
  if (icon === "sunny") return isDay ? <Sun className={`${cls} text-yellow-400`} /> : <Moon className={`${cls} text-blue-200`} />;
  if (icon === "partly-cloudy") return isDay ? <Cloud className={`${cls} text-slate-100`} /> : <Cloud className={`${cls} text-slate-300`} />;
  if (icon === "rainy") return <CloudRain className={`${cls} text-blue-200`} />;
  return <Cloud className={`${cls} text-slate-100`} />;
}

export default function WeatherWidget() {
  const [weatherData, setWeatherData] = useState<WeatherSummary | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    async function loadWeather() {
      try {
        const data = await fetchBydgoszczWeather();
        const summary = data ? toWeatherSummary(data) : null;
        if (!cancelled && summary) {
          setWeatherData(summary);
        }
      } catch (error) {
        console.error("Weather fetch error:", error);
      }
    }

    loadWeather();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!weatherData) {
    return (
      <div className="flex h-[108px] items-center justify-center overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_18px_38px_-30px_rgba(15,23,42,0.25)] animate-pulse">
        <Cloud className="w-8 h-8 text-slate-300" />
      </div>
    );
  }

  const w = weatherData;

  return (
    <motion.div
      onClick={() => navigate("/pogoda")}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="group relative cursor-pointer overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_20px_40px_-30px_rgba(15,23,42,0.28)] transition-all hover:-translate-y-0.5 hover:shadow-[0_24px_44px_-28px_rgba(15,23,42,0.34)] dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.82),rgba(2,6,23,0.72))]"
    >
      <div className="pointer-events-none absolute right-0 top-0 -mr-10 -mt-10 h-32 w-32 rounded-full bg-sky-100/70 blur-3xl transition-transform duration-700 group-hover:scale-110 dark:bg-sky-500/10" />
      
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-sky-500 p-2.5 text-white shadow-sm transition-transform duration-500 group-hover:scale-105">
            <WeatherIcon icon={w.icon} isDay={w.isDay} size="md" />
          </div>
          <div>
            <div className="flex flex-col">
              <span className="text-3xl font-black leading-none tracking-tighter text-slate-900 dark:text-white">{w.temp}°</span>
              <span className="mt-1 text-sm font-medium leading-tight text-slate-500 dark:text-slate-300">{w.condition}</span>
            </div>
            {w.aqi > 0 && (
              <div className="mt-2">
                <span className={`inline-block rounded-md px-2 py-1 text-[10px] font-bold text-white shadow-sm ${w.aqi < 50 ? "bg-emerald-500" : w.aqi < 100 ? "bg-amber-500" : "bg-rose-500"}`}>
                  Jakosc powietrza: {w.aqi < 50 ? "Dobra" : w.aqi < 100 ? "Srednia" : "Krytyczna"}
                </span>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-50 transition-colors group-hover:bg-slate-100 dark:bg-white/8 dark:hover:bg-white/12">
          <ChevronRight className="w-4 h-4 text-slate-400 transition-transform group-hover:translate-x-0.5 dark:text-slate-300" />
        </div>
      </div>
    </motion.div>
  );
}
