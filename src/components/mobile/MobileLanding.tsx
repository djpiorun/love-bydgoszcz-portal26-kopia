import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link, useNavigate } from "react-router";
import {
  Bookmark,
  CalendarDays,
  ChevronRight,
  Clock,
  CloudSun,
  Flame,
  HeartPulse,
  MapPin,
  Menu,
  Music,
  Newspaper,
  Palette,
  PlayCircle,
  Search,
  Share2,
  TramFront,
  Users,
  Building2,
  TrendingUp,
  Star,
  Zap,
  Heart,
  Ticket,
  X,
  Bell,
  Grid3X3,
  Home,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchBydgoszczWeather, toWeatherSummary } from "@/lib/weather";
import type { WeatherSummary } from "@/lib/weather";
import { HomepageDirectoryFeedSections } from "@/components/landing/HomepageDirectoryFeed";

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { key: "all",           label: "Dla Ciebie",   dot: "bg-primary",      icon: Star },
  { key: "miasto",        label: "Miasto",        dot: "bg-blue-500",     icon: Building2 },
  { key: "rozrywka",      label: "Rozrywka",      dot: "bg-rose-500",     icon: Music },
  { key: "kultura",       label: "Kultura",       dot: "bg-amber-500",    icon: Palette },
  { key: "medyczna",      label: "Medycyna",      dot: "bg-teal-500",     icon: HeartPulse },
  { key: "bydgoszczanie", label: "Bydgoszczanie", dot: "bg-violet-500",   icon: Users },
  { key: "biznes",        label: "Biznes",        dot: "bg-emerald-500",  icon: TrendingUp },
  { key: "gastronomia",   label: "Gastro",        dot: "bg-orange-500",   icon: Flame },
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

// ─── Slide Hero Carousel ──────────────────────────────────────────────────────
// Card-deck shuffle animation: current card slides/rotates out, new one comes in

