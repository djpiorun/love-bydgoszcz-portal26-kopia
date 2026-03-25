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
import { motion } from "framer-motion";
import { Building2, Music, Palette, Briefcase, UtensilsCrossed, Sparkles, Users, HeartPulse, Stethoscope, Activity, Syringe, ShieldPlus, Pill, Play } from "lucide-react";
import { Link } from "react-router";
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
  
  // Fetch more articles to support pagination
  const articles = useQuery(api.articles.list, { category: slug as any, limit: 100 });

  let sortedArticles = [...(articles || [])];
  if (sortBy === "newest") {
    sortedArticles.sort((a, b) => b.publishedAt - a.publishedAt);
  } else if (sortBy === "popular") {
    // Mock popular sorting (e.g., by title length or just a stable pseudo-random sort)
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