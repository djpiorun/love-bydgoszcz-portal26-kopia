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
        <div className="portal-panel rounded-[1.75rem] p-4 sm:p-5">
        <div className="relative mb-5">
          <div className="inline-flex items-center gap-3 rounded-full border border-border bg-background/80 px-4 py-2 text-foreground shadow-sm backdrop-blur">
            <Sparkles className="h-4 w-4 animate-pulse text-primary" />
            <h3 className="text-sm font-black uppercase tracking-[0.2em]">Polecane działy</h3>
          </div>
        </div>
        
        <div className="flex flex-col gap-3">
          <button onClick={() => navigate('/miasto')} className="group flex w-full items-center gap-4 rounded-2xl border border-border bg-background/80 p-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:bg-accent/60 hover:shadow-[var(--portal-shadow-soft)] dark:bg-white/10 dark:bg-[color:var(--bg-surface)] dark:border-white/10 dark:border-[color:var(--border-soft)] dark:text-slate-300 dark:text-[color:var(--text-secondary)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
              <Activity className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <h4 className="inline-block origin-left text-sm font-bold text-foreground transition-transform duration-300 group-hover:scale-105 group-hover:text-primary">Medyczna Bydgoszcz</h4>
              <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">Zdrowie i medycyna</p>
            </div>
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted transition-colors group-hover:bg-primary/10">
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
            </div>
          </button>

          <button onClick={() => navigate('/rozrywka')} className="group flex w-full items-center gap-4 rounded-2xl border border-border bg-background/80 p-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:bg-accent/60 hover:shadow-[var(--portal-shadow-soft)] dark:bg-white/10 dark:bg-[color:var(--bg-surface)] dark:border-white/10 dark:border-[color:var(--border-soft)] dark:text-slate-300 dark:text-[color:var(--text-secondary)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
              <Music className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <h4 className="inline-block origin-left text-sm font-bold text-foreground transition-transform duration-300 group-hover:scale-105 group-hover:text-primary">Klubowa Bydgoszcz</h4>
              <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">Życie nocne i imprezy</p>
            </div>
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted transition-colors group-hover:bg-primary/10">
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
            </div>
          </button>

          <button onClick={() => navigate('/gastronomia')} className="group flex w-full items-center gap-4 rounded-2xl border border-border bg-background/80 p-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:bg-accent/60 hover:shadow-[var(--portal-shadow-soft)] dark:bg-white/10 dark:bg-[color:var(--bg-surface)] dark:border-white/10 dark:border-[color:var(--border-soft)] dark:text-slate-300 dark:text-[color:var(--text-secondary)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <h4 className="inline-block origin-left text-sm font-bold text-foreground transition-transform duration-300 group-hover:scale-105 group-hover:text-primary">Kuchnia Bydgoska</h4>
              <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">Lokalne smaki</p>
            </div>
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted transition-colors group-hover:bg-primary/10">
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
            </div>
          </button>
        </div>
      </div>

      <PatronageSlider />

      {/* Rozkład Jazdy MZK Button */}
      <button 
        onClick={() => navigate('/rozklad-jazdy')} 
        className="group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-border bg-card/85 p-4 shadow-[var(--portal-shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 dark:bg-white/8 dark:bg-[color:var(--bg-section)]"
      >
        <div className="absolute right-0 top-0 -mr-10 -mt-10 h-32 w-32 rounded-full bg-primary/10 blur-3xl transition-all group-hover:bg-primary/15"></div>
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-all duration-300 group-hover:scale-105">
          <Bus className="h-6 w-6" />
        </div>
        <div className="relative flex-1 text-left">
          <h3 className="text-base font-bold text-foreground">Rozkład Jazdy MZK</h3>
          <p className="mt-0.5 text-xs font-medium text-muted-foreground">Sprawdź odjazdy na żywo</p>
        </div>
        <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted transition-colors group-hover:bg-primary/10">
          <ChevronRight className="h-4 w-4 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
        </div>
      </button>

      <NewsletterSection />

      {/* Polecane publikacje */}
      <div className="portal-panel rounded-[1.75rem] p-4 sm:p-5">
        <div className="relative mb-5">
          <div className="inline-flex items-center gap-3 rounded-full border border-border bg-background/80 px-4 py-2 text-foreground shadow-sm backdrop-blur">
            <Star className="h-4 w-4 fill-current animate-pulse text-primary" />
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
        <div className="flex items-center justify-between rounded-2xl border border-border bg-card/85 px-4 py-3 shadow-[var(--portal-shadow-soft)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md dark:bg-white/10 dark:bg-[color:var(--bg-surface)] dark:border-white/10 dark:border-[color:var(--border-soft)] dark:text-slate-300 dark:text-[color:var(--text-secondary)]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,rgba(245,158,11,0.12),rgba(251,191,36,0.3))] text-primary shadow-inner">
              <CandleIcon />
            </div>
            <div className="flex flex-col">
              <h3 className="text-sm font-bold text-foreground">Strefa Pamięci</h3>
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Nekrologi i pożegnania</p>
            </div>
          </div>

          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <ChevronRight className="h-3.5 w-3.5" />
          </div>
        </div>
      </Link>
    </aside>
  );
}