function HeroCarousel({ articles }: { articles: any[] }) {
  const nav = useNavigate();
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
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
    if (count === 0) {
      setCurrent(0);
      return;
    }
    setCurrent((prev) => (prev >= count ? 0 : prev));
  }, [count]);

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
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
    setIsDragging(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (Math.abs(e.touches[0].clientX - dragStartX.current) > 8) {
      setIsDragging(true);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - dragStartX.current;
    if (Math.abs(dx) > 48 && count > 1) {
      if (dx < 0) goTo(current + 1, 1);
      else goTo(current - 1, -1);
      return;
    }
    startTimer();
    requestAnimationFrame(() => setIsDragging(false));
  };

  if (articles.length === 0) return null;

  const article = articles[current];
  const nextArticle = articles[(current + 1) % count] ?? article;
  const prevArticle = articles[(current - 1 + count) % count] ?? article;
  const backgroundArticle = direction > 0 ? nextArticle : prevArticle;

  const img = article.imageUrl || "/assets/logo-lovebydgoszcz.png";
  const catColor = CAT_COLOR[article.category] || "bg-primary";
  const catLabel = CAT_LABEL[article.category] || article.category;

  const variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? "88%" : "-88%",
      rotate: dir > 0 ? 7 : -7,
      scale: 0.9,
      opacity: 0,
    }),
    center: {
      x: 0,
      rotate: 0,
      scale: 1,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? "-88%" : "88%",
      rotate: dir > 0 ? -7 : 7,
      scale: 0.9,
      opacity: 0,
    }),
  };

  return (
    <div className="relative select-none">
      <div
        className="relative h-[26rem] w-full overflow-hidden rounded-[2rem]"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="absolute inset-0 rounded-[2rem] bg-card shadow-[0_24px_64px_-20px_rgba(0,0,0,0.4)]" />

        <div className="absolute inset-x-5 top-4 bottom-4 overflow-hidden rounded-[1.8rem] opacity-45 scale-[0.94]">
          <img
            src={(backgroundArticle?.imageUrl || "/assets/logo-lovebydgoszcz.png")}
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.08)_0%,rgba(0,0,0,0.28)_100%)]" />
        </div>

        <div className="absolute inset-x-3 top-2 bottom-2 rounded-[1.9rem] border border-border/20 bg-black/10" />

        <AnimatePresence custom={direction} mode="popLayout" initial={false}>
          <motion.div
            key={`${article._id}-${current}`}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <button
              type="button"
              onClick={() => {
                if (!isDragging) nav(articleHref(article));
              }}
              className="relative block h-full w-full text-left"
            >
              <img src={img} alt={article.title} className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_0%,rgba(0,0,0,0)_15%,rgba(0,0,0,0.22)_42%,rgba(0,0,0,0.82)_72%,rgba(0,0,0,0.97)_100%)]" />

              <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
                <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-white shadow-md ${catColor}`}>
                  {catLabel}
                </span>
                <span className="flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 text-[10px] font-semibold text-white/95">
                  <Clock className="h-2.5 w-2.5" />
                  {timeAgo(article.publishedAt)}
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-5 pb-14">
                <h2 className="line-clamp-3 text-[1.65rem] font-black leading-[1.15] text-white drop-shadow-sm">
                  {article.title}
                </h2>
                {article.excerpt ? (
                  <p className="mt-2 line-clamp-2 text-[12.5px] font-medium leading-relaxed text-white/70">
                    {article.excerpt}
                  </p>
                ) : null}
                <div className="mt-3 flex items-center gap-2">
                  {article.author ? (
                    <div className="flex flex-1 min-w-0 items-center gap-2">
                      <div className="h-5 w-5 shrink-0 rounded-full bg-white/25" />
                      <span className="truncate text-[11px] font-semibold text-white/65">{article.author}</span>
                    </div>
                  ) : <span className="flex-1" />}
                  <button
                    type="button"
                    onClick={(e) => e.stopPropagation()}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-black/35 active:scale-90 transition"
                  >
                    <Bookmark className="h-3.5 w-3.5 text-white" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => e.stopPropagation()}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-black/35 active:scale-90 transition"
                  >
                    <Share2 className="h-3.5 w-3.5 text-white" />
                  </button>
                </div>
              </div>
            </button>
          </motion.div>
        </AnimatePresence>
      </div>

      {count > 1 && (
        <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5">
          {Array.from({ length: count }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i, i > current ? 1 : -1)}
              className={`rounded-full transition-all duration-300 ${
                i === current ? "h-2 w-6 bg-white" : "h-2 w-2 bg-white/45"
              }`}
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
  const img = article.imageUrl || "/assets/logo-lovebydgoszcz.png";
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
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,rgba(0,0,0,0.12)_40%,rgba(0,0,0,0.92)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 p-3.5">
        <span className={`mb-2 inline-block rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.16em] text-white ${catColor}`}>
          {catLabel}
        </span>
        <h3 className="line-clamp-3 text-[12.5px] font-black leading-snug text-white">
          {article.title}
        </h3>
        <p className="mt-1.5 text-[10px] font-medium text-white/65">{timeAgo(article.publishedAt)}</p>
      </div>
    </motion.button>
  );
}

// ─── Large article card (first 3 in feed) ─────────────────────────────────────

function LargeArticleCard({ article, index }: { article: any; index: number }) {
  const nav = useNavigate();
  const img = article.imageUrl || "/assets/logo-lovebydgoszcz.png";
  const catColor = CAT_COLOR[article.category] || "bg-primary";
  const catLabel = CAT_LABEL[article.category] || article.category;

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      onClick={() => nav(articleHref(article))}
      className="relative block w-full overflow-hidden rounded-[1.75rem] text-left active:scale-[0.985] transition-transform duration-150 bg-card border border-border/30 shadow-[0_8px_28px_-12px_rgba(0,0,0,0.22)]"
    >
      {/* Image with gradient overlay */}
      <div className="relative h-[12rem] w-full overflow-hidden">
        <img src={img} alt={article.title} className="h-full w-full object-cover transition-transform duration-500" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_30%,rgba(0,0,0,0.65)_100%)]" />
        {/* Category badge */}
        <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.18em] text-white shadow-md ${catColor}`}>
          {catLabel}
        </span>
        {/* Time badge */}
        <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-[9px] font-semibold text-white/90">
          <Clock className="h-2.5 w-2.5" />
          {timeAgo(article.publishedAt)}
        </span>
        {/* Title overlay on image bottom */}
        <div className="absolute inset-x-0 bottom-0 px-4 pb-3">
          <h3 className="line-clamp-2 text-[15.5px] font-black leading-snug text-white drop-shadow-sm">
            {article.title}
          </h3>
        </div>
      </div>
      {/* Excerpt + author below image */}
      {(article.excerpt || article.author) && (
        <div className="px-4 py-3">
          {article.excerpt && (
            <p className="line-clamp-2 text-[12px] font-medium leading-relaxed text-foreground/60">
              {article.excerpt}
            </p>
          )}
          {article.author && (
            <p className="mt-1.5 text-[10.5px] font-semibold text-foreground/40">{article.author}</p>
          )}
        </div>
      )}
    </motion.button>
  );
}

