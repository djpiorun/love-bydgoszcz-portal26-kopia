import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect, useState } from "react";
import { Cloud, Sun, Moon, CloudRain, Wind, Droplets, Thermometer, Gauge, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { useNavigate } from "react-router";

function WeatherIcon({ icon, isDay = true, size = "md" }: { icon: string; isDay?: boolean; size?: "sm" | "md" | "lg" | "xl" }) {
  const cls = size === "xl" ? "w-24 h-24" : size === "lg" ? "w-12 h-12" : size === "sm" ? "w-4 h-4" : "w-6 h-6";
  if (icon === "sunny") return isDay ? <Sun className={`${cls} text-yellow-400`} /> : <Moon className={`${cls} text-blue-200`} />;
  if (icon === "partly-cloudy") return isDay ? <Cloud className={`${cls} text-slate-300`} /> : <Cloud className={`${cls} text-slate-400`} />;
  if (icon === "rainy") return <CloudRain className={`${cls} text-blue-400`} />;
  return <Cloud className={`${cls} text-slate-300`} />;
}

export default function WeatherPage() {
  const getWeather = useAction(api.weather.get);
  const [weatherData, setWeatherData] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchWeather() {
      try {
        const data = await getWeather({});
        if (data && data.weather && data.weather.current) {
          const code = data.weather.current.weather_code;
          const isDay = data.weather.current.is_day === 1;
          let icon = "cloudy";
          let condition = "Pochmurno";
          
          if (code <= 1) { icon = "sunny"; condition = isDay ? "Słonecznie" : "Bezchmurnie"; }
          else if (code <= 3) { icon = "partly-cloudy"; condition = "Częściowe zachmurzenie"; }
          else if (code >= 51 && code <= 67) { icon = "rainy"; condition = "Deszczowo"; }
          else if (code >= 71) { icon = "rainy"; condition = "Śnieg"; }

          const forecast = data.weather.daily.time.slice(1, 7).map((time: string, i: number) => {
            const dCode = data.weather.daily.weather_code[i + 1];
            let dIcon = "cloudy";
            if (dCode <= 1) dIcon = "sunny";
            else if (dCode >= 51) dIcon = "rainy";
            
            const date = new Date(time);
            const days = ["Ndz", "Pon", "Wt", "Śr", "Cz", "Pt", "Sob"];
            
            return {
              day: days[date.getDay()],
              date: date.toLocaleDateString("pl-PL", { day: "numeric", month: "short" }),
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
            pressure: data.weather.current.surface_pressure,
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

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-28 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors mb-6 font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Powrót
          </button>

          {!weatherData ? (
            <div className="h-96 bg-white rounded-3xl shadow-sm border border-slate-100 animate-pulse flex items-center justify-center">
              <Cloud className="w-12 h-12 text-slate-200" />
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Main Card */}
              <div className={`rounded-[2.5rem] overflow-hidden shadow-xl p-8 sm:p-12 relative ${weatherData.isDay ? 'bg-gradient-to-br from-blue-500 via-blue-400 to-cyan-300 text-white' : 'bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-800 text-white'}`}>
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
                
                <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-8">
                  <div className="text-center sm:text-left">
                    <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-2">{weatherData.city}</h1>
                    <p className="text-xl text-white/90 font-medium mb-8">{weatherData.condition}</p>
                    
                    <div className="flex items-center justify-center sm:justify-start gap-6">
                      <span className="text-7xl sm:text-8xl font-black tracking-tighter">{weatherData.temp}°</span>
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
                  
                  <div className="p-8 bg-white/10 rounded-full backdrop-blur-md shadow-inner">
                    <WeatherIcon icon={weatherData.icon} isDay={weatherData.isDay} size="xl" />
                  </div>
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                    <Wind className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Wiatr</p>
                    <p className="text-xl font-bold text-slate-900">{weatherData.wind} km/h</p>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-cyan-50 flex items-center justify-center text-cyan-500">
                    <Droplets className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Wilgotność</p>
                    <p className="text-xl font-bold text-slate-900">{weatherData.humidity}%</p>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center text-purple-500">
                    <Gauge className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Ciśnienie</p>
                    <p className="text-xl font-bold text-slate-900">{weatherData.pressure} hPa</p>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-500">
                    <Thermometer className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Odczuwalna</p>
                    <p className="text-xl font-bold text-slate-900">{weatherData.feelsLike}°C</p>
                  </div>
                </div>
              </div>

              {/* Forecast */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 sm:p-8">
                <h3 className="text-xl font-bold text-slate-900 mb-6">Prognoza na kolejne dni</h3>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-4">
                  {weatherData.forecast.map((day: any, i: number) => (
                    <div key={i} className="flex flex-col items-center p-4 rounded-2xl hover:bg-slate-50 transition-colors">
                      <span className="font-bold text-slate-900">{day.day}</span>
                      <span className="text-xs text-slate-500 mb-3">{day.date}</span>
                      <WeatherIcon icon={day.icon} size="md" />
                      <div className="mt-3 flex items-center gap-2 text-sm">
                        <span className="font-bold text-slate-900">{day.high}°</span>
                        <span className="text-slate-400">{day.low}°</span>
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
