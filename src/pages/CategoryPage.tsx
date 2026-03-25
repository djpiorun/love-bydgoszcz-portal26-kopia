import { useState } from "react";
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
import { Building2, Music, Palette, Briefcase, UtensilsCrossed, Sparkles, Users, HeartPulse, Stethoscope, Activity, Syringe, ShieldPlus, Pill, Play, ArrowLeft, Clock, ChevronRight } from "lucide-react";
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
}

const categoryConfig: Record<string, CategoryConfig> = {
  miasto: {
    title: "Miasto",
    description: "Rozwój, inwestycje i życie miejskie. Bądź na bieżąco z tym, co dzieje się w Bydgoszczy.",
    icon: Building2,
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
    theme: {
      primary: "text-purple-600",
      bg: "bg-purple-50/50",
      accent: "bg-purple-600",
      gradient: "from-purple-600 to-pink-500",
      lightBg: "bg-slate-50",
      border: "border-purple-100",
      badge: "bg-purple-100 text-purple-700 border-purple-200",
      pattern: "radial-gradient(#a855f7 1px, transparent 1px)"
    }
  },
  kultura: {
    title: "Kultura",
    description: "Teatr, muzea i festiwale. Zanurz się w bogatym życiu kulturalnym naszego miasta.",
    icon: Palette,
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
    theme: {
      primary: "text-rose-600",
      bg: "bg-rose-50/50",
      accent: "bg-rose-600",
      gradient: "from-rose-600 to-pink-500",
      lightBg: "bg-slate-50",
      border: "border-rose-100",
      badge: "bg-rose-100 text-rose-700 border-rose-200",
      pattern: "radial-gradient(#e11d48 1px, transparent 1px)"
    }
  },
  medyczna: {
    title: "Medyczna Bydgoszcz",
    description: "Zdrowie, medycyna, porady i informacje z bydgoskich placówek medycznych.",
    icon: HeartPulse,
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

const MedicalBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    <motion.div animate={{ y: [0, -10, 0], rotate: [0, 5, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} className="absolute top-[15%] left-[10%] opacity-[0.08] text-teal-600">
      <Stethoscope className="w-16 h-16" />
    </motion.div>
    <motion.div animate={{ y: [0, 15, 0], rotate: [0, -5, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }} className="absolute top-[25%] right-[15%] opacity-[0.08] text-cyan-600">
      <Syringe className="w-20 h-20" />
    </motion.div>
    <motion.div animate={{ y: [0, -15, 0], rotate: [0, 10, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }} className="absolute bottom-[20%] left-[25%] opacity-[0.08] text-teal-500">
      <Pill className="w-12 h-12" />
    </motion.div>
    <motion.div animate={{ y: [0, 10, 0], rotate: [0, -10, 0] }} transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }} className="absolute bottom-[25%] right-[25%] opacity-[0.08] text-cyan-500">
      <ShieldPlus className="w-16 h-16" />
    </motion.div>
    <motion.div animate={{ scale: [1, 1.05, 1], opacity: [0.04, 0.08, 0.04] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="absolute top-1/2 left-[50%] -translate-x-1/2 -translate-y-1/2 text-teal-700">
      <Activity className="w-48 h-48" />
    </motion.div>
    <motion.div animate={{ y: [0, -10, 0], rotate: [0, 15, 0] }} transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }} className="absolute top-[10%] left-[40%] opacity-[0.08] text-teal-600">
      <HeartPulse className="w-14 h-14" />
    </motion.div>
  </div>
);

const CAT_COLOR_BG: Record<string, string> = {
  miasto: "bg-blue-500", rozrywka: "bg-rose-500", kultura: "bg-amber-500",
  biznes: "bg-emerald-500", gastronomia: "bg-orange-500",
  bydgoszczanie: "bg-violet-500", medyczna: "bg-teal-500",
};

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

function MobileArticleCard({ article, index, large = false }: { article: any; index: number; large?: boolean }) {
  const nav = useNavigate();
  const img = article.imageUrl || "/assets/logo-lovebydgoszcz.png";
  const slug = article.slug || article._id;

  if (large) {
    return (
      <motion.button
        type="button"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.06 }}
        onClick={() => nav(`/${slug}`)}
        className="relative block w-full overflow-hidden rounded-[1.75rem] text-left active:scale-[0.985] transition-transform duration-150 bg-card border border-border/30 shadow-[0_8px_28px_-12px_rgba(0,0,0,0.22)]"
      >
        <div className="relative h-[11.5rem] w-full overflow-hidden">
          <img src={img} alt={article.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_30%,rgba(0,0,0,0.65)_100%)]" />
          <div className="absolute inset-x-0 bottom-0 px-4 pb-3">
            <h3 className="line-clamp-2 text-[15.5px] font-black leading-snug text-white drop-shadow-sm">
              {article.title}
            </h3>
          </div>
          <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-[9px] font-semibold text-white/90">
            <Clock className="h-2.5 w-2.5" />
            {timeAgo(article.publishedAt)}
          </span>
        </div>
        {article.excerpt && (
          <div className="px-4 py-3">
            <p className="line-clamp-2 text-[12px] font-medium leading-relaxed text-foreground/60">{article.excerpt}</p>
            {article.author && <p className="mt-1.5 text-[10.5px] font-semibold text-foreground/40">{article.author}</p>}
          </div>
        )}
      </motion.button>
    );
  }

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: index * 0.04 }}
      onClick={() => nav(`/${slug}`)}
      className="flex w-full items-start gap-3.5 py-3.5 text-left active:bg-muted/40 transition-colors duration-100 rounded-xl px-1 border-b border-border/30 last:border-0"
    >
      <div className="h-[5rem] w-[5rem] shrink-0 overflow-hidden rounded-[1rem] shadow-sm">
        <img src={img} alt={article.title} className="h-full w-full object-cover" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
        <h3 className="line-clamp-2 text-[13.5px] font-bold leading-snug text-foreground">{article.title}</h3>
        <div className="flex items-center gap-1.5 text-[10.5px] text-foreground/50">
          <Clock className="h-2.5 w-2.5 shrink-0" />
          <span>{timeAgo(article.publishedAt)}</span>
          {article.author && <><span className="opacity-50">·</span><span className="truncate">{article.author}</span></>}
        </div>
      </div>
    </motion.button>
  );
}

