import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link, useNavigate } from "react-router";
import {
  CalendarDays,
  ChevronRight,
  Clock,
  CloudSun,
  Flame,
  HeartPulse,
  MapPin,
  Music,
  Newspaper,
  Palette,
  PlayCircle,
  TramFront,
  Users,
  Building2,
  TrendingUp,
  Star,
  Zap,
  Heart,
  Play,
  BookOpen,
  Eye,
  ArrowRight,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchBydgoszczWeather, toWeatherSummary } from "@/lib/weather";
import type { WeatherSummary } from "@/lib/weather";
import { fetchHomepageFeed, buildDirectoryHref, buildDirectoryListingHref, getPortalReturnUrl, type HomepageFeedPlace, type HomepageFeedEvent } from "@/lib/homepage-feed";
import StoryViewer from "@/components/StoryViewer";

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { key: "all",           label: "Dla Ciebie",   dot: "bg-primary",      icon: Star,        href: null,              from: "#6366f1", to: "#8b5cf6" },
  { key: "miasto",        label: "Miasto",        dot: "bg-blue-500",     icon: Building2,   href: "/miasto",         from: "#2563eb", to: "#0891b2" },
  { key: "rozrywka",      label: "Rozrywka",      dot: "bg-rose-500",     icon: Music,       href: "/rozrywka",       from: "#e11d48", to: "#db2777" },
  { key: "kultura",       label: "Kultura",       dot: "bg-amber-500",    icon: Palette,     href: "/kultura",        from: "#d97706", to: "#ea580c" },
  { key: "medyczna",      label: "Medycyna",      dot: "bg-teal-500",     icon: HeartPulse,  href: "/medyczna",       from: "#0d9488", to: "#0891b2" },
  { key: "bydgoszczanie", label: "Bydgoszczanie", dot: "bg-violet-500",   icon: Users,       href: "/bydgoszczanie",  from: "#7c3aed", to: "#9333ea" },
  { key: "biznes",        label: "Biznes",        dot: "bg-emerald-500",  icon: TrendingUp,  href: "/biznes",         from: "#059669", to: "#0d9488" },
  { key: "gastronomia",   label: "Gastro",        dot: "bg-orange-500",   icon: Flame,       href: "/gastronomia",    from: "#ea580c", to: "#dc2626" },
] as const;

type CategoryKey = (typeof CATEGORIES)[number]["key"];

const CAT_LABEL: Record<string, string> = {
  miasto: "Miasto", rozrywka: "Rozrywka", kultura: "Kultura",
  biznes: "Biznes", gastronomia: "Gastro", bydgoszczanie: "Bydgoszczanie",
  medyczna: "Medycyna",
};

const CAT_COLOR: Record<string, string> = {
  miasto: "bg-blue-500", rozrywka: "bg-rose-500", kultura: "bg-amber-500",
  biznes: "bg-emerald-500", gastronomia: "bg-orange-500",
  bydgoszczanie: "bg-violet-500", medyczna: "bg-teal-500",
};

const CAT_FROM: Record<string, string> = {
  miasto: "#2563eb", rozrywka: "#e11d48", kultura: "#d97706",
  biznes: "#059669", gastronomia: "#ea580c", bydgoszczanie: "#7c3aed", medyczna: "#0d9488",
};
const CAT_TO: Record<string, string> = {
  miasto: "#0891b2", rozrywka: "#db2777", kultura: "#ea580c",
  biznes: "#0d9488", gastronomia: "#dc2626", bydgoszczanie: "#9333ea", medyczna: "#0891b2",
};

const CAT_GRADIENT_TOP: Record<string, string> = {
  miasto: "from-blue-900/85 via-blue-900/40 to-transparent",
  rozrywka: "from-rose-900/85 via-rose-900/40 to-transparent",
  kultura: "from-amber-900/85 via-amber-900/40 to-transparent",
  biznes: "from-emerald-900/85 via-emerald-900/40 to-transparent",
  gastronomia: "from-orange-900/85 via-orange-900/40 to-transparent",
  bydgoszczanie: "from-violet-900/85 via-violet-900/40 to-transparent",
  medyczna: "from-teal-900/85 via-teal-900/40 to-transparent",
};

const CAT_GRADIENT: Record<string, string> = {
  miasto: "from-blue-900/0 via-blue-900/60 to-blue-900/95",
  rozrywka: "from-rose-900/0 via-rose-900/60 to-rose-900/95",
  kultura: "from-amber-900/0 via-amber-900/60 to-amber-900/95",
  biznes: "from-emerald-900/0 via-emerald-900/60 to-emerald-900/95",
  gastronomia: "from-orange-900/0 via-orange-900/60 to-orange-900/95",
  bydgoszczanie: "from-violet-900/0 via-violet-900/60 to-violet-900/95",
  medyczna: "from-teal-900/0 via-teal-900/60 to-teal-900/95",
};

const FEATURED_CATEGORIES = ["miasto", "rozrywka", "kultura", "biznes", "gastronomia", "bydgoszczanie"] as const;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function articleHref(a: { slug?: string; _id: string }) {
  return `/${a.slug || a._id}`;
}

function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Przed chwilą";
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} godz.`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} dni`;
  return new Date(ts).toLocaleDateString("pl-PL", { day: "numeric", month: "short" });
}

function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
}

function formatEventDate(ts: number) {
  return new Date(ts).toLocaleDateString("pl-PL", { day: "numeric", month: "short" });
}

