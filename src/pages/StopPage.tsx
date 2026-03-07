import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getStop, getDeparturesForStop } from "@/lib/gtfs";
import { ArrowLeft, Clock, MapPin, AlertCircle, ArrowRight } from "lucide-react";

export default function StopPage() {
  const { stopId } = useParams();
  const navigate = useNavigate();
  const [stop, setStop] = useState<any>(null);
  const [departures, setDepartures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (stopId) loadStop(stopId);
  }, [stopId]);

  const loadStop = async (id: string) => {
    setLoading(true);
    try {
      const s = await getStop(id);
      setStop(s);
      
      const deps = await getDeparturesForStop(id);
      
      // Sort and group by route
      const sorted = deps.sort((a, b) => a.departure_time.localeCompare(b.departure_time));
      
      // For a real app, we'd filter by calendar_dates to only show today's trips.
      // Since GTFS calendar logic is complex, we'll just show the next 100 departures across all services for simplicity in this demo,
      // or group them by line.
      
      setDepartures(sorted.slice(0, 150)); // Limit to avoid huge lists
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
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

  // Group departures by route
  const groupedDepartures = departures.reduce((acc, dep) => {
    const routeId = dep.route.route_id;
    if (!acc[routeId]) {
      acc[routeId] = {
        route: dep.route,
        departures: []
      };
    }
    // Avoid duplicates (same time, same headsign)
    const isDuplicate = acc[routeId].departures.some((d: any) => 
      d.departure_time === dep.departure_time && d.trip.trip_headsign === dep.trip.trip_headsign
    );
    if (!isDuplicate) {
      acc[routeId].departures.push(dep);
    }
    return acc;
  }, {} as Record<string, any>);

  const routesList = Object.values(groupedDepartures).sort((a: any, b: any) => {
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

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden mb-8">
            <div className="bg-slate-900 p-8 text-white flex items-center gap-5">
              <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <MapPin className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-black tracking-tight">{stop.stop_name}</h1>
                <p className="text-slate-400 mt-1 font-medium">Odjazdy ze stanowiska</p>
              </div>
            </div>
            
            <div className="p-6 bg-amber-50 border-b border-amber-100 flex items-start gap-3 text-amber-800">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <p className="text-sm font-medium">
                Uwaga: Wyświetlane są wszystkie odjazdy z bazy GTFS. W pełnej wersji aplikacji należy zaimplementować filtrowanie po kalendarzu (dni robocze, weekendy) na podstawie pliku calendar_dates.txt.
              </p>
            </div>

            <div className="p-6 space-y-8">
              {routesList.length === 0 ? (
                <p className="text-center text-slate-500 py-8">Brak odjazdów dla tego przystanku.</p>
              ) : (
                routesList.map((group: any) => {
                  const isTram = group.route.route_type === "0";
                  const colorClass = isTram ? "bg-red-500" : "bg-blue-500";
                  const borderClass = isTram ? "border-red-100" : "border-blue-100";
                  
                  // Group by headsign
                  const byHeadsign = group.departures.reduce((acc: any, dep: any) => {
                    const hs = dep.trip.trip_headsign;
                    if (!acc[hs]) acc[hs] = [];
                    acc[hs].push(dep);
                    return acc;
                  }, {});

                  return (
                    <div key={group.route.route_id} className={`border-2 ${borderClass} rounded-2xl overflow-hidden`}>
                      <div className="flex items-center gap-4 p-4 bg-slate-50 border-b border-slate-100">
                        <button 
                          onClick={() => navigate(`/rozklad-jazdy/linia/${group.route.route_id}`)}
                          className={`w-14 h-14 rounded-xl ${colorClass} text-white font-black text-2xl flex items-center justify-center shadow-sm hover:scale-105 transition-transform`}
                        >
                          {group.route.route_short_name}
                        </button>
                        <h3 className="text-xl font-bold text-slate-900">Kierunki odjazdów</h3>
                      </div>
                      
                      <div className="divide-y divide-slate-100">
                        {Object.entries(byHeadsign).map(([headsign, deps]: [string, any]) => (
                          <div key={headsign} className="p-4">
                            <div className="font-bold text-slate-700 mb-3 flex items-center gap-2">
                              <ArrowRight className="w-4 h-4" />
                              Kierunek: <span className="text-slate-900">{headsign}</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {deps.slice(0, 15).map((dep: any, idx: number) => {
                                // Format time (GTFS can have times like 24:30:00)
                                const timeParts = dep.departure_time.split(':');
                                const formattedTime = `${timeParts[0]}:${timeParts[1]}`;
                                
                                return (
                                  <div key={idx} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-900 font-bold text-sm transition-colors cursor-default flex items-center gap-1.5">
                                    <Clock className="w-3 h-3 text-slate-400" />
                                    {formattedTime}
                                  </div>
                                );
                              })}
                              {deps.length > 15 && (
                                <div className="px-3 py-1.5 text-slate-400 font-medium text-sm flex items-center">
                                  + {deps.length - 15} więcej
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
