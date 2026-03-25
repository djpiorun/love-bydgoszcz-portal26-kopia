import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link, useNavigate } from "react-router";
import {
  Bell,
  Bookmark,
  Building2,
  ChevronRight,
  Clock,
  CloudSun,
  Flame,
  HeartPulse,
  MapPin,
  Music,
  Newspaper,
  Palette,
  Search,
  Share2,
  TramFront,
  Users,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { fetchBydgoszczWeather, toWeatherSummary } from "@/lib/weather";
import type { WeatherSummary } from "@/lib/weather";

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { key: "all",          label: "Dla Ciebie",    icon: Newspaper,  dot: "bg-primary" },
  { key: "miasto",       label: "Miasto",         icon: Building2,  dot: "bg-blue-500" },
  { key: "rozrywka",     label: "Rozrywka",       icon: Music,      dot: "bg-rose-500" },
  { key: "kultura",      label: "Kultura",        icon: Palette,    dot: "bg-amber-500" },
  { key: "medyczna",     label: "Medycyna",       icon: HeartPulse, dot: "bg-teal-500" },
  { key: "bydgoszczanie",label: "Bydgoszczanie",  icon: Users,      dot: "bg-violet-500" },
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
  return new Date(ts).toLocaleDateString("pl-PL", { day: "numeric", month: "short" });
}

function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
}

// ─── Weather badge ────────────────────────────────────────────────────────────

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
      className="flex h-9 items-center gap-1.5 rounded-full border border-sky-200/80 bg-sky-50 px-3 text-[11px] font-bold text-sky-700 transition active:scale-95 dark:border-sky-500/25 dark:bg-sky-500/10 dark:text-sky-300"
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
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => nav(articleHref(article))}
      className="relative block h-[22rem] w-full overflow-hidden rounded-[2.25rem] text-left active:scale-[0.982] transition-transform duration-150"
    >
      {/* image */}
      <img src={img} alt={article.title} className="absolute inset-0 h-full w-full object-cover" />
      {/* gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/5" />
      {/* top badges */}
      <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
        <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-white ${catColor}`}>
          {catLabel}
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-[10px] font-bold text-white/90 backdrop-blur-sm">
          <Clock className="h-3 w-3" />
          {timeAgo(article.publishedAt)}
        </span>
      </div>
      {/* bottom content */}
      <div className="absolute inset-x-0 bottom-0 p-5">
        <h2 className="line-clamp-3 text-[1.45rem] font-black leading-[1.22] text-white drop-shadow-sm">
          {article.title}
        </h2>
        {article.excerpt ? (
          <p className="mt-2 line-clamp-2 text-[12px] font-medium leading-relaxed text-white/72">
            {article.excerpt}
          </p>
        ) : null}
        <div className="mt-3 flex items-center gap-3">
          {article.author ? (
            <span className="text-[11px] font-semibold text-white/65">{article.author}</span>
          ) : null}
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={e => { e.stopPropagation(); }}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm active:scale-90 transition"
            >
              <Bookmark className="h-3.5 w-3.5 text-white" />
            </button>
            <button
              type="button"
              onClick={e => { e.stopPropagation(); }}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm active:scale-90 transition"
            >
              <Share2 className="h-3.5 w-3.5 text-white" />
            </button>
          </div>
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
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      onClick={() => nav(articleHref(article))}
      className="relative block h-[11.5rem] w-[9.5rem] shrink-0 overflow-hidden rounded-[1.75rem] text-left active:scale-[0.97] transition-transform duration-150"
    >
      <img src={img} alt={article.title} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-3">
        <span className={`mb-1.5 inline-block rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.18em] text-white ${catColor}`}>
          {catLabel}
        </span>
        <h3 className="line-clamp-3 text-[12px] font-black leading-snug text-white">
          {article.title}
        </h3>
        <p className="mt-1.5 text-[10px] font-medium text-white/65">{timeAgo(article.publishedAt)}</p>
      </div>
    </motion.button>
  );
}

// ─── List card ────────────────────────────────────────────────────────────────

function ListCard({ article, index }: { article: any; index: number }) {
  const nav = useNavigate();
  const img = article.imageUrl || "/assets/logo-lovebydgoszcz.png";

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      onClick={() => nav(articleHref(article))}
      className="flex w-full items-center gap-3 border-b border-border/50 py-3 text-left last:border-0 active:bg-muted/40 transition-colors duration-100"
    >
      {/* thumbnail */}
      <div className="h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-[1.1rem]">
        <img src={img} alt={article.title} className="h-full w-full object-cover" />
      </div>
      {/* text */}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${CAT_COLOR[article.category] || "bg-primary"}`} />
          <span className="text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
            {CAT_LABEL[article.category] || article.category}
          </span>
        </div>
        <h3 className="line-clamp-2 text-[13.5px] font-bold leading-snug text-foreground">
          {article.title}
        </h3>
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
          <Clock className="h-2.5 w-2.5 shrink-0" />
          <span>{timeAgo(article.publishedAt)}</span>
          {article.author ? (
            <>
              <span>·</span>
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
  href, icon: Icon, label, sublabel, bg, iconBg,
}: {
  href: string; icon: any; label: string; sublabel: string; bg: string; iconBg: string;
}) {
  return (
    <Link
      to={href}
      className={`flex flex-col gap-3 rounded-[1.6rem] border border-border/50 p-4 active:scale-[0.97] transition-transform duration-150 ${bg}`}
    >
      <div className={`flex h-10 w-10 items-center justify-center rounded-[0.9rem] ${iconBg}`}>
        <Icon className="h-5 w-5 text-white" />
      </div>
      <div>
        <p className="text-[13px] font-black text-foreground">{label}</p>
        <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">{sublabel}</p>
      </div>
    </Link>
  );
}

