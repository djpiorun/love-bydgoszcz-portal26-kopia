import { useEffect, useState } from "react";
import { Cloud, Sun, Moon, CloudRain, Wind, Droplets, Thermometer, Gauge, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { useNavigate } from "react-router";
import { fetchBydgoszczWeather, toWeatherDetails, type WeatherDetails } from "@/lib/weather";
import { useIsMobile } from "@/hooks/use-mobile";

function WeatherIcon({ icon, isDay = true, size = "md" }: { icon: string; isDay?: boolean; size?: "sm" | "md" | "lg" | "xl" }) {
  const cls = size === "xl" ? "w-24 h-24" : size === "lg" ? "w-12 h-12" : size === "sm" ? "w-4 h-4" : "w-6 h-6";
  if (icon === "sunny") return isDay ? <Sun className={`${cls} text-yellow-400`} /> : <Moon className={`${cls} text-blue-200`} />;
  if (icon === "partly-cloudy") return isDay ? <Cloud className={`${cls} text-slate-300`} /> : <Cloud className={`${cls} text-slate-400`} />;
  if (icon === "rainy") return <CloudRain className={`${cls} text-blue-400`} />;
  return <Cloud className={`${cls} text-slate-300`} />;
}

export default function WeatherPage() {
  const [weatherData, setWeatherData] = useState<WeatherDetails | null>(null);
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  useEffect(() => {
    let cancelled = false;

    async function loadWeather() {
      try {
        const data = await fetchBydgoszczWeather();
        const details = data ? toWeatherDetails(data) : null;
        if (!cancelled && details) {
          setWeatherData(details);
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

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className={`flex-1 ${isMobile ? "pt-24 pb-28" : "pt-28 pb-16"}`}>
        <div className={`${isMobile ? "max-w-md" : "max-w-4xl"} mx-auto px-4 sm:px-6 lg:px-8`}>
          <button 
            onClick={() => navigate(-1)}
            className="mb-5 flex items-center gap-2 font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
            Powrót
          </button>

          {!weatherData ? (
            <div className={`animate-pulse flex items-center justify-center border ${
              isMobile ? "h-72 rounded-[1.75rem] border-border bg-card" : "h-96 rounded-3xl border-slate-100 bg-white shadow-sm"
            }`}>
              <Cloud className="w-12 h-12 text-muted-foreground/30" />
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={isMobile ? "space-y-4" : "space-y-6"}
            >
              <div className={`overflow-hidden relative ${
                isMobile ? "rounded-[2rem] p-5" : "rounded-[2.5rem] p-8 sm:p-12 shadow-xl"
              } ${weatherData.isDay ? 'bg-gradient-to-br from-blue-500 via-blue-400 to-cyan-300 text-white' : 'bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-800 text-white'}`}>
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
                
                <div className={`relative z-10 flex ${isMobile ? "flex-col items-start gap-5" : "flex-col sm:flex-row items-center justify-between gap-8"}`}>
                  <div className={isMobile ? "w-full" : "text-center sm:text-left"}>
                    <h1 className={`${isMobile ? "text-3xl" : "text-4xl sm:text-5xl"} font-black tracking-tight mb-2`}>
                      {weatherData.city}
                    </h1>
                    <p className={`${isMobile ? "text-base" : "text-xl"} text-white/90 font-medium mb-6`}>
                      {weatherData.condition}
                    </p>
                    
                    <div className={`flex ${isMobile ? "items-end justify-between" : "items-center justify-center sm:justify-start"} gap-6`}>
                      <span className={`${isMobile ? "text-6xl" : "text-7xl sm:text-8xl"} font-black tracking-tighter`}>
                        {weatherData.temp}°
                      </span>
                      <div className="flex flex-col gap-1 text-white/80 font-medium">
                        <span>Odczuwalna: {weatherData.feelsLike}°</span>
                        {weatherData.aqi > 0 && (
                          <span className={`inline-block px-3 py-1 rounded-lg text-xs font-bold text-white mt-1 ${weatherData.aqi < 50 ? 'bg-emerald-500/80' : weatherData.aqi < 100 ? 'bg-amber-500/80' : 'bg-rose-500/80'}`}>
                            AQI: {weatherData.aqi}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className={`${isMobile ? "self-end p-5" : "p-8"} bg-white/10 rounded-full backdrop-blur-md shadow-inner`}>
                    <WeatherIcon icon={weatherData.icon} isDay={weatherData.isDay} size={isMobile ? "lg" : "xl"} />
                  </div>
                </div>
              </div>

              <div className={`grid ${isMobile ? "grid-cols-2 gap-3" : "grid-cols-2 sm:grid-cols-4 gap-4"}`}>
                <div className="bg-card p-5 rounded-[1.5rem] shadow-sm border border-border flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                    <Wind className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Wiatr</p>
                    <p className="text-xl font-bold text-foreground">{weatherData.wind} km/h</p>
                  </div>
                </div>
                <div className="bg-card p-5 rounded-[1.5rem] shadow-sm border border-border flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-cyan-50 flex items-center justify-center text-cyan-500">
                    <Droplets className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Wilgotność</p>
                    <p className="text-xl font-bold text-foreground">{weatherData.humidity}%</p>
                  </div>
                </div>
                <div className="bg-card p-5 rounded-[1.5rem] shadow-sm border border-border flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center text-purple-500">
                    <Gauge className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Ciśnienie</p>
                    <p className="text-xl font-bold text-foreground">{weatherData.pressure} hPa</p>
                  </div>
                </div>
                <div className="bg-card p-5 rounded-[1.5rem] shadow-sm border border-border flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-500">
                    <Thermometer className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Odczuwalna</p>
                    <p className="text-xl font-bold text-foreground">{weatherData.feelsLike}°C</p>
                  </div>
                </div>
              </div>

              <div className={`bg-card border border-border shadow-sm ${isMobile ? "rounded-[1.75rem] p-4" : "rounded-3xl p-6 sm:p-8"}`}>
                <h3 className={`${isMobile ? "text-lg" : "text-xl"} font-bold text-foreground mb-5`}>
                  Prognoza na kolejne dni
                </h3>
                <div className={`grid ${isMobile ? "grid-cols-2 gap-3" : "grid-cols-2 sm:grid-cols-6 gap-4"}`}>
                  {weatherData.forecast.map((day, i: number) => (
                    <div key={i} className={`flex flex-col items-center rounded-2xl transition-colors ${isMobile ? "bg-muted/35 p-3" : "p-4 hover:bg-slate-50"}`}>
                      <span className="font-bold text-foreground">{day.day}</span>
                      <span className="text-xs text-muted-foreground mb-3">{day.date}</span>
                      <WeatherIcon icon={day.icon} size="md" />
                      <div className="mt-3 flex items-center gap-2 text-sm">
                        <span className="font-bold text-foreground">{day.high}°</span>
                        <span className="text-muted-foreground">{day.low}°</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
}