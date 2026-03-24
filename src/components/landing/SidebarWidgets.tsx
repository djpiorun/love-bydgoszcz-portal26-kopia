import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import WeatherWidget from "@/components/WeatherWidget";
import PatronageSlider from "@/components/PatronageSlider";
import NewsletterSection from "@/components/NewsletterSection";
import SocialWidget from "@/components/SocialWidget";
import ArticleCard from "@/components/ArticleCard";
import SidebarAd from "@/components/ads/SidebarAd";
import { Sparkles, Activity, Music, UtensilsCrossed, ChevronRight, Star, Bus } from "lucide-react";
import { useNavigate } from "react-router";
import { Link } from "react-router";

function CandleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true">
      <path d="M12 3.1c1.8 1.2 2.8 2.7 2.8 4.3A2.8 2.8 0 0 1 12 10.2 2.8 2.8 0 0 1 9.2 7.4c0-1.6 1-3.1 2.8-4.3Z" fill="#F59E0B" />
      <path d="M10.4 4.8c.5.5.8 1.1.8 1.8A1.4 1.4 0 0 1 9.8 8c-.1-.5-.1-1 .1-1.5.1-.7.3-1.2.5-1.7Z" fill="#FDE68A" />
      <path d="M9.2 9.8h5.6l-.6 1.8h-4.4l-.6-1.8Z" fill="#B91C1C" />
      <path d="M9.7 11.3h4.6v5a2.3 2.3 0 0 1-2.3 2.3h0a2.3 2.3 0 0 1-2.3-2.3v-5Z" fill="#F8FAFC" />
      <path d="M10.5 12.4h3v4.5h-3Z" fill="#CBD5E1" />
      <path d="M8.5 20.1h7l-.8.8H9.3l-.8-.8Z" fill="#78716C" />
    </svg>
  );
}

