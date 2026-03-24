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
  const sectionTitleClassName =
    "inline-flex items-center gap-3 rounded-full border border-[#eff3f7] bg-[linear-gradient(90deg,rgba(255,245,194,0.88),rgba(239,248,243,0.94))] px-9 py-4 text-slate-900 shadow-[0_14px_34px_-26px_rgba(148,163,184,0.45)] dark:border-white/10 dark:bg-[linear-gradient(90deg,rgba(68,54,14,0.72),rgba(24,34,24,0.72))] dark:text-white";
  const sidebarButtonClassName =
    "group flex w-full items-center gap-5 rounded-[2rem] border border-[#dbe5f1] bg-white px-5 py-6 shadow-[0_14px_32px_-24px_rgba(148,163,184,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-24px_rgba(148,163,184,0.58)] dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.82),rgba(2,6,23,0.72))]";
  const sidebarArrowClassName =
    "flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition-colors group-hover:bg-slate-100 dark:bg-white/8 dark:text-slate-300 dark:hover:bg-white/12";

  return (
    <aside className="flex flex-col space-y-6">
      <WeatherWidget />

      <SidebarAd placement="sidebar_square" label="Reklama partnera" />
      
      <SocialWidget />
      
      {/* Polecane działy */}
      <div className="p-0">
        <div className="relative mb-5">
          <div className={sectionTitleClassName}>
            <Sparkles className="h-5 w-5 text-[#ffb84d]" />
            <h3 className="text-[1.05rem] font-black uppercase tracking-[0.18em]">Polecane działy</h3>
          </div>
        </div>
        
        <div className="flex flex-col gap-3">
          <button onClick={() => navigate('/miasto')} className={sidebarButtonClassName}>
            <div className="flex h-[4.25rem] w-[4.25rem] items-center justify-center rounded-full bg-[#eaf2ff] text-[#3478f6] transition-all duration-300 group-hover:scale-105 dark:bg-blue-400/12 dark:text-blue-300">
              <Activity className="h-7 w-7" />
            </div>
            <div className="flex-1 text-left">
              <h4 className="text-[1.15rem] font-black tracking-[-0.03em] text-slate-900 dark:text-white">Medyczna Bydgoszcz</h4>
              <p className="mt-1 text-[0.95rem] font-semibold text-[#64748b] dark:text-slate-300">Zdrowie i medycyna</p>
            </div>
            <div className={sidebarArrowClassName}>
              <ChevronRight className="h-5 w-5 transition-all group-hover:translate-x-0.5" />
            </div>
          </button>

          <button onClick={() => navigate('/rozrywka')} className={sidebarButtonClassName}>
            <div className="flex h-[4.25rem] w-[4.25rem] items-center justify-center rounded-full bg-[#f4ebff] text-[#a447ff] transition-all duration-300 group-hover:scale-105 dark:bg-fuchsia-400/12 dark:text-fuchsia-300">
              <Music className="h-7 w-7" />
            </div>
            <div className="flex-1 text-left">
              <h4 className="text-[1.15rem] font-black tracking-[-0.03em] text-slate-900 dark:text-white">Klubowa Bydgoszcz</h4>
              <p className="mt-1 text-[0.95rem] font-semibold text-[#64748b] dark:text-slate-300">Życie nocne i imprezy</p>
            </div>
            <div className={sidebarArrowClassName}>
              <ChevronRight className="h-5 w-5 transition-all group-hover:translate-x-0.5" />
            </div>
          </button>

          <button onClick={() => navigate('/gastronomia')} className={sidebarButtonClassName}>
            <div className="flex h-[4.25rem] w-[4.25rem] items-center justify-center rounded-full bg-[#fff3e8] text-[#f97316] transition-all duration-300 group-hover:scale-105 dark:bg-orange-400/12 dark:text-orange-300">
              <UtensilsCrossed className="h-7 w-7" />
            </div>
            <div className="flex-1 text-left">
              <h4 className="text-[1.15rem] font-black tracking-[-0.03em] text-slate-900 dark:text-white">Kuchnia Bydgoska</h4>
              <p className="mt-1 text-[0.95rem] font-semibold text-[#64748b] dark:text-slate-300">Lokalne smaki</p>
            </div>
            <div className={sidebarArrowClassName}>
              <ChevronRight className="h-5 w-5 transition-all group-hover:translate-x-0.5" />
            </div>
          </button>
        </div>
      </div>

      <PatronageSlider />

      {/* Rozkład Jazdy MZK Button */}
      <button 
        onClick={() => navigate('/rozklad-jazdy')} 
        className={sidebarButtonClassName}
      >
        <div className="flex h-[4.25rem] w-[4.25rem] shrink-0 items-center justify-center rounded-full bg-[#3478f6] text-white shadow-[0_16px_28px_-18px_rgba(52,120,246,0.55)] transition-all duration-300 group-hover:scale-105">
          <Bus className="h-7 w-7" />
        </div>
        <div className="flex-1 text-left">
          <h3 className="text-[1.15rem] font-black tracking-[-0.03em] text-slate-900 dark:text-white">Rozkład Jazdy MZK</h3>
          <p className="mt-1 text-[0.95rem] font-semibold text-[#64748b] dark:text-slate-300">Sprawdź odjazdy na żywo</p>
        </div>
        <div className={sidebarArrowClassName}>
          <ChevronRight className="h-5 w-5 transition-all group-hover:translate-x-0.5" />
        </div>
      </button>

      <NewsletterSection />

      {/* Polecane publikacje */}
      <div className="p-0">
        <div className="relative mb-5">
          <div className={sectionTitleClassName}>
            <Star className="h-5 w-5 fill-current text-[#ffb84d]" />
            <h3 className="text-[1.05rem] font-black uppercase tracking-[0.18em]">Polecane publikacje</h3>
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
