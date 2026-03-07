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
      
      {/* Rozkład Jazdy MZK Button */}
      <button 
        onClick={() => navigate('/rozklad-jazdy')} 
        className="w-full group relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-blue-800 p-1 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
      >
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
        <div className="relative bg-white/10 backdrop-blur-sm rounded-[22px] p-4 flex items-center gap-4 border border-white/20">
          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white shadow-inner group-hover:scale-110 group-hover:bg-white group-hover:text-blue-600 transition-all duration-300">
            <Bus className="w-6 h-6" />
          </div>
          <div className="text-left flex-1">
            <h3 className="font-black text-white text-lg tracking-wide">Rozkład Jazdy</h3>
            <p className="text-blue-100 text-xs font-medium mt-0.5">MZK Bydgoszcz</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white transition-colors">
            <ChevronRight className="w-4 h-4 text-white group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>
      </button>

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
    </aside>
  );
}