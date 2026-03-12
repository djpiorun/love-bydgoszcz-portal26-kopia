import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import WeatherWidget from "@/components/WeatherWidget";
import PatronageSlider from "@/components/PatronageSlider";
import NewsletterSection from "@/components/NewsletterSection";
import SocialWidget from "@/components/SocialWidget";
import ArticleCard from "@/components/ArticleCard";
import { Sparkles, Activity, Music, UtensilsCrossed, ChevronRight, Star, Bus, Flame, Zap, MapPin } from "lucide-react";
import { useNavigate } from "react-router";
import { Link } from "react-router";

const CATEGORY_COLORS: Record<string, string> = {
  miasto: "bg-blue-100 text-blue-700",
  rozrywka: "bg-pink-100 text-pink-700",
  kultura: "bg-purple-100 text-purple-700",
  biznes: "bg-green-100 text-green-700",
  gastronomia: "bg-orange-100 text-orange-700",
  bydgoszczanie: "bg-cyan-100 text-cyan-700",
  medyczna: "bg-teal-100 text-teal-700",
};

const CATEGORY_LABELS: Record<string, string> = {
  miasto: "Miasto",
  rozrywka: "Rozrywka",
  kultura: "Kultura",
  biznes: "Biznes",
  gastronomia: "Gastronomia",
  bydgoszczanie: "Bydgoszczanie",
  medyczna: "Medycyna",
};

function UpdatesWidget() {
  const updates = useQuery(api.updates.list, {});

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div>
      <div className="relative mb-4 ml-2">
        <div className="inline-flex items-center gap-3 px-6 py-2.5 bg-amber-500 text-white transform -skew-x-12 rounded-lg shadow-lg">
          <Zap className="w-4 h-4 text-white animate-pulse transform skew-x-12" />
          <h3 className="text-sm font-black uppercase tracking-widest transform skew-x-12">Aktualizacje</h3>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {!updates
          ? [...Array(3)].map((_, i) => (
              <div key={i} className="h-16 rounded-2xl bg-slate-50 animate-pulse" />
            ))
          : updates.length === 0
          ? (
            <div className="text-center py-6 text-slate-400 text-sm">Brak aktualizacji</div>
          )
          : updates.slice(0, 5).map((upd) => (
              <div key={upd._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-3 hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <span className="text-xs font-bold text-amber-500">{formatTime(upd.publishedAt)}</span>
                      {upd.category && (
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${CATEGORY_COLORS[upd.category] || "bg-slate-100 text-slate-600"}`}>
                          {CATEGORY_LABELS[upd.category] || upd.category}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">{upd.title}</p>
                    {upd.location && (
                      <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-0.5">
                        <MapPin className="w-2.5 h-2.5" /> {upd.location}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
      </div>

      <Link
        to="/aktualizacje"
        className="mt-3 flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-amber-50 text-amber-600 text-sm font-bold hover:bg-amber-100 transition-colors"
      >
        Wszystkie aktualizacje
        <ChevronRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}

export default function SidebarWidgets() {
  const featured = useQuery(api.articles.getFeatured);
  const navigate = useNavigate();

  return (
    <aside className="space-y-6 flex flex-col">
      <WeatherWidget />
      
      <SocialWidget />

      <UpdatesWidget />
      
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

      {/* Strefa Pamięci Button */}
      <Link to="/nekrolog" className="block group mt-2">
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-zinc-900 to-black p-3 shadow-md transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 border border-zinc-800/80 flex items-center justify-between">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1501159599894-15598227fe06?q=80&w=500&auto=format&fit=crop')] opacity-10 bg-cover bg-center mix-blend-luminosity pointer-events-none group-hover:opacity-20 transition-opacity duration-500"></div>
          
          <div className="relative z-10 flex items-center gap-3">
            <div className="relative flex-shrink-0 w-8 h-8 rounded-full bg-zinc-800/80 border border-zinc-700/50 flex items-center justify-center shadow-inner">
              <div className="absolute -top-1 w-1 h-2 bg-amber-500/20 rounded-full blur-sm animate-pulse"></div>
              <Flame className="w-4 h-4 text-amber-500/90 group-hover:text-amber-400 group-hover:animate-pulse drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
            </div>
            <div className="flex flex-col">
              <h3 className="text-zinc-200 font-serif text-sm font-medium tracking-wide group-hover:text-white transition-colors">Strefa Pamięci</h3>
              <p className="text-zinc-500 text-[10px] uppercase tracking-wider mt-0.5">Nekrologi i pożegnania</p>
            </div>
          </div>
          
          <div className="relative z-10 w-6 h-6 rounded-full bg-zinc-800/50 flex items-center justify-center group-hover:bg-zinc-700 transition-colors">
            <ChevronRight className="w-3 h-3 text-zinc-400 group-hover:text-zinc-200 group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>
      </Link>
    </aside>
  );
}