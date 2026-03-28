import { useState, useRef, useEffect } from "react";
import { useParams } from "react-router";
import NotFound from "@/pages/NotFound";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";
import SidebarWidgets from "@/components/landing/SidebarWidgets";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2, Music, Palette, Briefcase, UtensilsCrossed, Sparkles, Users,
  HeartPulse, Stethoscope, Activity, Syringe, ShieldPlus, Pill,
  Play, ArrowLeft, Clock, ChevronRight, ChevronLeft, TrendingUp,
  Eye, Flame, Star, MapPin, Coffee, Theater, Landmark, Utensils,
  Zap, Heart, BookOpen, Camera, Mic2, Dumbbell, TreePine, Waves
} from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useIsMobile } from "@/hooks/use-mobile";

interface CategoryTheme {
  primary: string;
  bg: string;
  accent: string;
  gradient: string;
  lightBg: string;
  border: string;
  badge: string;
  pattern: string;
  patternSize?: string;
  patternOpacity?: string;
}

interface CategoryConfig {
  title: string;
  description: string;
  icon: React.ElementType;
  theme: CategoryTheme;
  moodLabel: string;
  bgIcons: React.ElementType[];
  accentHex: string;
}

// ─── Medical animated background ────────────────────────────────────────────
const MedicalBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {[
      { Icon: Stethoscope, top: "15%", left: "10%", dur: 6, delay: 0 },
      { Icon: Syringe, top: "25%", right: "15%", dur: 7, delay: 1 },
      { Icon: Pill, bottom: "20%", left: "25%", dur: 8, delay: 2 },
      { Icon: ShieldPlus, bottom: "25%", right: "25%", dur: 6.5, delay: 0.5 },
      { Icon: HeartPulse, top: "10%", left: "40%", dur: 7.5, delay: 1.5 },
    ].map(({ Icon, dur, delay, ...pos }, i) => (
      <motion.div
        key={i}
        animate={{ y: [0, -10, 0], rotate: [0, 5, 0] }}
        transition={{ duration: dur, repeat: Infinity, ease: "easeInOut", delay }}
        className="absolute opacity-[0.07] text-teal-500"
        style={pos as any}
      >
        <Icon className="w-14 h-14" />
      </motion.div>
    ))}
    <motion.div
      animate={{ scale: [1, 1.06, 1], opacity: [0.03, 0.07, 0.03] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-teal-700"
    >
      <Activity className="w-48 h-48" />
    </motion.div>
  </div>
);

// ─── Per-category decorative background ─────────────────────────────────────
const CAT_BG_ICONS: Record<string, { icons: React.ElementType[]; color: string }> = {
  miasto: { icons: [Building2, Landmark, MapPin, Zap], color: "text-blue-400" },
  rozrywka: { icons: [Music, Mic2, Camera, Star], color: "text-rose-400" },
  kultura: { icons: [Palette, Theater, BookOpen, Sparkles], color: "text-amber-400" },
  biznes: { icons: [Briefcase, TrendingUp, Zap, Star], color: "text-emerald-400" },
  gastronomia: { icons: [UtensilsCrossed, Coffee, Utensils, Heart], color: "text-orange-400" },
  bydgoszczanie: { icons: [Users, Heart, Camera, Mic2], color: "text-violet-400" },
  medyczna: { icons: [HeartPulse, Stethoscope, ShieldPlus, Activity], color: "text-teal-400" },
};

function CategoryBackground({ slug }: { slug: string }) {
  if (slug === "medyczna") return <MedicalBackground />;
  const cfg = CAT_BG_ICONS[slug];
  if (!cfg) return null;
  const positions = [
    { top: "8%", left: "6%", size: "w-12 h-12", dur: 7, delay: 0 },
    { top: "18%", right: "8%", size: "w-16 h-16", dur: 9, delay: 1.2 },
    { top: "42%", left: "3%", size: "w-10 h-10", dur: 8, delay: 0.6 },
    { bottom: "30%", right: "5%", size: "w-14 h-14", dur: 6.5, delay: 2 },
    { bottom: "12%", left: "18%", size: "w-11 h-11", dur: 10, delay: 0.3 },
    { top: "60%", right: "20%", size: "w-9 h-9", dur: 7.5, delay: 1.8 },
  ];
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {positions.map((pos, i) => {
        const Icon = cfg.icons[i % cfg.icons.length];
        const { size, dur, delay, ...style } = pos;
        return (
          <motion.div
            key={i}
            animate={{ y: [0, -12, 0], rotate: [0, i % 2 === 0 ? 8 : -8, 0], opacity: [0.06, 0.1, 0.06] }}
            transition={{ duration: dur, repeat: Infinity, ease: "easeInOut", delay }}
            className={`absolute ${cfg.color}`}
            style={style as any}
          >
            <Icon className={size} />
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── Category config ─────────────────────────────────────────────────────────
const categoryConfig: Record<string, CategoryConfig> = {
  miasto: {
    title: "Miasto",
    description: "Rozwój, inwestycje i życie miejskie. Bądź na bieżąco z tym, co dzieje się w Bydgoszczy.",
    icon: Building2,
    moodLabel: "Miejskie tempo",
    bgIcons: [Building2, Landmark, MapPin],
    accentHex: "#3b82f6",
    theme: {
      primary: "text-blue-600",
      bg: "bg-blue-50/50",
      accent: "bg-blue-600",
      gradient: "from-blue-600 to-cyan-500",
      lightBg: "bg-slate-50",
      border: "border-blue-100",
      badge: "bg-blue-100 text-blue-700 border-blue-200",
      pattern: "radial-gradient(#3b82f6 1px, transparent 1px)"
    }
  },
  rozrywka: {
    title: "Rozrywka",
    description: "Koncerty, wystawy i życie nocne. Odkryj najlepsze miejsca na spędzenie wolnego czasu.",
    icon: Music,
    moodLabel: "Po godzinach",
    bgIcons: [Music, Mic2, Camera],
    accentHex: "#f43f5e",
    theme: {
      primary: "text-rose-600",
      bg: "bg-rose-50/50",
      accent: "bg-rose-600",
      gradient: "from-rose-600 to-pink-500",
      lightBg: "bg-slate-50",
      border: "border-rose-100",
      badge: "bg-rose-100 text-rose-700 border-rose-200",
      pattern: "radial-gradient(#f43f5e 1px, transparent 1px)"
    }
  },
  kultura: {
    title: "Kultura",
    description: "Teatr, muzea i festiwale. Zanurz się w bogatym życiu kulturalnym naszego miasta.",
    icon: Palette,
    moodLabel: "Scena miasta",
    bgIcons: [Palette, Theater, BookOpen],
    accentHex: "#f59e0b",
    theme: {
      primary: "text-amber-600",
      bg: "bg-amber-50/50",
      accent: "bg-amber-600",
      gradient: "from-amber-600 to-orange-500",
      lightBg: "bg-slate-50",
      border: "border-amber-100",
      badge: "bg-amber-100 text-amber-700 border-amber-200",
      pattern: "radial-gradient(#f59e0b 1px, transparent 1px)"
    }
  },
  biznes: {
    title: "Biznes",
    description: "Gospodarka, przedsiębiorczość i innowacje. Śledź rozwój bydgoskiego rynku.",
    icon: Briefcase,
    moodLabel: "Ruch w biznesie",
    bgIcons: [Briefcase, TrendingUp, Zap],
    accentHex: "#10b981",
    theme: {
      primary: "text-emerald-600",
      bg: "bg-emerald-50/50",
      accent: "bg-emerald-600",
      gradient: "from-emerald-600 to-teal-500",
      lightBg: "bg-slate-50",
      border: "border-emerald-100",
      badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
      pattern: "radial-gradient(#10b981 1px, transparent 1px)"
    }
  },
  gastronomia: {
    title: "Gastronomia",
    description: "Restauracje, kawiarnie i lokalne smaki. Przewodnik po kulinarnych zakątkach Bydgoszczy.",
    icon: UtensilsCrossed,
    moodLabel: "Smaki miasta",
    bgIcons: [UtensilsCrossed, Coffee, Utensils],
    accentHex: "#f97316",
    theme: {
      primary: "text-orange-600",
      bg: "bg-orange-50/50",
      accent: "bg-orange-600",
      gradient: "from-orange-600 to-red-500",
      lightBg: "bg-slate-50",
      border: "border-orange-100",
      badge: "bg-orange-100 text-orange-700 border-orange-200",
      pattern: "radial-gradient(#f97316 1px, transparent 1px)"
    }
  },
  bydgoszczanie: {
    title: "Bydgoszczanie",
    description: "Poznaj niezwykłych ludzi z naszego miasta. Sylwetki, wywiady i historie mieszkańców Bydgoszczy.",
    icon: Users,
    moodLabel: "Ludzie i historie",
    bgIcons: [Users, Heart, Camera],
    accentHex: "#8b5cf6",
    theme: {
      primary: "text-violet-600",
      bg: "bg-violet-50/50",
      accent: "bg-violet-600",
      gradient: "from-violet-600 to-purple-500",
      lightBg: "bg-slate-50",
      border: "border-violet-100",
      badge: "bg-violet-100 text-violet-700 border-violet-200",
      pattern: "radial-gradient(#8b5cf6 1px, transparent 1px)"
    }
  },
  medyczna: {
    title: "Medyczna Bydgoszcz",
    description: "Zdrowie, medycyna, porady i informacje z bydgoskich placówek medycznych.",
    icon: HeartPulse,
    moodLabel: "Zdrowie blisko Ciebie",
    bgIcons: [HeartPulse, Stethoscope, ShieldPlus],
    accentHex: "#14b8a6",
    theme: {
      primary: "text-teal-600",
      bg: "bg-gradient-to-br from-teal-50 via-cyan-50/50 to-white",
      accent: "bg-teal-600",
      gradient: "from-teal-600 to-cyan-500",
      lightBg: "bg-slate-50",
      border: "border-teal-100",
      badge: "bg-teal-100 text-teal-700 border-teal-200",
      pattern: "none",
    }
  }
};

const CATEGORY_MOBILE_ACCENTS: Record<string, string> = {
  miasto: "bg-blue-500",
  rozrywka: "bg-rose-500",
  kultura: "bg-amber-500",
  biznes: "bg-emerald-500",
  gastronomia: "bg-orange-500",
  bydgoszczanie: "bg-violet-500",
  medyczna: "bg-teal-500",
};

const CATEGORY_MOBILE_GLOWS: Record<string, string> = {
  miasto: "from-blue-500/20 via-cyan-400/8 to-transparent",
  rozrywka: "from-rose-500/20 via-pink-400/10 to-transparent",
  kultura: "from-amber-500/20 via-orange-400/10 to-transparent",
  biznes: "from-emerald-500/20 via-teal-400/10 to-transparent",
  gastronomia: "from-orange-500/20 via-red-400/10 to-transparent",
  bydgoszczanie: "from-violet-500/20 via-fuchsia-400/10 to-transparent",
  medyczna: "from-teal-500/20 via-cyan-400/10 to-transparent",
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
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

// ─── Hero Slider ─────────────────────────────────────────────────────────────
function HeroSlider({ articles, accentClass }: { articles: any[]; accentClass: string }) {
  const [active, setActive] = useState(0);
  const nav = useNavigate();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (articles.length < 2) return;
    timerRef.current = setInterval(() => setActive(p => (p + 1) % articles.length), 4500);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [articles.length]);

  if (!articles.length) return null;
  const article = articles[active];
  const img = article.imageUrl || "/logo-love-bydgoszcz.png";
  const slug = article.slug || article._id;

  return (
    <div className="relative overflow-hidden rounded-[2.1rem] shadow-[0_28px_70px_-30px_rgba(15,23,42,0.55)]">
      <AnimatePresence mode="wait">
        <motion.button
          key={active}
          type="button"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.38 }}
          onClick={() => nav(`/${slug}`)}
          className="relative block h-[17rem] w-full overflow-hidden text-left active:scale-[0.985] transition-transform duration-150"
        >
          <img src={img} alt={article.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.05)_0%,rgba(0,0,0,0.22)_30%,rgba(0,0,0,0.88)_100%)]" />

          {/* Top bar */}
          <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
            <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-[0.14em] text-white shadow-sm ${accentClass}`}>
              <Flame className="h-2.5 w-2.5" /> Wyróżnione
            </span>
            <div className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-[9px] font-semibold text-white backdrop-blur-sm">
              <Clock className="h-2.5 w-2.5" />
              {timeAgo(article.publishedAt)}
            </div>
          </div>

          {/* Bottom text */}
          <div className="absolute inset-x-0 bottom-0 p-4">
            <h3 className="line-clamp-3 text-[18px] font-black leading-[1.05] tracking-[-0.035em] text-white drop-shadow">
              {article.title}
            </h3>
            {article.excerpt && (
              <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-white/75">
                {article.excerpt}
              </p>
            )}
            <div className="mt-2 flex items-center gap-2">
              <span className="text-[10px] font-bold text-white/70">{article.author || "Love Bydgoszcz"}</span>
            </div>
          </div>
        </motion.button>
      </AnimatePresence>

      {/* Dots + arrows */}
      {articles.length > 1 && (
        <div className="absolute bottom-3 right-4 flex items-center gap-1.5">
          {articles.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              className={`rounded-full transition-all duration-300 ${i === active ? "w-5 h-2 bg-white" : "w-2 h-2 bg-white/45"}`}
            />
          ))}
        </div>
      )}

      {/* Prev/Next */}
      {articles.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => setActive(p => (p - 1 + articles.length) % articles.length)}
            className="absolute left-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm active:scale-90 transition"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setActive(p => (p + 1) % articles.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm active:scale-90 transition"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      )}
    </div>
  );
}

// ─── Small article card ───────────────────────────────────────────────────────
function SmallCard({ article, index, accentClass }: { article: any; index: number; accentClass: string }) {
  const nav = useNavigate();
  const img = article.imageUrl || "/logo-love-bydgoszcz.png";
  const slug = article.slug || article._id;
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: index * 0.04 }}
      onClick={() => nav(`/${slug}`)}
      className="group flex w-full items-start gap-3 rounded-[1.25rem] px-2 py-3.5 text-left transition-colors duration-150 active:bg-muted/50 border-b border-border/25 last:border-0"
    >
      <div className="relative h-[5.4rem] w-[5.4rem] shrink-0 overflow-hidden rounded-[1.1rem] border border-border/40 shadow-sm">
        <img src={img} alt={article.title} className="h-full w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 h-8 bg-[linear-gradient(180deg,transparent,rgba(0,0,0,0.55))]" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
        <div className="flex items-center gap-1.5">
          <div className="flex min-w-0 items-center gap-1 text-[10px] text-foreground/45">
            <Clock className="h-2.5 w-2.5 shrink-0" />
            <span>{timeAgo(article.publishedAt)}</span>
          </div>
        </div>
        <h3 className="line-clamp-2 text-[13.5px] font-black leading-[1.18] tracking-[-0.02em] text-foreground">
          {article.title}
        </h3>
        <div className="flex items-center gap-1 text-[10.5px] text-foreground/50">
          <span className="truncate font-medium">{article.author || "Love Bydgoszcz"}</span>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-foreground/30 group-active:translate-x-0.5 transition-transform" />
        </div>
      </div>
    </motion.button>
  );
}

// ─── Popular card (horizontal scroll) ────────────────────────────────────────
function PopularCard({ article, rank, accentClass }: { article: any; rank: number; accentClass: string }) {
  const nav = useNavigate();
  const img = article.imageUrl || "/logo-love-bydgoszcz.png";
  const slug = article.slug || article._id;
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25, delay: rank * 0.06 }}
      onClick={() => nav(`/${slug}`)}
      className="group relative w-[10.5rem] shrink-0 overflow-hidden rounded-[1.6rem] border border-border/40 bg-card shadow-[0_12px_32px_-16px_rgba(15,23,42,0.35)] active:scale-[0.97] transition-transform duration-150 text-left"
    >
      <div className="relative h-[7.5rem] w-full overflow-hidden">
        <img src={img} alt={article.title} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgba(0,0,0,0.72)_100%)]" />
        <div className={`absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-black text-white ${accentClass}`}>
          {rank + 1}
        </div>
      </div>
      <div className="p-2.5">
        <h4 className="line-clamp-2 text-[12px] font-black leading-[1.2] text-foreground">{article.title}</h4>
        <p className="mt-1 text-[10px] text-foreground/45">{timeAgo(article.publishedAt)}</p>
      </div>
    </motion.button>
  );
}

// ─── Mobile Category Page ─────────────────────────────────────────────────────
function MobileCategoryPage({ slug, config }: { slug: string; config: CategoryConfig }) {
  const nav = useNavigate();
  const Icon = config.icon;
  const [sortBy, setSortBy] = useState<"newest" | "popular" | "recommended">("newest");
  const [visibleCount, setVisibleCount] = useState(5);
  const articles = useQuery(api.articles.list, { category: slug as any, limit: 60 });

  let sorted = [...(articles || [])];
  if (sortBy === "newest") sorted.sort((a, b) => b.publishedAt - a.publishedAt);
  else if (sortBy === "popular") sorted.sort((a, b) => (b.title.length * b.publishedAt) - (a.title.length * a.publishedAt));
  else sorted.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

  // Popular = sort by a proxy (title length * timestamp as engagement proxy)
  const popular = [...(articles || [])]
    .sort((a, b) => (b.title.length * b.publishedAt) - (a.title.length * a.publishedAt))
    .slice(0, 8);

  const sliderArticles = sorted.slice(0, 3);
  const listArticles = sorted.slice(3);
  const visibleList = listArticles.slice(0, visibleCount);
  const hasMore = visibleCount < listArticles.length;

  const catBg = CATEGORY_MOBILE_ACCENTS[slug] || "bg-primary";
  const catGlow = CATEGORY_MOBILE_GLOWS[slug] || "from-primary/20 via-primary/8 to-transparent";

  return (
    <div className="relative min-h-screen overflow-hidden bg-background pb-[calc(6rem+env(safe-area-inset-bottom,0px))] pt-[calc(4.9rem+env(safe-area-inset-top,0px))]">
      {/* Animated category background */}
      <CategoryBackground slug={slug} />

      {/* Gradient glow top */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 overflow-hidden">
        <div className={`absolute inset-x-0 top-0 h-64 bg-gradient-to-b ${catGlow}`} />
      </div>

      <div className="relative space-y-4 px-4 pt-4">
        {/* ── Header card ── */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="overflow-hidden rounded-[2.1rem] border border-border/50 bg-card/90 p-4 shadow-[0_24px_70px_-34px_rgba(15,23,42,0.42)] backdrop-blur-xl"
        >
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => nav(-1 as any)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[1rem] border border-border/50 bg-background/80 transition active:scale-90"
              aria-label="Wróć"
            >
              <ArrowLeft className="h-4 w-4 text-foreground" />
            </button>
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[1rem] text-white shadow-sm ${catBg}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Love Bydgoszcz</p>
              <h1 className="mt-0.5 text-[1.35rem] font-black leading-[0.95] tracking-[-0.04em] text-foreground">
                {config.title}
              </h1>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground line-clamp-2">
                {config.description}
              </p>
            </div>
          </div>

          {/* Stats row */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-[1.1rem] border border-border/40 bg-background/60 px-2.5 py-2.5 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Klimat</p>
              <p className="mt-0.5 text-[11px] font-black text-foreground leading-tight">{config.moodLabel}</p>
            </div>
            <div className="rounded-[1.1rem] border border-border/40 bg-background/60 px-2.5 py-2.5 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Artykuły</p>
              <p className="mt-0.5 text-[13px] font-black text-foreground">{sorted.length}</p>
            </div>
            <div className="rounded-[1.1rem] border border-border/40 bg-background/60 px-2.5 py-2.5 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Miasto</p>
              <p className="mt-0.5 text-[11px] font-black text-foreground leading-tight">Bydgoszcz</p>
            </div>
          </div>

          {/* Rolka CTA */}
          <Link
            to={`/rolka`}
            className={`mt-3 flex w-full items-center justify-center gap-2 rounded-[1.1rem] py-2.5 text-[12px] font-black text-white shadow-sm transition active:scale-[0.97] ${catBg}`}
          >
            <Play className="h-3.5 w-3.5" />
            Rolka kategorii — oglądaj
          </Link>
        </motion.section>

        {/* ── Sort chips ── */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {(["newest", "popular", "recommended"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => { setSortBy(s); setVisibleCount(5); }}
              className={`shrink-0 rounded-full px-4 py-2 text-[11px] font-black transition active:scale-95 ${
                sortBy === s ? `${catBg} text-white shadow-sm` : "border border-border/50 bg-card/80 text-foreground/65 backdrop-blur-sm"
              }`}
            >
              {s === "newest" ? "Najnowsze" : s === "popular" ? "Na topie" : "Polecane"}
            </button>
          ))}
        </div>

        {/* ── Loading skeleton ── */}
        {!articles ? (
          <div className="space-y-3">
            <div className="h-[17rem] rounded-[2.1rem] bg-muted/70 animate-pulse" />
            <div className="rounded-[1.75rem] bg-card/80 p-3 space-y-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-20 rounded-[1.1rem] bg-muted/60 animate-pulse" />
              ))}
            </div>
          </div>
        ) : articles.length === 0 ? (
          <div className="flex flex-col items-center rounded-[2rem] border border-border/40 bg-card/80 px-6 py-16 text-center backdrop-blur-sm">
            <div className={`flex h-14 w-14 items-center justify-center rounded-full text-white ${catBg}`}>
              <Icon className="h-6 w-6" />
            </div>
            <p className="mt-4 text-[15px] font-black text-foreground">Brak artykułów</p>
            <p className="mt-1 text-[12px] text-muted-foreground">Ta kategoria czeka na nowe publikacje.</p>
          </div>
        ) : (
          <>
            {/* ── Hero slider (top 3) ── */}
            {sliderArticles.length > 0 && (
              <HeroSlider articles={sliderArticles} accentClass={catBg} />
            )}

            {/* ── Więcej z kategorii ── */}
            {listArticles.length > 0 && (
              <section>
                <div className="mb-3 flex items-center justify-between px-1">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-muted-foreground">Więcej z</p>
                    <h2 className="text-[16px] font-black tracking-[-0.03em] text-foreground">{config.title}</h2>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-black text-white ${catBg}`}>
                    {listArticles.length}
                  </span>
                </div>

                <div className="overflow-hidden rounded-[1.75rem] border border-border/35 bg-card/90 px-2 py-1 shadow-sm backdrop-blur-sm">
                  <AnimatePresence>
                    {visibleList.map((a, i) => (
                      <SmallCard key={a._id} article={a} index={i} accentClass={catBg} />
                    ))}
                  </AnimatePresence>
                </div>

                {/* Load more */}
                {hasMore && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={() => setVisibleCount(c => c + 5)}
                    className={`mt-3 flex w-full items-center justify-center gap-2 rounded-[1.3rem] border border-border/40 bg-card/80 py-3 text-[12px] font-black text-foreground/70 backdrop-blur-sm transition active:scale-[0.98]`}
                  >
                    <ChevronRight className="h-4 w-4 rotate-90" />
                    Załaduj więcej ({listArticles.length - visibleCount} pozostało)
                  </motion.button>
                )}
              </section>
            )}

            {/* ── Najczęściej oglądane ── */}
            {popular.length > 0 && (
              <section className="pb-2">
                <div className="mb-3 flex items-center gap-2 px-1">
                  <div className={`flex h-7 w-7 items-center justify-center rounded-full text-white ${catBg}`}>
                    <TrendingUp className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-muted-foreground">Ranking</p>
                    <h2 className="text-[15px] font-black tracking-[-0.03em] text-foreground leading-none">Najczęściej oglądane</h2>
                  </div>
                </div>

                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                  {popular.map((a, i) => (
                    <PopularCard key={a._id} article={a} rank={i} accentClass={catBg} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ─── Desktop Category Page ────────────────────────────────────────────────────
export default function CategoryPage() {
  const { slug } = useParams();
  const [currentPage, setCurrentPage] = useState(1);
  const isMobile = useIsMobile();
  const [sortBy, setSortBy] = useState<"popular" | "newest" | "recommended">("popular");
  const articlesPerPage = 15;

  if (!slug || !(slug in categoryConfig)) {
    return <NotFound />;
  }

  const config = categoryConfig[slug as keyof typeof categoryConfig];
  const Icon = config.icon;

  const articles = useQuery(api.articles.list, { category: slug as any, limit: 100 });

  if (isMobile) {
    return <MobileCategoryPage slug={slug} config={config} />;
  }

  let sortedArticles = [...(articles || [])];
  if (sortBy === "newest") sortedArticles.sort((a, b) => b.publishedAt - a.publishedAt);
  else if (sortBy === "popular") sortedArticles.sort((a, b) => (b.title.length * b.publishedAt) - (a.title.length * a.publishedAt));
  else if (sortBy === "recommended") sortedArticles.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

  const totalPages = Math.ceil(sortedArticles.length / articlesPerPage);
  const currentArticles = sortedArticles.slice((currentPage - 1) * articlesPerPage, currentPage * articlesPerPage);
  const topArticles = currentArticles.slice(0, 7);
  const gridArticles = currentArticles.slice(7);

  return (
    <div className={`min-h-screen ${config.theme.lightBg}`}>
      <Navbar />

      <main>
        {/* Category Hero */}
        <div className={`relative pt-28 pb-16 overflow-hidden ${config.theme.bg} border-b ${config.theme.border}`}>
          {slug === "medyczna" ? (
            <MedicalBackground />
          ) : (
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className={`absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-20 ${config.theme.accent}`} />
              <div className={`absolute top-1/2 -left-24 w-72 h-72 rounded-full blur-3xl opacity-20 ${config.theme.accent}`} />
              <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                  backgroundImage: config.theme.pattern !== "none" ? config.theme.pattern : undefined,
                  backgroundSize: config.theme.patternSize || "24px 24px"
                }}
              />
            </div>
          )}

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex justify-start mb-4">
              <div className={`inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full border ${config.theme.badge} bg-white/80 backdrop-blur-sm shadow-sm`}>
                <Sparkles className="w-3.5 h-3.5" />
                Kategoria
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="flex flex-col items-center text-center mt-2"
            >
              <div className="flex flex-col items-center gap-4 mb-4">
                <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white shadow-lg flex items-center justify-center ${config.theme.primary} transform -rotate-3 hover:rotate-0 transition-transform duration-300 shrink-0`}>
                  <Icon className="w-8 h-8 sm:w-10 sm:h-10" />
                </div>
                <div>
                  <h1 className="text-4xl sm:text-5xl font-black tracking-tight">{config.title}</h1>
                  <p className="mt-3 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">{config.description}</p>
                </div>
              </div>
            </motion.div>

            {/* Sort buttons */}
            <div className="flex justify-center gap-3 mt-8">
              {(["newest", "popular", "recommended"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => { setSortBy(s); setCurrentPage(1); }}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    sortBy === s
                      ? `${config.theme.accent} text-white shadow-md`
                      : `bg-white border ${config.theme.border} hover:bg-slate-50`
                  }`}
                >
                  {s === "newest" ? "Najnowsze" : s === "popular" ? "Popularne" : "Polecane"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Articles Content */}
        <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-3">
                  Publikacje
                  <span className={`text-sm font-semibold px-3 py-1 rounded-full bg-white border ${config.theme.border} ${config.theme.primary}`}>
                    {articles?.length || 0}
                  </span>
                </h2>
              </div>

              {!articles ? (
                <div className="flex flex-col gap-8">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-[240px] rounded-3xl bg-white/60 animate-pulse border border-slate-100" />
                  ))}
                </div>
              ) : articles.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-24 bg-white rounded-[3rem] border border-slate-100 shadow-sm"
                >
                  <Icon className={`w-16 h-16 mx-auto mb-4 opacity-20 ${config.theme.primary}`} />
                  <h3 className="text-2xl font-bold mb-2">Brak publikacji</h3>
                  <p className="text-muted-foreground">W tej kategorii nie ma jeszcze żadnych publikacji.</p>
                </motion.div>
              ) : (
                <>
                  <div className="flex flex-col gap-6 mb-10">
                    {topArticles.map((article, i) => (
                      <motion.div key={article._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: i * 0.1 }}>
                        <ArticleCard article={article} index={i} list />
                      </motion.div>
                    ))}
                  </div>

                  {gridArticles.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
                      {gridArticles.map((article, i) => (
                        <motion.div key={article._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: i * 0.1 }} className="h-full">
                          <ArticleCard article={article} index={i + 7} />
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {totalPages > 1 && (
                    <Pagination className="mt-12 mb-8">
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious
                            href="#"
                            onClick={(e) => { e.preventDefault(); if (currentPage > 1) { setCurrentPage(p => p - 1); window.scrollTo({ top: 0, behavior: "smooth" }); } }}
                            className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                          />
                        </PaginationItem>
                        {[...Array(totalPages)].map((_, i) => (
                          <PaginationItem key={i}>
                            <PaginationLink
                              href="#"
                              isActive={currentPage === i + 1}
                              onClick={(e) => { e.preventDefault(); setCurrentPage(i + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                            >
                              {i + 1}
                            </PaginationLink>
                          </PaginationItem>
                        ))}
                        <PaginationItem>
                          <PaginationNext
                            href="#"
                            onClick={(e) => { e.preventDefault(); if (currentPage < totalPages) { setCurrentPage(p => p + 1); window.scrollTo({ top: 0, behavior: "smooth" }); } }}
                            className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  )}
                </>
              )}
            </div>

            <div className="w-full lg:w-[340px] shrink-0">
              <div className="sticky top-24">
                <SidebarWidgets />
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </main>
    </div>
  );
}