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
    <aside className="space-y-10 flex flex-col">
      <WeatherWidget />
      
      <SocialWidget />
      
      {/* Polecane działy */}
      <div>
        <div className="relative mb-4 w-fit group cursor-pointer">
          <div className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-2xl font-bold text-sm shadow-sm transition-colors group-hover:bg-blue-600">
            <Sparkles className="w-4 h-4 group-hover:animate-pulse" />
            Polecane działy
          </div>
          <svg className="absolute -bottom-2 left-6 w-4 h-4 text-primary transition-colors group-hover:text-blue-600" viewBox="0 0 24 24" fill="currentColor">
            <path d="M0 0h24L0 24z" />
          </svg>
        </div>
        
        <div className="flex flex-col gap-2">
          <button onClick={() => navigate('/kategoria/miasto')} className="w-full group flex items-center gap-4 p-3 rounded-2xl bg-slate-50 hover:bg-blue-50 transition-colors border border-transparent hover:border-blue-100">
            <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-blue-500 group-hover:scale-110 group-hover:bg-blue-500 group-hover:text-white transition-all">
              <Activity className="w-6 h-6" />
            </div>
            <div className="text-left flex-1">
              <h4 className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors">Medyczna Bydgoszcz</h4>
              <p className="text-xs text-slate-500 mt-0.5">Zdrowie i medycyna</p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
          </button>

          <button onClick={() => navigate('/kategoria/rozrywka')} className="w-full group flex items-center gap-4 p-3 rounded-2xl bg-slate-50 hover:bg-purple-50 transition-colors border border-transparent hover:border-purple-100">
            <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-purple-500 group-hover:scale-110 group-hover:bg-purple-500 group-hover:text-white transition-all">
              <Music className="w-6 h-6" />
            </div>
            <div className="text-left flex-1">
              <h4 className="font-bold text-slate-900 group-hover:text-purple-700 transition-colors">Klubowa Bydgoszcz</h4>
              <p className="text-xs text-slate-500 mt-0.5">Życie nocne i imprezy</p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-purple-500 group-hover:translate-x-1 transition-all" />
          </button>

          <button onClick={() => navigate('/kategoria/gastronomia')} className="w-full group flex items-center gap-4 p-3 rounded-2xl bg-slate-50 hover:bg-orange-50 transition-colors border border-transparent hover:border-orange-100">
            <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-orange-500 group-hover:scale-110 group-hover:bg-orange-500 group-hover:text-white transition-all">
              <UtensilsCrossed className="w-6 h-6" />
            </div>
            <div className="text-left flex-1">
              <h4 className="font-bold text-slate-900 group-hover:text-orange-700 transition-colors">Kuchnia Bydgoska</h4>
              <p className="text-xs text-slate-500 mt-0.5">Lokalne smaki</p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-orange-500 group-hover:translate-x-1 transition-all" />
          </button>
        </div>
      </div>

      <PatronageSlider />

      <NewsletterSection />

      {/* Polecane publikacje */}
      <div>
        <div className="relative mb-4 w-fit group cursor-pointer">
          <div className="inline-flex items-center gap-2 bg-amber-500 text-white px-4 py-2.5 rounded-2xl font-bold text-sm shadow-sm transition-colors group-hover:bg-amber-600">
            <Star className="w-4 h-4 fill-current group-hover:animate-pulse" />
            Polecane publikacje
          </div>
          <svg className="absolute -bottom-2 left-6 w-4 h-4 text-amber-500 transition-colors group-hover:text-amber-600" viewBox="0 0 24 24" fill="currentColor">
            <path d="M0 0h24L0 24z" />
          </svg>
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