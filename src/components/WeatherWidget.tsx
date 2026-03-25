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
      <div className="flex h-[114px] items-center justify-center overflow-hidden rounded-[1.35rem] bg-[linear-gradient(135deg,#343b67,#23214d)] shadow-[0_20px_40px_-28px_rgba(35,33,77,0.5)] animate-pulse">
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
      className="group relative cursor-pointer overflow-hidden rounded-[1.35rem] bg-[linear-gradient(135deg,#343b67_0%,#23214d_100%)] px-4 py-3.5 text-white shadow-[0_20px_44px_-28px_rgba(35,33,77,0.52)] transition-all hover:-translate-y-0.5 hover:shadow-[0_24px_48px_-28px_rgba(35,33,77,0.58)] dark:bg-[linear-gradient(135deg,#262a50_0%,#171532_100%)]"
    >
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-[radial-gradient(circle_at_right,rgba(255,255,255,0.12),transparent_65%)]" />
      
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/14 text-white transition-transform duration-500 group-hover:scale-105">
            <WeatherIcon icon={w.icon} isDay={w.isDay} size="md" />
          </div>
          <div>
            <div className="flex flex-col text-white">
              <span className="text-[2.05rem] font-black leading-none tracking-[-0.04em]">{w.temp}°</span>
              <span className="mt-1 text-[0.82rem] font-medium leading-tight text-white">{w.condition}</span>
            </div>
            {w.aqi > 0 && (
              <div className="mt-2">
                <span className={`inline-block rounded-full px-2.5 py-1 text-[9px] font-black text-white shadow-sm ${w.aqi < 50 ? "bg-emerald-500" : w.aqi < 100 ? "bg-[#ff9800]" : "bg-rose-500"}`}>
                  Jakosc powietrza: {w.aqi < 50 ? "Dobra" : w.aqi < 100 ? "Srednia" : "Krytyczna"}
                </span>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/12 transition-colors group-hover:bg-white/18">
          <ChevronRight className="h-3.5 w-3.5 text-white/90 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </motion.div>
  );
}