function getDaysUntil(ts: number) {
  const diff = ts - Date.now();
  const days = Math.ceil(diff / 86400000);
  if (days === 0) return "Dziś";
  if (days === 1) return "Jutro";
  if (days <= 7) return `Za ${days} dni`;
  return null;
}

function getPlaceCategoryTone(category?: string) {
  const tones: Record<string, { color: string; emoji: string }> = {
    Kultura: { color: "from-purple-500 to-violet-600", emoji: "🎭" },
    Muzea: { color: "from-indigo-500 to-blue-600", emoji: "🏛️" },
    Gastronomia: { color: "from-orange-500 to-amber-600", emoji: "🍽️" },
    Rozrywka: { color: "from-pink-500 to-rose-600", emoji: "🎬" },
    Sport: { color: "from-green-500 to-emerald-600", emoji: "💪" },
    Edukacja: { color: "from-blue-500 to-cyan-600", emoji: "📚" },
    Kawiarnie: { color: "from-amber-500 to-yellow-600", emoji: "☕" },
    Parki: { color: "from-teal-500 to-green-600", emoji: "🌿" },
  };
  return tones[category || ""] ?? { color: "from-slate-500 to-slate-700", emoji: "📍" };
}

// ─── Mobile Stories Section ───────────────────────────────────────────────────

