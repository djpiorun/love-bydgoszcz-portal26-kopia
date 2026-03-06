import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import WeatherWidget from "@/components/WeatherWidget";
import PatronageSlider from "@/components/PatronageSlider";
import NewsletterSection from "@/components/NewsletterSection";
import SocialWidget from "@/components/SocialWidget";
import ArticleCard from "@/components/ArticleCard";
import { Sparkles, Activity, Music, UtensilsCrossed, ChevronRight, Star } from "lucide-react";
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
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full mb-4 shadow-sm border border-slate-200/60">
          <Sparkles className="w-4 h-4 text-primary" />
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Polecane działy</h3>
        </div>
        
        <div className="flex flex-col gap-3">
          <button onClick={() => navigate('/miasto')} className="w-full group flex items-center gap-4 p-3 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-blue-400 hover:bg-blue-50/30 transition-all duration-300">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500 group-hover:scale-110 group-hover:bg-blue-500 group-hover:text-white transition-all duration-300">
              <Activity className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <h4 className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors">Medyczna Bydgoszcz</h4>
              <p className="text-[11px] text-slate-500 mt-0.5 font-medium">Zdrowie i medycyna</p>
            </div>
            <div className="w-7 h-7 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </button>

          <button onClick={() => navigate('/rozrywka')} className="w-full group flex items-center gap-4 p-3 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-purple-400 hover:bg-purple-50/30 transition-all duration-300">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-500 group-hover:scale-110 group-hover:bg-purple-500 group-hover:text-white transition-all duration-300">
              <Music className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <h4 className="font-bold text-sm text-slate-900 group-hover:text-purple-600 transition-colors">Klubowa Bydgoszcz</h4>
              <p className="text-[11px] text-slate-500 mt-0.5 font-medium">Życie nocne i imprezy</p>
            </div>
            <div className="w-7 h-7 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-purple-100 transition-colors">
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </button>

          <button onClick={() => navigate('/gastronomia')} className="w-full group flex items-center gap-4 p-3 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-orange-400 hover:bg-orange-50/30 transition-all duration-300">
            <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500 group-hover:scale-110 group-hover:bg-orange-500 group-hover:text-white transition-all duration-300">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <h4 className="font-bold text-sm text-slate-900 group-hover:text-orange-600 transition-colors">Kuchnia Bydgoska</h4>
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
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-50 rounded-full mb-4 shadow-sm border border-amber-200/60">
          <Star className="w-4 h-4 text-amber-500 fill-current" />
          <h3 className="text-xs font-black text-amber-900 uppercase tracking-wider">Polecane publikacje</h3>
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