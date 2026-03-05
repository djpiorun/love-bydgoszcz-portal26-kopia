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
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden p-3 space-y-2">
        <h3 className="font-bold text-xs flex items-center gap-2 mb-1">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          Polecane działy
        </h3>
        
        <button onClick={() => navigate('/kategoria/miasto')} className="w-full group relative overflow-hidden rounded-lg p-3 flex items-center gap-3 bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100 hover:shadow-md transition-all">
          <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <Activity className="w-4 h-4" />
          </div>
          <div className="text-left">
            <h4 className="font-bold text-sm text-blue-900">Medyczna Bydgoszcz</h4>
            <p className="text-[9px] text-blue-700/70 font-medium uppercase tracking-wider">Zdrowie i medycyna</p>
          </div>
          <ChevronRight className="w-3 h-3 text-blue-300 absolute right-3 group-hover:translate-x-1 transition-transform" />
        </button>

        <button onClick={() => navigate('/kategoria/rozrywka')} className="w-full group relative overflow-hidden rounded-lg p-3 flex items-center gap-3 bg-gradient-to-br from-purple-50 to-fuchsia-50 border border-purple-100 hover:shadow-md transition-all">
          <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <Music className="w-4 h-4" />
          </div>
          <div className="text-left">
            <h4 className="font-bold text-sm text-purple-900">Klubowa Bydgoszcz</h4>
            <p className="text-[9px] text-purple-700/70 font-medium uppercase tracking-wider">Życie nocne i imprezy</p>
          </div>
          <ChevronRight className="w-3 h-3 text-purple-300 absolute right-3 group-hover:translate-x-1 transition-transform" />
        </button>

        <button onClick={() => navigate('/kategoria/gastronomia')} className="w-full group relative overflow-hidden rounded-lg p-3 flex items-center gap-3 bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-100 hover:shadow-md transition-all">
          <div className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <UtensilsCrossed className="w-4 h-4" />
          </div>
          <div className="text-left">
            <h4 className="font-bold text-sm text-orange-900">Kuchnia Bydgoska</h4>
            <p className="text-[9px] text-orange-700/70 font-medium uppercase tracking-wider">Lokalne smaki</p>
          </div>
          <ChevronRight className="w-3 h-3 text-orange-300 absolute right-3 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <PatronageSlider />

      <NewsletterSection />

      {/* Polecane publikacje */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="px-3 py-2.5 border-b border-border flex items-center justify-between">
          <h3 className="font-bold text-xs flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            Polecane publikacje
          </h3>
        </div>
        <div className="p-1.5">
          {!featured
            ? [...Array(5)].map((_, i) => (
                <div key={i} className="h-12 rounded-lg bg-muted animate-pulse mb-1.5" />
              ))
            : featured.slice(0, 6).map((article, i) => (
                <ArticleCard key={article._id} article={article} index={i} compact />
              ))}
        </div>
      </div>
    </aside>
  );
}