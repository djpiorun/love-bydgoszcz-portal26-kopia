import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import WeatherWidget from "@/components/WeatherWidget";
import PatronageSlider from "@/components/PatronageSlider";
import NewsletterSection from "@/components/NewsletterSection";
import SocialWidget from "@/components/SocialWidget";
import ArticleCard from "@/components/ArticleCard";
import { Sparkles, Activity, Music, UtensilsCrossed, ChevronRight, Star, Bus } from "lucide-react";
import { useNavigate } from "react-router";

export default function SidebarWidgets() {
  const featured = useQuery(api.articles.getFeatured);
  const navigate = useNavigate();

  return (
    <aside className="space-y-6 flex flex-col">
      <WeatherWidget />
      
      <SocialWidget />
      
      {/* Polecane działy */}
      <div>
        <div className="relative mb-6 ml-2">
          <div className="inline-flex items-center gap-3 px-6 py-2.5 bg-slate-900 text-white transform -skew-x-12 rounded-lg shadow-lg">
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse transform skew-x-12" />
            <h3 className="text-sm font-black uppercase tracking-widest transform skew-x-12">Polecane działy</h3>
          </div>
        </div>
        
        <div className="flex flex-col gap-3">
          <button onClick={() => navigate('/miasto')} className="w-full group flex items-center gap-4 p-3 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-blue-400 hover:bg-blue-50/30 transition-all duration-300">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500 group-hover:scale-110 group-hover:bg-blue-500 group-hover:text-white transition-all duration-300">
              <Activity className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <h4 className="font-bold text-sm text-slate-900 inline-block origin-left transition-transform duration-300 group-hover:scale-105 group-hover:text-blue-600">Medyczna Bydgoszcz</h4>
              <p className="text-[11px] text-slate-500 mt-0.5 font-medium">Zdrowie i medycyna</p>
            </div>
            <div className="w-7 h-7 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </button>

          <button onClick={() => navigate('/rozrywka')} className="w-full group flex items-center gap-4 p-3 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-purple-400 hover:bg-purple-50/30 transition-all duration-300">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-500 group-hover:scale-110 group-hover:bg-purple-500 group-hover:text-white transition-all duration-300">
              <Music className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <h4 className="font-bold text-sm text-slate-900 inline-block origin-left transition-transform duration-300 group-hover:scale-105 group-hover:text-purple-600">Klubowa Bydgoszcz</h4>
              <p className="text-[11px] text-slate-500 mt-0.5 font-medium">Życie nocne i imprezy</p>
            </div>
            <div className="w-7 h-7 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-purple-100 transition-colors">
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </button>

          <button onClick={() => navigate('/gastronomia')} className="w-full group flex items-center gap-4 p-3 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-orange-400 hover:bg-orange-50/30 transition-all duration-300">
            <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500 group-hover:scale-110 group-hover:bg-orange-500 group-hover:text-white transition-all duration-300">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <h4 className="font-bold text-sm text-slate-900 inline-block origin-left transition-transform duration-300 group-hover:scale-105 group-hover:text-orange-600">Kuchnia Bydgoska</h4>
              <p className="text-[11px] text-slate-500 mt-0.5 font-medium">Lokalne smaki</p>
            </div>
            <div className="w-7 h-7 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-orange-100 transition-colors">
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-orange-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </button>
        </div>
      </div>

      <PatronageSlider />

      {/* Rozkład Jazdy MZK Button */}
      <button 
        onClick={() => navigate('/rozklad-jazdy')} 
        className="w-full group relative overflow-hidden rounded-2xl bg-white border border-slate-200 p-4 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 flex items-center gap-4"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full blur-3xl -mr-10 -mt-10 transition-all group-hover:bg-blue-100"></div>
        <div className="relative w-12 h-12 rounded-xl bg-blue-500 text-white flex items-center justify-center shadow-sm group-hover:scale-105 group-hover:bg-blue-600 transition-all duration-300 shrink-0">
          <Bus className="w-6 h-6" />
        </div>
        <div className="relative text-left flex-1">
          <h3 className="font-bold text-slate-900 text-base">Rozkład Jazdy MZK</h3>
          <p className="text-slate-500 text-xs font-medium mt-0.5">Sprawdź odjazdy na żywo</p>
        </div>
        <div className="relative w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-blue-50 transition-colors shrink-0">
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
        </div>
      </button>

      <NewsletterSection />

      {/* Polecane publikacje */}
      <div>
        <div className="relative mb-6 ml-2">
          <div className="inline-flex items-center gap-3 px-6 py-2.5 bg-slate-900 text-white transform -skew-x-12 rounded-lg shadow-lg">
            <Star className="w-4 h-4 text-amber-400 fill-current animate-pulse transform skew-x-12" />
            <h3 className="text-sm font-black uppercase tracking-widest transform skew-x-12">Polecane publikacje</h3>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          {!featured
            ? [...Array(5)].map((_, i) => (
                <div key={i} className="h-24 rounded-2xl bg-slate-50 animate-pulse" />
              ))
            : featured.slice(0, 5).map((article, i) => (
                <ArticleCard key={article._id} article={article} index={i} compact />
              ))}
        </div>
      </div>

      {/* Strefa Pamięci - Nekrologi */}
      <button 
        onClick={() => navigate('/nekrologi')} 
        className="w-full group relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 border border-slate-700 p-5 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 flex items-center gap-5 mt-4"
      >
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 mix-blend-overlay"></div>
        <div className="absolute top-0 right-0 w-40 h-40 bg-slate-600 rounded-full blur-[50px] -mr-10 -mt-10 transition-all duration-700 group-hover:bg-slate-500 opacity-30"></div>
        
        <div className="relative w-14 h-14 rounded-full bg-slate-800/80 border border-slate-600/50 text-slate-300 flex items-center justify-center shadow-inner group-hover:scale-110 group-hover:text-white group-hover:border-slate-400/50 transition-all duration-500 shrink-0 backdrop-blur-sm">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7"><path d="M12 2v20"/><path d="M8 6h8"/><path d="M8 14h8"/></svg>
        </div>
        
        <div className="relative text-left flex-1">
          <h3 className="font-serif text-xl text-white tracking-wide group-hover:text-slate-100 transition-colors">Strefa Pamięci</h3>
          <p className="text-slate-400 text-xs font-medium mt-1 uppercase tracking-wider">Nekrologi i wspomnienia</p>
        </div>
        
        <div className="relative w-8 h-8 rounded-full bg-slate-800/50 border border-slate-700 flex items-center justify-center group-hover:bg-slate-700 transition-colors shrink-0">
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-white group-hover:translate-x-1 transition-all duration-300" />
        </div>
      </button>
    </aside>
  );
}