import { useState, useRef, useEffect, useCallback } from "react";
import { useParams } from "react-router";
import NotFound from "@/pages/NotFound";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";
import SidebarWidgets from "@/components/landing/SidebarWidgets";
import PatronageSlider from "@/components/PatronageSlider";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2, Music, Palette, Briefcase, UtensilsCrossed, Sparkles, Users,
  HeartPulse, Stethoscope, Activity, Syringe, ShieldPlus, Pill,
  Play, ArrowLeft, Clock, ChevronRight, ChevronLeft, TrendingUp,
  Flame, Star, MapPin, Coffee, Theater, Landmark, Utensils,
  Zap, Heart, BookOpen, Camera, Mic2, Eye, Loader2, BarChart2
} from "lucide-react";
import { useNavigate } from "react-router";
import { useIsMobile } from "@/hooks/use-mobile";

// ─── Types ────────────────────────────────────────────────────────────────────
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
  heroGradient: string;
  chipColor: string;
  headerGradient: string;
  headerFrom: string;
  headerTo: string;
}

// ─── Medical animated background ─────────────────────────────────────────────
const MedicalBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {[
      { Icon: Stethoscope, top: "15%", left: "10%", dur: 6, delay: 0 },
      { Icon: Syringe, top: "25%", right: "8%", dur: 7, delay: 1 },
      { Icon: Pill, bottom: "20%", left: "25%", dur: 8, delay: 2 },
      { Icon: ShieldPlus, bottom: "25%", right: "25%", dur: 6.5, delay: 0.5 },
      { Icon: HeartPulse, top: "10%", left: "40%", dur: 7.5, delay: 1.5 },
    ].map(({ Icon, dur, delay, ...pos }, i) => (
      <motion.div
        key={i}
        animate={{ y: [0, -10, 0], rotate: [0, 5, 0] }}
        transition={{ duration: dur, repeat: Infinity, ease: "easeInOut", delay }}
        className="absolute opacity-[0.14] text-white"
        style={pos as any}
      >
        <Icon className="w-14 h-14" />
      </motion.div>
    ))}
    <motion.div
      animate={{ scale: [1, 1.06, 1], opacity: [0.05, 0.1, 0.05] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white"
    >
      <Activity className="w-52 h-52" />
    </motion.div>
  </div>
);

// ─── Per-category decorative background ──────────────────────────────────────
const CAT_BG_ICONS: Record<string, { icons: React.ElementType[] }> = {
  miasto: { icons: [Building2, Landmark, MapPin, Zap] },
  rozrywka: { icons: [Music, Mic2, Camera, Star] },
  kultura: { icons: [Palette, Theater, BookOpen, Sparkles] },
  biznes: { icons: [Briefcase, TrendingUp, Zap, Star] },
  gastronomia: { icons: [UtensilsCrossed, Coffee, Utensils, Heart] },
  bydgoszczanie: { icons: [Users, Heart, Camera, Mic2] },
  medyczna: { icons: [HeartPulse, Stethoscope, ShieldPlus, Activity] },
};

function CategoryBackground({ slug }: { slug: string }) {
  if (slug === "medyczna") return <MedicalBackground />;
  const cfg = CAT_BG_ICONS[slug];
  if (!cfg) return null;
  const positions = [
    { top: "8%", left: "5%", size: "w-12 h-12", dur: 7, delay: 0 },
    { top: "20%", right: "6%", size: "w-16 h-16", dur: 9, delay: 1.2 },
    { top: "45%", left: "2%", size: "w-10 h-10", dur: 8, delay: 0.6 },
    { bottom: "28%", right: "4%", size: "w-14 h-14", dur: 6.5, delay: 2 },
    { bottom: "10%", left: "16%", size: "w-11 h-11", dur: 10, delay: 0.3 },
    { top: "62%", right: "18%", size: "w-9 h-9", dur: 7.5, delay: 1.8 },
  ];
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {positions.map((pos, i) => {
        const Icon = cfg.icons[i % cfg.icons.length];
        const { size, dur, delay, ...style } = pos;
        return (
          <motion.div
            key={i}
            animate={{ y: [0, -14, 0], rotate: [0, i % 2 === 0 ? 10 : -10, 0], opacity: [0.1, 0.18, 0.1] }}
            transition={{ duration: dur, repeat: Infinity, ease: "easeInOut", delay }}
            className="absolute text-white"
            style={style as any}
          >
            <Icon className={size} />
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── Category config ──────────────────────────────────────────────────────────
const categoryConfig: Record<string, CategoryConfig> = {
  miasto: {
    title: "Miasto",
    description: "Rozwój, inwestycje i życie miejskie. Bądź na bieżąco z tym, co dzieje się w Bydgoszczy.",
    icon: Building2,
    moodLabel: "Miejskie tempo",
    bgIcons: [Building2, Landmark, MapPin],
    accentHex: "#3b82f6",
    heroGradient: "from-blue-900 via-blue-700 to-cyan-600",
    headerGradient: "from-blue-600 via-blue-500 to-cyan-500",
    headerFrom: "#2563eb",
    headerTo: "#0891b2",
    chipColor: "bg-blue-500",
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
    heroGradient: "from-rose-900 via-rose-700 to-pink-600",
    headerGradient: "from-rose-600 via-rose-500 to-pink-500",
    headerFrom: "#e11d48",
    headerTo: "#db2777",
    chipColor: "bg-rose-500",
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
    heroGradient: "from-amber-900 via-amber-700 to-orange-600",
    headerGradient: "from-amber-600 via-amber-500 to-orange-500",
    headerFrom: "#d97706",
    headerTo: "#ea580c",
    chipColor: "bg-amber-500",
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
    heroGradient: "from-emerald-900 via-emerald-700 to-teal-600",
    headerGradient: "from-emerald-600 via-emerald-500 to-teal-500",
    headerFrom: "#059669",
    headerTo: "#0d9488",
    chipColor: "bg-emerald-500",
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
    heroGradient: "from-orange-900 via-orange-700 to-red-600",
    headerGradient: "from-orange-600 via-orange-500 to-red-500",
    headerFrom: "#ea580c",
    headerTo: "#dc2626",
    chipColor: "bg-orange-500",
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
    heroGradient: "from-violet-900 via-violet-700 to-purple-600",
    headerGradient: "from-violet-600 via-violet-500 to-purple-500",
    headerFrom: "#7c3aed",
    headerTo: "#9333ea",
    chipColor: "bg-violet-500",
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
    heroGradient: "from-teal-900 via-teal-700 to-cyan-600",
    headerGradient: "from-teal-600 via-teal-500 to-cyan-500",
    headerFrom: "#0d9488",
    headerTo: "#0891b2",
    chipColor: "bg-teal-500",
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

// ─── Helpers ──────────────────────────────────────────────────────────────────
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

// ─── Skeleton loader ──────────────────────────────────────────────────────────
function SkeletonLoader() {
  return (
    <div className="space-y-4 px-4">
      <div className="h-[19rem] rounded-[2.2rem] bg-muted/70 animate-pulse" />
      <div className="flex gap-2">
        {[...Array(3)].map((_, i) => <div key={i} className="h-8 flex-1 rounded-full bg-muted/60 animate-pulse" />)}
      </div>
      <div className="rounded-[1.8rem] bg-card border border-border/30 p-4 space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex gap-3">
            <div className="h-[5.5rem] w-[5.5rem] shrink-0 rounded-[1.15rem] bg-muted/70 animate-pulse" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-3 w-1/3 rounded-full bg-muted/60 animate-pulse" />
              <div className="h-4 w-full rounded-full bg-muted/70 animate-pulse" />
              <div className="h-4 w-4/5 rounded-full bg-muted/70 animate-pulse" />
              <div className="h-3 w-1/2 rounded-full bg-muted/50 animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Hero Slider ──────────────────────────────────────────────────────────────
function HeroSlider({ articles, chipColor, heroGradient }: { articles: any[]; chipColor: string; heroGradient: string }) {
  const [active, setActive] = useState(0);
  const nav = useNavigate();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (articles.length < 2) return;
    timerRef.current = setInterval(() => setActive(p => (p + 1) % articles.length), 4500);
  }, [articles.length]);

  useEffect(() => {
    resetTimer();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [resetTimer]);

  if (!articles.length) return null;
  const article = articles[active];
  const img = article.imageUrl || "/assets/logo-lovebydgoszcz.png";
  const slug = article.slug || article._id;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = Math.abs(e.changedTouches[0].clientY - touchStartY.current);
    if (Math.abs(dx) > 44 && dy < 30) {
      if (dx < 0) setActive(p => (p + 1) % articles.length);
      else setActive(p => (p - 1 + articles.length) % articles.length);
      resetTimer();
    }
  };

  return (
    <div
      className="relative overflow-hidden rounded-[2.2rem] shadow-[0_32px_80px_-24px_rgba(15,23,42,0.65)]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Progress bars */}
      {articles.length > 1 && (
        <div className="absolute top-0 inset-x-0 z-20 flex gap-1 px-4 pt-3.5">
          {articles.map((_, i) => (
            <div key={i} className="h-[3px] flex-1 rounded-full overflow-hidden bg-white/25">
              {i === active && (
                <motion.div
                  key={`prog-${active}`}
                  className="h-full bg-white rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 4.5, ease: "linear" }}
                />
              )}
              {i < active && <div className="h-full w-full bg-white rounded-full" />}
            </div>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.button
          key={active}
          type="button"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.38, ease: "easeOut" }}
          onClick={() => nav(`/${slug}`)}
          className="relative block h-[22rem] w-full overflow-hidden text-left active:scale-[0.985] transition-transform duration-150"
        >
          <img src={img} alt={article.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.04)_0%,rgba(0,0,0,0.08)_20%,rgba(0,0,0,0.28)_52%,rgba(0,0,0,0.94)_100%)]" />
          {/* Category badge */}
          <div className="absolute left-4 top-9 z-10">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.16em] text-white shadow-lg ${chipColor}`}>
              <Flame className="h-2.5 w-2.5" /> Wyróżnione
            </span>
          </div>
          {/* Time badge */}
          <div className="absolute right-4 top-9 z-10">
            <div className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1.5 text-[9px] font-semibold text-white backdrop-blur-sm">
              <Clock className="h-2.5 w-2.5" />
              {timeAgo(article.publishedAt)}
            </div>
          </div>

          {/* Bottom content */}
          <div className="absolute inset-x-0 bottom-0 p-5">
            <h3 className="line-clamp-3 text-[19px] font-black leading-[1.04] tracking-[-0.04em] text-white drop-shadow-lg">
              {article.title}
            </h3>
            {article.excerpt && (
              <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-white/75">{article.excerpt}</p>
            )}
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-full bg-white/20 flex items-center justify-center">
                  <span className="text-[8px] font-black text-white">LB</span>
                </div>
                <span className="text-[10.5px] font-bold text-white/75">{article.author || "Love Bydgoszcz"}</span>
              </div>
              <div className="flex items-center gap-1 rounded-full bg-white/18 px-3 py-1.5 text-[10px] font-bold text-white backdrop-blur-sm border border-white/20">
                Czytaj <ChevronRight className="h-3 w-3" />
              </div>
            </div>
          </div>
        </motion.button>
      </AnimatePresence>

      {/* Dot indicators */}
      {articles.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
          {articles.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => { setActive(i); resetTimer(); }}
              className={`rounded-full transition-all duration-300 ${i === active ? "w-6 h-2 bg-white" : "w-2 h-2 bg-white/40"}`}
            />
          ))}
        </div>
      )}

      {/* Prev/Next arrows */}
      {articles.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => { setActive(p => (p - 1 + articles.length) % articles.length); resetTimer(); }}
            className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm active:scale-90 transition z-10 border border-white/15"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => { setActive(p => (p + 1) % articles.length); resetTimer(); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm active:scale-90 transition z-10 border border-white/15"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      )}
    </div>
  );
}

// ─── Article list item ────────────────────────────────────────────────────────
function ArticleListItem({ article, index, chipColor, accentHex }: { article: any; index: number; chipColor: string; accentHex: string }) {
  const nav = useNavigate();
  const img = article.imageUrl || "/assets/logo-lovebydgoszcz.png";
  const slug = article.slug || article._id;
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.04, 0.24) }}
      onClick={() => nav(`/${slug}`)}
      className="group flex w-full items-start gap-3.5 py-3.5 text-left active:bg-muted/30 border-b border-border/15 last:border-0 transition-colors duration-100"
    >
      <div className="relative h-[5.2rem] w-[5.2rem] shrink-0 overflow-hidden rounded-[1.1rem] shadow-md">
        <img src={img} alt={article.title} className="h-full w-full object-cover transition-transform duration-300 group-active:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
        <div className="flex items-center gap-1.5 text-[9.5px] font-semibold text-muted-foreground">
          <Clock className="h-2.5 w-2.5 shrink-0" />
          <span>{timeAgo(article.publishedAt)}</span>
          {article.author && <><span className="opacity-40">·</span><span className="truncate max-w-[7rem] opacity-80">{article.author}</span></>}
        </div>
        <h3 className="line-clamp-2 text-[13.5px] font-black leading-[1.2] tracking-[-0.025em] text-foreground">
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="line-clamp-1 text-[11px] text-muted-foreground leading-relaxed">{article.excerpt}</p>
        )}
      </div>
      <div className="shrink-0 self-center mt-1">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted/60">
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground group-active:translate-x-0.5 transition-transform" />
        </div>
      </div>
    </motion.button>
  );
}

// ─── Popular card (horizontal scroll) ────────────────────────────────────────
function PopularCard({ article, rank, chipColor, headerFrom, headerTo }: { article: any; rank: number; chipColor: string; headerFrom: string; headerTo: string }) {
  const nav = useNavigate();
  const img = article.imageUrl || "/assets/logo-lovebydgoszcz.png";
  const slug = article.slug || article._id;
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25, delay: rank * 0.05 }}
      onClick={() => nav(`/${slug}`)}
      className="group relative w-[10.5rem] shrink-0 overflow-visible rounded-[1.6rem] text-left active:scale-[0.97] transition-transform duration-150"
    >
      <div className="overflow-hidden rounded-[1.6rem] border border-border/30 bg-card shadow-[0_12px_32px_-16px_rgba(15,23,42,0.32)]">
        <div className="relative h-[7.5rem] w-full overflow-hidden">
          <img src={img} alt={article.title} className="h-full w-full object-cover transition-transform duration-300 group-active:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          {/* Rank badge */}
          <div
            className="absolute left-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-black text-white shadow-lg"
            style={{ background: `linear-gradient(135deg, ${headerFrom}, ${headerTo})` }}
          >
            {rank + 1}
          </div>
        </div>
        <div className="p-2.5">
          <h4 className="line-clamp-2 text-[12px] font-black leading-[1.22] tracking-[-0.02em] text-foreground">{article.title}</h4>
          <div className="mt-1.5 flex items-center gap-1 text-[9.5px] text-muted-foreground">
            <Clock className="h-2.5 w-2.5 shrink-0" />
            <span>{timeAgo(article.publishedAt)}</span>
          </div>
        </div>
      </div>
    </motion.button>
  );
}

// ─── Mobile Category Page ─────────────────────────────────────────────────────
function MobileCategoryPage({ slug, config }: { slug: string; config: CategoryConfig }) {
  const nav = useNavigate();
  const Icon = config.icon;
  const [sortBy, setSortBy] = useState<"newest" | "popular" | "recommended">("newest");
  const [visibleCount, setVisibleCount] = useState(6);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const articles = useQuery(api.articles.list, { category: slug as any, limit: 60 });

  let sorted = [...(articles || [])];
  if (sortBy === "newest") sorted.sort((a, b) => b.publishedAt - a.publishedAt);
  else if (sortBy === "popular") sorted.sort((a, b) => (b.title.length + b.publishedAt / 1e10) - (a.title.length + a.publishedAt / 1e10));
  else sorted.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.publishedAt - a.publishedAt);

  const heroArticles = sorted.slice(0, 4);
  const editorialArticles = sorted.slice(4, 7);
  const listArticles = sorted.slice(7);
  const popularArticles = [...sorted].sort((a, b) => b.publishedAt - a.publishedAt).slice(0, 8);

  const visibleListArticles = listArticles.slice(0, visibleCount);
  const hasMore = visibleCount < listArticles.length;

  const handleLoadMore = () => {
    if (isLoadingMore) return;
    setIsLoadingMore(true);
    window.setTimeout(() => {
      setVisibleCount((c) => Math.min(c + 6, listArticles.length));
      setIsLoadingMore(false);
    }, 280);
  };

  return (
    <div className="relative min-h-screen bg-background pb-[calc(5.9rem+env(safe-area-inset-bottom,0px))]">
      {/* ── Immersive header ── */}
      <div
        className="relative overflow-hidden"
        style={{
          background: `linear-gradient(150deg, ${config.headerFrom} 0%, ${config.headerTo} 100%)`,
          paddingTop: "calc(4.9rem + env(safe-area-inset-top, 0px))",
        }}
      >
        <CategoryBackground slug={slug} />

        {/* Subtle noise texture */}
        <div
          className="absolute inset-0 opacity-[0.035] pointer-events-none mix-blend-overlay"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
            backgroundSize: "128px 128px",
          }}
        />

        {/* Bottom fade */}
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-background to-transparent" />

        <div className="relative z-10 px-4 pb-7 pt-3">
          {/* Top row: back + reel */}
          <div className="flex items-center justify-between mb-5">
            <button
              type="button"
              onClick={() => nav(-1 as any)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm active:scale-90 transition border border-white/25"
              aria-label="Wróć"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <CategoryReelButton slug={slug} title={config.title} chipColor={config.chipColor} />
          </div>

          {/* Category identity */}
          <div className="flex items-end gap-4 mb-3">
            <motion.div
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-[3.8rem] w-[3.8rem] shrink-0 items-center justify-center rounded-[1.2rem] bg-white/22 backdrop-blur-sm border border-white/30 shadow-xl"
            >
              <Icon className="h-7 w-7 text-white" />
            </motion.div>
            <div className="pb-0.5">
              <p className="text-[9.5px] font-black uppercase tracking-[0.24em] text-white/55 mb-0.5">Love Bydgoszcz</p>
              <h1 className="text-[2rem] font-black leading-[0.92] tracking-[-0.045em] text-white">
                {config.title}
              </h1>
            </div>
          </div>

          <p className="text-[12px] leading-[1.55] text-white/70 max-w-[88%]">
            {config.description}
          </p>
        </div>
      </div>

      {/* ── Sort chips ── */}
      <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top,0px))] z-20 bg-background/96 backdrop-blur-xl border-b border-border/25 px-4 py-2.5">
        <div className="flex justify-center gap-2">
          {(["newest", "popular", "recommended"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => { setSortBy(s); setVisibleCount(6); }}
              className={`min-h-[2.4rem] shrink-0 rounded-full px-4 py-1.5 text-[11px] font-black tracking-wide transition-all duration-200 active:scale-95 ${
                sortBy === s
                  ? `${config.chipColor} text-white shadow-sm`
                  : "border border-border/40 bg-card/80 text-foreground/60"
              }`}
            >
              {s === "newest" ? "Najnowsze" : s === "popular" ? "Na topie" : "Polecane"}
            </button>
          ))}
        </div>
      </div>

      {/* ── Content ── */}
      <div className="px-4 pt-4 space-y-6">
        {!articles ? (
          <SkeletonLoader />
        ) : articles.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center rounded-[2rem] border border-border/30 bg-card px-6 py-16 text-center shadow-sm"
          >
            <div
              className="mb-4 flex h-16 w-16 items-center justify-center rounded-[1.4rem] text-white shadow-lg"
              style={{ background: `linear-gradient(135deg, ${config.headerFrom}, ${config.headerTo})` }}
            >
              <Icon className="h-8 w-8" />
            </div>
            <h3 className="text-[18px] font-black tracking-[-0.03em] text-foreground">Brak publikacji</h3>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
              W tej kategorii wkrótce pojawią się nowe materiały.
            </p>
          </motion.div>
        ) : (
          <>
            {/* ── Hero slider ── */}
            {heroArticles.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                <HeroSlider articles={heroArticles} chipColor={config.chipColor} heroGradient={config.heroGradient} />
              </motion.div>
            )}

            {/* ── Editorial top 3 ── */}
            {editorialArticles.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-3 px-0.5">
                  <div>
                    <p className="text-[9.5px] font-black uppercase tracking-[0.22em] text-muted-foreground">Dalej w kategorii</p>
                    <h2 className="text-[15.5px] font-black tracking-[-0.025em] text-foreground">
                      Więcej z <span style={{ color: config.headerFrom }}>{config.title}</span>
                    </h2>
                  </div>
                  <div
                    className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-black text-white"
                    style={{ background: `linear-gradient(135deg, ${config.headerFrom}, ${config.headerTo})` }}
                  >
                    <Star className="h-2.5 w-2.5 fill-white" /> Wybrane
                  </div>
                </div>

                <div className="space-y-3">
                  {editorialArticles.map((article, index) => (
                    <EditorialOverlayCard key={article._id} article={article} index={index} />
                  ))}
                </div>
              </section>
            )}

            {/* ── Article list ── */}
            {listArticles.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-3 px-0.5">
                  <div>
                    <p className="text-[9.5px] font-black uppercase tracking-[0.22em] text-muted-foreground">Wszystkie artykuły</p>
                    <h2 className="text-[15.5px] font-black tracking-[-0.025em] text-foreground">Lista publikacji</h2>
                  </div>
                  <span className="rounded-full border border-border/40 bg-muted/50 px-2.5 py-1 text-[10px] font-bold text-muted-foreground">
                    {sorted.length}
                  </span>
                </div>

                <div className="rounded-[1.8rem] border border-border/25 bg-card/95 px-4 py-1 shadow-sm">
                  {visibleListArticles.map((article, index) => (
                    <ArticleListItem
                      key={article._id}
                      article={article}
                      index={index}
                      chipColor={config.chipColor}
                      accentHex={config.accentHex}
                    />
                  ))}
                </div>

                {hasMore && (
                  <motion.button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    whileTap={{ scale: 0.97 }}
                    className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-[1.4rem] py-3 text-[12px] font-black text-white shadow-sm transition disabled:opacity-60"
                    style={{ background: `linear-gradient(135deg, ${config.headerFrom}, ${config.headerTo})` }}
                  >
                    {isLoadingMore ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Ładowanie...</>
                    ) : (
                      <>Załaduj więcej <span className="opacity-70">({listArticles.length - visibleCount} pozostało)</span></>
                    )}
                  </motion.button>
                )}
              </section>
            )}

            {/* ── Najczęściej oglądane ── */}
            {popularArticles.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.15 }}
                className="overflow-visible"
              >
                <div className="flex items-center justify-between mb-3 px-0.5">
                  <div>
                    <p className="text-[9.5px] font-black uppercase tracking-[0.22em] text-muted-foreground">Ranking</p>
                    <h2 className="text-[15.5px] font-black tracking-[-0.025em] text-foreground">Najczęściej oglądane</h2>
                  </div>
                  <div
                    className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-black text-white"
                    style={{ background: `linear-gradient(135deg, ${config.headerFrom}, ${config.headerTo})` }}
                  >
                    <Flame className="h-2.5 w-2.5" /> Top
                  </div>
                </div>

                <div className="overflow-visible pb-2">
                  <div className="flex gap-3 overflow-x-auto overflow-y-visible scrollbar-hide -mx-4 px-4 pr-8 pt-1 pb-4">
                    {popularArticles.map((article, i) => (
                      <PopularCard
                        key={article._id}
                        article={article}
                        rank={i}
                        chipColor={config.chipColor}
                        headerFrom={config.headerFrom}
                        headerTo={config.headerTo}
                      />
                    ))}
                  </div>
                </div>
              </motion.section>
            )}

            {/* ── Patronat medialny ── */}
            <section className="pb-2">
              <div className="flex items-center justify-between mb-3 px-0.5">
                <div>
                  <p className="text-[9.5px] font-black uppercase tracking-[0.22em] text-muted-foreground">Partnerzy</p>
                  <h2 className="text-[15.5px] font-black tracking-[-0.025em] text-foreground">Patronat medialny</h2>
                </div>
              </div>
              <PatronageSlider />
            </section>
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
          {slug === 'medyczna' ? (
            <MedicalBackground />
          ) : (
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className={`absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-20 ${config.theme.accent}`} />
              <div className={`absolute top-1/2 -left-24 w-72 h-72 rounded-full blur-3xl opacity-20 ${config.theme.accent}`} />
              <div
                className={`absolute inset-0 ${config.theme.patternOpacity || 'opacity-[0.03]'}`}
                style={{
                  backgroundImage: config.theme.pattern !== 'none' ? config.theme.pattern : undefined,
                  backgroundSize: config.theme.patternSize || '24px 24px'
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
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24 bg-white rounded-[3rem] border border-slate-100 shadow-sm">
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

function CategoryReelButton({
  slug,
  title,
  chipColor,
}: {
  slug: string;
  title: string;
  chipColor: string;
}) {
  const nav = useNavigate();

  return (
    <button
      type="button"
      onClick={() => nav(`/rolka/${slug}`)}
      className="group flex min-h-11 flex-col items-center justify-center gap-2 text-center"
      aria-label={`Otwórz rolkę kategorii ${title}`}
    >
      <div className={`relative flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-white/85 bg-background/12 shadow-lg backdrop-blur-sm ${chipColor}`}>
        <div className="absolute inset-[3px] rounded-full border border-white/30" />
        <Play className="h-6 w-6 fill-white text-white transition-transform duration-300 group-active:scale-90" />
      </div>
      <span className="text-[10px] font-black uppercase tracking-[0.22em] text-white/88">
        Rolka
      </span>
    </button>
  );
}

function EditorialOverlayCard({
  article,
  index,
}: {
  article: any;
  index: number;
}) {
  const nav = useNavigate();
  const img = article.imageUrl || "/assets/logo-lovebydgoszcz.png";
  const slug = article.slug || article._id;

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.06, 0.18) }}
      onClick={() => nav(`/${slug}`)}
      className="group relative block min-h-11 w-full overflow-hidden rounded-[1.65rem] text-left shadow-[0_22px_48px_-28px_rgba(15,23,42,0.5)] active:scale-[0.985] transition-transform duration-150"
    >
      <div className="relative h-[12.5rem] w-full overflow-hidden">
        <img
          src={img}
          alt={article.title}
          className="h-full w-full object-cover transition-transform duration-500 group-active:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.02)_0%,rgba(15,23,42,0.14)_35%,rgba(15,23,42,0.88)_100%)]" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3.5">
          <div className="inline-flex min-h-11 items-center rounded-full bg-black/28 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.14em] text-white backdrop-blur-sm">
            {timeAgo(article.publishedAt)}
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="line-clamp-3 text-[16px] font-black leading-[1.04] tracking-[-0.03em] text-white drop-shadow-lg">
            {article.title}
          </h3>
          {article.author ? (
            <p className="mt-2 text-[10.5px] font-bold text-white/72">{article.author}</p>
          ) : null}
        </div>
      </div>
    </motion.button>
  );
}