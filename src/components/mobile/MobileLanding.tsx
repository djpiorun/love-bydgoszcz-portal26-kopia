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
  Music,
  Newspaper,
  Palette,
  PlayCircle,
  Search,
  Share2,
  TramFront,
  Users,
  Zap,
  Building2,
  TrendingUp,
  Radio,
  Bell,
  Star,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { fetchBydgoszczWeather, toWeatherSummary } from "@/lib/weather";
import type { WeatherSummary } from "@/lib/weather";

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

const CAT_ROUTE: Record<string, string> = {
  all: "/miasto", miasto: "/miasto", rozrywka: "/rozrywka",
  kultura: "/kultura", medyczna: "/medyczna", bydgoszczanie: "/bydgoszczanie",
  biznes: "/biznes", gastronomia: "/gastronomia",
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
      className="flex h-8 items-center gap-1.5 rounded-full bg-sky-500/12 px-3 text-[11px] font-bold text-sky-600 transition-all active:scale-95 dark:bg-sky-400/15 dark:text-sky-300"
    >
      <CloudSun className="h-3.5 w-3.5" />
      {w ? `${w.temp}°C` : "—"}
    </button>
  );
}

// ─── Hero card ────────────────────────────────────────────────────────────────

function HeroCard({ article }: { article: any }) {
  const nav = useNavigate();
  const img = article.imageUrl || "/assets/logo-lovebydgoszcz.png";
  const catColor = CAT_COLOR[article.category] || "bg-primary";
  const catLabel = CAT_LABEL[article.category] || article.category;

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => nav(articleHref(article))}
      className="relative block h-[26rem] w-full overflow-hidden rounded-[2rem] text-left active:scale-[0.983] transition-transform duration-200"
      style={{ boxShadow: "0 32px 80px -24px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.06)" }}
    >
      <img src={img} alt={article.title} className="absolute inset-0 h-full w-full object-cover" />
      {/* cinematic gradient */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 15%, rgba(0,0,0,0.22) 42%, rgba(0,0,0,0.82) 72%, rgba(0,0,0,0.97) 100%)" }} />
      {/* subtle vignette */}
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.18) 100%)" }} />

      {/* top row */}
      <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
        <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-white shadow-lg ${catColor}`}>
          {catLabel}
        </span>
        <span className="flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold text-white/90" style={{ background: "rgba(0,0,0,0.42)", backdropFilter: "blur(12px)" }}>
          <Clock className="h-2.5 w-2.5" />
          {timeAgo(article.publishedAt)}
        </span>
      </div>

      {/* bottom content */}
      <div className="absolute inset-x-0 bottom-0 p-5 pb-6">
        <h2 className="line-clamp-3 text-[1.65rem] font-black leading-[1.15] text-white" style={{ textShadow: "0 2px 12px rgba(0,0,0,0.4)" }}>
          {article.title}
        </h2>
        {article.excerpt ? (
          <p className="mt-2 line-clamp-2 text-[12.5px] font-medium leading-relaxed text-white/62">
            {article.excerpt}
          </p>
        ) : null}
        <div className="mt-4 flex items-center gap-2">
          {article.author ? (
            <div className="flex flex-1 min-w-0 items-center gap-2">
              <div className="h-5 w-5 shrink-0 rounded-full" style={{ background: "rgba(255,255,255,0.22)" }} />
              <span className="truncate text-[11px] font-semibold text-white/55">{article.author}</span>
            </div>
          ) : <span className="flex-1" />}
          <button
            type="button"
            onClick={e => { e.stopPropagation(); }}
            className="flex h-8 w-8 items-center justify-center rounded-full active:scale-90 transition"
            style={{ background: "rgba(255,255,255,0.16)", backdropFilter: "blur(8px)" }}
          >
            <Bookmark className="h-3.5 w-3.5 text-white" />
          </button>
          <button
            type="button"
            onClick={e => { e.stopPropagation(); }}
            className="flex h-8 w-8 items-center justify-center rounded-full active:scale-90 transition"
            style={{ background: "rgba(255,255,255,0.16)", backdropFilter: "blur(8px)" }}
          >
            <Share2 className="h-3.5 w-3.5 text-white" />
          </button>
        </div>
      </div>
    </motion.button>
  );
}

// ─── Featured horizontal card ─────────────────────────────────────────────────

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
      transition={{ duration: 0.32, delay: index * 0.07 }}
      onClick={() => nav(articleHref(article))}
      className="relative block h-[14rem] w-[10.5rem] shrink-0 overflow-hidden rounded-[1.75rem] text-left active:scale-[0.97] transition-transform duration-150"
      style={{ boxShadow: "0 16px 40px -14px rgba(0,0,0,0.38)" }}
    >
      <img src={img} alt={article.title} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.12) 40%, rgba(0,0,0,0.92) 100%)" }} />
      <div className="absolute inset-x-0 bottom-0 p-3.5">
        <span className={`mb-2 inline-block rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.16em] text-white ${catColor}`}>
          {catLabel}
        </span>
        <h3 className="line-clamp-3 text-[12.5px] font-black leading-snug text-white">
          {article.title}
        </h3>
        <p className="mt-1.5 text-[10px] font-medium text-white/52">{timeAgo(article.publishedAt)}</p>
      </div>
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
      {/* thumbnail */}
      <div className="h-[5.25rem] w-[5.25rem] shrink-0 overflow-hidden rounded-[1.1rem]" style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.12)" }}>
        <img src={img} alt={article.title} className="h-full w-full object-cover" />
      </div>
      {/* text */}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
        <div className="flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${CAT_COLOR[article.category] || "bg-primary"}`} />
          <span className="text-[10px] font-black uppercase tracking-[0.14em] text-muted-foreground">
            {CAT_LABEL[article.category] || article.category}
          </span>
        </div>
        <h3 className="line-clamp-2 text-[13.5px] font-bold leading-snug text-foreground">
          {article.title}
        </h3>
        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <Clock className="h-2.5 w-2.5 shrink-0" />
          <span>{timeAgo(article.publishedAt)}</span>
          {article.author ? (
            <>
              <span className="opacity-40">·</span>
              <span className="truncate">{article.author}</span>
            </>
          ) : null}
        </div>
      </div>
    </motion.button>
  );
}

