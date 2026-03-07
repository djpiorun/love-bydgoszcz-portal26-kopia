import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getRoutesByShortName, getTripsForRoute, getStopTimesForTrip, getStop } from "@/lib/gtfs";
import { ArrowLeft, MapPin, Clock, ArrowRight } from "lucide-react";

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
      setRoute(lineRoutes[0]); // Use first route for display info
      
      const allTrips = [];
      for (const r of lineRoutes) {
        const trips = await getTripsForRoute(r.route_id);
        allTrips.push(...trips);
      }
      
      // Group trips by direction and headsign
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
  const colorClass = isTram ? "bg-red-500" : "bg-blue-500";
  const lightColorClass = isTram ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-600";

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
            Powrót do spisu linii
          </button>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mb-8">
            <div className={`${colorClass} p-8 text-white flex items-center gap-6`}>
              <div className="w-24 h-24 rounded-2xl bg-white text-slate-900 flex items-center justify-center font-black text-5xl shadow-sm">
                {route.route_short_name}
              </div>
              <div>
                <h1 className="text-xl font-bold opacity-90 uppercase tracking-wider">Linia {isTram ? 'Tramwajowa' : 'Autobusowa'}</h1>
                <p className="text-2xl font-bold mt-1">{route.route_long_name}</p>
              </div>
            </div>
            
            <div className="p-8 bg-slate-50/50">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-5">Wybierz kierunek</h3>
              <div className="flex flex-col sm:flex-row gap-4">
                {directions.map((dir, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleDirectionChange(idx)}
                    className={`flex-1 flex items-center justify-between p-5 rounded-2xl border-2 transition-all ${
                      activeDirection === idx 
                        ? `border-${isTram ? 'red' : 'blue'}-500 ${lightColorClass} shadow-sm` 
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700 hover:shadow-sm'
                    }`}
                  >
                    <span className="font-bold text-xl">{dir.headsign}</span>
                    <ArrowRight className={`w-6 h-6 ${activeDirection === idx ? '' : 'opacity-50'}`} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
            <h3 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3">
              <MapPin className="w-6 h-6 text-slate-400" />
              Trasa przejazdu
            </h3>
            
            <div className="relative">
              <div className={`absolute top-4 bottom-4 left-[19px] w-1 ${colorClass} opacity-20 rounded-full`} />
              
              <div className="space-y-1">
                {stops.map((st, idx) => (
                  <button
                    key={idx}
                    onClick={() => navigate(`/rozklad-jazdy/przystanek/${st.stop_id}`)}
                    className="w-full flex items-center gap-5 p-4 hover:bg-slate-50 rounded-2xl transition-all group text-left relative z-10 hover:shadow-sm"
                  >
                    <div className={`w-10 h-10 rounded-full bg-white border-4 ${idx === 0 || idx === stops.length - 1 ? `border-${isTram ? 'red' : 'blue'}-500` : 'border-slate-300'} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-sm`}>
                      <div className={`w-2.5 h-2.5 rounded-full ${idx === 0 || idx === stops.length - 1 ? colorClass : 'bg-slate-300'}`} />
                    </div>
                    <div className="flex-1">
                      <span className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors text-xl">
                        {st.stop?.stop_name || st.stop_id}
                      </span>
                    </div>
                    <div className="text-slate-400 group-hover:text-blue-500 transition-colors bg-white p-2 rounded-full shadow-sm border border-slate-100">
                      <Clock className="w-5 h-5" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
