import { useState } from "react";
import { useNavigate } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Bus, TrainFront, Search, MapPin, Moon, Map as MapIcon, ChevronRight } from "lucide-react";

export default function TimetablePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const metadata = useQuery(api.gtfs.getMetadata);
  const routes = useQuery(api.gtfs.getRoutes);
  const stopResults = useQuery(api.gtfs.searchStops, searchQuery.length > 2 ? { searchQuery } : "skip");

  const uniqueRoutes = routes ? Array.from(new Map(routes.map(r => [r.route_short_name, r])).values()).sort((a, b) => {
    const numA = parseInt(a.route_short_name);
    const numB = parseInt(b.route_short_name);
    if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
    return a.route_short_name.localeCompare(b.route_short_name);
  }) : [];

  const trams = uniqueRoutes.filter(r => r.route_type === "0");
  const nightBuses = uniqueRoutes.filter(r => r.route_type === "3" && r.route_short_name.toUpperCase().endsWith('N'));
  const intercityBuses = uniqueRoutes.filter(r => r.route_type === "3" && !r.route_short_name.toUpperCase().endsWith('N') && parseInt(r.route_short_name) >= 90 && parseInt(r.route_short_name) <= 99);
  const dayBuses = uniqueRoutes.filter(r => r.route_type === "3" && !r.route_short_name.toUpperCase().endsWith('N') && (parseInt(r.route_short_name) < 90 || parseInt(r.route_short_name) > 99 || isNaN(parseInt(r.route_short_name))));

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
            
            {metadata && (
              <div className="flex items-center gap-3 bg-white px-4 py-3 rounded-2xl shadow-sm border border-slate-200">
                <div className="text-sm">
                  <span className="text-slate-500">Stan danych na: </span>
                  <span className="font-bold text-slate-900">
                    {new Date(metadata.last_update).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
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
              className="w-full pl-14 pr-6 py-4 sm:py-5 bg-white border-2 border-slate-200 rounded-2xl sm:rounded-3xl shadow-sm focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-lg sm:text-xl font-medium placeholder:text-slate-400"
            />
            
            {stopResults && stopResults.length > 0 && (
              <div className="absolute z-20 w-full mt-3 bg-white border border-slate-200 rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden max-h-96 overflow-y-auto animate-in fade-in slide-in-from-top-4 duration-200">
                {stopResults.map((stop: any) => (
                  <button
                    key={stop.stop_id}
                    onClick={() => navigate(`/rozklad-jazdy/przystanek/${stop.stop_id}`)}
                    className="w-full text-left px-4 sm:px-6 py-4 hover:bg-slate-50 flex items-center gap-4 border-b border-slate-100 last:border-0 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0 group-hover:bg-blue-500 transition-colors">
                      <MapPin className="w-5 h-5 text-blue-600 group-hover:text-white transition-colors" />
                    </div>
                    <div className="flex-1">
                      <span className="font-bold text-slate-900 text-base sm:text-lg group-hover:text-blue-600 transition-colors block">
                        {stop.stop_name}
                      </span>
                      {stop.routes && stop.routes.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {stop.routes.slice(0, 8).map((r: string) => (
                            <span key={r} className="text-[10px] sm:text-xs font-bold px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded">
                              {r}
                            </span>
                          ))}
                          {stop.routes.length > 8 && (
                            <span className="text-[10px] sm:text-xs font-bold px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded">
                              +{stop.routes.length - 8}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-blue-500 transition-colors" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {!routes && (
            <div className="flex justify-center py-12">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {routes && routes.length === 0 && (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-12 text-center">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Bus className="w-10 h-10 text-slate-400" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Brak danych rozkładu jazdy</h2>
              <p className="text-slate-500 max-w-md mx-auto mb-6">
                Baza danych rozkładu jazdy jest obecnie pusta. Dane są aktualizowane automatycznie każdego dnia rano.
              </p>
              <div className="inline-flex flex-col sm:flex-row items-center gap-2 text-sm font-medium text-amber-600 bg-amber-50 px-4 py-3 rounded-xl border border-amber-200/50">
                <span>Informacja dla administratora: Uruchom pierwszą synchronizację komendą:</span>
                <code className="bg-amber-100/80 px-2 py-1 rounded-md text-amber-800 font-mono">npx convex run gtfsActions:updateGtfsData</code>
              </div>
            </div>
          )}

          {routes && routes.length > 0 && (
            <div className="space-y-12">
              {/* Trams */}
              {trams.length > 0 && (
                <section>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-red-500 flex items-center justify-center shadow-sm">
                      <TrainFront className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Tramwaje</h2>
                  </div>
                  <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-9 lg:grid-cols-12 gap-2 sm:gap-3">
                    {trams.map(route => (
                      <button
                        key={route.route_short_name}
                        onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                        className="aspect-square rounded-xl sm:rounded-2xl bg-white border-2 border-slate-100 text-slate-900 font-black text-lg sm:text-xl flex items-center justify-center hover:bg-red-500 hover:text-white hover:border-red-500 transition-all shadow-sm hover:shadow-md hover:-translate-y-1"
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
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-blue-500 flex items-center justify-center shadow-sm">
                      <Bus className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Autobusy miejskie</h2>
                  </div>
                  <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-9 lg:grid-cols-12 gap-2 sm:gap-3">
                    {dayBuses.map(route => (
                      <button
                        key={route.route_short_name}
                        onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                        className="aspect-square rounded-xl sm:rounded-2xl bg-white border-2 border-slate-100 text-slate-900 font-black text-lg sm:text-xl flex items-center justify-center hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all shadow-sm hover:shadow-md hover:-translate-y-1"
                      >
                        {route.route_short_name}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Intercity Buses */}
              {intercityBuses.length > 0 && (
                <section>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-green-500 flex items-center justify-center shadow-sm">
                      <MapIcon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Autobusy międzygminne</h2>
                  </div>
                  <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-9 lg:grid-cols-12 gap-2 sm:gap-3">
                    {intercityBuses.map(route => (
                      <button
                        key={route.route_short_name}
                        onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                        className="aspect-square rounded-xl sm:rounded-2xl bg-white border-2 border-slate-100 text-slate-900 font-black text-lg sm:text-xl flex items-center justify-center hover:bg-green-500 hover:text-white hover:border-green-500 transition-all shadow-sm hover:shadow-md hover:-translate-y-1"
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
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-slate-800 flex items-center justify-center shadow-sm">
                      <Moon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Autobusy nocne</h2>
                  </div>
                  <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-9 lg:grid-cols-12 gap-2 sm:gap-3">
                    {nightBuses.map(route => (
                      <button
                        key={route.route_short_name}
                        onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                        className="aspect-square rounded-xl sm:rounded-2xl bg-white border-2 border-slate-100 text-slate-900 font-black text-lg sm:text-xl flex items-center justify-center hover:bg-slate-800 hover:text-white hover:border-slate-800 transition-all shadow-sm hover:shadow-md hover:-translate-y-1"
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