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
      <div className="rounded-[1.75rem] border border-rose-100/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(255,248,250,0.92))] p-4 shadow-[0_24px_50px_-35px_rgba(236,72,153,0.35)] sm:p-5 dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(30,18,40,0.72),rgba(12,8,24,0.78))]">
        <div className="relative mb-5">
          <div className="inline-flex items-center gap-3 rounded-full border border-rose-200/70 bg-white/90 px-4 py-2 text-slate-900 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/8 dark:text-white">
            <Sparkles className="h-4 w-4 animate-pulse text-rose-500" />
            <h3 className="text-sm font-black uppercase tracking-[0.2em]">Polecane działy</h3>
          </div>
        </div>
        
        <div className="flex flex-col gap-3">
          <button onClick={() => navigate('/miasto')} className="group flex w-full items-center gap-4 rounded-2xl border border-teal-100 bg-[linear-gradient(135deg,rgba(240,253,250,0.96),rgba(236,254,255,0.94))] p-3 shadow-[0_16px_35px_-28px_rgba(13,148,136,0.55)] transition-all duration-300 hover:-translate-y-1 hover:border-teal-300 hover:shadow-[0_24px_40px_-28px_rgba(13,148,136,0.62)] dark:border-teal-400/20 dark:bg-[linear-gradient(135deg,rgba(7,38,36,0.86),rgba(6,24,30,0.84))]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/12 text-teal-600 transition-all duration-300 group-hover:scale-110 group-hover:bg-teal-500 group-hover:text-white dark:bg-teal-400/16 dark:text-teal-300">
              <Activity className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <h4 className="inline-block origin-left text-sm font-bold text-slate-900 transition-transform duration-300 group-hover:scale-105 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-200">Medyczna Bydgoszcz</h4>
              <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-300">Zdrowie i medycyna</p>
            </div>
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-500/10 transition-colors group-hover:bg-teal-500/15 dark:bg-teal-400/10">
              <ChevronRight className="h-3.5 w-3.5 text-teal-600 transition-all group-hover:translate-x-0.5 dark:text-teal-300" />
            </div>
          </button>

          <button onClick={() => navigate('/rozrywka')} className="group flex w-full items-center gap-4 rounded-2xl border border-fuchsia-100 bg-[linear-gradient(135deg,rgba(253,244,255,0.96),rgba(255,241,242,0.94))] p-3 shadow-[0_16px_35px_-28px_rgba(217,70,239,0.55)] transition-all duration-300 hover:-translate-y-1 hover:border-fuchsia-300 hover:shadow-[0_24px_40px_-28px_rgba(217,70,239,0.62)] dark:border-fuchsia-400/20 dark:bg-[linear-gradient(135deg,rgba(56,20,68,0.84),rgba(24,10,30,0.82))]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-fuchsia-500/12 text-fuchsia-600 transition-all duration-300 group-hover:scale-110 group-hover:bg-fuchsia-500 group-hover:text-white dark:bg-fuchsia-400/16 dark:text-fuchsia-300">
              <Music className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <h4 className="inline-block origin-left text-sm font-bold text-slate-900 transition-transform duration-300 group-hover:scale-105 group-hover:text-fuchsia-700 dark:text-white dark:group-hover:text-fuchsia-200">Klubowa Bydgoszcz</h4>
              <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-300">Życie nocne i imprezy</p>
            </div>
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-fuchsia-500/10 transition-colors group-hover:bg-fuchsia-500/15 dark:bg-fuchsia-400/10">
              <ChevronRight className="h-3.5 w-3.5 text-fuchsia-600 transition-all group-hover:translate-x-0.5 dark:text-fuchsia-300" />
            </div>
          </button>

          <button onClick={() => navigate('/gastronomia')} className="group flex w-full items-center gap-4 rounded-2xl border border-orange-100 bg-[linear-gradient(135deg,rgba(255,247,237,0.98),rgba(255,237,213,0.94))] p-3 shadow-[0_16px_35px_-28px_rgba(234,88,12,0.45)] transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-[0_24px_40px_-28px_rgba(234,88,12,0.55)] dark:border-orange-400/20 dark:bg-[linear-gradient(135deg,rgba(68,30,10,0.82),rgba(28,12,8,0.82))]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/12 text-orange-600 transition-all duration-300 group-hover:scale-110 group-hover:bg-orange-500 group-hover:text-white dark:bg-orange-400/16 dark:text-orange-300">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <h4 className="inline-block origin-left text-sm font-bold text-slate-900 transition-transform duration-300 group-hover:scale-105 group-hover:text-orange-700 dark:text-white dark:group-hover:text-orange-200">Kuchnia Bydgoska</h4>
              <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-300">Lokalne smaki</p>
            </div>
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-500/10 transition-colors group-hover:bg-orange-500/15 dark:bg-orange-400/10">
              <ChevronRight className="h-3.5 w-3.5 text-orange-600 transition-all group-hover:translate-x-0.5 dark:text-orange-300" />
            </div>
          </button>
        </div>
      </div>

      <PatronageSlider />

      {/* Rozkład Jazdy MZK Button */}
      <button 
        onClick={() => navigate('/rozklad-jazdy')} 
        className="group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-sky-100 bg-[linear-gradient(135deg,rgba(239,246,255,0.98),rgba(224,242,254,0.94))] p-4 shadow-[0_18px_40px_-28px_rgba(14,165,233,0.5)] transition-all duration-300 hover:-translate-y-1 hover:border-sky-300 hover:shadow-[0_26px_44px_-28px_rgba(14,165,233,0.58)] dark:border-sky-400/20 dark:bg-[linear-gradient(135deg,rgba(10,34,64,0.82),rgba(6,18,30,0.82))]"
      >
        <div className="absolute right-0 top-0 -mr-10 -mt-10 h-32 w-32 rounded-full bg-sky-400/18 blur-3xl transition-all group-hover:bg-sky-400/22" />
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-white shadow-sm transition-all duration-300 group-hover:scale-105">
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
      <div className="rounded-[1.75rem] border border-amber-100/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,251,235,0.9))] p-4 shadow-[0_24px_50px_-35px_rgba(245,158,11,0.3)] sm:p-5 dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(44,30,10,0.58),rgba(15,10,8,0.72))]">
        <div className="relative mb-5">
          <div className="inline-flex items-center gap-3 rounded-full border border-amber-200/70 bg-white/90 px-4 py-2 text-slate-900 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/8 dark:text-white">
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