export default function SidebarWidgets() {
  const featured = useQuery(api.articles.getFeatured);
  const navigate = useNavigate();

  return (
    <aside className="flex flex-col space-y-6">
      <WeatherWidget />

      <SidebarAd placement="sidebar_square" label="Reklama partnera" />
      
      <SocialWidget />
      
      {/* Polecane działy */}
      <div className="p-0">
        <div className="relative mb-5">
          <div className="inline-flex items-center gap-3 rounded-full border border-yellow-100 bg-[linear-gradient(90deg,rgba(255,244,185,0.95),rgba(235,248,223,0.9))] px-5 py-2.5 text-slate-900 shadow-[0_18px_36px_-24px_rgba(245,158,11,0.45)] dark:border-white/10 dark:bg-[linear-gradient(90deg,rgba(68,54,14,0.72),rgba(24,34,24,0.72))] dark:text-white">
            <Sparkles className="h-4 w-4 animate-pulse text-amber-500" />
            <h3 className="text-sm font-black uppercase tracking-[0.2em]">Polecane działy</h3>
          </div>
        </div>
        
        <div className="flex flex-col gap-3">
          <button onClick={() => navigate('/miasto')} className="group flex w-full items-center gap-4 rounded-[2rem] border border-slate-200 bg-white px-4 py-4 shadow-[0_20px_40px_-30px_rgba(15,23,42,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_44px_-28px_rgba(15,23,42,0.4)] dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.82),rgba(2,6,23,0.72))]">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-500 transition-all duration-300 group-hover:scale-105 dark:bg-blue-400/12 dark:text-blue-300">
              <Activity className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <h4 className="inline-block origin-left text-[1.05rem] font-black text-slate-900 transition-transform duration-300 group-hover:scale-[1.01] dark:text-white">Medyczna Bydgoszcz</h4>
              <p className="mt-0.5 text-sm font-semibold text-slate-500 dark:text-slate-300">Zdrowie i medycyna</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 transition-colors group-hover:bg-slate-100 dark:bg-white/8 dark:hover:bg-white/12">
              <ChevronRight className="h-4 w-4 text-slate-400 transition-all group-hover:translate-x-0.5 dark:text-slate-300" />
            </div>
          </button>

          <button onClick={() => navigate('/rozrywka')} className="group flex w-full items-center gap-4 rounded-[2rem] border border-slate-200 bg-white px-4 py-4 shadow-[0_20px_40px_-30px_rgba(15,23,42,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_44px_-28px_rgba(15,23,42,0.4)] dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.82),rgba(2,6,23,0.72))]">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-fuchsia-50 text-fuchsia-500 transition-all duration-300 group-hover:scale-105 dark:bg-fuchsia-400/12 dark:text-fuchsia-300">
              <Music className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <h4 className="inline-block origin-left text-[1.05rem] font-black text-slate-900 transition-transform duration-300 group-hover:scale-[1.01] dark:text-white">Klubowa Bydgoszcz</h4>
              <p className="mt-0.5 text-sm font-semibold text-slate-500 dark:text-slate-300">Życie nocne i imprezy</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 transition-colors group-hover:bg-slate-100 dark:bg-white/8 dark:hover:bg-white/12">
              <ChevronRight className="h-4 w-4 text-slate-400 transition-all group-hover:translate-x-0.5 dark:text-slate-300" />
            </div>
          </button>

          <button onClick={() => navigate('/gastronomia')} className="group flex w-full items-center gap-4 rounded-[2rem] border-2 border-orange-500 bg-white px-4 py-4 shadow-[0_22px_42px_-30px_rgba(249,115,22,0.36)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_28px_48px_-30px_rgba(249,115,22,0.46)] dark:border-orange-400/50 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.82),rgba(2,6,23,0.72))]">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-500 text-white transition-all duration-300 group-hover:scale-105 dark:bg-orange-500 dark:text-white">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <h4 className="inline-block origin-left text-[1.05rem] font-black text-orange-600 transition-transform duration-300 group-hover:scale-[1.01] dark:text-orange-300">Kuchnia Bydgoska</h4>
              <p className="mt-0.5 text-sm font-semibold text-slate-500 dark:text-slate-300">Lokalne smaki</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-50 transition-colors group-hover:bg-orange-100 dark:bg-orange-400/12 dark:hover:bg-orange-400/18">
              <ChevronRight className="h-4 w-4 text-orange-500 transition-all group-hover:translate-x-0.5 dark:text-orange-300" />
            </div>
          </button>
        </div>
      </div>

      <PatronageSlider />

      {/* Rozkład Jazdy MZK Button */}
      <button 
        onClick={() => navigate('/rozklad-jazdy')} 
        className="group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_18px_38px_-30px_rgba(15,23,42,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-[0_24px_42px_-30px_rgba(15,23,42,0.34)] dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.82),rgba(2,6,23,0.72))]"
      >
        <div className="absolute right-0 top-0 -mr-10 -mt-10 h-32 w-32 rounded-full bg-sky-100/60 blur-3xl transition-all group-hover:bg-sky-100/80 dark:bg-sky-500/10" />
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-500 text-white shadow-sm transition-all duration-300 group-hover:scale-105">
          <Bus className="h-6 w-6" />
        </div>
        <div className="relative flex-1 text-left">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Rozkład Jazdy MZK</h3>
          <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-300">Sprawdź odjazdy na żywo</p>
        </div>
        <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-500/10 transition-colors group-hover:bg-sky-500/15 dark:bg-sky-400/10">
          <ChevronRight className="h-4 w-4 text-sky-600 transition-all group-hover:translate-x-0.5 dark:text-sky-300" />
        </div>
      </button>

      <NewsletterSection />

      {/* Polecane publikacje */}
      <div className="rounded-[1.75rem] border border-slate-200 bg-white p-4 shadow-[0_20px_40px_-30px_rgba(15,23,42,0.25)] sm:p-5 dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.82),rgba(2,6,23,0.72))]">
        <div className="relative mb-5">
          <div className="inline-flex items-center gap-3 rounded-full border border-yellow-100 bg-[linear-gradient(90deg,rgba(255,244,185,0.95),rgba(235,248,223,0.9))] px-4 py-2 text-slate-900 shadow-sm dark:border-white/10 dark:bg-[linear-gradient(90deg,rgba(68,54,14,0.72),rgba(24,34,24,0.72))] dark:text-white">
            <Star className="h-4 w-4 fill-current animate-pulse text-amber-500" />
            <h3 className="text-sm font-black uppercase tracking-[0.2em]">Polecane publikacje</h3>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          {!featured
            ? [...Array(5)].map((_, i) => (
                <div key={i} className="h-24 rounded-2xl bg-muted animate-pulse" />
              ))
            : featured.slice(0, 5).map((article, i) => (
                <ArticleCard key={article._id} article={article} index={i} compact />
              ))}
        </div>
      </div>

      {/* Strefa Pamięci Button */}
      <Link to="/nekrolog" className="group -mt-3 block">
        <div className="flex items-center justify-between rounded-2xl border border-amber-100 bg-[linear-gradient(135deg,rgba(255,251,235,0.98),rgba(255,247,237,0.92))] px-4 py-3 shadow-[0_16px_36px_-26px_rgba(245,158,11,0.4)] transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-[0_22px_40px_-26px_rgba(245,158,11,0.48)] dark:border-amber-400/20 dark:bg-[linear-gradient(135deg,rgba(54,38,14,0.76),rgba(20,12,8,0.8))]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,rgba(245,158,11,0.12),rgba(251,191,36,0.3))] text-primary shadow-inner">
              <CandleIcon />
            </div>
            <div className="flex flex-col">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Strefa Pamięci</h3>
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-300">Nekrologi i pożegnania</p>
            </div>
          </div>

          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 transition-colors group-hover:bg-amber-500 group-hover:text-white dark:bg-amber-400/10 dark:text-amber-300">
            <ChevronRight className="h-3.5 w-3.5" />
          </div>
        </div>
      </Link>
    </aside>
  );
}
