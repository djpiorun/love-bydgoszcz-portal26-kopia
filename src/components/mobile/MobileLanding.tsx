import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link, useNavigate } from "react-router";
import {
  Bell, Zap, MapPin, ChevronRight, PlaySquare, TramFront,
  CloudSun, Heart, Users, Building2, Music, Palette, Briefcase,
  UtensilsCrossed, HeartPulse, Newspaper, Search, Flame,
  ArrowRight, Clock, Star, User
} from "lucide-react";
import { useState, useEffect } from "react";
import { fetchBydgoszczWeather, toWeatherSummary } from "@/lib/weather";
import type { WeatherSummary } from "@/lib/weather";

const CATEGORY_CONFIG = [
  { slug: "miasto", label: "Miasto", icon: Building2, color: "bg-blue-500", light: "bg-blue-50 text-blue-700" },
  { slug: "rozrywka", label: "Rozrywka", icon: Music, color: "bg-purple-500", light: "bg-purple-50 text-purple-700" },
  { slug: "kultura", label: "Kultura", icon: Palette, color: "bg-amber-500", light: "bg-amber-50 text-amber-700" },
  { slug: "biznes", label: "Biznes", icon: Briefcase, color: "bg-emerald-500", light: "bg-emerald-50 text-emerald-700" },
  { slug: "gastronomia", label: "Gastro", icon: UtensilsCrossed, color: "bg-orange-500", light: "bg-orange-50 text-orange-700" },
  { slug: "bydgoszczanie", label: "Ludzie", icon: Users, color: "bg-rose-500", light: "bg-rose-50 text-rose-700" },
  { slug: "medyczna", label: "Medycyna", icon: HeartPulse, color: "bg-teal-500", light: "bg-teal-50 text-teal-700" },
  { slug: "nekrolog", label: "Pamięć", icon: Flame, color: "bg-slate-600", light: "bg-slate-100 text-slate-700" },
];

const CATEGORY_COLORS: Record<string, string> = {
  miasto: "bg-blue-500",
  rozrywka: "bg-purple-500",
  kultura: "bg-amber-500",
  biznes: "bg-emerald-500",
  gastronomia: "bg-orange-500",
  bydgoszczanie: "bg-rose-500",
  medyczna: "bg-teal-500",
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

function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Przed chwilą";
  if (minutes < 60) return `${minutes} min temu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} godz. temu`;
  return new Date(ts).toLocaleDateString("pl-PL", { day: "numeric", month: "short" });
}

function MobileWeatherBadge() {
  const [weather, setWeather] = useState<WeatherSummary | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBydgoszczWeather()
      .then((data) => {
        if (data) setWeather(toWeatherSummary(data));
      })
      .catch(() => {});
  }, []);

  if (!weather) return null;

  return (
    <button
      onClick={() => navigate("/pogoda")}
      className="flex items-center gap-1.5 rounded-2xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200/60 dark:border-sky-500/20 px-3 py-1.5 text-xs font-bold text-sky-700 dark:text-sky-300 transition-all active:scale-95"
    >
      <CloudSun className="h-3.5 w-3.5" />
      <span>{weather.temp}°C</span>
    </button>
  );
}

