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

  const trams = uniqueRoutes.filter(r => String(r.route_type) === "0");
  const nightBuses = uniqueRoutes.filter(r => String(r.route_type) === "3" && r.route_short_name.toUpperCase().endsWith('N'));
  const intercityBuses = uniqueRoutes.filter(r => String(r.route_type) === "3" && !r.route_short_name.toUpperCase().endsWith('N') && parseInt(r.route_short_name) >= 90 && parseInt(r.route_short_name) <= 99);
  const dayBuses = uniqueRoutes.filter(r => String(r.route_type) === "3" && !r.route_short_name.toUpperCase().endsWith('N') && (parseInt(r.route_short_name) < 90 || parseInt(r.route_short_name) > 99 || isNaN(parseInt(r.route_short_name))));

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      {/* Decorative Background */}
      <div className="absolute top-0 left-0 right-0 h-80 bg-gradient-to-b from-blue-100/50 via-blue-50/20 to-slate-50 pointer-events-none -z-10" />

      <main className="flex-1 pt-28 pb-12 relative z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Rozkład Jazdy MZK</h1>
              <p className="text-slate-500 mt-1 text-sm sm:text-base font-medium">Komunikacja Miejska (dane ZDMiKP)</p>
            </div>
            
            {metadata && (
              <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm border border-slate-200/60">
                <div className="text-[10px] sm:text-xs">
                  <span className="text-slate-500">Stan danych: </span>
                  <span className="font-bold text-slate-900">
                    {new Date(metadata.last_update).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Search */}
          <div className="relative mb-10 max-w-2xl mx-auto">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-blue-500" />
            </div>
            <input
              type="text"
              placeholder="Wpisz nazwę przystanku (np. Rondo Jagiellonów)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-transparent shadow-md rounded-2xl focus:ring-0 focus:border-blue-400 outline-none transition-all text-base font-medium placeholder:text-slate-400 hover:shadow-lg"
            />
            
            {stopResults && stopResults.length > 0 && (
              <div className="absolute z-20 w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden max-h-80 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
                {stopResults.map((stop: any) => (
                  <button
                    key={stop.stop_id}
                    onClick={() => navigate(`/rozklad-jazdy/przystanek/${stop.stop_id}`)}
                    className="w-full text-left px-4 py-3 hover:bg-blue-50 flex items-center gap-3 border-b border-slate-100 last:border-0 transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 group-hover:bg-blue-500 transition-colors">
                      <MapPin className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                    </div>
                    <div className="flex-1">
                      <span className="font-bold text-slate-900 text-sm sm:text-base group-hover:text-blue-700 transition-colors block">
                        {stop.stop_name}
                      </span>
                      {stop.routes && stop.routes.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {stop.routes.slice(0, 8).map((r: string) => (
                            <span key={r} className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-200 text-slate-700 rounded group-hover:bg-blue-100 group-hover:text-blue-700 transition-colors">
                              {r}
                            </span>
                          ))}
                          {stop.routes.length > 8 && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-200 text-slate-700 rounded group-hover:bg-blue-100 group-hover:text-blue-700 transition-colors">
                              +{stop.routes.length - 8}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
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
            <div className="space-y-6">
              {/* Trams */}
              {trams.length > 0 && (
                <section>
                  <div className="flex items-center gap-2 mb-2.5">
                    <div className="w-6 h-6 rounded-md bg-red-500 flex items-center justify-center shadow-sm">
                      <TrainFront className="w-3.5 h-3.5 text-white" />
                    </div>
                    <h2 className="text-base sm:text-lg font-black text-slate-900">Tramwaje</h2>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {trams.map(route => (
                      <button
                        key={route.route_short_name}
                        onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white border border-slate-200 text-slate-900 font-bold text-sm sm:text-base flex items-center justify-center hover:bg-red-500 hover:text-white hover:border-red-500 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5"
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
                  <div className="flex items-center gap-2 mb-2.5">
                    <div className="w-6 h-6 rounded-md bg-blue-500 flex items-center justify-center shadow-sm">
                      <Bus className="w-3.5 h-3.5 text-white" />
                    </div>
                    <h2 className="text-base sm:text-lg font-black text-slate-900">Autobusy miejskie</h2>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {dayBuses.map(route => (
                      <button
                        key={route.route_short_name}
                        onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white border border-slate-200 text-slate-900 font-bold text-sm sm:text-base flex items-center justify-center hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5"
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
                  <div className="flex items-center gap-2 mb-2.5">
                    <div className="w-6 h-6 rounded-md bg-green-500 flex items-center justify-center shadow-sm">
                      <MapIcon className="w-3.5 h-3.5 text-white" />
                    </div>
                    <h2 className="text-base sm:text-lg font-black text-slate-900">Autobusy międzygminne</h2>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {intercityBuses.map(route => (
                      <button
                        key={route.route_short_name}
                        onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white border border-slate-200 text-slate-900 font-bold text-sm sm:text-base flex items-center justify-center hover:bg-green-500 hover:text-white hover:border-green-500 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5"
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
                  <div className="flex items-center gap-2 mb-2.5">
                    <div className="w-6 h-6 rounded-md bg-slate-800 flex items-center justify-center shadow-sm">
                      <Moon className="w-3.5 h-3.5 text-white" />
                    </div>
                    <h2 className="text-base sm:text-lg font-black text-slate-900">Autobusy nocne</h2>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {nightBuses.map(route => (
                      <button
                        key={route.route_short_name}
                        onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white border border-slate-200 text-slate-900 font-bold text-sm sm:text-base flex items-center justify-center hover:bg-slate-800 hover:text-white hover:border-slate-800 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5"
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