import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getStop, getDeparturesForStop, getActiveServicesForDate, getServiceClassifications } from "@/lib/gtfs";
import { ArrowLeft, Clock, MapPin, AlertCircle, ArrowRight, Calendar, Timer } from "lucide-react";

export default function StopPage() {
  const { stopId } = useParams();
  const navigate = useNavigate();
  const [stop, setStop] = useState<any>(null);
  const [departures, setDepartures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'nearest' | 'full'>('nearest');
  const [activeServices, setActiveServices] = useState<Set<string>>(new Set());
  const [yesterdayServices, setYesterdayServices] = useState<Set<string>>(new Set());
  const [classifications, setClassifications] = useState<Record<string, string>>({});

  useEffect(() => {
    if (stopId) loadStop(stopId);
  }, [stopId]);

  const loadStop = async (id: string) => {
    setLoading(true);
    try {
      const s = await getStop(id);
      setStop(s);
      
      const deps = await getDeparturesForStop(id);
      setDepartures(deps);
      
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      
      const activeToday = await getActiveServicesForDate(today);
      const activeYesterday = await getActiveServicesForDate(yesterday);
      const classifs = await getServiceClassifications();
      
      setActiveServices(activeToday);
      setYesterdayServices(activeYesterday);
      setClassifications(classifs);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const timeToMinutes = (timeStr: string) => {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  };

  const formatTime = (timeStr: string) => {
    const [h, m] = timeStr.split(':');
    let hours = parseInt(h, 10);
    if (hours >= 24) hours -= 24;
    return `${hours.toString().padStart(2, '0')}:${m}`;
  };

  const getNearestDepartures = () => {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    
    const nearest = departures.filter(dep => {
      const depMinutes = timeToMinutes(dep.departure_time);
      
      if (activeServices.has(dep.trip.service_id)) {
        if (depMinutes >= currentMinutes) return true;
      }
      
      if (yesterdayServices.has(dep.trip.service_id)) {
        if (depMinutes >= 24 * 60 && (depMinutes - 24 * 60) >= currentMinutes) {
          return true;
        }
      }
      
      return false;
    });
    
    nearest.sort((a, b) => {
      let aMins = timeToMinutes(a.departure_time);
      let bMins = timeToMinutes(b.departure_time);
      if (yesterdayServices.has(a.trip.service_id) && aMins >= 24 * 60) aMins -= 24 * 60;
      if (yesterdayServices.has(b.trip.service_id) && bMins >= 24 * 60) bMins -= 24 * 60;
      return aMins - bMins;
    });
    
    const unique = [];
    const seen = new Set();
    for (const dep of nearest) {
      const key = `${dep.route.route_short_name}_${dep.departure_time}_${dep.trip.trip_headsign}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(dep);
      }
    }
    
    return unique.slice(0, 20);
  };

  if (loading) {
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

  const nearestDepartures = getNearestDepartures();

  // Group full schedule by route short name -> headsign -> day type
  const fullSchedule = departures.reduce((acc, dep) => {
    const routeName = dep.route.route_short_name;
    if (!acc[routeName]) acc[routeName] = { route: dep.route, directions: {} };
    
    const headsign = dep.trip.trip_headsign;
    if (!acc[routeName].directions[headsign]) {
      acc[routeName].directions[headsign] = { WEEKDAY: [], SATURDAY: [], SUNDAY: [] };
    }
    
    const dayType = classifications[dep.trip.service_id] || 'WEEKDAY';
    
    const isDup = acc[routeName].directions[headsign][dayType].some((d: any) => d.departure_time === dep.departure_time);
    if (!isDup) {
      acc[routeName].directions[headsign][dayType].push(dep);
    }
    
    return acc;
  }, {} as Record<string, any>);

  const fullScheduleList = Object.values(fullSchedule).sort((a: any, b: any) => {
    const numA = parseInt(a.route.route_short_name);
    const numB = parseInt(b.route.route_short_name);
    if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
    return a.route.route_short_name.localeCompare(b.route.route_short_name);
  });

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

          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mb-8">
            <div className="bg-slate-900 p-10 text-white flex items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <MapPin className="w-10 h-10 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-black tracking-tight">{stop.stop_name}</h1>
                <p className="text-slate-400 mt-2 text-lg font-medium">Odjazdy ze stanowiska</p>
              </div>
            </div>
            
            <div className="flex border-b border-slate-100">
              <button
                onClick={() => setActiveTab('nearest')}
                className={`flex-1 py-5 font-bold text-lg text-center flex items-center justify-center gap-3 transition-colors ${activeTab === 'nearest' ? 'text-blue-600 border-b-4 border-blue-600 bg-blue-50/30' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <Timer className="w-6 h-6" />
                Najbliższe odjazdy
              </button>
              <button
                onClick={() => setActiveTab('full')}
                className={`flex-1 py-5 font-bold text-lg text-center flex items-center justify-center gap-3 transition-colors ${activeTab === 'full' ? 'text-blue-600 border-b-4 border-blue-600 bg-blue-50/30' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <Calendar className="w-6 h-6" />
                Pełny rozkład
              </button>
            </div>

            <div className="p-8">
              {activeTab === 'nearest' && (
                <div className="space-y-4">
                  {nearestDepartures.length === 0 ? (
                    <p className="text-center text-slate-500 py-12 text-lg">Brak odjazdów w najbliższym czasie.</p>
                  ) : (
                    nearestDepartures.map((dep, idx) => {
                      const isTram = dep.route.route_type === "0";
                      const colorClass = isTram ? "bg-red-500" : "bg-blue-500";
                      
                      // Calculate minutes left
                      const now = new Date();
                      const currentMinutes = now.getHours() * 60 + now.getMinutes();
                      let depMins = timeToMinutes(dep.departure_time);
                      if (yesterdayServices.has(dep.trip.service_id) && depMins >= 24 * 60) depMins -= 24 * 60;
                      const minsLeft = depMins - currentMinutes;
                      
                      return (
                        <div key={idx} className="flex items-center justify-between p-5 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5">
                          <div className="flex items-center gap-5">
                            <button 
                              onClick={() => navigate(`/rozklad-jazdy/linia/${dep.route.route_short_name}`)}
                              className={`w-14 h-14 rounded-2xl ${colorClass} text-white font-black text-2xl flex items-center justify-center shadow-sm hover:scale-105 transition-transform`}
                            >
                              {dep.route.route_short_name}
                            </button>
                            <div>
                              <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Kierunek</div>
                              <div className="font-bold text-slate-900 text-xl">{dep.trip.trip_headsign}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-3xl font-black text-slate-900">{formatTime(dep.departure_time)}</div>
                            <div className={`text-base font-bold mt-1 ${minsLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-blue-600'}`}>
                              {minsLeft === 0 ? 'Teraz' : `za ${minsLeft} min`}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {activeTab === 'full' && (
                <div className="space-y-10">
                  {fullScheduleList.length === 0 ? (
                    <p className="text-center text-slate-500 py-12 text-lg">Brak odjazdów dla tego przystanku.</p>
                  ) : (
                    fullScheduleList.map((group: any) => {
                      const isTram = group.route.route_type === "0";
                      const colorClass = isTram ? "bg-red-500" : "bg-blue-500";
                      const borderClass = isTram ? "border-red-100" : "border-blue-100";
                      const lightBgClass = isTram ? "bg-red-50/50" : "bg-blue-50/50";

                      return (
                        <div key={group.route.route_short_name} className={`border-2 ${borderClass} rounded-3xl overflow-hidden shadow-sm`}>
                          <div className={`flex items-center gap-5 p-5 ${lightBgClass} border-b ${borderClass}`}>
                            <button 
                              onClick={() => navigate(`/rozklad-jazdy/linia/${group.route.route_short_name}`)}
                              className={`w-16 h-16 rounded-2xl ${colorClass} text-white font-black text-3xl flex items-center justify-center shadow-sm hover:scale-105 transition-transform`}
                            >
                              {group.route.route_short_name}
                            </button>
                            <h3 className="text-xl font-bold text-slate-900">Kierunki odjazdów</h3>
                          </div>
                          
                          <div className="divide-y divide-slate-100 bg-white">
                            {Object.entries(group.directions).map(([headsign, days]: [string, any]) => (
                              <div key={headsign} className="p-6">
                                <div className="font-bold text-slate-800 mb-5 flex items-center gap-3 text-xl">
                                  <ArrowRight className="w-6 h-6 text-slate-400" />
                                  {headsign}
                                </div>
                                
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                  {/* Dni robocze */}
                                  <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-100">
                                    <div className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3 text-center">Dni robocze</div>
                                    <div className="flex flex-wrap gap-2 justify-center">
                                      {days.WEEKDAY.sort((a:any, b:any) => timeToMinutes(a.departure_time) - timeToMinutes(b.departure_time)).map((dep: any, idx: number) => (
                                        <div key={idx} className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 font-bold text-sm shadow-sm">
                                          {formatTime(dep.departure_time)}
                                        </div>
                                      ))}
                                      {days.WEEKDAY.length === 0 && <span className="text-slate-400 text-sm py-2">-</span>}
                                    </div>
                                  </div>
                                  
                                  {/* Soboty */}
                                  <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-100">
                                    <div className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3 text-center">Soboty</div>
                                    <div className="flex flex-wrap gap-2 justify-center">
                                      {days.SATURDAY.sort((a:any, b:any) => timeToMinutes(a.departure_time) - timeToMinutes(b.departure_time)).map((dep: any, idx: number) => (
                                        <div key={idx} className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 font-bold text-sm shadow-sm">
                                          {formatTime(dep.departure_time)}
                                        </div>
                                      ))}
                                      {days.SATURDAY.length === 0 && <span className="text-slate-400 text-sm py-2">-</span>}
                                    </div>
                                  </div>
                                  
                                  {/* Niedziele i święta */}
                                  <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-100">
                                    <div className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3 text-center">Niedziele i święta</div>
                                    <div className="flex flex-wrap gap-2 justify-center">
                                      {days.SUNDAY.sort((a:any, b:any) => timeToMinutes(a.departure_time) - timeToMinutes(b.departure_time)).map((dep: any, idx: number) => (
                                        <div key={idx} className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 font-bold text-sm shadow-sm">
                                          {formatTime(dep.departure_time)}
                                        </div>
                                      ))}
                                      {days.SUNDAY.length === 0 && <span className="text-slate-400 text-sm py-2">-</span>}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })
                  )}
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