// ─── Live update row ──────────────────────────────────────────────────────────

function LiveRow({ update, last }: { update: any; last: boolean }) {
  return (
    <div className="flex gap-3">
      {/* timeline */}
      <div className="flex w-5 shrink-0 flex-col items-center">
        <span className="relative flex h-3 w-3 shrink-0 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-50" />
          <span className="relative h-2 w-2 rounded-full bg-primary" />
        </span>
        {!last && <div className="mt-1 flex-1 w-px bg-border/60" />}
      </div>
      {/* content */}
      <div className={`min-w-0 flex-1 ${last ? "" : "pb-3"}`}>
        <div className="mb-1 flex items-center gap-2">
          <span className="text-[11px] font-black text-primary">{fmtTime(update.publishedAt)}</span>
          {update.category ? (
            <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold text-white ${CAT_COLOR[update.category] || "bg-muted"}`}>
              {CAT_LABEL[update.category] || update.category}
            </span>
          ) : null}
        </div>
        <p className="text-[13.5px] font-bold leading-snug text-foreground line-clamp-2">{update.title}</p>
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

function SectionHead({ title, href, icon: Icon }: { title: string; href: string; icon?: any }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="h-4 w-4 text-primary" />}
        <h2 className="text-[15px] font-black tracking-[-0.02em] text-foreground">{title}</h2>
      </div>
      <Link to={href} className="flex items-center gap-0.5 text-[12px] font-bold text-primary">
        Więcej <ChevronRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function MobileLanding() {
  const nav = useNavigate();
  const [activeCategory, setActiveCategory] = useState<CategoryKey>("all");

  const articles = useQuery(api.articles.list, {
    category: activeCategory === "all" ? undefined : activeCategory,
    limit: 10,
  });
  const updates = useQuery(api.updates.list, {});
  const authors = useQuery(api.users.getAuthors, {});

  const heroArticle = articles?.[0];
  const featuredArticles = articles?.slice(1, 4) ?? [];
  const feedArticles = articles?.slice(4) ?? [];
  const latestUpdates = useMemo(() => (updates ?? []).slice(0, 4), [updates]);
  const featuredAuthor = authors?.[0];

  const today = new Date().toLocaleDateString("pl-PL", {
    weekday: "long", day: "numeric", month: "long",
  });

  return (
    <div className="min-h-screen bg-background pb-28">

      {/* ── Top bar ── */}
      <div className="sticky top-0 z-[130] bg-background/95 backdrop-blur-xl">
        {/* date strip */}
        <div className="border-b border-border/40 px-4 py-1.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">{today}</p>
        </div>
        {/* main bar */}
        <div className="flex items-center justify-between gap-3 border-b border-border/40 px-4 py-2.5">
          <button type="button" onClick={() => nav("/")} className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.85rem] border border-border/60 bg-card shadow-sm">
              <img src="/assets/logo-lovebydgoszcz.png" alt="Love Bydgoszcz" className="h-6 w-auto object-contain" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-black leading-none text-foreground">Love Bydgoszcz</p>
              <p className="truncate text-[10px] font-medium text-muted-foreground">Portal miejski</p>
            </div>
          </button>
          <div className="flex items-center gap-2 shrink-0">
            <WeatherChip />
            <button
              type="button"
              onClick={() => nav("/szukaj")}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-card text-foreground shadow-sm active:scale-90 transition"
              aria-label="Szukaj"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* ── Category pills ── */}
        <div className="flex gap-2 overflow-x-auto px-4 py-2.5 scrollbar-hide border-b border-border/40">
          {CATEGORIES.map(cat => {
            const active = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCategory(cat.key)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-all duration-200 active:scale-95 ${
                  active
                    ? "bg-foreground text-background shadow-sm"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-background" : cat.dot}`} />
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Content ── */}
      <div className="px-4 pt-4 space-y-6">

        {/* Hero */}
        <AnimatePresence mode="wait">
          {heroArticle ? (
            <HeroCard key={heroArticle._id} article={heroArticle} />
          ) : (
            <div className="h-[22rem] animate-pulse rounded-[2.25rem] bg-muted" />
          )}
        </AnimatePresence>

        {/* Featured horizontal strip */}
        {featuredArticles.length > 0 && (
          <section>
            <SectionHead title="Polecane" href={CAT_ROUTE[activeCategory] || "/miasto"} />
            <div className="-mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-1 scrollbar-hide">
              {featuredArticles.map((a, i) => (
                <FeaturedCard key={a._id} article={a} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* Quick access */}
        <section>
          <SectionHead title="Szybki dostęp" href="/" />
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            <QuickTile href="/rozklad-jazdy" icon={TramFront} label="Transport" sublabel="Rozkład" bg="bg-blue-50 dark:bg-blue-500/8" iconBg="bg-blue-500" />
            <QuickTile href="/pogoda" icon={CloudSun} label="Pogoda" sublabel="Bydgoszcz" bg="bg-sky-50 dark:bg-sky-500/8" iconBg="bg-sky-500" />
            <QuickTile href="/nekrolog" icon={Flame} label="Pamięć" sublabel="Nekrologi" bg="bg-slate-50 dark:bg-slate-500/8" iconBg="bg-slate-600" />
          </div>
        </section>

        {/* Live updates */}
        <section>
          <SectionHead title="Na żywo" href="/aktualizacje" icon={Zap} />
          <div className="mt-3 rounded-[1.75rem] border border-border/60 bg-card p-4">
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
          <div className="mt-3 rounded-[1.75rem] border border-border/60 bg-card px-4 py-2">
            {feedArticles.length === 0 ? (
              <div className="space-y-3 py-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-[4.5rem] animate-pulse rounded-xl bg-muted" />
                ))}
              </div>
            ) : (
              feedArticles.map((a, i) => (
                <ListCard key={a._id} article={a} index={i} />
              ))
            )}
          </div>
        </section>

        {/* Authors */}
        <section>
          <SectionHead title="Redakcja" href="/autor" icon={Users} />
          <button
            type="button"
            onClick={() =>
              nav(
                featuredAuthor
                  ? `/autor/${featuredAuthor.slug || (featuredAuthor.name ?? "autor").toLowerCase().replace(/\s+/g, "-")}`
                  : "/autor",
              )
            }
            className="mt-3 flex w-full items-center gap-3 rounded-[1.75rem] border border-border/60 bg-card p-4 text-left active:scale-[0.985] transition-transform duration-150"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[1.1rem] bg-primary/10">
              {featuredAuthor?.image ? (
                <img src={featuredAuthor.image} alt={featuredAuthor.name ?? ""} className="h-full w-full object-cover" />
              ) : (
                <Users className="h-5 w-5 text-primary" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-black text-foreground">
                {featuredAuthor?.name || "Poznaj autorów portalu"}
              </p>
              <p className="truncate text-[11px] font-medium text-muted-foreground">
                {(featuredAuthor as any)?.subtitle || "Reporterzy, publicyści i lifestyle"}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
          </button>
        </section>

        {/* Bottom promo tiles */}
        <section className="grid grid-cols-2 gap-3 pb-2">
          <Link
            to="/wydarzenia"
            className="flex flex-col gap-3 rounded-[1.6rem] border border-border/60 bg-card p-4 active:scale-[0.97] transition-transform duration-150"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-[0.9rem] bg-primary/10">
              <Newspaper className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-[13px] font-black text-foreground">Wydarzenia</p>
              <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">Kalendarz miasta</p>
            </div>
          </Link>
          <Link
            to="/rolka"
            className="flex flex-col gap-3 rounded-[1.6rem] border border-border/60 bg-card p-4 active:scale-[0.97] transition-transform duration-150"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-[0.9rem] bg-rose-500/10">
              <Zap className="h-5 w-5 text-rose-500" />
            </div>
            <div>
              <p className="text-[13px] font-black text-foreground">Rolki</p>
              <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">Krótki format</p>
            </div>
          </Link>
        </section>

      </div>
    </div>
  );
}