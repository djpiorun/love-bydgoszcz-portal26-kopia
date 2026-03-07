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

  const tramLines = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "11"];
  const intercityLines = ["40", "41", "42", "43", "90", "91", "92", "93", "94", "95", "96", "97", "98", "99"];
  
  const trams = uniqueRoutes.filter(r => tramLines.includes(r.route_short_name));
  const nightBuses = uniqueRoutes.filter(r => r.route_short_name.toUpperCase().endsWith('N'));
  const intercityBuses = uniqueRoutes.filter(r => intercityLines.includes(r.route_short_name));
  const dayBuses = uniqueRoutes.filter(r => 
    !tramLines.includes(r.route_short_name) && 
    !intercityLines.includes(r.route_short_name) && 
    !r.route_short_name.toUpperCase().endsWith('N')
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-12 relative z-10 bg-slate-50/80">
        {/* Background graphics */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <img src="https://harmless-tapir-303.convex.cloud/api/storage/279b9aed-06a2-4f90-8ec6-6631b64751e7" alt="" className="absolute right-0 top-1/4 h-[60vh] object-contain opacity-[0.03] translate-x-1/4" />
          <img src="https://harmless-tapir-303.convex.cloud/api/storage/3fa75e41-1cde-48ef-88ad-cd2da549887a" alt="" className="absolute left-0 bottom-0 h-[50vh] object-contain opacity-[0.03] -translate-x-1/4" />
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Hero Section */}
          <div className="relative bg-slate-900 overflow-hidden rounded-3xl mb-8 sm:mb-12 shadow-2xl">
            <div className="absolute inset-0">
              <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 opacity-90 z-10" />
              <img src="https://harmless-tapir-303.convex.cloud/api/storage/279b9aed-06a2-4f90-8ec6-6631b64751e7" alt="Tramwaj" className="absolute right-0 bottom-0 h-[120%] object-contain opacity-40 mix-blend-screen translate-x-1/4 translate-y-10 z-0" />
              <img src="https://harmless-tapir-303.convex.cloud/api/storage/3fa75e41-1cde-48ef-88ad-cd2da549887a" alt="Autobus" className="absolute left-0 bottom-0 h-[100%] object-contain opacity-40 mix-blend-screen -translate-x-1/4 translate-y-10 z-0" />
            </div>
            <div className="relative px-4 pt-8 pb-12 sm:px-10 sm:pt-12 sm:pb-16 flex flex-col items-center text-center z-20">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight mb-2 sm:mb-3 drop-shadow-lg">Rozkład Jazdy MZK</h1>
              <p className="text-blue-100 text-sm sm:text-lg font-medium max-w-2xl drop-shadow-md">Bydgoska Komunikacja - sprawdź odjazdy na żywo.</p>
              
              {metadata && (
                <div className="mt-4 mb-2 sm:mb-4 inline-flex items-center gap-2 bg-black/30 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 text-white text-[10px] sm:text-sm shadow-inner">
                  <span className="opacity-70">Stan danych:</span>
                  <span className="font-bold text-blue-200">
                    {new Date(metadata.last_update).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Search */}
          <div className="relative mb-8 sm:mb-12 max-w-3xl mx-auto -mt-6 sm:-mt-8 z-30 px-4 sm:px-0">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 sm:pl-6 flex items-center pointer-events-none">
                <Search className="h-5 w-5 sm:h-6 sm:w-6 text-blue-500 group-focus-within:text-blue-600 transition-colors" />
              </div>
              <input
                type="text"
                placeholder="Wpisz nazwę przystanku..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 sm:pl-16 pr-4 sm:pr-6 py-3.5 sm:py-5 bg-white border border-slate-100 shadow-xl rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all text-sm sm:text-lg font-medium placeholder:text-slate-400"
              />
              
              {stopResults && stopResults.length > 0 && (
                <div className="absolute z-40 w-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden max-h-96 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
                  {stopResults.map((stop: any) => (
                    <button
                      key={stop.stop_id}
                      onClick={() => navigate(`/rozklad-jazdy/przystanek/${stop.stop_id}`)}
                      className="w-full text-left px-6 py-4 hover:bg-blue-50 flex items-center gap-4 border-b border-slate-100 last:border-0 transition-colors group"
                    >
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0 group-hover:bg-blue-500 transition-colors">
                        <MapPin className="w-5 h-5 text-slate-500 group-hover:text-white transition-colors" />
                      </div>
                      <div className="flex-1">
                        <span className="font-bold text-slate-900 text-base sm:text-lg group-hover:text-blue-700 transition-colors block">
                          {stop.stop_name}
                        </span>
                        {stop.routes && stop.routes.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {stop.routes.slice(0, 8).map((r: string) => (
                              <span key={r} className="text-[11px] font-bold px-2 py-0.5 bg-slate-200 text-slate-700 rounded-md group-hover:bg-blue-100 group-hover:text-blue-700 transition-colors">
                                {r}
                              </span>
                            ))}
                            {stop.routes.length > 8 && (
                              <span className="text-[11px] font-bold px-2 py-0.5 bg-slate-200 text-slate-700 rounded-md group-hover:bg-blue-100 group-hover:text-blue-700 transition-colors">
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
            <div className="space-y-4 sm:space-y-6">
              {/* Trams */}
              {trams.length > 0 && (
                <section className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200">
                  <div className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-100">
                    <div className="w-10 h-10 sm:w-8 sm:h-8 rounded-xl sm:rounded-lg bg-red-50 flex items-center justify-center shrink-0">
                      <TrainFront className="w-5 h-5 sm:w-4 sm:h-4 text-red-500" />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight">Tramwaje</h2>
                      <p className="text-[10px] sm:text-xs text-slate-500 font-medium">Linie dzienne</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {trams.map(route => (
                      <button
                        key={route.route_short_name}
                        onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-black text-sm sm:text-base flex items-center justify-center hover:bg-red-500 hover:text-white hover:border-red-500 transition-all shadow-sm hover:shadow-md hover:-translate-y-1"
                      >
                        {route.route_short_name}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Day Buses */}
              {dayBuses.length > 0 && (
                <section className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200">
                  <div className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-100">
                    <div className="w-10 h-10 sm:w-8 sm:h-8 rounded-xl sm:rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                      <Bus className="w-5 h-5 sm:w-4 sm:h-4 text-blue-500" />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight">Autobusy miejskie</h2>
                      <p className="text-[10px] sm:text-xs text-slate-500 font-medium">Linie dzienne</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {dayBuses.map(route => (
                      <button
                        key={route.route_short_name}
                        onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-black text-sm sm:text-base flex items-center justify-center hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all shadow-sm hover:shadow-md hover:-translate-y-1"
                      >
                        {route.route_short_name}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Intercity Buses */}
              {intercityBuses.length > 0 && (
                <section className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200">
                  <div className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-100">
                    <div className="w-10 h-10 sm:w-8 sm:h-8 rounded-xl sm:rounded-lg bg-green-50 flex items-center justify-center shrink-0">
                      <MapIcon className="w-5 h-5 sm:w-4 sm:h-4 text-green-500" />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight">Autobusy międzygminne</h2>
                      <p className="text-[10px] sm:text-xs text-slate-500 font-medium">Linie podmiejskie</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {intercityBuses.map(route => (
                      <button
                        key={route.route_short_name}
                        onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-black text-sm sm:text-base flex items-center justify-center hover:bg-green-500 hover:text-white hover:border-green-500 transition-all shadow-sm hover:shadow-md hover:-translate-y-1"
                      >
                        {route.route_short_name}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Night Buses */}
              {nightBuses.length > 0 && (
                <section className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200">
                  <div className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-100">
                    <div className="w-10 h-10 sm:w-8 sm:h-8 rounded-xl sm:rounded-lg bg-slate-800 flex items-center justify-center shrink-0">
                      <Moon className="w-5 h-5 sm:w-4 sm:h-4 text-white" />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight">Autobusy nocne</h2>
                      <p className="text-[10px] sm:text-xs text-slate-500 font-medium">Linie nocne</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {nightBuses.map(route => (
                      <button
                        key={route.route_short_name}
                        onClick={() => navigate(`/rozklad-jazdy/linia/${route.route_short_name}`)}
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-black text-sm sm:text-base flex items-center justify-center hover:bg-slate-800 hover:text-white hover:border-slate-800 transition-all shadow-sm hover:shadow-md hover:-translate-y-1"
                      >
                        {route.route_short_name}
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          <div className="mt-12 text-center pb-4">
            <p className="text-[10px] text-slate-400/60 font-medium uppercase tracking-wider">
              Rozkład Jazdy dostępny dzięki ZDMiKP w Bydgoszczy.
            </p>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}