function MobileStoriesSection() {
  const stories = useQuery(api.stories.getActive);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);

  if (!stories || stories.length === 0) return null;

  return (
    <>
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-500/15">
              <Play className="h-3 w-3 text-rose-500 fill-rose-500 ml-0.5" />
            </div>
            <span className="text-[13px] font-black text-foreground">Relacje i Stories</span>
          </div>
          <span className="text-[10px] font-semibold text-foreground/35 italic">{stories.length} aktywnych</span>
        </div>
        <div className="flex gap-3.5 overflow-x-auto pb-1 scrollbar-hide -mx-4 px-4">
          {stories.map((story, index) => (
            <motion.button
              key={story._id}
              type="button"
              initial={{ opacity: 0, scale: 0.82 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: index * 0.055, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setActiveStoryIndex(index)}
              className="flex flex-col items-center gap-1.5 shrink-0 group active:scale-95 transition-transform duration-150"
            >
              {/* Circle with gradient ring */}
              <div className="relative h-[4.5rem] w-[4.5rem]">
                <div className="absolute inset-0 rounded-full p-[2.5px]" style={{ background: "linear-gradient(135deg, #f43f5e, #a855f7, #f59e0b)" }}>
                  <div className="h-full w-full rounded-full border-[2.5px] border-background overflow-hidden bg-muted">
                    <img
                      src={story.coverImage}
                      alt={story.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-active:scale-105"
                    />
                  </div>
                </div>
                {/* Live dot */}
                <div className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full border-2 border-background bg-rose-500 shadow-sm" />
              </div>
              <p className="w-[4.5rem] truncate text-center text-[9.5px] font-bold text-foreground/70">
                {story.author}
              </p>
            </motion.button>
          ))}
        </div>
      </section>

      {activeStoryIndex !== null && (
        <StoryViewer
          stories={stories}
          initialStoryIndex={activeStoryIndex}
          onClose={() => setActiveStoryIndex(null)}
        />
      )}
    </>
  );
}

// ─── Category Explorer ────────────────────────────────────────────────────────

function CategoryExplorer({ articles }: { articles: any[] }) {
  const nav = useNavigate();
  const cats = CATEGORIES.filter(c => c.key !== "all");

  return (
    <section className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-[0.6rem]" style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}>
            <Newspaper className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="text-[14px] font-black text-foreground">Kategorie</span>
        </div>
        <span className="text-[10px] font-semibold text-foreground/35 italic">Odkryj tematy →</span>
      </div>

      {/* 2-column grid of category cards */}
      <div className="grid grid-cols-2 gap-2.5">
        {cats.map((cat, i) => {
          const Icon = cat.icon;
          const catArticle = articles.find(a => a.category === cat.key);
          const img = catArticle?.imageUrl;
          return (
            <motion.button
              key={cat.key}
              type="button"
              initial={{ opacity: 0, y: 14, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              whileTap={{ scale: 0.95 }}
              onClick={() => nav(cat.href!)}
              className="relative overflow-hidden rounded-[1.4rem] h-[7.5rem] text-left shadow-[0_8px_24px_-10px_rgba(0,0,0,0.3)] active:scale-[0.96] transition-transform duration-150"
              style={{ background: `linear-gradient(145deg, ${cat.from}, ${cat.to})` }}
            >
              {/* Cover image */}
              {img && (
                <img src={img} alt={cat.label} className="absolute inset-0 h-full w-full object-cover opacity-30" />
              )}
              {/* Shine overlay */}
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.18)_0%,transparent_55%)]" />
              {/* Large icon watermark */}
              <div className="absolute -bottom-3 -right-3 opacity-[0.18]">
                <Icon className="h-16 w-16 text-white" />
              </div>
              {/* Content */}
              <div className="relative z-10 flex h-full flex-col justify-between p-3.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-[0.65rem]" style={{ background: "rgba(255,255,255,0.22)" }}>
                  <Icon className="h-4 w-4 text-white" />
                </div>
                <div>
                  <span className="block text-[13px] font-black text-white leading-tight mb-0.5">{cat.label}</span>
                  <div className="flex items-center gap-0.5 text-[8.5px] font-bold text-white/65 uppercase tracking-wider">
                    Czytaj <ChevronRight className="h-2.5 w-2.5" />
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}

// ─── Most Read Articles ───────────────────────────────────────────────────────

function MostReadSection({ articles }: { articles: any[] }) {
  const nav = useNavigate();
  if (articles.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-[0.6rem]" style={{ background: "linear-gradient(135deg, #f43f5e, #e11d48)" }}>
            <Flame className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="text-[14px] font-black text-foreground">Najczęściej czytane</span>
        </div>
        <span className="text-[10px] font-semibold text-foreground/35 italic">Top artykuły</span>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
        {articles.slice(0, 8).map((article, i) => {
          const img = article.imageUrl || "/logo-love-bydgoszcz.png";
          const catFrom = CAT_FROM[article.category] || "#6366f1";
          const catTo = CAT_TO[article.category] || "#8b5cf6";
          return (
            <motion.button
              key={article._id}
              type="button"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.28, delay: i * 0.055 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => nav(articleHref(article))}
              className="relative w-[10rem] shrink-0 overflow-hidden rounded-[1.5rem] shadow-[0_10px_28px_-12px_rgba(0,0,0,0.35)] active:scale-[0.97] transition-transform duration-150"
            >
              <div className="relative h-[9rem] w-full overflow-hidden">
                <img src={img} alt={article.title} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.05)_0%,rgba(0,0,0,0.15)_35%,rgba(0,0,0,0.88)_100%)]" />
                {/* Rank badge */}
                <div
                  className="absolute left-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-black text-white shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${catFrom}, ${catTo})` }}
                >
                  {i + 1}
                </div>
                {/* Title at bottom */}
                <div className="absolute inset-x-0 bottom-0 p-2.5">
                  <h4 className="line-clamp-2 text-[11.5px] font-black leading-[1.2] tracking-[-0.02em] text-white">
                    {article.title}
                  </h4>
                  <div className="mt-1 flex items-center gap-1 text-[8.5px] text-white/55">
                    <Clock className="h-2 w-2 shrink-0" />
                    <span>{timeAgo(article.publishedAt)}</span>
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}

// ─── Mobile Places Section ────────────────────────────────────────────────────

function MobilePlacesSection() {
  const [places, setPlaces] = useState<HomepageFeedPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [listingHref, setListingHref] = useState<string | null>(null);

  useEffect(() => {
    const portalUrl = getPortalReturnUrl();
    setListingHref(buildDirectoryListingHref("miejsca", portalUrl));
    try {
      fetchHomepageFeed()
        .then(feed => setPlaces(feed.featuredPlaces.slice(0, 6)))
        .catch(() => setPlaces([]))
        .finally(() => setLoading(false));
    } catch {
      setPlaces([]);
      setLoading(false);
    }
  }, []);

  if (!loading && places.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-[0.6rem] bg-primary/10">
            <MapPin className="h-3.5 w-3.5 text-primary" />
          </div>
          <span className="text-[14px] font-black text-foreground">Polecane miejsca</span>
        </div>
        {listingHref && (
          <a
            href={listingHref}
            className="flex items-center gap-1 text-[11px] font-bold text-primary/70 active:scale-95 transition"
          >
            Poznaj miejsca <ChevronRight className="h-3 w-3" />
          </a>
        )}
      </div>

      {loading ? (
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-[11rem] w-[calc(80vw)] shrink-0 rounded-[1.5rem] bg-muted animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
          {places.map((place, i) => {
            const href = buildDirectoryHref("miejsca", place.slug, getPortalReturnUrl());
            const img = place.coverImage || place.imageUrl;
            const tone = getPlaceCategoryTone(place.category);
            const CardTag = href ? "a" : "div";

            return (
              <motion.div
                key={place._id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: i * 0.06 }}
                className="relative h-[11rem] w-[calc(80vw)] max-w-[18rem] shrink-0 overflow-hidden rounded-[1.5rem] shadow-[0_8px_24px_-8px_rgba(0,0,0,0.25)] active:scale-[0.97] transition-transform duration-150"
              >
                <CardTag {...(href ? { href } : {})} className="block h-full w-full">
                  {img ? (
                    <img src={img} alt={place.brandName || place.name} className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-900" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/5" />
                  <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-3 pb-3 text-center">
                    <span className={`mb-1 inline-flex items-center gap-1 rounded-full bg-gradient-to-r ${tone.color} px-2 py-0.5 text-[8.5px] font-bold text-white shadow-sm`}>
                      {tone.emoji} {place.category || "Miejsce"}
                    </span>
                    <h3 className="line-clamp-1 text-[13px] font-black leading-tight text-white drop-shadow-sm">
                      {place.brandName || place.name}
                    </h3>
                    {place.address && (
                      <div className="mt-2 flex items-center gap-1 text-[9px] text-white/55">
                        <MapPin className="h-2 w-2 shrink-0" />
                        <span className="truncate max-w-[11rem]">{place.address}</span>
                      </div>
                    )}
                  </div>
                </CardTag>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}

// ─── Mobile Directory Events Section ─────────────────────────────────────────

function MobileDirectoryEventsSection() {
  const [events, setEvents] = useState<HomepageFeedEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [listingHref, setListingHref] = useState<string | null>(null);

  useEffect(() => {
    const portalUrl = getPortalReturnUrl();
    setListingHref(buildDirectoryListingHref("wydarzenia", portalUrl));
    try {
      fetchHomepageFeed()
        .then(feed => setEvents(feed.featuredEvents.slice(0, 5)))
        .catch(() => setEvents([]))
        .finally(() => setLoading(false));
    } catch {
      setEvents([]);
      setLoading(false);
    }
  }, []);

  if (!loading && events.length === 0) return null;

  function formatEventDateShort(value?: string) {
    if (!value) return "—";
    const d = new Date(value);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("pl-PL", { day: "numeric", month: "short" });
  }

  function formatEventTime(value?: string) {
    if (!value) return null;
    const d = new Date(value);
    if (isNaN(d.getTime())) return null;
    return d.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
  }

  function getDaysRemaining(value?: string) {
    if (!value) return null;
    const today = new Date();
    const eventDate = new Date(value);
    if (isNaN(eventDate.getTime())) return null;
    today.setHours(0, 0, 0, 0);
    eventDate.setHours(0, 0, 0, 0);
    return Math.round((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-[0.6rem] bg-primary/10">
            <CalendarDays className="h-3.5 w-3.5 text-primary" />
          </div>
          <span className="text-[14px] font-black text-foreground">Najbliższe wydarzenia</span>
        </div>
        {listingHref && (
          <a href={listingHref} className="flex items-center gap-1 text-[11px] font-bold text-primary/70 active:scale-95 transition">
            Więcej <ChevronRight className="h-3 w-3" />
          </a>
        )}
      </div>

      {loading ? (
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-[13rem] w-[calc(72vw)] max-w-[15rem] shrink-0 rounded-[1.5rem] bg-muted animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
          {events.map((event, i) => {
            const href = buildDirectoryHref("wydarzenia", event.slug, getPortalReturnUrl());
            const img = event.imageUrl;
            const daysRemaining = getDaysRemaining(event.startDate);
            const isSoon = typeof daysRemaining === "number" && daysRemaining >= 0 && daysRemaining <= 7;
            const CardTag = href ? "a" : "div";
            const monthStr = event.startDate
              ? new Date(event.startDate).toLocaleDateString("pl-PL", { month: "short" }).replace(".", "").toUpperCase()
              : "—";
            const dayStr = event.startDate
              ? new Date(event.startDate).toLocaleDateString("pl-PL", { day: "2-digit" })
              : "--";
            const timeStr = formatEventTime(event.startDate);
            const soonLabel = daysRemaining === 0 ? "Dziś" : daysRemaining === 1 ? "Jutro" : `Za ${daysRemaining} dni`;

            return (
              <motion.div
                key={event._id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: i * 0.06 }}
                className="relative w-[calc(72vw)] max-w-[15rem] shrink-0 overflow-hidden rounded-[1.5rem] border border-border/30 bg-card shadow-[0_8px_24px_-8px_rgba(0,0,0,0.18)] active:scale-[0.97] transition-transform duration-150"
              >
                <CardTag {...(href ? { href } : {})} className="block">
                  <div className="relative h-[8rem] overflow-hidden">
                    {img ? (
                      <img src={img} alt={event.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                        <CalendarDays className="h-10 w-10 text-primary/25" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <div className="absolute left-3 bottom-3 flex flex-col items-center overflow-hidden rounded-[0.7rem] border border-white/20 shadow-md min-w-[2.5rem]">
                      <div className="bg-primary px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.08em] text-primary-foreground w-full text-center">
                        {monthStr}
                      </div>
                      <div className="bg-white/95 px-2 py-0.5 text-[1.1rem] font-black leading-none text-slate-900 w-full text-center">
                        {dayStr}
                      </div>
                    </div>
                    {isSoon && (
                      <span className="absolute right-3 top-3 rounded-full bg-rose-500 px-2 py-0.5 text-[9px] font-black text-white shadow-sm">
                        {soonLabel}
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <h4 className="line-clamp-2 text-[12.5px] font-black leading-snug text-foreground">{event.title}</h4>
                    <div className="mt-2 space-y-1">
                      {event.location && (
                        <div className="flex items-center gap-1.5 text-[10px] text-foreground/55">
                          <MapPin className="h-3 w-3 shrink-0 text-primary" />
                          <span className="truncate">{event.location}</span>
                        </div>
                      )}
                      {timeStr && (
                        <div className="flex items-center gap-1.5 text-[10px] text-foreground/55">
                          <Clock className="h-3 w-3 shrink-0 text-primary" />
                          <span>{timeStr}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardTag>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}

// ─── Slide Hero Carousel ──────────────────────────────────────────────────────

function HeroCarousel({ articles }: { articles: any[] }) {
  const nav = useNavigate();
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const dragCurrentX = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const count = Math.min(articles.length, 4);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (count < 2) return;
    timerRef.current = setInterval(() => {
      setDirection(1);
      setCurrent((c) => (c + 1) % count);
    }, 5000);
  }, [count]);

  useEffect(() => {
    if (count === 0) { setCurrent(0); return; }
    setCurrent((prev) => (prev >= count ? 0 : prev));
  }, [count]);

  useEffect(() => {
    startTimer();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [startTimer]);

  const goTo = useCallback((idx: number, dir: 1 | -1) => {
    if (count < 2) return;
    const safeIndex = ((idx % count) + count) % count;
    setDirection(dir);
    setCurrent(safeIndex);
    startTimer();
  }, [count, startTimer]);

  const handleTouchStart = (e: React.TouchEvent) => {
    dragStartX.current = e.touches[0].clientX;
    dragCurrentX.current = e.touches[0].clientX;
    setIsDragging(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    dragCurrentX.current = e.touches[0].clientX;
    if (Math.abs(dragCurrentX.current - dragStartX.current) > 8) setIsDragging(true);
  };

  const handleTouchEnd = () => {
    const dx = dragCurrentX.current - dragStartX.current;
    if (Math.abs(dx) > 44 && count > 1) {
      if (dx < 0) goTo(current + 1, 1);
      else goTo(current - 1, -1);
      requestAnimationFrame(() => setIsDragging(false));
      return;
    }
    startTimer();
    requestAnimationFrame(() => setIsDragging(false));
  };

  if (articles.length === 0) return null;

  const article = articles[current];
  const img = article.imageUrl || "/logo-love-bydgoszcz.png";
  const catColor = CAT_COLOR[article.category] || "bg-primary";
  const catLabel = CAT_LABEL[article.category] || article.category;

  const variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? "110%" : "-110%",
      rotate: dir > 0 ? 8 : -8,
      scale: 0.92,
      opacity: 0.6,
    }),
    center: { x: 0, rotate: 0, scale: 1, opacity: 1 },
    exit: (dir: number) => ({
      x: dir > 0 ? "-110%" : "110%",
      rotate: dir > 0 ? -8 : 8,
      scale: 0.92,
      opacity: 0.6,
    }),
  };

  return (
    <div className="relative select-none">
      <div
        className="relative h-[28rem] w-full overflow-hidden rounded-[2rem]"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ perspective: "1200px" }}
      >
        <AnimatePresence custom={direction} mode="popLayout" initial={false}>
          <motion.div
            key={`${article._id}-${current}`}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              duration: 0.42,
              ease: [0.22, 0.68, 0.36, 1],
              opacity: { duration: 0.28 },
            }}
            className="absolute inset-0 overflow-hidden rounded-[2rem] shadow-[0_16px_48px_-16px_rgba(0,0,0,0.35)]"
            style={{ transformOrigin: "center bottom" }}
          >
            <button
              type="button"
              onClick={() => { if (!isDragging) nav(articleHref(article)); }}
              className="relative block h-full w-full text-left"
            >
              <img src={img} alt={article.title} className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_0%,rgba(0,0,0,0.08)_30%,rgba(0,0,0,0.55)_60%,rgba(0,0,0,0.92)_85%,rgba(0,0,0,0.98)_100%)]" />

              <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
                <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-white shadow-md ${catColor}`}>
                  {catLabel}
                </span>
                <span className="flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1 text-[10px] font-semibold text-white/90">
                  <Clock className="h-2.5 w-2.5" />
                  {timeAgo(article.publishedAt)}
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 px-5 pb-3.5">
                <h2 className="line-clamp-2 text-[1.45rem] font-black leading-[1.2] text-white drop-shadow-sm">
                  {article.title}
                </h2>
                {article.excerpt && (
                  <p className="mt-1.5 line-clamp-2 text-[12px] font-medium leading-relaxed text-white/70">
                    {article.excerpt}
                  </p>
                )}
                <div className="mt-3.5 flex items-center justify-between">
                  {article.author ? (
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full border border-white/40 bg-white/20 shadow-sm">
                        {article.authorImage ? (
                          <img src={article.authorImage} alt={article.author} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] font-black text-white/80">
                            {article.author.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <span className="max-w-[8.5rem] truncate text-[11px] font-semibold text-white/80">{article.author}</span>
                    </div>
                  ) : <span />}
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); nav(articleHref(article)); }}
                    className="flex items-center gap-2 rounded-full bg-background/95 px-4 py-2 text-[11px] font-black text-foreground shadow-lg active:scale-95"
                  >
                    <PlayCircle className="h-3.5 w-3.5 text-primary" />
                    Czytaj
                  </button>
                </div>
              </div>
            </button>
          </motion.div>
        </AnimatePresence>
      </div>

      {count > 1 && (
        <div className="-mt-1 flex items-center justify-center gap-1.5">
          {Array.from({ length: count }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i, i > current ? 1 : -1)}
              className={`rounded-full transition-all duration-300 ${i === current ? "h-2 w-6 bg-primary" : "h-2 w-2 bg-foreground/20"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Large article card ───────────────────────────────────────────────────────

function LargeArticleCard({ article, index }: { article: any; index: number }) {
  const nav = useNavigate();
  const img = article.imageUrl || "/logo-love-bydgoszcz.png";
  const catColor = CAT_COLOR[article.category] || "bg-primary";
  const catLabel = CAT_LABEL[article.category] || article.category;
  const topGradient = CAT_GRADIENT_TOP[article.category] || "from-slate-900/80 via-slate-900/30 to-transparent";

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      onClick={() => nav(articleHref(article))}
      className="relative block h-[13rem] w-full overflow-hidden rounded-[1.75rem] text-left active:scale-[0.985] transition-transform duration-150 shadow-[0_8px_28px_-12px_rgba(0,0,0,0.28)]"
    >
      <img src={img} alt={article.title} className="absolute inset-0 h-full w-full object-cover" />
      <div className={`absolute inset-x-0 top-0 h-[72%] bg-gradient-to-b ${topGradient}`} />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_38%,rgba(0,0,0,0.75)_78%,rgba(0,0,0,0.92)_100%)]" />
      <div className="absolute inset-x-0 top-0 px-4 pt-2.5">
        <h3 className="line-clamp-2 text-[16px] font-black leading-tight text-white drop-shadow-sm">
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="mt-0.5 line-clamp-2 text-[11px] font-medium leading-snug text-white/70">
            {article.excerpt}
          </p>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-4 pb-3.5">
        <span className={`rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.18em] text-white shadow-sm ${catColor}`}>
          {catLabel}
        </span>
        <span className="flex items-center gap-1 text-[10px] font-medium text-white/65">
          <Clock className="h-2.5 w-2.5" />
          {timeAgo(article.publishedAt)}
        </span>
      </div>
    </motion.button>
  );
}

// ─── List card ────────────────────────────────────────────────────────────────

function ListCard({ article, index, showDivider = true }: { article: any; index: number; showDivider?: boolean }) {
  const nav = useNavigate();
  const img = article.imageUrl || "/logo-love-bydgoszcz.png";

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: index * 0.04 }}
      onClick={() => nav(articleHref(article))}
      className={`flex w-full items-start gap-3.5 py-3 text-left active:bg-muted/30 transition-colors rounded-lg ${showDivider ? "border-b border-border/25" : ""}`}
    >
      <div className="h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-[1rem] shadow-sm">
        <img src={img} alt={article.title} className="h-full w-full object-cover" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
        <h3 className="line-clamp-2 text-[13px] font-bold leading-snug text-foreground">{article.title}</h3>
        <div className="flex items-center gap-1.5 text-[10px] text-foreground/50">
          <Clock className="h-2.5 w-2.5 shrink-0" />
          <span>{timeAgo(article.publishedAt)}</span>
          {article.author && <><span className="opacity-50">·</span><span className="truncate">{article.author}</span></>}
        </div>
      </div>
    </motion.button>
  );
}

// ─── Mobile event card ────────────────────────────────────────────────────────

function MobileEventCard({ event, index }: { event: any; index: number }) {
  const nav = useNavigate();
  const [fav, setFav] = useState(false);
  const daysUntil = getDaysUntil(event.startDate);
  const dateStr = event.endDate
    ? `${formatEventDate(event.startDate)} – ${formatEventDate(event.endDate)}`
    : formatEventDate(event.startDate);

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.28, delay: index * 0.06 }}
      onClick={() => nav(`/wydarzenie/${event._id}`)}
      className="relative w-[calc(72vw)] max-w-[15rem] shrink-0 overflow-hidden rounded-[1.5rem] border border-border/30 bg-card text-left shadow-[0_8px_24px_-8px_rgba(0,0,0,0.18)] active:scale-[0.97] transition-transform duration-150"
    >
      {event.imageUrl ? (
        <div className="relative h-[9rem] overflow-hidden">
          <img src={event.imageUrl} alt={event.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          {daysUntil && (
            <span className="absolute left-3 top-3 rounded-full bg-rose-500 px-2.5 py-1 text-[9px] font-black text-white shadow-sm">
              {daysUntil}
            </span>
          )}
        </div>
      ) : (
        <div className="h-[9rem] bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
          <CalendarDays className="h-10 w-10 text-primary/30" />
        </div>
      )}
      <div className="p-3">
        <h3 className="line-clamp-2 text-[12.5px] font-black leading-snug text-foreground">{event.title}</h3>
        <div className="mt-2 space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] text-foreground/55">
            <CalendarDays className="h-3 w-3 shrink-0 text-primary" />
            <span>{dateStr}</span>
          </div>
          {event.location && (
            <div className="flex items-center gap-1.5 text-[10px] text-foreground/55">
              <MapPin className="h-3 w-3 shrink-0 text-primary" />
              <span className="truncate">{event.location}</span>
            </div>
          )}
        </div>
        <div className="mt-2 flex items-center justify-between">
          {event.price ? (
            <span className="text-[10px] font-bold text-primary">{event.price}</span>
          ) : (
            <span className="text-[10px] font-bold text-emerald-600">Bezpłatne</span>
          )}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setFav(v => !v); }}
            className={`flex h-7 w-7 items-center justify-center rounded-full transition-all active:scale-90 ${fav ? "bg-rose-500 text-white" : "bg-muted text-foreground/40"}`}
          >
            <Heart className={`h-3.5 w-3.5 ${fav ? "fill-current" : ""}`} />
          </button>
        </div>
      </div>
    </motion.button>
  );
}

// ─── Live update row ──────────────────────────────────────────────────────────

function LiveRow({ update, last }: { update: any; last: boolean }) {
  const nav = useNavigate();
  return (
    <button
      type="button"
      onClick={() => nav("/aktualizacje")}
      className="flex w-full items-stretch gap-0 text-left transition-colors rounded-xl"
    >
      <div className="flex flex-col items-center shrink-0 w-10 pt-1">
        <span className="text-[10px] font-black text-primary tabular-nums leading-none">{fmtTime(update.publishedAt)}</span>
        <div className="mt-1.5 relative flex items-center justify-center">
          <div className="h-3 w-3 rounded-full bg-primary shadow-[0_0_0_3px_hsl(var(--primary)/0.15)]" />
        </div>
        {!last && <div className="mt-1 w-[1.5px] flex-1 bg-gradient-to-b from-primary/35 to-border/20 min-h-[2.5rem]" />}
      </div>

      <div className="flex-1 min-w-0 pl-2.5 pb-4 pt-0.5">
        {update.category && (
          <span className={`inline-block rounded-full px-2 py-0.5 text-[9px] font-bold text-white mb-1 ${CAT_COLOR[update.category] || "bg-muted"}`}>
            {CAT_LABEL[update.category] || update.category}
          </span>
        )}
        <p className="text-[13px] font-bold leading-snug text-foreground line-clamp-2">{update.title}</p>
        {update.location && (
          <div className="mt-1 flex items-center gap-1 text-[10px] text-foreground/45">
            <MapPin className="h-2.5 w-2.5 shrink-0" />
            <span className="truncate">{update.location}</span>
          </div>
        )}
      </div>
    </button>
  );
}

// ─── Author card ──────────────────────────────────────────────────────────────

function AuthorCard({ author }: { author: any }) {
  const nav = useNavigate();
  const slug = author.slug || author.name?.toLowerCase().replace(/\s+/g, "-") || author._id;
  return (
    <button
      type="button"
      onClick={() => nav(`/autor/${slug}`)}
      className="flex w-full items-center gap-3.5 rounded-[1.4rem] border border-border/40 bg-card p-3.5 active:scale-[0.985] transition-transform duration-150"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[1rem] bg-primary/10">
        {author.image ? (
          <img src={author.image} alt={author.name} className="h-full w-full object-cover" />
        ) : (
          <Users className="h-5 w-5 text-primary/50" />
        )}
      </div>
      <div className="min-w-0 flex-1 text-left">
        <p className="truncate text-[13.5px] font-black text-foreground">{author.name}</p>
        {author.subtitle && <p className="truncate text-[11px] font-medium text-foreground/55">{author.subtitle}</p>}
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-foreground/30" />
    </button>
  );
}

// ─── Section head ─────────────────────────────────────────────────────────────

function SectionHead({ title, href, icon: Icon, accentFrom, accentTo }: { title: string; href: string; icon: React.ElementType; accentFrom?: string; accentTo?: string }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div
          className="flex h-7 w-7 items-center justify-center rounded-[0.6rem]"
          style={accentFrom ? { background: `linear-gradient(135deg, ${accentFrom}, ${accentTo || accentFrom})` } : { background: "hsl(var(--primary)/0.1)" }}
        >
          <Icon className="h-3.5 w-3.5" style={accentFrom ? { color: "white" } : { color: "hsl(var(--primary))" }} />
        </div>
        <span className="text-[14px] font-black text-foreground">{title}</span>
      </div>
      <Link to={href} className="flex items-center gap-1 text-[11px] font-bold text-primary/70 active:scale-95 transition">
        Więcej <ChevronRight className="h-3 w-3" />
      </Link>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function MobileLanding() {
  const [activeCategory, setActiveCategory] = useState<CategoryKey>("all");
  const nav = useNavigate();

  const allArticles = useQuery(api.articles.list, { limit: 30 });
  const updates = useQuery(api.updates.list, {});
  const events = useQuery(api.events.list, { limit: 8 });
  const authors = useQuery(api.users.getAuthors, {});

  const heroArticles = useMemo(() => {
    const authorMap = new Map((authors ?? []).map((author: any) => [author.name, author.image]));
    return (allArticles ?? []).slice(0, 4).map((article: any) => ({
      ...article,
      authorImage: article.authorImage || (article.author ? authorMap.get(article.author) : undefined),
    }));
  }, [allArticles, authors]);

  const feedArticles = useMemo(() => {
    const base = activeCategory === "all" ? (allArticles ?? []) : (allArticles ?? []).filter(a => a.category === activeCategory);
    return base.slice(0, 11);
  }, [allArticles, activeCategory]);

  const largeArticles = feedArticles.slice(0, 3);
  const listArticles = feedArticles.slice(3);
  const latestUpdates = useMemo(() => (updates ?? []).slice(0, 4), [updates]);

  // Most read = sorted by publishedAt desc (proxy for popularity), different from hero
  const mostReadArticles = useMemo(() => {
    return [...(allArticles ?? [])].sort((a, b) => b.publishedAt - a.publishedAt).slice(4, 12);
  }, [allArticles]);

  return (
    <div className="relative min-h-screen bg-background overflow-x-hidden">
      {/* ── Decorative background shapes ── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" style={{ zIndex: 0 }}>
        {/* Top-right blob */}
        <div
          className="absolute -top-24 -right-24 h-[22rem] w-[22rem] rounded-full opacity-[0.055]"
          style={{ background: "radial-gradient(circle, hsl(var(--primary)) 0%, transparent 70%)", filter: "blur(40px)" }}
        />
        {/* Bottom-left blob */}
        <div
          className="absolute bottom-[20%] -left-20 h-[18rem] w-[18rem] rounded-full opacity-[0.04]"
          style={{ background: "radial-gradient(circle, #f43f5e 0%, transparent 70%)", filter: "blur(50px)" }}
        />
        {/* Center accent */}
        <div
          className="absolute top-[45%] right-0 h-[14rem] w-[14rem] rounded-full opacity-[0.035]"
          style={{ background: "radial-gradient(circle, #0891b2 0%, transparent 70%)", filter: "blur(45px)" }}
        />
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.018]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M0 0h1v40H0zm40 0h-1v40h1zM0 0v1h40V0zm0 40v-1h40v1z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      </div>

      <div className="relative space-y-5 px-4 pt-[calc(6.4rem+env(safe-area-inset-top,0px))] pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))]" style={{ zIndex: 1 }}>

        {/* ── Stories — at the very top ── */}
        <MobileStoriesSection />

        {/* ── Category pills ── */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-1">
          {CATEGORIES.map(cat => {
            const Icon = cat.icon;
            const active = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => {
                  setActiveCategory(cat.key);
                  if (cat.href) nav(cat.href);
                }}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold transition-all duration-200 active:scale-95 border ${
                  active
                    ? `${cat.dot} text-white border-transparent shadow-sm`
                    : "bg-transparent text-foreground/60 border-border/50 hover:border-foreground/30"
                }`}
              >
                <Icon className="h-3 w-3 shrink-0" />
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* ── Hero carousel ── */}
        {heroArticles.length > 0 && (
          <HeroCarousel articles={heroArticles} />
        )}

        {/* ── Category Explorer ── */}
        <CategoryExplorer articles={allArticles ?? []} />

        {/* ── Quick access tiles ── */}
        <section className="grid grid-cols-3 gap-2.5">
          {[
            { href: "/pogoda", icon: CloudSun, label: "Pogoda", sublabel: "Bydgoszcz", iconBg: "bg-sky-500", tileBg: "bg-sky-50/80 dark:bg-sky-500/10" },
            { href: "/rozklad", icon: TramFront, label: "Rozkład", sublabel: "MZK", iconBg: "bg-blue-500", tileBg: "bg-blue-50/80 dark:bg-blue-500/10" },
            { href: "/nekrolog", icon: Heart, label: "Pamięć", sublabel: "Nekrologi", iconBg: "bg-slate-500", tileBg: "bg-slate-50/80 dark:bg-slate-500/10" },
          ].map(tile => {
            const Icon = tile.icon;
            return (
              <Link
                key={tile.href}
                to={tile.href}
                className={`flex flex-col gap-2 rounded-[1.4rem] p-3.5 active:scale-[0.96] transition-transform duration-150 ${tile.tileBg}`}
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-[0.75rem] shadow-sm ${tile.iconBg}`}>
                  <Icon className="h-[1.1rem] w-[1.1rem] text-white" />
                </div>
                <div>
                  <p className="text-[12px] font-black leading-tight text-foreground">{tile.label}</p>
                  <p className="mt-0.5 text-[10px] font-medium text-foreground/55">{tile.sublabel}</p>
                </div>
              </Link>
            );
          })}
        </section>

        {/* ── Aktualizacje ── */}
        {latestUpdates.length > 0 && (
          <section className="space-y-3">
            <SectionHead title="Aktualizacje" href="/aktualizacje" icon={Zap} accentFrom="#f59e0b" accentTo="#ea580c" />
            <div className="px-0.5">
              {latestUpdates.map((u, i) => (
                <LiveRow key={u._id} update={u} last={i === latestUpdates.length - 1} />
              ))}
            </div>
          </section>
        )}

        {/* ── Events ── */}
        {events && events.length > 0 && (
          <section className="space-y-3">
            <SectionHead title="Wydarzenia" href="/wydarzenia" icon={CalendarDays} accentFrom="#6366f1" accentTo="#8b5cf6" />
            <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide -mx-4 px-4">
              {events.map((event, i) => (
                <MobileEventCard key={event._id} event={event} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* ── Most read articles — after events ── */}
        <MostReadSection articles={mostReadArticles} />

        {/* ── Najnowsze ── */}
        {feedArticles.length > 0 && (
          <section className="space-y-3">
            <SectionHead title="Najnowsze" href={activeCategory === "all" ? "/miasto" : `/${activeCategory}`} icon={Newspaper} accentFrom="#2563eb" accentTo="#0891b2" />
            {largeArticles.length > 0 && (
              <div className="space-y-3">
                {largeArticles.map((a, i) => (
                  <LargeArticleCard key={a._id} article={a} index={i} />
                ))}
              </div>
            )}
            {listArticles.length > 0 && (
              <div className="mt-1">
                {listArticles.map((a, i) => (
                  <ListCard key={a._id} article={a} index={i} showDivider={i < listArticles.length - 1} />
                ))}
              </div>
            )}
          </section>
        )}

        {/* ── Polecane miejsca ── */}
        <MobilePlacesSection />

        {/* ── Najbliższe wydarzenia — from directory feed ── */}
        <MobileDirectoryEventsSection />

        {/* ── Authors ── */}
        {authors && authors.length > 0 && (
          <section className="space-y-3 pb-2 px-0">
            <SectionHead title="Autorzy" href="/autor" icon={Users} />
            {authors.slice(0, 3).map((author: any) => (
              <AuthorCard key={author._id} author={author} />
            ))}
            <Link
              to="/autor"
              className="flex items-center justify-between rounded-[1.4rem] border border-border/40 bg-card p-4 active:scale-[0.985] transition-transform duration-150"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-[1rem] bg-primary/10">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-[13.5px] font-black text-foreground">Poznaj autorów portalu</p>
                  <p className="text-[11px] font-medium text-foreground/55">Reporterzy, publicyści i lifestyle</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-foreground/40" />
            </Link>
          </section>
        )}

        {/* ── Bottom tiles ── */}
        <section className="grid grid-cols-2 gap-3 pb-2">
          <Link
            to="/wydarzenia"
            className="flex flex-col gap-3 rounded-[1.6rem] border border-border/60 bg-card p-4 active:scale-[0.97] transition-transform duration-150"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-[0.85rem] bg-primary/10">
              <CalendarDays className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-[13px] font-black text-foreground">Wydarzenia</p>
              <p className="mt-0.5 text-[11px] font-medium text-foreground/55">Kalendarz miasta</p>
            </div>
          </Link>
          <Link
            to="/rolka"
            className="flex flex-col gap-3 rounded-[1.6rem] border border-border/60 bg-card p-4 active:scale-[0.97] transition-transform duration-150"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-[0.85rem] bg-rose-500/10">
              <PlayCircle className="h-5 w-5 text-rose-500" />
            </div>
            <div>
              <p className="text-[13px] font-black text-foreground">Rolki</p>
              <p className="mt-0.5 text-[11px] font-medium text-foreground/55">Krótki format wideo</p>
            </div>
          </Link>
        </section>

      </div>
    </div>
  );
}