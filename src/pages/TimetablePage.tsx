import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getGTFSMetadata, updateGTFSData, getRoutes, searchStops } from "@/lib/gtfs";
import { Bus, TrainFront, RefreshCw, Search, MapPin, AlertCircle } from "lucide-react";

export default function TimetablePage() {
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [progressMsg, setProgressMsg] = useState("");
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
    
    // Auto update if older than 24h or no data
    if (!update || (new Date().getTime() - new Date(update).getTime() > 24 * 60 * 60 * 1000)) {
      handleUpdate();
      return;
    }
    
    if (update) {
      const r = await getRoutes();
      // Group by short name to avoid duplicates
      const uniqueRoutesMap = new Map();
      for (const route of r) {
        if (!uniqueRoutesMap.has(route.route_short_name)) {
          uniqueRoutesMap.set(route.route_short_name, route);
        }
      }
      const uniqueRoutes = Array.from(uniqueRoutesMap.values());
      
      // Sort routes naturally (e.g. 1, 2, 10, 52, 110)
      uniqueRoutes.sort((a, b) => {
        const numA = parseInt(a.route_short_name);
        const numB = parseInt(b.route_short_name);
        if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
        return a.route_short_name.localeCompare(b.route_short_name);
      });
      setRoutes(uniqueRoutes);
    }
  };

  const handleUpdate = async () => {
    setIsUpdating(true);
    try {
      await updateGTFSData(convexSiteUrl, setProgressMsg);
      await loadData();
    } catch (error) {
      console.error(error);
      alert("Błąd podczas aktualizacji danych. Spróbuj ponownie później.");
    } finally {
      setIsUpdating(false);
      setProgressMsg("");
    }
  };

  const trams = routes.filter(r => r.route_type === "0");
  const buses = routes.filter(r => r.route_type === "3");

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-28 pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Rozkład Jazdy MZK</h1>
              <p className="text-slate-500 mt-1 font-medium">Bydgoszcz - oficjalne dane ZDMiKP</p>
            </div>
            
            <div className="flex items-center gap-3 bg-white p-3 rounded-2xl shadow-sm border border-slate-200">
              <div className="text-sm">
                <span className="text-slate-500">Ostatnia aktualizacja: </span>
                <span className="font-bold text-slate-900">
                  {lastUpdate ? new Date(lastUpdate).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : "Brak danych"}
                </span>
              </div>
              <button 
                onClick={handleUpdate}
                disabled={isUpdating}
                className="flex items-center gap-2 bg-blue-50 text-blue-600 hover:bg-blue-100 px-4 py-2 rounded-xl font-bold text-sm transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isUpdating ? 'animate-spin' : ''}`} />
                {isUpdating ? "Aktualizowanie..." : "Aktualizuj"}
              </button>
            </div>
          </div>

          {isUpdating && (
            <div className="bg-blue-50 border border-blue-100 text-blue-700 p-4 rounded-2xl mb-8 flex items-center gap-3">
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span className="font-medium">{progressMsg}</span>
            </div>
          )}

          {!lastUpdate && !isUpdating && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 p-6 rounded-3xl mb-8 flex flex-col items-center text-center gap-3">
              <AlertCircle className="w-10 h-10 text-amber-500" />
              <div>
                <h3 className="font-bold text-lg">Brak danych rozkładu jazdy</h3>
                <p className="text-sm mt-1">Kliknij przycisk "Pobierz dane", aby pobrać najnowsze dane z ZDMiKP (ok. 3MB).</p>
              </div>
              <button 
                onClick={handleUpdate}
                className="mt-2 bg-amber-500 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-amber-600 transition-colors"
              >
                Pobierz dane
              </button>
            </div>
          )}

          {lastUpdate && (
            <div className="space-y-10">
              {/* Search */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  placeholder="Szukaj przystanku (np. Rondo Jagiellonów)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-lg font-medium"
                />
                
                {stopResults.length > 0 && (
                  <div className="absolute z-10 w-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden max-h-64 overflow-y-auto">
                    {stopResults.map(stop => (
                      <button
                        key={stop.stop_id}
                        onClick={() => navigate(`/rozklad-jazdy/przystanek/${stop.stop_id}`)}
                        className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center gap-3 border-b border-slate-100 last:border-0 transition-colors"
                      >
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                          <MapPin className="w-4 h-4 text-slate-500" />
                        </div>
                        <span className="font-medium text-slate-900">{stop.stop_name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Trams */}
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                    <TrainFront className="w-5 h-5 text-red-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">Tramwaje</h2>
                </div>
                <div className="flex flex-wrap gap-3">
                  {trams.map(route => (
                    <button
                      key={route.route_short_name}
                      onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                      className="w-14 h-14 rounded-2xl bg-white border-2 border-red-100 text-red-600 font-black text-xl flex items-center justify-center hover:bg-red-500 hover:text-white hover:border-red-500 transition-all shadow-sm hover:shadow-md hover:-translate-y-1"
                    >
                      {route.route_short_name}
                    </button>
                  ))}
                </div>
              </section>

              {/* Buses */}
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                    <Bus className="w-5 h-5 text-blue-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">Autobusy</h2>
                </div>
                <div className="flex flex-wrap gap-3">
                  {buses.map(route => (
                    <button
                      key={route.route_short_name}
                      onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                      className="w-14 h-14 rounded-2xl bg-white border-2 border-blue-100 text-blue-600 font-black text-xl flex items-center justify-center hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all shadow-sm hover:shadow-md hover:-translate-y-1"
                    >
                      {route.route_short_name}
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
