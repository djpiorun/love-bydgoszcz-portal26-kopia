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
    <aside className="space-y-8 flex flex-col">
      <WeatherWidget />
      
      <SocialWidget />
      
      {/* Polecane działy */}
      <div>
        <div className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-2xl rounded-bl-none font-bold text-sm shadow-sm mb-4">
          <Sparkles className="w-4 h-4" />
          Polecane działy
        </div>
        
        <div className="flex flex-col gap-2">
          <button onClick={() => navigate('/kategoria/miasto')} className="w-full group flex items-center gap-4 p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
              <Activity className="w-6 h-6" />
            </div>
            <div className="text-left flex-1">
              <h4 className="font-bold text-slate-900">Medyczna Bydgoszcz</h4>
              <p className="text-xs text-slate-500 mt-0.5">Zdrowie i medycyna</p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-slate-500 group-hover:translate-x-1 transition-all" />
          </button>

          <button onClick={() => navigate('/kategoria/rozrywka')} className="w-full group flex items-center gap-4 p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-purple-500 group-hover:scale-110 transition-transform">
              <Music className="w-6 h-6" />
            </div>
            <div className="text-left flex-1">
              <h4 className="font-bold text-slate-900">Klubowa Bydgoszcz</h4>
              <p className="text-xs text-slate-500 mt-0.5">Życie nocne i imprezy</p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-slate-500 group-hover:translate-x-1 transition-all" />
          </button>

          <button onClick={() => navigate('/kategoria/gastronomia')} className="w-full group flex items-center gap-4 p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-orange-500 group-hover:scale-110 transition-transform">
              <UtensilsCrossed className="w-6 h-6" />
            </div>
            <div className="text-left flex-1">
              <h4 className="font-bold text-slate-900">Kuchnia Bydgoska</h4>
              <p className="text-xs text-slate-500 mt-0.5">Lokalne smaki</p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-slate-500 group-hover:translate-x-1 transition-all" />
          </button>
        </div>
      </div>

      <PatronageSlider />

      <NewsletterSection />

      {/* Polecane publikacje */}
      <div>
        <div className="inline-flex items-center gap-2 bg-amber-500 text-white px-4 py-2.5 rounded-2xl rounded-bl-none font-bold text-sm shadow-sm mb-4">
          <Star className="w-4 h-4 fill-current" />
          Polecane publikacje
        </div>
        <div className="flex flex-col gap-1">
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