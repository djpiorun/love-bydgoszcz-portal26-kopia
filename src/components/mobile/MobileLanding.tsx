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
  Menu,
  Moon,
  Music,
  Newspaper,
  Palette,
  PlayCircle,
  Search,
  Sun,
  TramFront,
  Users,
  Building2,
  TrendingUp,
  Star,
  Zap,
  Heart,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchBydgoszczWeather, toWeatherSummary } from "@/lib/weather";
import type { WeatherSummary } from "@/lib/weather";
import { fetchHomepageFeed, buildDirectoryHref, buildDirectoryListingHref, getPortalReturnUrl, type HomepageFeedPlace, type HomepageFeedEvent } from "@/lib/homepage-feed";

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { key: "all",           label: "Dla Ciebie",   dot: "bg-primary",      icon: Star,        href: null },
  { key: "miasto",        label: "Miasto",        dot: "bg-blue-500",     icon: Building2,   href: "/miasto" },
  { key: "rozrywka",      label: "Rozrywka",      dot: "bg-rose-500",     icon: Music,       href: "/rozrywka" },
  { key: "kultura",       label: "Kultura",       dot: "bg-amber-500",    icon: Palette,     href: "/kultura" },
  { key: "medyczna",      label: "Medycyna",      dot: "bg-teal-500",     icon: HeartPulse,  href: "/medyczna" },
  { key: "bydgoszczanie", label: "Bydgoszczanie", dot: "bg-violet-500",   icon: Users,       href: "/bydgoszczanie" },
  { key: "biznes",        label: "Biznes",        dot: "bg-emerald-500",  icon: TrendingUp,  href: "/biznes" },
  { key: "gastronomia",   label: "Gastro",        dot: "bg-orange-500",   icon: Flame,       href: "/gastronomia" },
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

// ─── Dark mode hook ───────────────────────────────────────────────────────────

function useDarkMode() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"));
  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };
  return { isDark, toggle };
}

// ─── Weather chip ─────────────────────────────────────────────────────────────