// ─── List card (news feed row) ────────────────────────────────────────────────

function ListCard({ article, index, showDivider = true }: { article: any; index: number; showDivider?: boolean }) {
  const nav = useNavigate();
  const img = article.imageUrl || "/assets/logo-lovebydgoszcz.png";

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: index * 0.04 }}
      onClick={() => nav(articleHref(article))}
      className={`flex w-full items-start gap-3.5 py-3.5 text-left active:bg-muted/40 transition-colors duration-100 rounded-xl px-1 ${showDivider ? "border-b border-border/30" : ""}`}
    >
      <div className="h-[5.25rem] w-[5.25rem] shrink-0 overflow-hidden rounded-[1.1rem] shadow-sm">
        <img src={img} alt={article.title} className="h-full w-full object-cover" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
        <div className="flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${CAT_COLOR[article.category] || "bg-primary"}`} />
          <span className="text-[10px] font-black uppercase tracking-[0.14em] text-foreground/55 dark:text-foreground/65">
            {CAT_LABEL[article.category] || article.category}
          </span>
        </div>
        <h3 className="line-clamp-2 text-[13.5px] font-bold leading-snug text-foreground">
          {article.title}
        </h3>
        <div className="flex items-center gap-1.5 text-[10.5px] text-foreground/50 dark:text-foreground/55">
          <Clock className="h-2.5 w-2.5 shrink-0" />
          <span>{timeAgo(article.publishedAt)}</span>
          {article.author ? (
            <>
              <span className="opacity-50">·</span>
              <span className="truncate">{article.author}</span>
            </>
          ) : null}
        </div>
      </div>
    </motion.button>
  );
}

// ─── Mobile Event Card ────────────────────────────────────────────────────────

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
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
          <span className={`absolute left-2.5 top-2.5 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white ${CAT_COLOR[event.category] || "bg-primary"}`}>
            {CAT_LABEL[event.category] || event.category}
          </span>
          {daysUntil && (
            <span className="absolute bottom-2.5 left-2.5 flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[9px] font-bold text-white">
              <Clock className="h-2.5 w-2.5" />
              {daysUntil}
            </span>
          )}
          {event.price && (
            <span className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold text-foreground shadow-sm">
              <Ticket className="h-2.5 w-2.5 text-primary" />
              {event.price}
            </span>
          )}
          <button
            type="button"
            onClick={e => { e.stopPropagation(); setFav(f => !f); }}
            className={`absolute bottom-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full transition-all ${fav ? "bg-primary text-white" : "bg-black/30 text-white"}`}
          >
            <Heart className={`h-3 w-3 ${fav ? "fill-white" : ""}`} />
          </button>
        </div>
      ) : (
        <div className={`h-[9rem] ${CAT_COLOR[event.category] || "bg-primary"} flex items-center justify-center`}>
          <CalendarDays className="h-10 w-10 text-white/60" />
        </div>
      )}
      <div className="p-3.5">
        <h3 className="line-clamp-2 text-[13px] font-black leading-snug text-foreground mb-2.5">
          {event.title}
        </h3>
        <div className="space-y-1.5 rounded-xl bg-muted/60 p-2.5 text-[10.5px] font-medium text-foreground/65">
          <div className="flex items-center gap-1.5">
            <CalendarDays className="h-3 w-3 shrink-0 text-primary" />
            <span>{dateStr}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3 w-3 shrink-0 text-primary" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
        </div>
      </div>
    </motion.button>
  );
}

