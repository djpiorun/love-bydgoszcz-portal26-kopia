import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowLeft, MapPin, Clock, ArrowRight, ArrowDownUp } from "lucide-react";

export default function RoutePage() {
  const { routeId } = useParams();
  const navigate = useNavigate();
  const [activeDirection, setActiveDirection] = useState<number | null>(null);

  const routeDetails = useQuery(api.gtfs.getRouteDetails, routeId ? { route_short_name: routeId } : "skip");

  if (routeDetails === undefined) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <main className="flex-1 pt-28 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </main>
      </div>
    );
  }

  if (!routeDetails || routeDetails.length === 0) {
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

  const route = routeDetails[0].route;
  const directions = routeDetails[0].directions;
  const stops = activeDirection !== null ? directions[activeDirection]?.stops || [] : [];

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
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 px-2 text-center sm:text-left">Wybierz kierunek trasy</h3>
              <div className="flex flex-col sm:flex-row gap-3">
                {directions.map((dir: any, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setActiveDirection(idx)}
                    className={`flex-1 flex items-center justify-between p-4 sm:p-5 rounded-2xl border-2 transition-all ${
                      activeDirection === idx 
                        ? `${borderColorClass} ${lightColorClass} shadow-md scale-[1.02]` 
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700 hover:shadow-sm hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex flex-col items-start text-left">
                      <span className="text-xs font-bold uppercase tracking-wider opacity-60 mb-1">Kierunek</span>
                      <span className="font-black text-lg sm:text-xl">{dir.headsign}</span>
                    </div>
                    <ArrowRight className={`w-6 h-6 ${activeDirection === idx ? '' : 'opacity-40'}`} />
                  </button>
                ))}
              </div>
            </div>

            {activeDirection === null ? (
              <div className="p-12 text-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ArrowDownUp className="w-10 h-10 text-slate-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Wybierz kierunek</h3>
                <p className="text-slate-500">Wybierz jeden z kierunków powyżej, aby zobaczyć listę przystanków.</p>
              </div>
            ) : (
              <div className="p-6 sm:p-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-slate-400" />
                  Przystanki na trasie
                </h3>
                
                <div className="relative pl-4 sm:pl-8">
                  <div className={`absolute top-6 bottom-6 left-[27px] sm:left-[43px] w-1 ${colorClass} opacity-20 rounded-full`} />
                  
                  <div className="space-y-0">
                    {stops.map((st: any, idx: number) => {
                      const isFirst = idx === 0;
                      const isLast = idx === stops.length - 1;
                      const isEndpoint = isFirst || isLast;
                      
                      return (
                        <button
                          key={idx}
                          onClick={() => navigate(`/rozklad-jazdy/przystanek/${st.stop_id}`, { state: { selectedRoute: route.route_short_name } })}
                          className={`w-full flex items-center gap-4 sm:gap-6 p-3 sm:p-4 hover:bg-slate-50 rounded-2xl transition-all group text-left relative z-10 ${isEndpoint ? 'bg-slate-50/50' : ''}`}
                        >
                          <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white border-[3px] ${isEndpoint ? borderColorClass : 'border-slate-300'} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-sm`}>
                            {isEndpoint && <div className={`w-2 h-2 rounded-full ${colorClass}`} />}
                          </div>
                          <div className="flex-1">
                            <span className={`font-bold transition-colors text-base sm:text-lg ${isEndpoint ? 'text-slate-900' : 'text-slate-700'} group-hover:text-blue-600`}>
                              {st.stop_name}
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
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}