function WeatherChip() {
  const [w, setW] = useState<WeatherSummary | null>(null);
  const nav = useNavigate();
  useEffect(() => {
    fetchBydgoszczWeather().then(d => { if (d) setW(toWeatherSummary(d)); }).catch(() => undefined);
  }, []);
  return (
    <button
      type="button"
      onClick={() => nav("/pogoda")}
      className="flex h-8 items-center gap-1.5 rounded-full bg-sky-500/12 px-3 text-[11px] font-bold text-sky-700 transition-all active:scale-95 dark:bg-sky-400/20 dark:text-sky-200"
    >
      <CloudSun className="h-3.5 w-3.5" />
      {w ? `${w.temp}°C` : "—"}
    </button>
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
                  {/* Very strong bottom gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/5" />
                  {/* Content pinned to very bottom: category → name → address */}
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
                  {/* Image area */}
                  <div className="relative h-[8rem] overflow-hidden">
                    {img ? (
                      <img src={img} alt={event.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                        <CalendarDays className="h-10 w-10 text-primary/25" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    {/* Date badge overlay */}
                    <div className="absolute left-3 bottom-3 flex flex-col items-center overflow-hidden rounded-[0.7rem] border border-white/20 shadow-md min-w-[2.5rem]">
                      <div className="bg-primary px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.08em] text-primary-foreground w-full text-center">
                        {monthStr}
                      </div>
                      <div className="bg-white/95 px-2 py-0.5 text-[1.1rem] font-black leading-none text-slate-900 w-full text-center">
                        {dayStr}
                      </div>
                    </div>
                    {/* Soon badge */}
                    {isSoon && (
                      <span className="absolute right-3 top-3 rounded-full bg-rose-500 px-2 py-0.5 text-[9px] font-black text-white shadow-sm">
                        {soonLabel}
                      </span>
                    )}
                  </div>
                  {/* Content */}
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

// ─── Slide Hero Carousel — card-shuffle animation ─────────────────────────────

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
    if (Math.abs(e.touches[0].clientX - dragStartX.current) > 8) setIsDragging(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - dragStartX.current;
    if (Math.abs(dx) > 44 && count > 1) {
      if (dx < 0) goTo(current + 1, 1);
      else goTo(current - 1, -1);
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

  // Card-shuffle: cards fly out beyond frame with rotation, like shuffling a deck
  const variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? "115%" : "-115%",
      rotate: dir > 0 ? 10 : -10,
      scale: 0.88,
      opacity: 0.5,
    }),
    center: {
      x: 0,
      rotate: 0,
      scale: 1,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? "-115%" : "115%",
      rotate: dir > 0 ? -10 : 10,
      scale: 0.88,
      opacity: 0.5,
    }),
  };

  return (
    <div className="relative select-none">
      {/* Outer wrapper: overflow-hidden clips the flying cards */}
      <div
        className="relative overflow-hidden rounded-[2rem]"
        style={{ height: "28rem" }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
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
              duration: 0.38,
              ease: [0.22, 0.68, 0.36, 1.0],
              opacity: { duration: 0.22 },
            }}
            className="absolute inset-0 shadow-[0_16px_48px_-16px_rgba(0,0,0,0.35)]"
            style={{ transformOrigin: "center bottom" }}
          >
            <button
              type="button"
              onClick={() => { if (!isDragging) nav(articleHref(article)); }}
              className="relative block h-full w-full text-left overflow-hidden rounded-[2rem]"
            >
              <img src={img} alt={article.title} className="absolute inset-0 h-full w-full object-cover" />
              {/* Strong gradient from bottom */}
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_0%,rgba(0,0,0,0.05)_28%,rgba(0,0,0,0.5)_58%,rgba(0,0,0,0.88)_82%,rgba(0,0,0,0.97)_100%)]" />

              {/* Category + time — top */}
              <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
                <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-white shadow-md ${catColor}`}>
                  {catLabel}
                </span>
                <span className="flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1 text-[10px] font-semibold text-white/90 backdrop-blur-sm">
                  <Clock className="h-2.5 w-2.5" />
                  {timeAgo(article.publishedAt)}
                </span>
              </div>

              {/* Bottom content: title + excerpt + author + Czytaj */}
              <div className="absolute inset-x-0 bottom-0 px-4 pb-4">
                <h2 className="line-clamp-2 text-[1.4rem] font-black leading-[1.2] text-white drop-shadow-sm">
                  {article.title}
                </h2>
                {article.excerpt && (
                  <p className="mt-1 line-clamp-2 text-[11.5px] font-medium leading-relaxed text-white/65">
                    {article.excerpt}
                  </p>
                )}
                {/* Author + Czytaj button — pinned to very bottom */}
                <div className="mt-2.5 flex items-center justify-between">
                  {article.author ? (
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full border-2 border-white/40 bg-white/20 shadow-sm">
                        {article.authorImage ? (
                          <img src={article.authorImage} alt={article.author} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[11px] font-black text-white/90">
                            {article.author.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <span className="text-[11px] font-semibold text-white/80">{article.author}</span>
                    </div>
                  ) : <span />}
                  {/* Redesigned Czytaj button */}
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); nav(articleHref(article)); }}
                    className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[11px] font-black text-slate-900 shadow-lg active:scale-95 transition-transform duration-150"
                  >
                    Czytaj
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </button>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dots — directly below the card, close to it */}
      {count > 1 && (
        <div className="mt-2 flex items-center justify-center gap-1.5">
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

// ─── Featured horizontal card (1 per category) ────────────────────────────────

function FeaturedCard({ article, index }: { article: any; index: number }) {
  const nav = useNavigate();
  const img = article.imageUrl || "/logo-love-bydgoszcz.png";
  const catColor = CAT_COLOR[article.category] || "bg-primary";
  const catLabel = CAT_LABEL[article.category] || article.category;

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.32, delay: index * 0.06 }}
      onClick={() => nav(articleHref(article))}
      className="relative block h-[14rem] w-[10.5rem] shrink-0 overflow-hidden rounded-[1.75rem] text-left active:scale-[0.97] transition-transform duration-150 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.35)]"
    >
      <img src={img} alt={article.title} className="absolute inset-0 h-full w-full object-cover" />
      {/* Gradient: transparent top → dark bottom */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,rgba(0,0,0,0.08)_45%,rgba(0,0,0,0.88)_100%)]" />
      {/* Category badge — moved higher, at top-2 */}
      <div className="absolute left-3 top-2">
        <span className={`inline-block rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.16em] text-white ${catColor}`}>
          {catLabel}
        </span>
      </div>
      {/* Title + excerpt pinned to bottom */}
      <div className="absolute inset-x-0 bottom-0 p-3.5">
        <h3 className="line-clamp-3 text-[12.5px] font-black leading-snug text-white">
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="mt-1 line-clamp-2 text-[10px] font-medium leading-relaxed text-white/65">
            {article.excerpt}
          </p>
        )}
      </div>
    </motion.button>
  );
}

// ─── Large article card (first 3 in feed) — full image overlay style ──────────

function LargeArticleCard({ article, index }: { article: any; index: number }) {
  const nav = useNavigate();
  const img = article.imageUrl || "/logo-love-bydgoszcz.png";
  const catColor = CAT_COLOR[article.category] || "bg-primary";
  const catLabel = CAT_LABEL[article.category] || article.category;
  const topGradient = CAT_GRADIENT_TOP[article.category] || "from-slate-900/85 via-slate-900/40 to-transparent";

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
      {/* Top gradient in category color — extends to 50% of image */}
      <div className={`absolute inset-x-0 top-0 h-[50%] bg-gradient-to-b ${topGradient}`} />
      {/* Bottom gradient for category/date */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_45%,rgba(0,0,0,0.75)_80%,rgba(0,0,0,0.92)_100%)]" />
      {/* Title + excerpt at top */}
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
      {/* Category + date at bottom */}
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

// ─── List card (news feed row) ────────────────────────────────────────────────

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
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      onClick={() => nav(`/wydarzenie/${event._id}`)}
      className="relative block w-[13.5rem] shrink-0 overflow-hidden rounded-[1.75rem] text-left active:scale-[0.97] transition-transform duration-150 bg-card border border-border/40 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.18)]"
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

// ─── Live update row — timeline style ────────────────────────────────────────

function LiveRow({ update, last }: { update: any; last: boolean }) {
  const nav = useNavigate();
  return (
    <button
      type="button"
      onClick={() => nav("/aktualizacje")}
      className="flex w-full items-stretch gap-0 text-left active:bg-muted/20 transition-colors rounded-xl"
    >
      {/* Timeline column */}
      <div className="flex flex-col items-center shrink-0 w-12 pt-1">
        {/* Time */}
        <span className="text-[10px] font-black text-primary tabular-nums leading-none">{fmtTime(update.publishedAt)}</span>
        {/* Dot with ring */}
        <div className="mt-1.5 relative flex items-center justify-center">
          <div className="h-3 w-3 rounded-full bg-primary shadow-[0_0_0_3px_hsl(var(--primary)/0.15)]" />
        </div>
        {/* Vertical connector */}
        {!last && <div className="mt-1 w-[1.5px] flex-1 bg-gradient-to-b from-primary/40 to-border/30 min-h-[2.5rem]" />}
      </div>

      {/* Content */}
      <div className={`flex-1 min-w-0 pl-2 pb-4 pt-0.5 ${!last ? "" : ""}`}>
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

function SectionHead({ title, href, icon: Icon }: { title: string; href: string; icon: React.ElementType }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-[0.6rem] bg-primary/10">
          <Icon className="h-3.5 w-3.5 text-primary" />
        </div>
        <span className="text-[14px] font-black text-foreground">{title}</span>
      </div>
      <Link to={href} className="flex items-center gap-1 text-[11px] font-bold text-primary/70 active:scale-95 transition">
        Więcej <ChevronRight className="h-3 w-3" />
      </Link>
    </div>
  );
}

// ─── Menu overlay — app-like full-screen style ────────────────────────────────

function MenuOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate();
  const { isDark, toggle: toggleDark } = useDarkMode();

  const categories = [
    { href: "/miasto", label: "Miasto", color: "bg-blue-500", textColor: "text-blue-600 dark:text-blue-400", bgLight: "bg-blue-50 dark:bg-blue-500/10", icon: Building2 },
    { href: "/rozrywka", label: "Rozrywka", color: "bg-rose-500", textColor: "text-rose-600 dark:text-rose-400", bgLight: "bg-rose-50 dark:bg-rose-500/10", icon: Music },
    { href: "/kultura", label: "Kultura", color: "bg-amber-500", textColor: "text-amber-600 dark:text-amber-400", bgLight: "bg-amber-50 dark:bg-amber-500/10", icon: Palette },
    { href: "/biznes", label: "Biznes", color: "bg-emerald-500", textColor: "text-emerald-600 dark:text-emerald-400", bgLight: "bg-emerald-50 dark:bg-emerald-500/10", icon: TrendingUp },
    { href: "/gastronomia", label: "Gastronomia", color: "bg-orange-500", textColor: "text-orange-600 dark:text-orange-400", bgLight: "bg-orange-50 dark:bg-orange-500/10", icon: Flame },
    { href: "/bydgoszczanie", label: "Bydgoszczanie", color: "bg-violet-500", textColor: "text-violet-600 dark:text-violet-400", bgLight: "bg-violet-50 dark:bg-violet-500/10", icon: Users },
    { href: "/medyczna", label: "Medycyna", color: "bg-teal-500", textColor: "text-teal-600 dark:text-teal-400", bgLight: "bg-teal-50 dark:bg-teal-500/10", icon: HeartPulse },
  ];

  const services = [
    { href: "/aktualizacje", label: "Aktualizacje", sublabel: "Na żywo", color: "bg-yellow-500", icon: Zap },
    { href: "/pogoda", label: "Pogoda", sublabel: "Bydgoszcz", color: "bg-sky-500", icon: CloudSun },
    { href: "/rozklad", label: "Rozkład MZK", sublabel: "Komunikacja", color: "bg-blue-600", icon: TramFront },
    { href: "/nekrolog", label: "Strefa Pamięci", sublabel: "Nekrologi", color: "bg-slate-500", icon: Heart },
    { href: "/autor", label: "Autorzy", sublabel: "Redakcja", color: "bg-primary", icon: Users },
  ];

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-[200] bg-black/65 backdrop-blur-[6px]"
          />
          {/* Full-height drawer from right */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 z-[210] w-[88vw] max-w-[340px] flex flex-col bg-background"
            style={{ paddingTop: "env(safe-area-inset-top, 0px)", boxShadow: "-8px 0 40px rgba(0,0,0,0.25)" }}
          >
            {/* Header with logo + close */}
            <div className="flex items-center justify-between px-5 pt-5 pb-3">
              <img
                src="/logo-love-bydgoszcz.png"
                alt="Love Bydgoszcz"
                className="h-8 w-auto object-contain"
                style={{ maxWidth: "140px" }}
              />
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-muted/80 text-foreground/60 active:scale-90 transition"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-5">
              {/* Categories — 3-column icon grid */}
              <div>
                <p className="mb-2.5 px-1 text-[10px] font-black uppercase tracking-[0.2em] text-foreground/35">Kategorie</p>
                <div className="grid grid-cols-3 gap-2">
                  {categories.map(item => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.href}
                        type="button"
                        onClick={() => { nav(item.href); onClose(); }}
                        className={`flex flex-col items-center gap-2 rounded-[1.2rem] p-3 active:scale-[0.95] transition-transform duration-150 ${item.bgLight}`}
                      >
                        <span className={`flex h-10 w-10 items-center justify-center rounded-[0.85rem] ${item.color} shadow-sm`}>
                          <Icon className="h-5 w-5 text-white" />
                        </span>
                        <span className={`text-[10.5px] font-bold leading-tight text-center ${item.textColor}`}>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Services — list style */}
              <div>
                <p className="mb-2.5 px-1 text-[10px] font-black uppercase tracking-[0.2em] text-foreground/35">Usługi</p>
                <div className="space-y-1.5">
                  {services.map(item => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.href}
                        type="button"
                        onClick={() => { nav(item.href); onClose(); }}
                        className="flex w-full items-center gap-3 rounded-[1rem] bg-muted/50 px-3.5 py-3 active:scale-[0.98] transition-transform duration-150"
                      >
                        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.75rem] ${item.color}`}>
                          <Icon className="h-4.5 w-4.5 text-white" />
                        </span>
                        <div className="flex-1 text-left">
                          <p className="text-[13px] font-bold text-foreground leading-tight">{item.label}</p>
                          <p className="text-[10px] font-medium text-foreground/45">{item.sublabel}</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-foreground/25 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer — dark/light toggle */}
            <div className="px-4 py-3 border-t border-border/20 space-y-2" style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}>
              <button
                type="button"
                onClick={toggleDark}
                className="flex w-full items-center justify-between rounded-[1rem] bg-muted/60 px-4 py-3 active:scale-[0.98] transition-transform duration-150"
              >
                <div className="flex items-center gap-3">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-[0.65rem] ${isDark ? "bg-amber-500" : "bg-slate-700"}`}>
                    {isDark ? <Sun className="h-4 w-4 text-white" /> : <Moon className="h-4 w-4 text-white" />}
                  </span>
                  <span className="text-[13px] font-bold text-foreground">
                    {isDark ? "Tryb dzienny" : "Tryb nocny"}
                  </span>
                </div>
                <div className={`relative h-6 w-11 rounded-full transition-colors duration-300 ${isDark ? "bg-amber-500" : "bg-slate-300 dark:bg-slate-600"}`}>
                  <div className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${isDark ? "translate-x-5" : "translate-x-0.5"}`} />
                </div>
              </button>
              <p className="text-center text-[10px] font-medium text-foreground/25">Love Bydgoszcz · Portal miejski</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function MobileLanding() {
  const [activeCategory, setActiveCategory] = useState<CategoryKey>("all");
  const [menuOpen, setMenuOpen] = useState(false);
  const nav = useNavigate();

  const allArticles = useQuery(api.articles.list, { limit: 20 });
  const updates = useQuery(api.updates.list, {});
  const events = useQuery(api.events.list, { limit: 8 });
  const authors = useQuery(api.users.getAuthors, {});

  const heroArticles = useMemo(() => (allArticles ?? []).slice(0, 4), [allArticles]);

  const featuredArticles = useMemo(() => {
    const seen = new Set<string>();
    const result: any[] = [];
    for (const cat of FEATURED_CATEGORIES) {
      const a = (allArticles ?? []).find(x => x.category === cat && !seen.has(x._id));
      if (a) { seen.add(a._id); result.push(a); }
    }
    return result;
  }, [allArticles]);

  const feedArticles = useMemo(() => {
    const base = activeCategory === "all" ? (allArticles ?? []) : (allArticles ?? []).filter(a => a.category === activeCategory);
    return base.slice(0, 11);
  }, [allArticles, activeCategory]);

  const largeArticles = feedArticles.slice(0, 3);
  const listArticles = feedArticles.slice(3);
  const latestUpdates = useMemo(() => (updates ?? []).slice(0, 4), [updates]);

  const today = new Date();
  const dayName = today.toLocaleDateString("pl-PL", { weekday: "long" });
  const dateStr = today.toLocaleDateString("pl-PL", { day: "numeric", month: "long" });

  return (
    <div className="min-h-screen bg-background">
      <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />

      {/* ── Top bar ── */}
      <div
        className="sticky top-0 z-[120] bg-background/95 border-b border-border/20"
        style={{ backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }}
      >
        {/* Single row: logo left (vertically centered), date+controls right */}
        <div className="flex items-center justify-between px-4 py-2.5">
          {/* Logo — left, vertically centered */}
          <Link to="/">
            <img
              src="/logo-love-bydgoszcz.png"
              alt="Love Bydgoszcz"
              className="h-9 w-auto object-contain block"
              style={{ maxWidth: "160px" }}
            />
          </Link>
          {/* Right side: date row on top, controls below */}
          <div className="flex flex-col items-end gap-1">
            {/* Day + date */}
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-semibold capitalize text-foreground/45">{dayName},</span>
              <span className="text-[10px] font-bold capitalize text-foreground/65">{dateStr}</span>
            </div>
            {/* Weather + search + menu */}
            <div className="flex items-center gap-1.5">
              <WeatherChip />
              <Link
                to="/szukaj"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-border/50 bg-card/80 active:scale-90 transition"
              >
                <Search className="h-3.5 w-3.5 text-foreground/70" />
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-border/50 bg-card/80 active:scale-90 transition"
              >
                <Menu className="h-3.5 w-3.5 text-foreground/70" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Scrollable content ── */}
      <div className="space-y-5 px-4 pt-4 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))]">

        {/* Category pills */}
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

        {/* Hero carousel */}
        {heroArticles.length > 0 && (
          <HeroCarousel articles={heroArticles} />
        )}

        {/* Polecamy */}
        {featuredArticles.length > 0 && (
          <section className="space-y-3">
            <SectionHead title="Polecamy" href="/miasto" icon={Star} />
            <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4">
              {featuredArticles.map((a, i) => (
                <FeaturedCard key={a._id} article={a} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* Quick access tiles */}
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

        {/* Aktualizacje */}
        {latestUpdates.length > 0 && (
          <section className="space-y-3">
            <SectionHead title="Aktualizacje" href="/aktualizacje" icon={Zap} />
            <div className="rounded-[1.5rem] border border-border/35 bg-card px-3 py-3 shadow-sm">
              {latestUpdates.map((u, i) => (
                <LiveRow key={u._id} update={u} last={i === latestUpdates.length - 1} />
              ))}
            </div>
          </section>
        )}

        {/* Events from portal */}
        {events && events.length > 0 && (
          <section className="space-y-3">
            <SectionHead title="Wydarzenia" href="/wydarzenia" icon={CalendarDays} />
            <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide -mx-4 px-4">
              {events.map((event, i) => (
                <MobileEventCard key={event._id} event={event} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* Najnowsze */}
        {feedArticles.length > 0 && (
          <section className="space-y-3">
            <SectionHead title="Najnowsze" href={activeCategory === "all" ? "/miasto" : `/${activeCategory}`} icon={Newspaper} />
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

        {/* Polecane miejsca */}
        <MobilePlacesSection />

        {/* Najbliższe wydarzenia — from directory feed */}
        <MobileDirectoryEventsSection />

        {/* Authors */}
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

        {/* Bottom tiles */}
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