// ─── Live update row (clickable) ──────────────────────────────────────────────

function LiveRow({ update, last }: { update: any; last: boolean }) {
  const nav = useNavigate();
  return (
    <button
      type="button"
      onClick={() => nav("/aktualizacje")}
      className={`flex w-full gap-3 text-left active:bg-muted/30 transition-colors rounded-lg px-1 ${last ? "" : "pb-3.5"}`}
    >
      <div className="flex w-4 shrink-0 flex-col items-center pt-0.5">
        <span className="relative flex h-3 w-3 shrink-0 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-35" />
          <span className="relative h-2 w-2 rounded-full bg-primary" />
        </span>
        {!last && <div className="mt-1 flex-1 w-px bg-border/40" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-black text-primary">{fmtTime(update.publishedAt)}</span>
          {update.category ? (
            <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold text-white ${CAT_COLOR[update.category] || "bg-muted"}`}>
              {CAT_LABEL[update.category] || update.category}
            </span>
          ) : null}
        </div>
        <p className="text-[13px] font-bold leading-snug text-foreground line-clamp-2">{update.title}</p>
        {update.location ? (
          <p className="mt-1 flex items-center gap-1 text-[10.5px] text-foreground/55 dark:text-foreground/60">
            <MapPin className="h-2.5 w-2.5 shrink-0" />
            {update.location}
          </p>
        ) : null}
      </div>
    </button>
  );
}

// ─── Section header ───────────────────────────────────────────────────────────

function SectionHead({ title, href, icon: Icon, badge }: { title: string; href: string; icon?: any; badge?: string }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        {Icon && (
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary/12 dark:bg-primary/20">
            <Icon className="h-3.5 w-3.5 text-primary" />
          </div>
        )}
        <h2 className="text-[15px] font-black tracking-[-0.02em] text-foreground">{title}</h2>
        {badge && (
          <span className="rounded-full bg-primary px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-primary-foreground">
            {badge}
          </span>
        )}
      </div>
      <Link to={href} className="flex items-center gap-0.5 text-[12px] font-bold text-primary active:opacity-70">
        Więcej <ChevronRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

// ─── Author card ──────────────────────────────────────────────────────────────

function AuthorCard({ author }: { author: any }) {
  const nav = useNavigate();
  const href = `/autor/${author.slug || (author.name ?? "autor").toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <button
      type="button"
      onClick={() => nav(href)}
      className="flex items-center gap-3 rounded-[1.4rem] border border-border/40 bg-card p-3.5 text-left active:scale-[0.985] transition-transform duration-150 w-full"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[1rem] bg-primary/10">
        {author.image ? (
          <img src={author.image} alt={author.name ?? ""} className="h-full w-full object-cover" />
        ) : (
          <Users className="h-5 w-5 text-primary" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-black text-foreground">{author.name || "Autor"}</p>
        <p className="truncate text-[11px] font-medium text-foreground/55 dark:text-foreground/60">
          {(author as any)?.subtitle || "Redakcja Love Bydgoszcz"}
        </p>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-foreground/40" />
    </button>
  );
}

// ─── Breaking news ticker ─────────────────────────────────────────────────────

function BreakingTicker({ updates }: { updates: any[] }) {
  const [idx, setIdx] = useState(0);
  const nav = useNavigate();

  useEffect(() => {
    if (updates.length < 2) return;
    const t = setInterval(() => setIdx(i => (i + 1) % updates.length), 4500);
    return () => clearInterval(t);
  }, [updates.length]);

  if (updates.length === 0) return null;
  const current = updates[idx];

  return (
    <button
      type="button"
      onClick={() => nav("/aktualizacje")}
      className="flex w-full items-center gap-3 overflow-hidden rounded-[1.25rem] border border-primary/20 bg-primary/8 dark:bg-primary/12 px-3.5 py-2.5 text-left active:scale-[0.985] transition-transform duration-150"
    >
      <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-primary-foreground">
        <Bell className="h-2.5 w-2.5" />
        Nowe
      </span>
      <AnimatePresence mode="wait">
        <motion.p
          key={idx}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.2 }}
          className="min-w-0 flex-1 truncate text-[12px] font-bold text-foreground"
        >
          {current?.title}
        </motion.p>
      </AnimatePresence>
      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-primary" />
    </button>
  );
}

// ─── Menu overlay ─────────────────────────────────────────────────────────────

function MenuOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate();
  const items = [
    { href: "/", icon: Home, label: "Strona główna" },
    { href: "/miasto", icon: Building2, label: "Miasto" },
    { href: "/rozrywka", icon: Music, label: "Rozrywka" },
    { href: "/kultura", icon: Palette, label: "Kultura" },
    { href: "/medyczna", icon: HeartPulse, label: "Medycyna" },
    { href: "/bydgoszczanie", icon: Users, label: "Bydgoszczanie" },
    { href: "/biznes", icon: TrendingUp, label: "Biznes" },
    { href: "/gastronomia", icon: Flame, label: "Gastronomia" },
    { href: "/pogoda", icon: CloudSun, label: "Pogoda" },
    { href: "/rozklad", icon: TramFront, label: "Rozkład MZK" },
    { href: "/nekrolog", icon: Heart, label: "Strefa Pamięci" },
    { href: "/aktualizacje", icon: Bell, label: "Aktualizacje" },
    { href: "/autor", icon: Users, label: "Autorzy" },
  ];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[140] bg-black/40"
          />
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed left-0 right-0 top-0 z-[150] bg-background/98 shadow-xl"
            style={{ backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }}
          >
            <div className="flex items-center justify-between border-b border-border/20 px-4 py-3">
              <img src="/assets/logo-lovebydgoszcz.png" alt="Love Bydgoszcz" className="h-9 w-9 object-contain" />
              <button type="button" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full bg-muted active:scale-90 transition">
                <X className="h-4 w-4 text-foreground" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 p-4 pb-6">
              {items.map(item => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => { nav(item.href); onClose(); }}
                    className="flex flex-col items-center gap-2 rounded-[1.25rem] bg-muted/60 p-3.5 active:scale-[0.95] transition-transform duration-150"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-[0.85rem] bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <span className="text-center text-[10.5px] font-bold leading-tight text-foreground">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function MobileLanding() {
  const nav = useNavigate();
  const [activeCategory, setActiveCategory] = useState<CategoryKey>("all");
  const [menuOpen, setMenuOpen] = useState(false);

  const articles = useQuery(api.articles.list, {
    category: activeCategory === "all" ? undefined : (activeCategory as any),
    limit: 16,
  });
  const updates = useQuery(api.updates.list, {});
  const authors = useQuery(api.users.getAuthors, {});
  const events = useQuery(api.events.getUpcoming, { limit: 6 });

  const heroArticles = articles?.slice(0, 4) ?? [];

  const featuredArticles = useMemo(() => {
    if (!articles) return [];
    const seen = new Set<string>();
    const result: typeof articles = [];
    for (const a of articles) {
      if (!seen.has(a.category) && FEATURED_CATEGORIES.includes(a.category as any)) {
        seen.add(a.category);
        result.push(a);
      }
      if (result.length >= 6) break;
    }
    return result;
  }, [articles]);

  const feedArticles = articles?.slice(4) ?? [];
  const largeArticles = feedArticles.slice(0, 3);
  const listArticles = feedArticles.slice(3, 11);
  const latestUpdates = useMemo(() => (updates ?? []).slice(0, 4), [updates]);
  const tickerUpdates = useMemo(() => (updates ?? []).slice(0, 5), [updates]);

  const today = new Date().toLocaleDateString("pl-PL", {
    weekday: "long", day: "numeric", month: "long",
  });

  return (
    <div className="min-h-screen bg-background pb-[calc(5rem+env(safe-area-inset-bottom,0px))]">
      {/* ── Top bar ── */}
      <div className="mobile-blur-budget sticky top-0 z-[130] border-b border-border/20 bg-background/95 pt-safe">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => nav("/")}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[1rem] border border-border/40 bg-card/90 shadow-sm"
            aria-label="Love Bydgoszcz"
          >
            <img
              src="/assets/logo-lovebydgoszcz.png"
              alt="Love Bydgoszcz"
              className="h-9 w-9 object-contain"
            />
          </button>

          <div className="min-w-0 flex-1 text-right">
            <p className="truncate text-[10px] font-black uppercase tracking-[0.18em] text-foreground/50">
              {today}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <WeatherChip />
            <button
              type="button"
              onClick={() => nav("/szukaj")}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border/50 bg-card text-foreground shadow-sm active:scale-95"
              aria-label="Szukaj"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border/50 bg-card text-foreground shadow-sm active:scale-95"
              aria-label="Menu"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Slide-down menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-b border-border/20 bg-background/98"
            >
              <div className="grid grid-cols-4 gap-2 p-4">
                {[
                  { href: "/", icon: Home, label: "Główna" },
                  { href: "/miasto", icon: Building2, label: "Miasto" },
                  { href: "/rozrywka", icon: Music, label: "Rozrywka" },
                  { href: "/kultura", icon: Palette, label: "Kultura" },
                  { href: "/medyczna", icon: HeartPulse, label: "Medycyna" },
                  { href: "/bydgoszczanie", icon: Users, label: "Bydgoszczanie" },
                  { href: "/biznes", icon: TrendingUp, label: "Biznes" },
                  { href: "/gastronomia", icon: Flame, label: "Gastro" },
                  { href: "/pogoda", icon: CloudSun, label: "Pogoda" },
                  { href: "/rozklad", icon: TramFront, label: "Rozkład" },
                  { href: "/nekrolog", icon: Heart, label: "Pamięć" },
                  { href: "/aktualizacje", icon: Bell, label: "Aktual." },
                ].map(item => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => { nav(item.href); setMenuOpen(false); }}
                      className="flex flex-col items-center gap-1.5 rounded-[1rem] p-2.5 active:bg-muted/60 transition-colors"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-[0.75rem] bg-primary/10">
                        <Icon className="h-4.5 w-4.5 text-primary" />
                      </div>
                      <span className="text-[9.5px] font-bold text-foreground/70">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Category pills — no "Live" badge */}
        <div className="flex gap-2 overflow-x-auto px-4 py-2.5 scrollbar-hide border-b border-border/15">
          {CATEGORIES.map(cat => {
            const Icon = cat.icon;
            const active = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCategory(cat.key)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition-all duration-200 active:scale-95 ${
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted/60 text-foreground/65 hover:bg-muted"
                }`}
              >
                <Icon className="h-3 w-3 shrink-0" />
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-6 px-4 pt-4">
        {/* Hero carousel */}
        {heroArticles.length > 0 && (
          <HeroCarousel articles={heroArticles} />
        )}

        {/* Featured — 6 articles, 1 per category */}
        {featuredArticles.length > 0 && (
          <section className="space-y-3">
            <SectionHead title="Polecamy" href="/miasto" icon={Star} />
            <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide -mx-4 px-4">
              {featuredArticles.map((a, i) => (
                <FeaturedCard key={a._id} article={a} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* Quick access tiles — no header, no "Więcej" */}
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

        {/* Aktualizacje — no "Na żywo" badge, each row clickable */}
        {latestUpdates.length > 0 && (
          <section className="space-y-3">
            <SectionHead title="Aktualizacje" href="/aktualizacje" icon={Zap} />
            <div className="rounded-[1.5rem] border border-border/35 bg-card p-4 shadow-sm">
              {latestUpdates.map((u, i) => (
                <LiveRow key={u._id} update={u} last={i === latestUpdates.length - 1} />
              ))}
            </div>
          </section>
        )}

        {/* Events — horizontally scrollable */}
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

        {/* Najnowsze — first 3 large, next 8 list */}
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

        {/* Polecane miejsca — HomepageDirectoryFeedSections has its own header, no duplicate SectionHead */}
        <section className="-mx-4">
          <HomepageDirectoryFeedSections sections={["places"]} />
        </section>

        {/* Authors */}
        {authors && authors.length > 0 && (
          <section className="space-y-3 pb-2 px-0">
            <SectionHead title="Autorzy" href="/autor" icon={Users} />
            {authors.slice(0, 3).map(author => (
              <AuthorCard key={(author as any)._id} author={author} />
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