function MobileCategoryPage({ slug, config }: { slug: string; config: CategoryConfig }) {
  const nav = useNavigate();
  const Icon = config.icon;
  const [sortBy, setSortBy] = useState<"popular" | "newest" | "recommended">("newest");
  const articles = useQuery(api.articles.list, { category: slug as any, limit: 30 });

  let sorted = [...(articles || [])];
  if (sortBy === "newest") sorted.sort((a, b) => b.publishedAt - a.publishedAt);
  else if (sortBy === "popular") sorted.sort((a, b) => (b.title.length * b.publishedAt) - (a.title.length * a.publishedAt));
  else sorted.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

  const heroArticles = sorted.slice(0, 3);
  const listArticles = sorted.slice(3);
  const catBg = CAT_COLOR_BG[slug] || "bg-primary";

  return (
    <div className="min-h-screen bg-background pb-[calc(5rem+env(safe-area-inset-bottom,0px))]">
      {/* Top bar */}
      <div className="sticky top-0 z-[130] bg-background/97 border-b border-border/20"
        style={{ backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)" }}>
        <div className="flex items-center gap-3 px-4 py-3">
          <button type="button" onClick={() => nav(-1 as any)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border/50 bg-card active:scale-90 transition">
            <ArrowLeft className="h-4 w-4 text-foreground" />
          </button>
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.75rem] ${catBg}`}>
            <Icon className="h-4.5 w-4.5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-black text-foreground">{config.title}</p>
            <p className="truncate text-[10px] font-medium text-foreground/50">{articles?.length ?? "…"} artykułów</p>
          </div>
          <Link to={`/rolka/${slug}`}
            className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-[11px] font-bold text-white ${catBg} active:scale-95 transition`}>
            <Play className="h-3 w-3" />
            Rolki
          </Link>
        </div>
        {/* Sort pills */}
        <div className="flex gap-2 overflow-x-auto px-4 pb-3 scrollbar-hide">
          {(["newest", "popular", "recommended"] as const).map(s => (
            <button key={s} type="button" onClick={() => setSortBy(s)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-bold transition-all ${
                sortBy === s ? `${catBg} text-white shadow-sm` : "bg-muted text-foreground/60"
              }`}>
              {s === "newest" ? "Najnowsze" : s === "popular" ? "Popularne" : "Polecane"}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="space-y-4 px-4 pt-4">
        {/* Description card */}
        <div className={`rounded-[1.5rem] p-4 ${catBg}/10 border border-border/30`}>
          <p className="text-[12.5px] font-medium leading-relaxed text-foreground/70">{config.description}</p>
        </div>

        {!articles ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="h-24 rounded-[1.5rem] bg-muted animate-pulse" />)}
          </div>
        ) : articles.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-foreground/40">
            <Icon className="h-12 w-12 mb-3 opacity-30" />
            <p className="font-bold">Brak artykułów</p>
          </div>
        ) : (
          <>
            {/* Hero cards */}
            {heroArticles.length > 0 && (
              <div className="space-y-3">
                {heroArticles.map((a, i) => <MobileArticleCard key={a._id} article={a} index={i} large />)}
              </div>
            )}
            {/* List */}
            {listArticles.length > 0 && (
              <div className="rounded-[1.5rem] border border-border/30 bg-card px-1 py-1 shadow-sm">
                {listArticles.map((a, i) => <MobileArticleCard key={a._id} article={a} index={i} />)}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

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

  // Mobile: render dedicated mobile view
  if (isMobile) {
    return <MobileCategoryPage slug={slug} config={config} />;
  }
  
  // Fetch more articles to support pagination
  const articles = useQuery(api.articles.list, { category: slug as any, limit: 100 });

  let sortedArticles = [...(articles || [])];
  if (sortBy === "newest") {
    sortedArticles.sort((a, b) => b.publishedAt - a.publishedAt);
  } else if (sortBy === "popular") {
    sortedArticles.sort((a, b) => (b.title.length * b.publishedAt) - (a.title.length * a.publishedAt));
  } else if (sortBy === "recommended") {
    sortedArticles.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  }

  const totalPages = Math.ceil(sortedArticles.length / articlesPerPage);
  const currentArticles = sortedArticles.slice((currentPage - 1) * articlesPerPage, currentPage * articlesPerPage);
  
  const topArticles = currentArticles.slice(0, 7);
  const gridArticles = currentArticles.slice(7);

  return (
    <div className={`min-h-screen ${isMobile ? "bg-background" : config.theme.lightBg}`}>
      <Navbar />

      <main className={isMobile ? "mx-auto max-w-md px-4 pt-24 pb-28" : ""}>
        {isMobile ? (
          <section className="mb-4 rounded-[1.9rem] border border-border/60 bg-card/96 p-4 shadow-lg backdrop-blur-xl">
            <div className="flex items-start gap-3">
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${config.theme.accent} text-white shadow-sm`}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.22em] text-primary">Mobilna sekcja</p>
                <h1 className="mt-1 text-2xl font-black text-foreground">{config.title}</h1>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{config.description}</p>
              </div>
            </div>
          </section>
        ) : null}

        {/* Category Hero */}
        <div className={`relative pt-28 pb-16 overflow-hidden ${config.theme.bg} border-b ${config.theme.border}`}>
          {/* Decorative background pattern */}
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
            {/* 1. Button Kategoria na lewo pod logotypem */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex justify-start mb-4"
            >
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
              {/* 2. Ikonka nad nazwą kategorii, wyśrodkowane */}
              <div className="flex flex-col items-center gap-4 mb-4">
                <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white shadow-lg flex items-center justify-center ${config.theme.primary} transform -rotate-3 hover:rotate-0 transition-transform duration-300 shrink-0`}>
                  <Icon className="w-8 h-8 sm:w-10 sm:h-10" />
                </div>
                <h1 className={`text-4xl sm:text-5xl md:text-6xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r ${config.theme.gradient} pb-2`}>
                  {config.title}
                </h1>
              </div>
              
              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto font-medium leading-relaxed">
                {config.description}
              </p>
            </motion.div>

            {/* Reel Button */}
            <div className="absolute right-4 sm:right-8 lg:right-12 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2 z-20 hidden md:flex">
              <Link to={`/rolka/${slug}`} className="group relative flex flex-col items-center gap-2">
                <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 ${config.theme.border} flex items-center justify-center bg-white/50 backdrop-blur-sm group-hover:scale-110 transition-all duration-300 shadow-lg`}>
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full ${config.theme.accent} flex items-center justify-center text-white shadow-inner`}>
                    <Play className="w-5 h-5 sm:w-6 sm:h-6 ml-1" />
                  </div>
                </div>
                <span className={`text-xs sm:text-sm font-bold ${config.theme.primary} bg-white/80 px-2 py-1 rounded-lg backdrop-blur-sm shadow-sm`}>
                  Zobacz rolkę
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* 3. Menu kategorii w połowie na tle */}
        <div className="relative z-20 -mt-6 flex justify-center px-4">
          <div className="flex flex-wrap justify-center items-center gap-1.5 sm:gap-2 bg-white/90 backdrop-blur-md p-1.5 rounded-2xl shadow-md border border-slate-100">
            <button 
              onClick={() => setSortBy("popular")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${sortBy === "popular" ? `bg-white border ${config.theme.border} ${config.theme.primary} shadow-sm scale-105` : "bg-transparent border border-transparent text-slate-600 hover:bg-slate-50"}`}
            >
              Najczęściej czytane
            </button>
            <button 
              onClick={() => setSortBy("newest")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${sortBy === "newest" ? `bg-white border ${config.theme.border} ${config.theme.primary} shadow-sm scale-105` : "bg-transparent border border-transparent text-slate-600 hover:bg-slate-50"}`}
            >
              Najnowsze
            </button>
            <button 
              onClick={() => setSortBy("recommended")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${sortBy === "recommended" ? `bg-white border ${config.theme.border} ${config.theme.primary} shadow-sm scale-105` : "bg-transparent border border-transparent text-slate-600 hover:bg-slate-50"}`}
            >
              Polecane
            </button>
          </div>
        </div>

        {/* Mobile Reel Button */}
        <div className="md:hidden flex justify-center mt-6 px-4">
          <Link to={`/rolka/${slug}`} className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl border ${config.theme.border} ${config.theme.bg} ${config.theme.primary} font-bold shadow-sm`}>
            <Play className="w-5 h-5" />
            Zobacz rolkę
          </Link>
        </div>

        {/* Articles Content */}
        <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Main Content - Left Side */}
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
                  {/* Top 7 articles in list view */}
                  <div className="flex flex-col gap-6 mb-10">
                    {topArticles.map((article, i) => (
                      <motion.div
                        key={article._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: i * 0.1 }}
                      >
                        <ArticleCard article={article} index={i} list />
                      </motion.div>
                    ))}
                  </div>

                  {/* Remaining articles in grid view */}
                  {gridArticles.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
                      {gridArticles.map((article, i) => (
                        <motion.div
                          key={article._id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.5, delay: i * 0.1 }}
                          className="h-full"
                        >
                          <ArticleCard article={article} index={i + 7} />
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <Pagination className="mt-12 mb-8">
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious 
                            href="#" 
                            onClick={(e) => {
                              e.preventDefault();
                              if (currentPage > 1) {
                                setCurrentPage(p => p - 1);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }
                            }}
                            className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                          />
                        </PaginationItem>
                        
                        {[...Array(totalPages)].map((_, i) => (
                          <PaginationItem key={i}>
                            <PaginationLink 
                              href="#" 
                              isActive={currentPage === i + 1}
                              onClick={(e) => {
                                e.preventDefault();
                                setCurrentPage(i + 1);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                            >
                              {i + 1}
                            </PaginationLink>
                          </PaginationItem>
                        ))}

                        <PaginationItem>
                          <PaginationNext 
                            href="#" 
                            onClick={(e) => {
                              e.preventDefault();
                              if (currentPage < totalPages) {
                                setCurrentPage(p => p + 1);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }
                            }}
                            className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  )}
                </>
              )}
            </div>

            {/* Sidebar - Right Side */}
            <div className="w-full lg:w-[340px] shrink-0">
              <div className="sticky top-24">
                <SidebarWidgets />
              </div>
            </div>
          </div>
        </div>

        {isMobile ? null : <Footer />}
      </main>

      {isMobile ? <Footer /> : null}
    </div>
  );
}