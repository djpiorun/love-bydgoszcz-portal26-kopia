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
  Mail,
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
  ArrowRight,
  Phone,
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

// ─── Mobile Stories Section — compact, no header ──────────────────────────────

function MobileStoriesSection() {
  const stories = useQuery(api.stories.getActive);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);

  if (!stories || stories.length === 0) return null;

  return (
    <>
      <div className="flex gap-3 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-0.5">
        {stories.map((story, index) => (
          <motion.button
            key={story._id}
            type="button"
            initial={{ opacity: 0, scale: 0.82 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.28, delay: index * 0.045, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => setActiveStoryIndex(index)}
            className="flex flex-col items-center gap-1 shrink-0 group active:scale-95 transition-transform duration-150"
          >
            <div className="relative h-[3.4rem] w-[3.4rem]">
              <div className="absolute inset-0 rounded-full p-[2px]" style={{ background: "linear-gradient(135deg, #f43f5e, #a855f7, #f59e0b)" }}>
                <div className="h-full w-full rounded-full border-[2px] border-background overflow-hidden bg-muted">
                  <img
                    src={story.coverImage}
                    alt={story.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-active:scale-105"
                  />
                </div>
              </div>
              <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-[1.5px] border-background bg-rose-500" />
            </div>
            <p className="w-[3.4rem] truncate text-center text-[8.5px] font-semibold text-foreground/60">
              {story.author}
            </p>
          </motion.button>
        ))}
      </div>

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

// ─── Category Explorer — redesigned as app-like grid ─────────────────────────

function CategoryExplorer({ articles }: { articles: any[] }) {
  const nav = useNavigate();
  const cats = CATEGORIES.filter(c => c.key !== "all");

  // Split into featured (first 2 large) + rest (smaller grid)
  const featuredCats = cats.slice(0, 2);
  const gridCats = cats.slice(2);

  return (
    <section className="space-y-2.5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-5 w-[3px] rounded-full" style={{ background: "linear-gradient(180deg, #6366f1, #8b5cf6)" }} />
          <span className="text-[14px] font-black text-foreground">Odkryj kategorie</span>
        </div>
        <span className="text-[9.5px] font-semibold text-foreground/35 italic">wszystkie tematy →</span>
      </div>

      {/* 2 large featured cards side by side */}
      <div className="grid grid-cols-2 gap-2">
        {featuredCats.map((cat, i) => {
          const Icon = cat.icon;
          const catArticle = articles.find(a => a.category === cat.key);
          const img = catArticle?.imageUrl;
          return (
            <motion.button
              key={cat.key}
              type="button"
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.32, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              whileTap={{ scale: 0.94 }}
              onClick={() => nav(cat.href!)}
              className="relative overflow-hidden rounded-[1.5rem] h-[9rem] text-left shadow-[0_10px_28px_-12px_rgba(0,0,0,0.35)]"
              style={{ background: `linear-gradient(145deg, ${cat.from}, ${cat.to})` }}
            >
              {img && <img src={img} alt={cat.label} className="absolute inset-0 h-full w-full object-cover opacity-25 transition-transform duration-500" />}
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.15)_0%,transparent_50%)]" />
              <div className="absolute -bottom-4 -right-4 opacity-[0.15]">
                <Icon className="h-20 w-20 text-white" />
              </div>
              <div className="relative z-10 flex h-full flex-col justify-between p-3.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-[0.7rem] shadow-sm" style={{ background: "rgba(255,255,255,0.25)" }}>
                  <Icon className="h-4.5 w-4.5 text-white" style={{ width: "1.1rem", height: "1.1rem" }} />
                </div>
                <div>
                  <span className="block text-[14px] font-black text-white leading-tight mb-0.5">{cat.label}</span>
                  <div className="flex items-center gap-0.5 text-[8px] font-bold text-white/60 uppercase tracking-wider">
                    Czytaj więcej <ChevronRight className="h-2 w-2" />
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Remaining categories — 3 columns, shorter */}
      <div className="grid grid-cols-3 gap-2">
        {gridCats.map((cat, i) => {
          const Icon = cat.icon;
          const catArticle = articles.find(a => a.category === cat.key);
          const img = catArticle?.imageUrl;
          return (
            <motion.button
              key={cat.key}
              type="button"
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.28, delay: 0.12 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              whileTap={{ scale: 0.93 }}
              onClick={() => nav(cat.href!)}
              className="relative overflow-hidden rounded-[1.2rem] h-[6rem] text-left shadow-[0_6px_18px_-8px_rgba(0,0,0,0.3)]"
              style={{ background: `linear-gradient(145deg, ${cat.from}, ${cat.to})` }}
            >
              {img && <img src={img} alt={cat.label} className="absolute inset-0 h-full w-full object-cover opacity-20" />}
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.12)_0%,transparent_55%)]" />
              <div className="absolute -bottom-3 -right-3 opacity-[0.15]">
                <Icon className="h-12 w-12 text-white" />
              </div>
              <div className="relative z-10 flex h-full flex-col justify-between p-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-[0.55rem]" style={{ background: "rgba(255,255,255,0.22)" }}>
                  <Icon className="h-3.5 w-3.5 text-white" />
                </div>
                <span className="block text-[11px] font-black text-white leading-tight">{cat.label}</span>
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
    <section style={{ overflow: "visible" }}>
      <div className="flex items-center gap-2 mb-1.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-[0.6rem]" style={{ background: "linear-gradient(135deg, #f43f5e, #e11d48)" }}>
          <Flame className="h-3.5 w-3.5 text-white" />
        </div>
        <span className="text-[14px] font-black text-foreground">Najczęściej czytane</span>
      </div>

      {/* overflow-x scroll, overflow-y visible so shadows aren't clipped */}
      <div className="-mx-4 scrollbar-hide" style={{ overflowX: "auto", overflowY: "visible", paddingBottom: "0.75rem" }}>
        <div className="flex gap-3 px-4 pr-8 pt-1" style={{ paddingBottom: "0.75rem" }}>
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
                className="relative w-[10rem] shrink-0 rounded-[1.5rem] active:scale-[0.97] transition-transform duration-150"
                style={{ boxShadow: "0 14px 36px -10px rgba(0,0,0,0.42)" }}
              >
                <div className="relative h-[9rem] w-full overflow-hidden rounded-[1.5rem]">
                  <img src={img} alt={article.title} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.05)_0%,rgba(0,0,0,0.15)_35%,rgba(0,0,0,0.88)_100%)]" />
                  <div
                    className="absolute left-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-black text-white shadow-lg"
                    style={{ background: `linear-gradient(135deg, ${catFrom}, ${catTo})` }}
                  >
                    {i + 1}
                  </div>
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
    <section style={{ overflow: "visible" }}>
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-[0.6rem]" style={{ background: "linear-gradient(135deg, #059669, #0d9488)" }}>
            <MapPin className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="text-[14px] font-black text-foreground">Polecane miejsca</span>
        </div>
        {listingHref && (
          <a href={listingHref} className="flex items-center gap-1 text-[11px] font-bold text-primary/70 active:scale-95 transition">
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
        <div className="flex gap-3 scrollbar-hide -mx-4 px-4" style={{ overflowX: "auto", overflowY: "visible", paddingBottom: "0.75rem" }}>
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
                className="relative h-[11rem] w-[calc(80vw)] max-w-[18rem] shrink-0 overflow-hidden rounded-[1.5rem] active:scale-[0.97] transition-transform duration-150"
                style={{ boxShadow: "0 10px 28px -8px rgba(0,0,0,0.3)" }}
              >
                <CardTag {...(href ? { href } : {})} className="block h-full w-full">
                  {img ? (
                    <img src={img} alt={place.brandName || place.name} className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <div className={`absolute inset-0 bg-gradient-to-br ${tone.color}`} />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/5" />
                  <div className="absolute inset-x-0 bottom-0 p-3.5">
                    {place.category && (
                      <span className="inline-block rounded-full px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.12em] text-white/80 mb-1" style={{ background: "rgba(255,255,255,0.15)" }}>
                        {place.category}
                      </span>
                    )}
                    <h4 className="line-clamp-1 text-[13px] font-black text-white leading-tight">{place.brandName || place.name}</h4>
                    {place.address && (
                      <div className="mt-1 flex items-center gap-1 text-[10px] text-white/60">
                        <MapPin className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">{place.address}</span>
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
    <section style={{ overflow: "visible" }}>
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-[0.6rem]" style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}>
            <CalendarDays className="h-3.5 w-3.5 text-white" />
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
        <div className="flex gap-3 scrollbar-hide -mx-4 px-4" style={{ overflowX: "auto", overflowY: "visible", paddingBottom: "0.75rem" }}>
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
                className="relative w-[calc(72vw)] max-w-[15rem] shrink-0 overflow-hidden rounded-[1.5rem] border border-border/30 bg-card active:scale-[0.97] transition-transform duration-150"
                style={{ boxShadow: "0 8px 24px -8px rgba(0,0,0,0.22)" }}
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
                      <div className="bg-primary px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.08em] text-primary-foreground w-full text-center">{monthStr}</div>
                      <div className="bg-white/95 px-2 py-0.5 text-[1.1rem] font-black leading-none text-slate-900 w-full text-center">{dayStr}</div>
                    </div>
                    {isSoon && (
                      <span className="absolute right-3 top-3 rounded-full bg-rose-500 px-2 py-0.5 text-[9px] font-black text-white shadow-sm">{soonLabel}</span>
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
    enter: (dir: number) => ({ x: dir > 0 ? "110%" : "-110%", rotate: dir > 0 ? 8 : -8, scale: 0.92, opacity: 0.6 }),
    center: { x: 0, rotate: 0, scale: 1, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? "-110%" : "110%", rotate: dir > 0 ? -8 : 8, scale: 0.92, opacity: 0.6 }),
  };

  return (
    <div className="relative select-none" style={{ paddingBottom: count > 1 ? "1rem" : "0" }}>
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
            transition={{ duration: 0.42, ease: [0.22, 0.68, 0.36, 1], opacity: { duration: 0.28 } }}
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

              {/* Top: category badge only */}
              <div className="absolute left-4 top-4">
                <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-white shadow-md ${catColor}`}>
                  {catLabel}
                </span>
              </div>

              {/* Bottom content */}
              <div className="absolute inset-x-0 bottom-0 px-5 pb-4">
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
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full border border-white/40 bg-white/20 shadow-sm">
                          {article.authorImage ? (
                            <img src={article.authorImage} alt={article.author} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[9px] font-black text-white/80">
                              {article.author.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <span className="max-w-[8.5rem] truncate text-[11px] font-semibold text-white/80">{article.author}</span>
                      </div>
                      <span className="text-[9px] font-medium text-white/45 pl-9">{timeAgo(article.publishedAt)}</span>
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

        {/* Dots overlaid on slider — half inside, half outside bottom edge */}
        {count > 1 && (
          <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-1.5 translate-y-1/2" style={{ zIndex: 10 }}>
            {Array.from({ length: count }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i, i > current ? 1 : -1)}
                className={`rounded-full transition-all duration-300 shadow-[0_2px_8px_rgba(0,0,0,0.4)] ${i === current ? "h-2.5 w-7 bg-white" : "h-2.5 w-2.5 bg-white/50"}`}
              />
            ))}
          </div>
        )}
      </div>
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
        <h3 className="line-clamp-2 text-[16px] font-black leading-tight text-white drop-shadow-sm">{article.title}</h3>
        {article.excerpt && (
          <p className="mt-0.5 line-clamp-2 text-[11px] font-medium leading-snug text-white/70">{article.excerpt}</p>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-4 pb-3.5">
        <span className={`rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.18em] text-white shadow-sm ${catColor}`}>{catLabel}</span>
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
      onClick={() => nav(`/wydarzenia/${event._id}`)}
      className="relative w-[calc(68vw)] max-w-[14rem] shrink-0 overflow-hidden rounded-[1.5rem] border border-border/30 bg-card shadow-[0_8px_24px_-8px_rgba(0,0,0,0.18)] active:scale-[0.97] transition-transform duration-150 text-left"
    >
      {event.imageUrl ? (
        <div className="relative h-[9rem] overflow-hidden">
          <img src={event.imageUrl} alt={event.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          {daysUntil && (
            <span className="absolute left-3 top-3 rounded-full bg-rose-500 px-2.5 py-1 text-[9px] font-black text-white shadow-sm">{daysUntil}</span>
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
  const catFrom = CAT_FROM[update.category] || "#6366f1";
  const catTo = CAT_TO[update.category] || "#8b5cf6";
  return (
    <button
      type="button"
      onClick={() => nav("/aktualizacje")}
      className={`flex w-full items-start gap-3 text-left px-3 py-2 active:bg-muted/40 transition-colors ${!last ? "border-b border-border/20" : ""}`}
    >
      {/* Time + dot column */}
      <div className="flex flex-col items-center shrink-0 w-9 pt-0.5">
        <span className="text-[9.5px] font-black tabular-nums leading-none" style={{ color: catFrom }}>{fmtTime(update.publishedAt)}</span>
        <div className="mt-1.5 h-2.5 w-2.5 rounded-full shadow-[0_0_0_2.5px_rgba(0,0,0,0.08)]" style={{ background: `linear-gradient(135deg, ${catFrom}, ${catTo})` }} />
        {!last && <div className="mt-1 w-[1.5px] flex-1 min-h-[1rem]" style={{ background: `linear-gradient(180deg, ${catFrom}55, transparent)` }} />}
      </div>

      <div className="flex-1 min-w-0 pb-0.5">
        {update.category && (
          <span
            className="inline-block rounded-full px-2 py-0.5 text-[8.5px] font-bold text-white mb-0.5"
            style={{ background: `linear-gradient(135deg, ${catFrom}, ${catTo})` }}
          >
            {CAT_LABEL[update.category] || update.category}
          </span>
        )}
        <p className="text-[12.5px] font-bold leading-snug text-foreground line-clamp-2">{update.title}</p>
        {update.location && (
          <div className="mt-0.5 flex items-center gap-1 text-[9.5px] text-foreground/45">
            <MapPin className="h-2.5 w-2.5 shrink-0" />
            <span className="truncate">{update.location}</span>
          </div>
        )}
      </div>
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
        <Link to={href} className="text-[14px] font-black text-foreground hover:text-primary transition-colors">
          {title}
        </Link>
      </div>
      <Link to={href} className="flex items-center gap-1 text-[11px] font-bold text-primary/70 active:scale-95 transition">
        Więcej <ChevronRight className="h-3 w-3" />
      </Link>
    </div>
  );
}

// ─── Rolki compact button ─────────────────────────────────────────────────────

function RolkiButton({ firstArticleImg }: { firstArticleImg: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay: 0.08 }}
      className="relative pt-4"
    >
      <Link
        to="/rolka"
        className="relative flex items-center gap-3.5 overflow-visible rounded-[1.5rem] active:scale-[0.98] transition-transform duration-150"
        style={{ background: "linear-gradient(135deg, #1e1b4b, #312e81, #4c1d95)", minHeight: "3.5rem", padding: "0.6rem 0.9rem 0.6rem 1.1rem" }}
      >
        {/* Shine */}
        <div className="absolute inset-0 rounded-[1.5rem] bg-[linear-gradient(135deg,rgba(255,255,255,0.1)_0%,transparent_50%)]" />
        {/* Decorative film strip dots */}
        <div className="absolute right-14 top-1/2 -translate-y-1/2 flex gap-1.5 opacity-[0.18]">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-1.5 w-1.5 rounded-full bg-white" />
          ))}
        </div>
        {/* Decorative large circle bg */}
        <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full opacity-[0.08] bg-white" />
        {/* Play circle — protruding from top */}
        <div className="absolute -top-4 left-4 z-20">
          <div
            className="h-[2.8rem] w-[2.8rem] rounded-full overflow-hidden border-[2.5px] border-white/30 shadow-[0_6px_20px_rgba(0,0,0,0.5)]"
            style={{ background: "linear-gradient(135deg, #7c3aed, #4c1d95)" }}
          >
            {firstArticleImg && (
              <img
                src={firstArticleImg}
                alt="Relacja"
                className="h-full w-full object-cover opacity-60"
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
            )}
          </div>
          <div className="absolute inset-0 flex items-center justify-center rounded-full">
            <Play className="h-3 w-3 fill-white text-white ml-0.5 drop-shadow-lg" />
          </div>
        </div>
        {/* Text — offset to account for protruding circle */}
        <div className="relative z-10 flex-1 min-w-0 pl-9">
          <p className="text-[13px] font-black text-white leading-tight">Relacja <span className="text-[9.5px] font-semibold text-white/50 ml-1">Szybkie informacje</span></p>
          <p className="text-[9px] font-medium text-white/65 mt-0.5">Scrolluj dzisiejsze publikacje</p>
        </div>
        {/* Arrow */}
        <div className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15">
          <ArrowRight className="h-3 w-3 text-white" />
        </div>
      </Link>
    </motion.div>
  );
}

// ─── Katalog Bydgoski Section ─────────────────────────────────────────────────

function KatalogSection() {
  return (
    <section className="space-y-2.5">
      <div className="flex items-center gap-2">
        <div className="h-5 w-[3px] rounded-full" style={{ background: "linear-gradient(180deg, #059669, #0d9488)" }} />
        <span className="text-[14px] font-black text-foreground">Katalog Bydgoski</span>
      </div>

      {/* 3 small buttons */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { href: "https://katalog.lovebydgoszcz.pl/wydarzenia", icon: CalendarDays, label: "Wydarzenia", from: "#6366f1", to: "#8b5cf6" },
          { href: "https://katalog.lovebydgoszcz.pl/miejsca", icon: MapPin, label: "Miejsca", from: "#059669", to: "#0d9488" },
          { href: "https://katalog.lovebydgoszcz.pl/firmy", icon: Building2, label: "Baza Firm", from: "#2563eb", to: "#0891b2" },
        ].map((item, i) => {
          const Icon = item.icon;
          return (
            <motion.a
              key={item.href}
              href={item.href}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: i * 0.06 }}
              className="relative flex flex-col items-center gap-2 overflow-hidden rounded-[1.3rem] py-3.5 px-2 active:scale-[0.96] transition-transform duration-150 text-center"
              style={{ background: `linear-gradient(145deg, ${item.from}, ${item.to})` }}
            >
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.15)_0%,transparent_55%)]" />
              <div className="relative z-10 flex h-9 w-9 items-center justify-center rounded-[0.7rem] bg-white/20">
                <Icon className="h-[1.1rem] w-[1.1rem] text-white" />
              </div>
              <span className="relative z-10 text-[11px] font-black text-white leading-tight">{item.label}</span>
            </motion.a>
          );
        })}
      </div>

      {/* Full-width Katalog button */}
      <motion.a
        href="https://katalog.lovebydgoszcz.pl/"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="relative flex w-full items-center gap-4 overflow-hidden rounded-[1.6rem] p-4 active:scale-[0.98] transition-transform duration-150"
        style={{ background: "linear-gradient(135deg, #064e3b, #065f46, #047857)" }}
      >
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.12)_0%,transparent_50%)]" />
        <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-[0.08] bg-white" />
        <div className="absolute right-8 bottom-0 h-12 w-12 rounded-full opacity-[0.06] bg-white" />
        <div className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.85rem] bg-white/20">
          <Building2 className="h-5 w-5 text-white" />
        </div>
        <div className="relative z-10 flex-1 min-w-0">
          <p className="text-[14px] font-black text-white leading-tight">Katalog Bydgoski</p>
          <p className="text-[10.5px] font-medium text-white/70 mt-0.5">Miejsca, wydarzenia i firmy</p>
        </div>
        <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20">
          <ArrowRight className="h-3.5 w-3.5 text-white" />
        </div>
      </motion.a>
    </section>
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

  const mostReadArticles = useMemo(() => {
    return [...(allArticles ?? [])].sort((a, b) => b.publishedAt - a.publishedAt).slice(4, 12);
  }, [allArticles]);

  const firstArticleImg = (allArticles ?? [])[0]?.imageUrl || "/assets/logo-lovebydgoszcz.png";

  return (
    <div className="relative bg-background overflow-x-hidden">
      {/* ── Decorative background shapes ── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" style={{ zIndex: 0 }}>
        <div
          className="absolute -top-32 -right-32 h-[26rem] w-[26rem] rounded-full opacity-[0.06]"
          style={{ background: "radial-gradient(circle, hsl(var(--primary)) 0%, transparent 70%)", filter: "blur(50px)" }}
        />
        <div
          className="absolute top-[30%] -left-24 h-[20rem] w-[20rem] rounded-full opacity-[0.04]"
          style={{ background: "radial-gradient(circle, #f43f5e 0%, transparent 70%)", filter: "blur(55px)" }}
        />
        <div
          className="absolute bottom-[25%] right-0 h-[16rem] w-[16rem] rounded-full opacity-[0.035]"
          style={{ background: "radial-gradient(circle, #0891b2 0%, transparent 70%)", filter: "blur(45px)" }}
        />
        <div
          className="absolute inset-0 opacity-[0.022]"
          style={{
            backgroundImage: `radial-gradient(circle, hsl(var(--foreground)) 1px, transparent 1px)`,
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      <div className="relative space-y-3 px-4 pt-[calc(5.5rem+env(safe-area-inset-top,0px))] pb-[calc(env(safe-area-inset-bottom,0px)+4.5rem)]" style={{ zIndex: 1 }}>

        {/* ── Stories ── */}
        <MobileStoriesSection />

        {/* ── Category pills ── */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-0.5">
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
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition-all duration-200 active:scale-95 border ${
                  active
                    ? `${cat.dot} text-white border-transparent shadow-sm`
                    : "bg-transparent text-foreground/60 border-border/50"
                }`}
              >
                <Icon className="h-3 w-3 shrink-0" />
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* ── Hero carousel ── */}
        {heroArticles.length > 0 && <HeroCarousel articles={heroArticles} />}

        {/* ── Aktualizacje ── */}
        {latestUpdates.length > 0 && (
          <section className="space-y-1">
            <SectionHead title="Aktualizacje" href="/aktualizacje" icon={Zap} accentFrom="#f59e0b" accentTo="#ea580c" />
            <div
              className="rounded-[1.4rem] overflow-hidden"
              style={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border)/0.4)", boxShadow: "0 4px 16px -4px rgba(0,0,0,0.12)" }}
            >
              {latestUpdates.map((u, i) => (
                <LiveRow key={u._id} update={u} last={i === latestUpdates.length - 1} />
              ))}
            </div>
          </section>
        )}

        {/* ── Events ── */}
        {events && events.length > 0 && (
          <section className="space-y-1.5">
            <SectionHead title="Wydarzenia" href="/wydarzenia" icon={CalendarDays} accentFrom="#6366f1" accentTo="#8b5cf6" />
            <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide -mx-4 px-4">
              {events.map((event, i) => (
                <MobileEventCard key={event._id} event={event} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* ── Most read articles ── */}
        <MostReadSection articles={mostReadArticles} />

        {/* ── Quick access tiles — directly under most read, no extra margin ── */}
        <section className="grid grid-cols-3 gap-2">
          {[
            { href: "/pogoda", icon: CloudSun, label: "Pogoda", sublabel: "Bydgoszcz", from: "#0ea5e9", to: "#0891b2" },
            { href: "/rozklad", icon: TramFront, label: "Rozkład", sublabel: "MZK", from: "#3b82f6", to: "#2563eb" },
            { href: "/nekrolog", icon: Heart, label: "Pamięć", sublabel: "Nekrologi", from: "#64748b", to: "#475569" },
          ].map(tile => {
            const Icon = tile.icon;
            return (
              <Link
                key={tile.href}
                to={tile.href}
                className="relative flex flex-col gap-2 overflow-hidden rounded-[1.3rem] p-3 active:scale-[0.96] transition-transform duration-150"
                style={{ background: `linear-gradient(145deg, ${tile.from}, ${tile.to})` }}
              >
                <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.15)_0%,transparent_55%)]" />
                <div className="relative z-10 flex h-8 w-8 items-center justify-center rounded-[0.65rem] bg-white/20">
                  <Icon className="h-4 w-4 text-white" />
                </div>
                <div className="relative z-10">
                  <p className="text-[11.5px] font-black leading-tight text-white">{tile.label}</p>
                  <p className="mt-0.5 text-[9px] font-medium text-white/65">{tile.sublabel}</p>
                </div>
              </Link>
            );
          })}
        </section>

        {/* ── Rolki compact button ── */}
        <RolkiButton firstArticleImg={firstArticleImg} />

        {/* ── Najnowsze ── */}
        {feedArticles.length > 0 && (
          <section className="space-y-1">
            <SectionHead title="Najnowsze" href={activeCategory === "all" ? "/miasto" : `/${activeCategory}`} icon={Newspaper} accentFrom="#2563eb" accentTo="#0891b2" />
            {largeArticles.length > 0 && (
              <div className="space-y-2.5 rounded-[1.5rem] p-2.5" style={{ background: "hsl(var(--muted)/0.25)", border: "1px solid hsl(var(--border)/0.15)" }}>
                {largeArticles.map((a, i) => (
                  <LargeArticleCard key={a._id} article={a} index={i} />
                ))}
              </div>
            )}
            {listArticles.length > 0 && (
              <div
                className="overflow-hidden rounded-[1.4rem]"
                style={{ background: "hsl(var(--card)/0.6)", border: "1px solid hsl(var(--border)/0.25)" }}
              >
                {listArticles.map((a, i) => (
                  <div key={a._id} className={i < listArticles.length - 1 ? "border-b border-border/20" : ""}>
                    <ListCard article={a} index={i} showDivider={false} />
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ── Polecane miejsca ── */}
        <MobilePlacesSection />

        {/* ── Najbliższe wydarzenia ── */}
        <MobileDirectoryEventsSection />

        {/* ── Odkryj kategorie ── */}
        <CategoryExplorer articles={allArticles ?? []} />

        {/* ── Katalog Bydgoski ── */}
        <KatalogSection />

        {/* ── Kontakt — last item, no trailing space ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Link
            to="/kontakt"
            className="relative flex w-full items-center gap-4 overflow-hidden rounded-[1.8rem] border border-border/40 bg-card p-4 active:scale-[0.98] transition-transform duration-150"
          >
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[1rem] shadow-sm"
              style={{ background: "linear-gradient(135deg, #0891b2, #0d9488)" }}
            >
              <Mail className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-black text-foreground leading-tight">Kontakt</p>
              <p className="text-[11px] font-medium text-foreground/55 mt-0.5">Bądź blisko z nami — skontaktuj się</p>
            </div>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
              <ArrowRight className="h-3.5 w-3.5 text-foreground/50" />
            </div>
          </Link>
        </motion.div>

      </div>
    </div>
  );
}