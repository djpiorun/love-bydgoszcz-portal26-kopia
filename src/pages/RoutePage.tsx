import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getRoutesByShortName, getTripsForRoute, getStopTimesForTrip, getStop } from "@/lib/gtfs";
import { ArrowLeft, MapPin, Clock, ArrowRight, ArrowDownUp } from "lucide-react";

export default function RoutePage() {
  const { routeId } = useParams();
  const navigate = useNavigate();
  const [route, setRoute] = useState<any>(null);
  const [directions, setDirections] = useState<any[]>([]);
  const [activeDirection, setActiveDirection] = useState<number>(0);
  const [stops, setStops] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (routeId) loadRoute(routeId);
  }, [routeId]);

  const loadRoute = async (shortName: string) => {
    setLoading(true);
    try {
      const lineRoutes = await getRoutesByShortName(shortName);
      if (lineRoutes.length === 0) {
        setRoute(null);
        return;
      }
      setRoute(lineRoutes[0]);
      
      const allTrips = [];
      for (const r of lineRoutes) {
        const trips = await getTripsForRoute(r.route_id);
        allTrips.push(...trips);
      }
      
      const dirsMap = new Map();
      for (const t of allTrips) {
        const key = `${t.direction_id}_${t.trip_headsign}`;
        if (!dirsMap.has(key)) {
          dirsMap.set(key, {
            direction_id: t.direction_id,
            headsign: t.trip_headsign,
            sample_trip_id: t.trip_id
          });
        }
      }
      
      const dirs = Array.from(dirsMap.values());
      setDirections(dirs);
      
      if (dirs.length > 0) {
        await loadStopsForDirection(dirs[0].sample_trip_id);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadStopsForDirection = async (tripId: string) => {
    const stopTimes = await getStopTimesForTrip(tripId);
    const stopsData = await Promise.all(
      stopTimes.map(async (st) => {
        const stop = await getStop(st.stop_id);
        return { ...st, stop };
      })
    );
    setStops(stopsData);
  };

  const handleDirectionChange = async (index: number) => {
    setActiveDirection(index);
    await loadStopsForDirection(directions[index].sample_trip_id);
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

  if (!route) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <main className="flex-1 pt-28 text-center">
          <h1 className="text-2xl font-bold">Nie znaleziono linii</h1>
          <button onClick={() => navigate('/rozklad-jazdy')} className="mt-4 text-blue-500 hover:underline">Wróć do rozkładu</button>
        </main>
      </div>
    );
  }

  const isTram = route.route_type === "0";
  const isNight = route.route_short_name.toUpperCase().endsWith('N');
  
  let colorClass = "bg-blue-500";
  let lightColorClass = "bg-blue-50 text-blue-600";
  let borderColorClass = "border-blue-500";
  
  if (isTram) {
    colorClass = "bg-red-500";
    lightColorClass = "bg-red-50 text-red-600";
    borderColorClass = "border-red-500";
  } else if (isNight) {
    colorClass = "bg-slate-800";
    lightColorClass = "bg-slate-100 text-slate-800";
    borderColorClass = "border-slate-800";
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-28 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <button 
            onClick={() => navigate('/rozklad-jazdy')}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors mb-6 font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Wróć do spisu linii
          </button>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden mb-8">
            <div className={`${colorClass} p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center gap-6`}>
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white text-slate-900 flex items-center justify-center font-black text-4xl sm:text-5xl shadow-sm shrink-0">
                {route.route_short_name}
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-bold opacity-90 uppercase tracking-wider mb-1">
                  Linia {isTram ? 'Tramwajowa' : isNight ? 'Autobusowa Nocna' : 'Autobusowa'}
                </h1>
                <div className="flex items-center gap-3 text-xl sm:text-2xl font-bold">
                  <span>{directions[0]?.headsign || route.route_long_name}</span>
                  {directions.length > 1 && (
                    <>
                      <ArrowDownUp className="w-5 h-5 opacity-70" />
                      <span>{directions[1]?.headsign}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            
            <div className="p-4 sm:p-6 bg-slate-50 border-b border-slate-200">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 px-2">Kierunek trasy</h3>
              <div className="flex flex-col sm:flex-row gap-3">
                {directions.map((dir, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleDirectionChange(idx)}
                    className={`flex-1 flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                      activeDirection === idx 
                        ? `${borderColorClass} ${lightColorClass} shadow-sm` 
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700 hover:shadow-sm'
                    }`}
                  >
                    <span className="font-bold text-lg">{dir.headsign}</span>
                    <ArrowRight className={`w-5 h-5 ${activeDirection === idx ? '' : 'opacity-40'}`} />
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                <MapPin className="w-5 h-5 text-slate-400" />
                Przystanki na trasie
              </h3>
              
              <div className="relative pl-4 sm:pl-8">
                <div className={`absolute top-6 bottom-6 left-[27px] sm:left-[43px] w-1 ${colorClass} opacity-20 rounded-full`} />
                
                <div className="space-y-0">
                  {stops.map((st, idx) => {
                    const isFirst = idx === 0;
                    const isLast = idx === stops.length - 1;
                    const isEndpoint = isFirst || isLast;
                    
                    return (
                      <button
                        key={idx}
                        onClick={() => navigate(`/rozklad-jazdy/przystanek/${st.stop_id}`)}
                        className={`w-full flex items-center gap-4 sm:gap-6 p-3 sm:p-4 hover:bg-slate-50 rounded-2xl transition-all group text-left relative z-10 ${isEndpoint ? 'bg-slate-50/50' : ''}`}
                      >
                        <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white border-[3px] ${isEndpoint ? borderColorClass : 'border-slate-300'} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-sm`}>
                          {isEndpoint && <div className={`w-2 h-2 rounded-full ${colorClass}`} />}
                        </div>
                        <div className="flex-1">
                          <span className={`font-bold transition-colors text-base sm:text-lg ${isEndpoint ? 'text-slate-900' : 'text-slate-700'} group-hover:text-blue-600`}>
                            {st.stop?.stop_name || st.stop_id}
                          </span>
                          {isFirst && <span className="ml-3 text-xs font-bold px-2 py-1 bg-slate-200 text-slate-600 rounded-md uppercase">Początkowy</span>}
                          {isLast && <span className="ml-3 text-xs font-bold px-2 py-1 bg-slate-200 text-slate-600 rounded-md uppercase">Końcowy</span>}
                        </div>
                        <div className="text-slate-400 group-hover:text-blue-500 transition-colors bg-white p-1.5 sm:p-2 rounded-full shadow-sm border border-slate-100 opacity-0 group-hover:opacity-100">
                          <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
