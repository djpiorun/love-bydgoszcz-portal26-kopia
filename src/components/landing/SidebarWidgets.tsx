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
    <aside className="space-y-4 flex flex-col">
      <WeatherWidget />
      
      <SocialWidget />
      
      {/* Polecane działy */}
      <div className="space-y-3 mt-2">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-2xl rounded-bl-none font-bold text-sm shadow-sm">
          <Sparkles className="w-4 h-4" />
          Polecane działy
        </div>
        
        <div className="grid grid-cols-1 gap-2.5">
          <button onClick={() => navigate('/kategoria/miasto')} className="w-full group relative overflow-hidden rounded-2xl p-3.5 flex items-center gap-4 bg-gradient-to-br from-blue-50 to-cyan-50 hover:shadow-md transition-all border border-blue-100/50">
            <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform shadow-inner">
              <Activity className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h4 className="font-bold text-sm text-blue-950">Medyczna Bydgoszcz</h4>
              <p className="text-[10px] text-blue-700/80 font-bold uppercase tracking-wider mt-0.5">Zdrowie i medycyna</p>
            </div>
            <ChevronRight className="w-4 h-4 text-blue-300 absolute right-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <button onClick={() => navigate('/kategoria/rozrywka')} className="w-full group relative overflow-hidden rounded-2xl p-3.5 flex items-center gap-4 bg-gradient-to-br from-purple-50 to-fuchsia-50 hover:shadow-md transition-all border border-purple-100/50">
            <div className="w-10 h-10 rounded-xl bg-purple-500 text-white flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform shadow-inner">
              <Music className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h4 className="font-bold text-sm text-purple-950">Klubowa Bydgoszcz</h4>
              <p className="text-[10px] text-purple-700/80 font-bold uppercase tracking-wider mt-0.5">Życie nocne i imprezy</p>
            </div>
            <ChevronRight className="w-4 h-4 text-purple-300 absolute right-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <button onClick={() => navigate('/kategoria/gastronomia')} className="w-full group relative overflow-hidden rounded-2xl p-3.5 flex items-center gap-4 bg-gradient-to-br from-orange-50 to-amber-50 hover:shadow-md transition-all border border-orange-100/50">
            <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform shadow-inner">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h4 className="font-bold text-sm text-orange-950">Kuchnia Bydgoska</h4>
              <p className="text-[10px] text-orange-700/80 font-bold uppercase tracking-wider mt-0.5">Lokalne smaki</p>
            </div>
            <ChevronRight className="w-4 h-4 text-orange-300 absolute right-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      <PatronageSlider />

      <NewsletterSection />

      {/* Polecane publikacje */}
      <div className="space-y-3 mt-4">
        <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-700 px-4 py-2 rounded-2xl rounded-bl-none font-bold text-sm shadow-sm">
          <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
          Polecane publikacje
        </div>
        <div className="flex flex-col gap-2">
          {!featured
            ? [...Array(5)].map((_, i) => (
                <div key={i} className="h-20 rounded-2xl bg-slate-100 animate-pulse" />
              ))
            : featured.slice(0, 5).map((article, i) => (
                <div key={article._id} className="bg-white rounded-2xl p-2 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                  <ArticleCard article={article} index={i} compact />
                </div>
              ))}
        </div>
      </div>
    </aside>
  );
}