function MobileHeroArticle({ article }: { article: any }) {
  const navigate = useNavigate();
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      onClick={() => navigate(`/${article.slug || article._id}`)}
      className="relative overflow-hidden rounded-[1.75rem] cursor-pointer active:scale-[0.98] transition-transform"
      style={{ height: 260 }}
    >
      {article.imageUrl ? (
        <img src={article.imageUrl} alt={article.title} className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-primary/40" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className={`text-[10px] font-black px-2.5 py-1 rounded-full text-white uppercase tracking-wider ${CATEGORY_COLORS[article.category] || "bg-primary"}`}>
            {CATEGORY_LABELS[article.category] || article.category}
          </span>
          <span className="text-[10px] text-white/70 font-medium">{timeAgo(article.publishedAt)}</span>
        </div>
        <h2 className="text-white font-black text-xl leading-tight line-clamp-3">{article.title}</h2>
        <p className="text-white/70 text-xs mt-1.5 line-clamp-2">{article.excerpt}</p>
      </div>
    </motion.div>
  );
}

function MobileArticleCard({ article, index = 0 }: { article: any; index?: number }) {
  const navigate = useNavigate();
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      onClick={() => navigate(`/${article.slug || article._id}`)}
      className="flex gap-3 p-3 rounded-2xl bg-card border border-border/60 shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
    >
      {article.imageUrl && (
        <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
          <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <span className={`text-[9px] font-black px-2 py-0.5 rounded-full text-white uppercase tracking-wider ${CATEGORY_COLORS[article.category] || "bg-primary"}`}>
              {CATEGORY_LABELS[article.category] || article.category}
            </span>
          </div>
          <h3 className="text-sm font-bold text-foreground leading-snug line-clamp-2">{article.title}</h3>
        </div>
        <div className="flex items-center gap-1.5 mt-1.5">
          <Clock className="w-3 h-3 text-muted-foreground" />
          <span className="text-[10px] text-muted-foreground font-medium">{timeAgo(article.publishedAt)}</span>
        </div>
      </div>
    </motion.div>
  );
}

function MobileUpdateCard({ update }: { update: any }) {
  const catColors: Record<string, string> = {
    miasto: "bg-blue-100 text-blue-700",
    rozrywka: "bg-pink-100 text-pink-700",
    kultura: "bg-purple-100 text-purple-700",
    biznes: "bg-green-100 text-green-700",
    gastronomia: "bg-orange-100 text-orange-700",
    bydgoszczanie: "bg-cyan-100 text-cyan-700",
    medyczna: "bg-teal-100 text-teal-700",
  };
  const catLabels: Record<string, string> = {
    miasto: "Miasto", rozrywka: "Rozrywka", kultura: "Kultura",
    biznes: "Biznes", gastronomia: "Gastro", bydgoszczanie: "Ludzie", medyczna: "Medycyna",
  };
  const time = new Date(update.publishedAt).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="flex gap-3 p-3 rounded-2xl bg-card border border-border/60">
      <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5">
        <div className="w-2 h-2 rounded-full bg-amber-500 mt-1" />
        <div className="w-px flex-1 bg-border/60" />
      </div>
      <div className="flex-1 min-w-0 pb-1">
        <div className="flex items-center gap-1.5 mb-1 flex-wrap">
          <span className="text-[10px] font-black text-amber-500">{time}</span>
          {update.category && (
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${catColors[update.category] || "bg-slate-100 text-slate-600"}`}>
              {catLabels[update.category] || update.category}
            </span>
          )}
        </div>
        <p className="text-sm font-bold text-foreground leading-snug line-clamp-2">{update.title}</p>
        {update.location && (
          <p className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
            <MapPin className="w-2.5 h-2.5 shrink-0" /> {update.location}
          </p>
        )}
      </div>
    </div>
  );
}

function SectionHeader({ title, href, icon: Icon }: { title: string; href: string; icon?: any }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="w-4 h-4 text-primary" />}
        <h2 className="text-base font-black text-foreground">{title}</h2>
      </div>
      <Link to={href} className="flex items-center gap-1 text-xs font-bold text-primary">
        Więcej <ChevronRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}

export default function MobileLanding() {
  const navigate = useNavigate();
  const articles = useQuery(api.articles.list, { limit: 8 });
  const updates = useQuery(api.updates.list, {});

  const heroArticle = articles?.[0];
  const feedArticles = articles?.slice(1, 6) ?? [];
  const latestUpdates = updates?.slice(0, 4) ?? [];

  return (
    <div className="min-h-screen bg-background pb-28">
      {/* App Header */}
      <div className="sticky top-0 z-[130] px-4 pt-3 pb-2 bg-background/95 backdrop-blur-xl border-b border-border/40">
        <div className="flex items-center justify-between">
          <button onClick={() => navigate("/")} className="flex items-center gap-2.5">
            <img src="/assets/logo-lovebydgoszcz.png" alt="Love Bydgoszcz" className="h-8 w-auto object-contain" />
            <div>
              <p className="text-sm font-black text-foreground leading-none">Love Bydgoszcz</p>
              <p className="text-[10px] text-muted-foreground leading-none mt-0.5">Portal miejski</p>
            </div>
          </button>
          <div className="flex items-center gap-2">
            <MobileWeatherBadge />
            <button
              onClick={() => navigate("/szukaj")}
              className="flex h-9 w-9 items-center justify-center rounded-2xl bg-muted text-foreground"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-6">
        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-4 px-4">
          {CATEGORY_CONFIG.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.slug}
                to={`/${cat.slug}`}
                className="flex shrink-0 items-center gap-1.5 rounded-2xl border border-border/60 bg-card px-3 py-2 text-xs font-bold text-foreground transition-all active:scale-95"
              >
                <span className={`flex h-5 w-5 items-center justify-center rounded-full ${cat.color}`}>
                  <Icon className="h-3 w-3 text-white" />
                </span>
                {cat.label}
              </Link>
            );
          })}
        </div>

        {/* Hero Article */}
        {heroArticle ? (
          <section>
            <SectionHeader title="Najważniejsze" href="/miasto" icon={Newspaper} />
            <MobileHeroArticle article={heroArticle} />
          </section>
        ) : (
          <div className="h-64 rounded-[1.75rem] bg-muted animate-pulse" />
        )}

        {/* Live Updates */}
        <section>
          <SectionHeader title="Na żywo" href="/aktualizacje" icon={Zap} />
          {latestUpdates.length === 0 ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {latestUpdates.map((upd) => (
                <MobileUpdateCard key={upd._id} update={upd} />
              ))}
            </div>
          )}
        </section>

        {/* News Feed */}
        <section>
          <SectionHeader title="Wiadomości" href="/miasto" icon={Newspaper} />
          {feedArticles.length === 0 ? (
            <div className="space-y-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {feedArticles.map((article, i) => (
                <MobileArticleCard key={article._id} article={article} index={i} />
              ))}
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section>
          <h2 className="text-base font-black text-foreground mb-3">Szybki dostęp</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => navigate("/rozklad-jazdy")}
              className="flex items-center gap-3 rounded-2xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200/60 dark:border-blue-500/20 p-4 text-left active:scale-95 transition-transform"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 shrink-0">
                <TramFront className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-black text-foreground">Transport</p>
                <p className="text-[10px] text-muted-foreground">Rozkład jazdy</p>
              </div>
            </button>
            <button
              onClick={() => navigate("/pogoda")}
              className="flex items-center gap-3 rounded-2xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200/60 dark:border-sky-500/20 p-4 text-left active:scale-95 transition-transform"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500 shrink-0">
                <CloudSun className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-black text-foreground">Pogoda</p>
                <p className="text-[10px] text-muted-foreground">Bydgoszcz</p>
              </div>
            </button>
            <button
              onClick={() => navigate("/nekrolog")}
              className="flex items-center gap-3 rounded-2xl bg-slate-50 dark:bg-slate-500/10 border border-slate-200/60 dark:border-slate-500/20 p-4 text-left active:scale-95 transition-transform"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-600 shrink-0">
                <Flame className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-black text-foreground">Pamięć</p>
                <p className="text-[10px] text-muted-foreground">Strefa Pamięci</p>
              </div>
            </button>
            <button
              onClick={() => navigate("/rolka")}
              className="flex items-center gap-3 rounded-2xl bg-purple-50 dark:bg-purple-500/10 border border-purple-200/60 dark:border-purple-500/20 p-4 text-left active:scale-95 transition-transform"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 shrink-0">
                <PlaySquare className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-black text-foreground">Rolki</p>
                <p className="text-[10px] text-muted-foreground">Wideo</p>
              </div>
            </button>
          </div>
        </section>

        {/* Authors */}
        <section>
          <SectionHeader title="Autorzy" href="/autor" icon={Users} />
          <button
            onClick={() => navigate("/autor")}
            className="w-full flex items-center justify-between rounded-2xl bg-card border border-border/60 p-4 active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="text-sm font-black text-foreground">Poznaj nasz zespół</p>
                <p className="text-xs text-muted-foreground">Redaktorzy i autorzy</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </button>
        </section>
      </div>
    </div>
  );
}