// ─── Quick access tile ────────────────────────────────────────────────────────

function QuickTile({
  href, icon: Icon, label, sublabel, iconBg, tileBg,
}: {
  href: string; icon: any; label: string; sublabel: string; iconBg: string; tileBg: string;
}) {
  return (
    <Link
      to={href}
      className={`flex flex-col gap-2.5 rounded-[1.5rem] p-3.5 active:scale-[0.96] transition-transform duration-150 ${tileBg}`}
    >
      <div className={`flex h-10 w-10 items-center justify-center rounded-[0.85rem] ${iconBg}`} style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.18)" }}>
        <Icon className="h-5 w-5 text-white" />
      </div>
      <div>
        <p className="text-[12.5px] font-black leading-tight text-foreground">{label}</p>
        <p className="mt-0.5 text-[10.5px] font-medium text-muted-foreground">{sublabel}</p>
      </div>
    </Link>
  );
}

// ─── Live update row ──────────────────────────────────────────────────────────

function LiveRow({ update, last }: { update: any; last: boolean }) {
  return (
    <div className="flex gap-3">
      <div className="flex w-4 shrink-0 flex-col items-center pt-0.5">
        <span className="relative flex h-3 w-3 shrink-0 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-35" />
          <span className="relative h-2 w-2 rounded-full bg-primary" />
        </span>
        {!last && <div className="mt-1 flex-1 w-px bg-border/40" />}
      </div>
      <div className={`min-w-0 flex-1 ${last ? "" : "pb-3.5"}`}>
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
          <p className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
            <MapPin className="h-2.5 w-2.5 shrink-0" />
            {update.location}
          </p>
        ) : null}
      </div>
    </div>
  );
}

// ─── Section header ───────────────────────────────────────────────────────────

