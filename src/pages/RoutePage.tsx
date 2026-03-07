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
  const [activeDirection, setActiveDirection] = useState<number>(0);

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
  const stops = directions[activeDirection]?.stops || [];

  const isTram = String(route.route_type) === "0";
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
      
      <main className="flex-1 pt-20 pb-8">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <button 
            onClick={() => navigate('/rozklad-jazdy')}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors mb-3 font-medium text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Wróć do spisu linii
          </button>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
            <div className={`${colorClass} p-4 sm:p-5 text-white flex flex-col sm:flex-row sm:items-center gap-3`}>
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white text-slate-900 flex items-center justify-center font-black text-2xl sm:text-3xl shadow-sm shrink-0">
                {route.route_short_name}
              </div>
              <div>
                <h1 className="text-[10px] sm:text-xs font-bold opacity-90 uppercase tracking-wider mb-0.5">
                  Linia {isTram ? 'Tramwajowa' : isNight ? 'Autobusowa Nocna' : 'Autobusowa'}
                </h1>
                <div className="flex items-center gap-2 text-base sm:text-lg font-bold">
                  <span>{directions[0]?.headsign || route.route_long_name}</span>
                  {directions.length > 1 && (
                    <>
                      <ArrowDownUp className="w-3.5 h-3.5 opacity-70" />
                      <span>{directions[1]?.headsign}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            
            <div className="p-3 bg-slate-50 border-b border-slate-200">
              <div className="flex flex-col sm:flex-row gap-2">
                {directions.map((dir: any, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setActiveDirection(idx)}
                    className={`flex-1 flex items-center justify-between p-2.5 sm:p-3 rounded-lg border-2 transition-all ${
                      activeDirection === idx 
                        ? `${borderColorClass} ${lightColorClass} shadow-sm` 
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex flex-col items-start text-left">
                      <span className="text-[9px] font-bold uppercase tracking-wider opacity-60 mb-0.5">Kierunek</span>
                      <span className="font-bold text-sm sm:text-base">{dir.headsign}</span>
                    </div>
                    <ArrowRight className={`w-4 h-4 ${activeDirection === idx ? '' : 'opacity-40'}`} />
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 sm:p-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="relative pl-2 sm:pl-4">
                <div className={`absolute top-3 bottom-3 left-[15px] sm:left-[23px] w-0.5 ${colorClass} opacity-20 rounded-full`} />
                
                <div className="space-y-0">
                  {stops.map((st: any, idx: number) => {
                    const isFirst = idx === 0;
                    const isLast = idx === stops.length - 1;
                    const isEndpoint = isFirst || isLast;
                    
                    return (
                      <button
                        key={idx}
                        onClick={() => navigate(`/rozklad-jazdy/przystanek/${st.stop_id}`, { state: { selectedRoute: route.route_short_name } })}
                        className={`w-full flex items-center gap-2.5 sm:gap-3 p-1.5 sm:p-2 hover:bg-slate-50 rounded-lg transition-all group text-left relative z-10 ${isEndpoint ? 'bg-slate-50/50' : ''}`}
                      >
                        <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white border-2 ${isEndpoint ? borderColorClass : 'border-slate-300'} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-sm`}>
                          {isEndpoint && <div className={`w-1.5 h-1.5 rounded-full ${colorClass}`} />}
                        </div>
                        <div className="flex-1">
                          <span className={`font-bold transition-colors text-xs sm:text-sm ${isEndpoint ? 'text-slate-900' : 'text-slate-700'} group-hover:text-blue-600`}>
                            {st.stop_name}
                          </span>
                          {isFirst && <span className="ml-2 text-[9px] font-bold px-1.5 py-0.5 bg-slate-200 text-slate-600 rounded uppercase">Początkowy</span>}
                          {isLast && <span className="ml-2 text-[9px] font-bold px-1.5 py-0.5 bg-slate-200 text-slate-600 rounded uppercase">Końcowy</span>}
                        </div>
                        <div className="text-slate-400 group-hover:text-blue-500 transition-colors bg-white p-1 rounded-full shadow-sm border border-slate-100 opacity-0 group-hover:opacity-100">
                          <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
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