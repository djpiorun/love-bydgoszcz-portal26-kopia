import { useState, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowLeft, Clock, MapPin, Star } from "lucide-react";

export default function StopPage() {
  const { stopId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const selectedRoute = location.state?.selectedRoute;
  const [activeTab, setActiveTab] = useState<"nearest" | "full">("nearest");

  const stop = useQuery(api.gtfs.getStop, stopId ? { stop_id: stopId } : "skip");
  const stopDepartures = useQuery(api.gtfs.getStopDepartures, stopId ? { stop_id: stopId } : "skip");

  const today = new Date();
  const dateStr = today.toISOString().split('T')[0].replace(/-/g, '');
  const activeServices = useQuery(api.gtfs.getActiveServices, { date: dateStr });

  const departures = useMemo(() => {
    if (!stopDepartures || !activeServices) return [];
    
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    
    const activeServiceSet = new Set(activeServices);

    const validDepartures = stopDepartures.departures.filter((d: any) => activeServiceSet.has(d.service_id));

    return validDepartures.map((d: any) => {
      const [hours, minutes] = d.departure_time.split(':').map(Number);
      const depMinutes = hours * 60 + minutes;
      let diff = depMinutes - currentMinutes;
      
      if (diff < -12 * 60) diff += 24 * 60;
      
      return {
        ...d,
        diff,
        isPast: diff < 0,
        formattedTime: `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
      };
    }).sort((a: any, b: any) => a.diff - b.diff);
  }, [stopDepartures, activeServices]);

  const nearestDepartures = useMemo(() => {
    const valid = departures.filter((d: any) => !d.isPast).slice(0, 30);
    if (selectedRoute) {
      const selected = valid.filter((d: any) => d.route_short_name === selectedRoute);
      const others = valid.filter((d: any) => d.route_short_name !== selectedRoute);
      return [...selected, ...others].slice(0, 15);
    }
    return valid.slice(0, 15);
  }, [departures, selectedRoute]);

  const fullSchedule = useMemo(() => {
    if (!stopDepartures) return {};
    
    const schedule: Record<string, any[]> = {};
    
    stopDepartures.departures.forEach((d: any) => {
      const key = `${d.route_short_name}_${d.trip_headsign}`;
      if (!schedule[key]) schedule[key] = [];
      schedule[key].push(d);
    });

    for (const key in schedule) {
      schedule[key].sort((a, b) => {
        const [hA, mA] = a.departure_time.split(':').map(Number);
        const [hB, mB] = b.departure_time.split(':').map(Number);
        return (hA * 60 + mA) - (hB * 60 + mB);
      });
    }

    return schedule;
  }, [stopDepartures]);

  if (stop === undefined || stopDepartures === undefined || activeServices === undefined) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <main className="flex-1 pt-28 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </main>
      </div>
    );
  }

  if (!stop) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <main className="flex-1 pt-28 text-center">
          <h1 className="text-2xl font-bold">Nie znaleziono przystanku</h1>
          <button onClick={() => navigate('/rozklad-jazdy')} className="mt-4 text-blue-500 hover:underline">Wróć do rozkładu</button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-20 pb-8">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <button 
            onClick={() => navigate('/rozklad-jazdy')}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors mb-3 font-medium text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Wróć do spisu linii
          </button>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
            <div className="bg-slate-900 p-4 sm:p-5 text-white flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div>
                <h1 className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                  Przystanek
                </h1>
                <h2 className="text-lg sm:text-xl font-black">{stop.stop_name}</h2>
              </div>
            </div>

            <div className="flex border-b border-slate-200">
              <button
                onClick={() => setActiveTab("nearest")}
                className={`flex-1 py-3 text-center font-bold text-sm sm:text-base transition-colors ${
                  activeTab === "nearest" 
                    ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50/50" 
                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                }`}
              >
                Najbliższe odjazdy
              </button>
              <button
                onClick={() => setActiveTab("full")}
                className={`flex-1 py-3 text-center font-bold text-sm sm:text-base transition-colors ${
                  activeTab === "full" 
                    ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50/50" 
                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                }`}
              >
                Pełny rozkład
              </button>
            </div>

            <div className="p-3 sm:p-4">
              {activeTab === "nearest" ? (
                <div className="space-y-2">
                  {nearestDepartures.length > 0 ? (
                    nearestDepartures.map((dep: any, idx: number) => {
                      const isTram = dep.route_type === "0";
                      const isNight = dep.route_short_name.toUpperCase().endsWith('N');
                      const isSelected = dep.route_short_name === selectedRoute;
                      
                      let colorClass = "bg-blue-500";
                      if (isTram) colorClass = "bg-red-500";
                      else if (isNight) colorClass = "bg-slate-800";

                      return (
                        <div key={idx} className={`flex items-center justify-between p-2.5 sm:p-3 rounded-lg border transition-all group ${isSelected ? 'border-blue-400 bg-blue-50/50 shadow-sm ring-1 ring-blue-400/20' : 'border-slate-100 bg-white hover:shadow-sm opacity-80 hover:opacity-100'}`}>
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full ${colorClass} text-white flex items-center justify-center font-black text-base sm:text-lg shadow-sm relative`}>
                              {dep.route_short_name}
                              {isSelected && (
                                <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-amber-400 rounded-full flex items-center justify-center shadow-sm border-2 border-white">
                                  <Star className="w-2 h-2 text-white fill-current" />
                                </div>
                              )}
                            </div>
                            <div>
                              <div className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Kierunek</div>
                              <div className={`font-bold text-sm sm:text-base ${isSelected ? 'text-blue-900' : 'text-slate-900'}`}>{dep.trip_headsign}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`text-lg sm:text-xl font-black ${isSelected ? 'text-blue-900' : 'text-slate-900'}`}>{dep.formattedTime}</div>
                            <div className={`text-[10px] sm:text-xs font-bold ${dep.diff <= 5 ? 'text-red-500 animate-pulse' : 'text-blue-600'}`}>
                              za {dep.diff} min
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-10 text-slate-500">
                      <Clock className="w-10 h-10 mx-auto mb-3 opacity-20" />
                      <p className="text-base font-medium">Brak odjazdów w najbliższym czasie</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {Object.entries(fullSchedule).map(([key, deps]) => {
                    const [routeShortName, headsign] = key.split('_');
                    const isTram = deps[0].route_type === "0";
                    const isNight = routeShortName.toUpperCase().endsWith('N');
                    const isSelected = routeShortName === selectedRoute;
                    
                    let colorClass = "bg-blue-500";
                    let lightColorClass = "bg-blue-50 text-blue-600";
                    if (isTram) {
                      colorClass = "bg-red-500";
                      lightColorClass = "bg-red-50 text-red-600";
                    } else if (isNight) {
                      colorClass = "bg-slate-800";
                      lightColorClass = "bg-slate-100 text-slate-800";
                    }

                    // Group by hour
                    const byHour: Record<number, string[]> = {};
                    deps.forEach(d => {
                      const [h, m] = d.departure_time.split(':').map(Number);
                      if (!byHour[h]) byHour[h] = [];
                      byHour[h].push(m.toString().padStart(2, '0'));
                    });

                    return (
                      <div key={key} className={`border rounded-xl overflow-hidden ${isSelected ? 'border-blue-400 shadow-sm ring-1 ring-blue-400/20' : 'border-slate-200 opacity-90'}`}>
                        <div className={`${lightColorClass} p-2.5 sm:p-3 flex items-center gap-3 border-b ${isSelected ? 'border-blue-200 bg-blue-50' : 'border-slate-200'}`}>
                          <div className={`w-8 h-8 rounded-full ${colorClass} text-white flex items-center justify-center font-black text-sm shadow-sm relative`}>
                            {routeShortName}
                            {isSelected && (
                                <div className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full flex items-center justify-center shadow-sm border-2 border-white">
                                  <Star className="w-1.5 h-1.5 text-white fill-current" />
                                </div>
                              )}
                          </div>
                          <div>
                            <div className="text-[9px] font-bold opacity-70 uppercase tracking-wider">Kierunek</div>
                            <div className="font-bold text-sm sm:text-base">{headsign}</div>
                          </div>
                        </div>
                        <div className="p-3 sm:p-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2">
                            {Object.entries(byHour).sort(([a], [b]) => Number(a) - Number(b)).map(([hour, minutes]) => (
                              <div key={hour} className="flex gap-2 items-start p-1.5 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                                <div className="w-6 text-right font-black text-slate-400 text-lg pt-0.5">{hour}</div>
                                <div className="flex-1 flex flex-wrap gap-1">
                                  {minutes.map((m, i) => (
                                    <span key={i} className="font-bold text-slate-700 text-xs bg-slate-100 px-1.5 py-0.5 rounded shadow-sm border border-slate-200/60 hover:bg-slate-200 transition-colors cursor-default">
                                      {hour.toString().padStart(2, '0')}:{m}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}