function SectionHead({ title, href, icon: Icon, badge }: { title: string; href: string; icon?: any; badge?: string }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        {Icon && (
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary/10">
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
        <p className="truncate text-[11px] font-medium text-muted-foreground">
          {(author as any)?.subtitle || "Redakcja Love Bydgoszcz"}
        </p>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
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
      className="flex w-full items-center gap-3 overflow-hidden rounded-[1.25rem] border border-primary/15 bg-primary/6 px-3.5 py-2.5 text-left active:scale-[0.985] transition-transform duration-150"
    >
      <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-primary-foreground">
        <Radio className="h-2.5 w-2.5" />
        Live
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

// ─── Main component ───────────────────────────────────────────────────────────

export default function MobileLanding() {
  const nav = useNavigate();
  const [activeCategory, setActiveCategory] = useState<CategoryKey>("all");

  const articles = useQuery(api.articles.list, {
    category: activeCategory === "all" ? undefined : (activeCategory as any),
    limit: 12,
  });
  const updates = useQuery(api.updates.list, {});
  const authors = useQuery(api.users.getAuthors, {});

  const heroArticle = articles?.[0];
  const featuredArticles = articles?.slice(1, 4) ?? [];
  const feedArticles = articles?.slice(4) ?? [];
  const latestUpdates = useMemo(() => (updates ?? []).slice(0, 4), [updates]);
  const tickerUpdates = useMemo(() => (updates ?? []).slice(0, 5), [updates]);
  const featuredAuthor = authors?.[0];

  const today = new Date().toLocaleDateString("pl-PL", {
    weekday: "long", day: "numeric", month: "long",
  });

  return (
    <div className="min-h-screen pb-28" style={{ background: "hsl(var(--background))" }}>

      {/* ── Top bar ── */}
      <div className="sticky top-0 z-[130]" style={{ background: "hsl(var(--background) / 0.97)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }}>
        {/* date strip */}
        <div className="border-b border-border/20 px-4 py-1.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground capitalize">{today}</p>
        </div>
        {/* logo + actions */}
        <div className="flex items-center justify-between gap-3 border-b border-border/20 px-4 py-2.5">
          <button type="button" onClick={() => nav("/")} className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.85rem] bg-card" style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.10), 0 0 0 1px hsl(var(--border) / 0.5)" }}>
              <img src="/assets/logo-lovebydgoszcz.png" alt="Love Bydgoszcz" className="h-6 w-auto object-contain" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-black leading-none text-foreground">Love Bydgoszcz</p>
              <p className="truncate text-[10px] font-medium text-muted-foreground">Portal miejski</p>
            </div>
          </button>
          <div className="flex items-center gap-1.5 shrink-0">
            <WeatherChip />
            <button
              type="button"
              onClick={() => nav("/szukaj")}
              className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition active:scale-90 hover:text-foreground"
              style={{ background: "hsl(var(--muted) / 0.7)" }}
              aria-label="Szukaj"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => nav("/aktualizacje")}
              className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition active:scale-90 hover:text-foreground"
              style={{ background: "hsl(var(--muted) / 0.7)" }}
              aria-label="Powiadomienia"
            >
              <Bell className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* ── Category pills ── */}
        <div className="flex gap-2 overflow-x-auto px-4 py-2.5 scrollbar-hide border-b border-border/20">
          {CATEGORIES.map(cat => {
            const active = activeCategory === cat.key;
            const Icon = cat.icon;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCategory(cat.key)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-all duration-200 active:scale-95 ${
                  active
                    ? "text-background shadow-sm"
                    : "text-muted-foreground"
                }`}
                style={active
                  ? { background: "hsl(var(--foreground))" }
                  : { background: "hsl(var(--muted) / 0.65)" }
                }
              >
                <Icon className={`h-3 w-3 ${active ? "opacity-80" : "opacity-60"}`} />
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Content ── */}
      <div className="px-4 pt-4 space-y-6">

        {/* Breaking ticker */}
        {tickerUpdates.length > 0 && (
          <BreakingTicker updates={tickerUpdates} />
        )}

        {/* Hero */}
        <AnimatePresence mode="wait">
          {heroArticle ? (
            <HeroCard key={heroArticle._id} article={heroArticle} />
          ) : (
            <div className="h-[26rem] animate-pulse rounded-[2rem] bg-muted" />
          )}
        </AnimatePresence>

        {/* Featured horizontal strip */}
        {(featuredArticles.length > 0 || articles === undefined) && (
          <section>
            <SectionHead title="Polecane" href={CAT_ROUTE[activeCategory] || "/miasto"} />
            <div className="-mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-1 scrollbar-hide">
              {featuredArticles.length === 0
                ? [...Array(3)].map((_, i) => (
                    <div key={i} className="h-[14rem] w-[10.5rem] shrink-0 animate-pulse rounded-[1.75rem] bg-muted" />
                  ))
                : featuredArticles.map((a, i) => (
                    <FeaturedCard key={a._id} article={a} index={i} />
                  ))
              }
            </div>
          </section>
        )}

        {/* Quick access */}
        <section>
          <SectionHead title="Szybki dostęp" href="/" />
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            <QuickTile
              href="/rozklad-jazdy"
              icon={TramFront}
              label="Transport"
              sublabel="Rozkład"
              iconBg="bg-blue-500"
              tileBg="bg-blue-500/8 dark:bg-blue-500/12 rounded-[1.5rem]"
            />
            <QuickTile
              href="/pogoda"
              icon={CloudSun}
              label="Pogoda"
              sublabel="Bydgoszcz"
              iconBg="bg-sky-500"
              tileBg="bg-sky-500/8 dark:bg-sky-500/12 rounded-[1.5rem]"
            />
            <QuickTile
              href="/nekrolog"
              icon={Flame}
              label="Pamięć"
              sublabel="Nekrologi"
              iconBg="bg-slate-600"
              tileBg="bg-slate-500/8 dark:bg-slate-500/12 rounded-[1.5rem]"
            />
          </div>
        </section>

        {/* Live updates */}
        <section>
          <SectionHead title="Na żywo" href="/aktualizacje" icon={Zap} badge="LIVE" />
          <div className="mt-3 rounded-[1.75rem] border border-border/40 bg-card p-4" style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}>
            {latestUpdates.length === 0 ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-12 animate-pulse rounded-xl bg-muted" />
                ))}
              </div>
            ) : (
              latestUpdates.map((u, i) => (
                <LiveRow key={u._id} update={u} last={i === latestUpdates.length - 1} />
              ))
            )}
          </div>
        </section>

        {/* News feed */}
        <section>
          <SectionHead title="Wiadomości" href={CAT_ROUTE[activeCategory] || "/miasto"} icon={Newspaper} />
          <div className="mt-3 rounded-[1.75rem] border border-border/40 bg-card px-4 py-2" style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}>
            {feedArticles.length === 0 ? (
              <div className="space-y-3 py-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-[5.25rem] animate-pulse rounded-xl bg-muted" />
                ))}
              </div>
            ) : (
              feedArticles.map((a, i) => (
                <ListCard key={a._id} article={a} index={i} showDivider={i < feedArticles.length - 1} />
              ))
            )}
          </div>
        </section>

        {/* Authors */}
        <section>
          <SectionHead title="Redakcja" href="/autor" icon={Users} />
          <div className="mt-3 space-y-2">
            {featuredAuthor ? (
              <AuthorCard author={featuredAuthor} />
            ) : (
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
                    <p className="text-[11px] font-medium text-muted-foreground">Reporterzy, publicyści i lifestyle</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            )}
          </div>
        </section>

        {/* Bottom tiles */}
        <section className="grid grid-cols-2 gap-3 pb-2">
          <Link
            to="/wydarzenia"
            className="flex flex-col gap-3 rounded-[1.6rem] border border-border/40 bg-card p-4 active:scale-[0.97] transition-transform duration-150"
            style={{ boxShadow: "0 4px 16px rgba(0,0,0,0.05)" }}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-[0.85rem] bg-primary/10">
              <CalendarDays className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-[13px] font-black text-foreground">Wydarzenia</p>
              <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">Kalendarz miasta</p>
            </div>
          </Link>
          <Link
            to="/rolka"
            className="flex flex-col gap-3 rounded-[1.6rem] border border-border/40 bg-card p-4 active:scale-[0.97] transition-transform duration-150"
            style={{ boxShadow: "0 4px 16px rgba(0,0,0,0.05)" }}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-[0.85rem] bg-rose-500/10">
              <PlayCircle className="h-5 w-5 text-rose-500" />
            </div>
            <div>
              <p className="text-[13px] font-black text-foreground">Rolki</p>
              <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">Krótki format wideo</p>
            </div>
          </Link>
        </section>

      </div>
    </div>
  );
}