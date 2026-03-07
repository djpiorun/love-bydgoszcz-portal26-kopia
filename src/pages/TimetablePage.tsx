import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getGTFSMetadata, updateGTFSData, getRoutes, searchStops } from "@/lib/gtfs";
import { Bus, TrainFront, Search, MapPin, Moon } from "lucide-react";

export default function TimetablePage() {
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [routes, setRoutes] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [stopResults, setStopResults] = useState<any[]>([]);
  const navigate = useNavigate();

  const convexSiteUrl = (import.meta.env.VITE_CONVEX_URL || "").replace(/\.cloud$/, ".site");

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (searchQuery.length > 2) {
      searchStops(searchQuery).then(setStopResults);
    } else {
      setStopResults([]);
    }
  }, [searchQuery]);

  const loadData = async () => {
    const update = await getGTFSMetadata();
    setLastUpdate(update || null);
    
    if (update) {
      const r = await getRoutes();
      const uniqueRoutesMap = new Map();
      for (const route of r) {
        if (!uniqueRoutesMap.has(route.route_short_name)) {
          uniqueRoutesMap.set(route.route_short_name, route);
        }
      }
      const uniqueRoutes = Array.from(uniqueRoutesMap.values());
      uniqueRoutes.sort((a, b) => {
        const numA = parseInt(a.route_short_name);
        const numB = parseInt(b.route_short_name);
        if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
        return a.route_short_name.localeCompare(b.route_short_name);
      });
      setRoutes(uniqueRoutes);
    }

    const now = new Date();
    const today530 = new Date(now);
    today530.setHours(5, 30, 0, 0);
    
    let needsUpdate = false;
    if (!update) {
      needsUpdate = true;
    } else {
      const lastUpdateDate = new Date(update);
      if (now >= today530 && lastUpdateDate < today530) {
        needsUpdate = true;
      }
      const yesterday530 = new Date(today530);
      yesterday530.setDate(yesterday530.getDate() - 1);
      if (now < today530 && lastUpdateDate < yesterday530) {
        needsUpdate = true;
      }
    }
    
    if (needsUpdate && !isUpdating) {
      handleUpdate();
    }
  };

  const handleUpdate = async () => {
    setIsUpdating(true);
    try {
      await updateGTFSData(convexSiteUrl);
      const update = await getGTFSMetadata();
      setLastUpdate(update || null);
      const r = await getRoutes();
      const uniqueRoutesMap = new Map();
      for (const route of r) {
        if (!uniqueRoutesMap.has(route.route_short_name)) {
          uniqueRoutesMap.set(route.route_short_name, route);
        }
      }
      const uniqueRoutes = Array.from(uniqueRoutesMap.values());
      uniqueRoutes.sort((a, b) => {
        const numA = parseInt(a.route_short_name);
        const numB = parseInt(b.route_short_name);
        if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
        return a.route_short_name.localeCompare(b.route_short_name);
      });
      setRoutes(uniqueRoutes);
    } catch (error) {
      console.error(error);
    } finally {
      setIsUpdating(false);
    }
  };

  const trams = routes.filter(r => r.route_type === "0");
  const dayBuses = routes.filter(r => r.route_type === "3" && !r.route_short_name.toUpperCase().endsWith('N'));
  const nightBuses = routes.filter(r => r.route_type === "3" && r.route_short_name.toUpperCase().endsWith('N'));

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-28 pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">Rozkład Jazdy MZK</h1>
              <p className="text-slate-500 mt-2 text-lg font-medium">Bydgoszcz - oficjalne dane ZDMiKP</p>
            </div>
            
            {lastUpdate && (
              <div className="flex items-center gap-3 bg-white px-4 py-3 rounded-2xl shadow-sm border border-slate-200">
                <div className="text-sm">
                  <span className="text-slate-500">Stan danych na: </span>
                  <span className="font-bold text-slate-900">
                    {new Date(lastUpdate).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Search */}
          <div className="relative mb-12">
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
              <Search className="h-6 w-6 text-blue-500" />
            </div>
            <input
              type="text"
              placeholder="Wpisz nazwę przystanku (np. Rondo Jagiellonów)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-14 pr-6 py-5 bg-white border-2 border-slate-200 rounded-3xl shadow-sm focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-xl font-medium placeholder:text-slate-400"
            />
            
            {stopResults.length > 0 && (
              <div className="absolute z-20 w-full mt-3 bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden max-h-80 overflow-y-auto">
                {stopResults.map(stop => (
                  <button
                    key={stop.stop_id}
                    onClick={() => navigate(`/rozklad-jazdy/przystanek/${stop.stop_id}`)}
                    className="w-full text-left px-6 py-4 hover:bg-slate-50 flex items-center gap-4 border-b border-slate-100 last:border-0 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0 group-hover:bg-blue-100 transition-colors">
                      <MapPin className="w-5 h-5 text-blue-600" />
                    </div>
                    <span className="font-bold text-slate-900 text-lg group-hover:text-blue-600 transition-colors">{stop.stop_name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {!lastUpdate && isUpdating && (
            <div className="bg-white border border-slate-200 p-12 rounded-3xl mb-8 flex flex-col items-center text-center gap-4 shadow-sm">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <div>
                <h3 className="font-bold text-2xl text-slate-900">Pobieranie rozkładu jazdy</h3>
                <p className="text-slate-500 mt-2 text-lg">Trwa pierwsze pobieranie danych z ZDMiKP. To może potrwać kilkanaście sekund...</p>
              </div>
            </div>
          )}

          {routes.length > 0 && (
            <div className="space-y-12">
              {/* Trams */}
              {trams.length > 0 && (
                <section>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-red-500 flex items-center justify-center shadow-sm">
                      <TrainFront className="w-7 h-7 text-white" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-900">Tramwaje</h2>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3">
                    {trams.map(route => (
                      <button
                        key={route.route_short_name}
                        onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                        className="aspect-square rounded-2xl bg-white border-2 border-slate-100 text-slate-900 font-black text-2xl flex items-center justify-center hover:bg-red-500 hover:text-white hover:border-red-500 transition-all shadow-sm hover:shadow-md hover:-translate-y-1"
                      >
                        {route.route_short_name}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Day Buses */}
              {dayBuses.length > 0 && (
                <section>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-blue-500 flex items-center justify-center shadow-sm">
                      <Bus className="w-7 h-7 text-white" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-900">Autobusy dzienne</h2>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3">
                    {dayBuses.map(route => (
                      <button
                        key={route.route_short_name}
                        onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                        className="aspect-square rounded-2xl bg-white border-2 border-slate-100 text-slate-900 font-black text-2xl flex items-center justify-center hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all shadow-sm hover:shadow-md hover:-translate-y-1"
                      >
                        {route.route_short_name}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Night Buses */}
              {nightBuses.length > 0 && (
                <section>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center shadow-sm">
                      <Moon className="w-7 h-7 text-white" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-900">Autobusy nocne</h2>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3">
                    {nightBuses.map(route => (
                      <button
                        key={route.route_short_name}
                        onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                        className="aspect-square rounded-2xl bg-white border-2 border-slate-100 text-slate-900 font-black text-xl sm:text-2xl flex items-center justify-center hover:bg-slate-800 hover:text-white hover:border-slate-800 transition-all shadow-sm hover:shadow-md hover:-translate-y-1"
                      >
                        {route.route_short_name}
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
}