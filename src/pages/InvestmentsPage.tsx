import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import ArticleCard from "@/components/ArticleCard";
import { HardHat, TrendingUp, Activity, CheckCircle2, Clock, AlertCircle, BarChart3, MapPin, ChevronRight, Wrench } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useState, useRef } from "react";
import { Link } from "react-router";
import { useNavigate } from "react-router";
import { getArticleHref } from "@/lib/articleRouting";
import { useResolvedArticles } from "@/hooks/use-resolved-articles";

const STATUS_CONFIG = {
  all: { label: "Wszystkie", Icon: BarChart3, color: "from-orange-600 to-amber-600", shadow: "shadow-orange-500/30", light: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-300 dark:border-orange-800" },
  w_trakcie: { label: "W trakcie", Icon: Activity, color: "from-blue-600 to-cyan-600", shadow: "shadow-blue-500/30", light: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-300 dark:border-blue-800" },
  planowana: { label: "Planowane", Icon: Clock, color: "from-amber-600 to-yellow-600", shadow: "shadow-amber-500/30", light: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800" },
  zakonczona: { label: "Zakończone", Icon: CheckCircle2, color: "from-green-600 to-emerald-600", shadow: "shadow-green-500/30", light: "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/30 dark:text-green-300 dark:border-green-800" },
};

function InvestmentSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="h-[500px] animate-pulse bg-orange-50 dark:bg-orange-950/20" />
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-80 rounded-3xl bg-muted animate-pulse" style={{ animationDelay: `${i * 80}ms` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function InvestmentCard({ article, index }: { article: any; index: number }) {
  const nav = useNavigate();
  const investment = (article as any).investment;
  const status = investment?.projectStatus;
  const statusCfg = status ? STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] : null;
  const relationType = article.__relationMeta?.investmentTypeLabel;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.06, 0.4), duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -6 }}
      className="group cursor-pointer"
      onClick={() => nav(getArticleHref(article))}
    >
      <div className="relative overflow-hidden rounded-3xl border border-border/40 bg-card shadow-sm transition-all duration-300 group-hover:border-orange-400/50 group-hover:shadow-xl group-hover:shadow-orange-500/10">
        {article.imageUrl && (
          <div className="relative h-44 overflow-hidden">
            <img src={article.imageUrl} alt={article.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            {statusCfg && (
              <div className={`absolute left-3 top-3 flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider backdrop-blur-sm ${statusCfg.light}`}>
                <statusCfg.Icon className="h-3 w-3" />
                {statusCfg.label}
              </div>
            )}
          </div>
        )}
        <div className="p-5">
          {investment?.progressPercent !== undefined && (
            <div className="mb-3">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Postęp</span>
                <span className="text-xs font-black text-orange-600 dark:text-orange-400">{investment.progressPercent}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${investment.progressPercent}%` }}
                  transition={{ duration: 1, delay: index * 0.05, ease: "easeOut" }}
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500"
                />
              </div>
            </div>
          )}
          <h3 className="mb-2 line-clamp-2 text-base font-black leading-tight text-foreground group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">{article.title}</h3>
          {relationType && <p className="mb-2 text-xs font-semibold text-orange-700 dark:text-orange-300">{relationType}</p>}
          {article.excerpt && <p className="mb-3 line-clamp-2 text-sm text-muted-foreground leading-relaxed">{article.excerpt}</p>}
          <div className="flex items-center justify-between">
            {investment?.location ? (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                {investment.location}
              </div>
            ) : (
              <span className="text-xs text-muted-foreground">{article.author || "Love Bydgoszcz"}</span>
            )}
            <div className="flex items-center gap-1 text-xs font-bold text-orange-600 dark:text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity">
              Czytaj <ChevronRight className="h-3 w-3" />
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-amber-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
      </div>
    </motion.div>
  );
}

export default function InvestmentsPage() {
  const articles = useQuery(api.articles.list, { category: "inwestycje", limit: 50 });
  const resolvedArticles = useResolvedArticles(articles);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const filteredArticles = resolvedArticles?.filter(a => statusFilter === "all" || (a as any).investment?.projectStatus === statusFilter);

  const getCount = (status: string) => {
    if (!resolvedArticles) return 0;
    if (status === "all") return resolvedArticles.length;
    return resolvedArticles.filter(a => (a as any).investment?.projectStatus === status).length;
  };

  if (resolvedArticles === undefined) return <InvestmentSkeleton />;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div ref={heroRef} className="relative overflow-hidden bg-gradient-to-br from-orange-500 via-amber-600 to-orange-700 dark:from-[#1a0800] dark:via-[#1f0e00] dark:to-[#1a0800] pt-24 pb-0">
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="pointer-events-none absolute inset-0">
          {/* Technical grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#f9731620_1px,transparent_1px),linear-gradient(to_bottom,#f9731620_1px,transparent_1px)] bg-[size:4rem_4rem]" />
          <div className="absolute right-0 top-0 h-[600px] w-[600px] -translate-y-1/3 translate-x-1/3 rounded-full bg-white/15 dark:bg-orange-400/15 blur-[140px]" />
          <div className="absolute bottom-0 left-0 h-[400px] w-[400px] -translate-x-1/3 translate-y-1/3 rounded-full bg-amber-200/20 dark:bg-amber-400/10 blur-[120px]" />
        </motion.div>

        {/* Floating icons */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { Icon: HardHat, top: "20%", left: "7%", dur: 7, delay: 0 },
            { Icon: Wrench, top: "35%", right: "9%", dur: 9, delay: 1.2 },
            { Icon: TrendingUp, bottom: "30%", left: "11%", dur: 8, delay: 0.6 },
            { Icon: CheckCircle2, bottom: "22%", right: "13%", dur: 6.5, delay: 2 },
          ].map(({ Icon, dur, delay, ...pos }, i) => (
            <motion.div
              key={i}
              animate={{ y: [0, -14, 0], opacity: [0.1, 0.18, 0.1] }}
              transition={{ duration: dur, repeat: Infinity, ease: "easeInOut", delay }}
              className="absolute text-white"
              style={pos as any}
            >
              <Icon className="h-14 w-14" />
            </motion.div>
          ))}
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="text-center pb-16"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.6 }}
              className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/30 bg-white/15 px-5 py-2.5 backdrop-blur-sm"
            >
              <HardHat className="h-4 w-4 text-white" />
              <span className="text-sm font-black uppercase tracking-widest text-white">Rozwój Infrastruktury</span>
            </motion.div>

            <h1 className="mb-5 text-6xl font-black leading-[0.95] tracking-[-0.04em] text-white md:text-8xl">
              Inwestycje
              <br />
              <span className="text-white/70 text-5xl md:text-6xl font-bold">w Liczbach</span>
            </h1>

            <p className="mx-auto mb-10 max-w-xl text-base leading-relaxed text-white/70">
              Śledź postęp projektów budowlanych, modernizacji i rozwoju infrastruktury miasta
            </p>

            {/* Stats dashboard */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="mx-auto grid max-w-3xl gap-3 grid-cols-2 sm:grid-cols-4"
            >
              {[
                { count: getCount("all"), label: "Wszystkich", Icon: BarChart3 },
                { count: getCount("w_trakcie"), label: "W trakcie", Icon: Activity },
                { count: getCount("planowana"), label: "Planowanych", Icon: Clock },
                { count: getCount("zakonczona"), label: "Zakończonych", Icon: CheckCircle2 },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  whileHover={{ scale: 1.05, y: -2 }}
                  className="flex flex-col items-center gap-2 rounded-2xl border border-white/20 bg-white/15 p-4 backdrop-blur-sm"
                >
                  <stat.Icon className="h-5 w-5 text-white/70" />
                  <p className="text-3xl font-black text-white leading-none">{stat.count}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/55">{stat.label}</p>
                </motion.div>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-8"
            >
              <Link to="/inwestycje/tracking">
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/20 px-6 py-3 text-sm font-black text-white backdrop-blur-sm transition-all hover:bg-white/30"
                >
                  <TrendingUp className="h-4 w-4" />
                  Panel Monitoringu
                </motion.button>
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Wave */}
        <div className="relative z-10">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="h-16 w-full block">
            <path d="M0,40 C360,80 720,0 1080,40 C1260,60 1380,20 1440,40 L1440,80 L0,80 Z" className="fill-background" />
          </svg>
        </div>
      </div>

      {/* ── STICKY FILTER BAR ─────────────────────────────────────────────── */}
      <div className="sticky top-16 z-40 border-b border-border/40 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 overflow-x-auto py-4 scrollbar-hide">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 shadow-md">
              <HardHat className="h-4 w-4 text-white" />
            </div>
            <div className="flex gap-2">
              {Object.entries(STATUS_CONFIG).map(([id, cfg]) => (
                <motion.button
                  key={id}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setStatusFilter(id)}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all duration-200 ${
                    statusFilter === id
                      ? `bg-gradient-to-r ${cfg.color} text-white shadow-lg ${cfg.shadow}`
                      : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                  }`}
                >
                  <cfg.Icon className="h-3.5 w-3.5" />
                  {cfg.label} ({getCount(id)})
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── CONTENT ───────────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Featured */}
        {filteredArticles && filteredArticles.some(a => a.featured) && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-600 to-red-600 shadow-lg">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-foreground">Inwestycje priorytetowe</h2>
                <p className="text-xs text-muted-foreground">Najważniejsze projekty w mieście</p>
              </div>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {filteredArticles.filter(a => a.featured).slice(0, 2).map((article, index) => {
                const investment = (article as any).investment;
                return (
                  <motion.div
                    key={article._id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, y: -4 }}
                    className="group relative cursor-pointer overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-amber-600 to-orange-600 dark:from-[#1a0800] dark:via-[#251200] dark:to-[#1a0800] p-7 shadow-2xl border border-orange-400/30 dark:border-orange-700/30"
                    onClick={() => window.location.href = getArticleHref(article)}
                  >
                    <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-white/10 dark:bg-orange-500/10 blur-3xl" />
                    <div className="relative z-10">
                      <div className="mb-4 flex items-center justify-between">
                        <div className="rounded-full bg-white/20 border border-white/30 px-3 py-1">
                          <span className="text-xs font-black uppercase text-white">Priorytet</span>
                        </div>
                        {investment?.progressPercent !== undefined && (
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/25">
                              <div className="h-full bg-white rounded-full transition-all duration-1000" style={{ width: `${investment.progressPercent}%` }} />
                            </div>
                            <span className="text-sm font-black text-white">{investment.progressPercent}%</span>
                          </div>
                        )}
                      </div>
                      <h3 className="mb-3 text-xl font-black leading-tight text-white">{article.title}</h3>
                      <p className="mb-4 text-sm leading-relaxed text-white/65">{article.excerpt}</p>
                      <div className="flex flex-wrap gap-2">
                        {investment?.projectStatus && (
                          <div className="rounded-full bg-white/15 border border-white/20 px-3 py-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-white">
                              {investment.projectStatus === "w_trakcie" && "W REALIZACJI"}
                              {investment.projectStatus === "planowana" && "PLANOWANA"}
                              {investment.projectStatus === "zakonczona" && "ZAKOŃCZONA"}
                            </span>
                          </div>
                        )}
                        {investment?.location && (
                          <div className="flex items-center gap-1 rounded-full bg-white/15 border border-white/20 px-3 py-1">
                            <MapPin className="h-3 w-3 text-white/70" />
                            <span className="text-xs font-bold text-white/80">{investment.location}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Empty state */}
        {filteredArticles?.length === 0 && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-24 text-center">
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/20">
              <AlertCircle className="h-12 w-12 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="mb-2 text-2xl font-black text-foreground">Brak inwestycji</h3>
            <p className="text-muted-foreground">Nie znaleziono inwestycji dla wybranego statusu.</p>
          </motion.div>
        )}

        {/* Grid */}
        {filteredArticles && filteredArticles.length > 0 && (
          <>
            <div className="mb-6 flex items-center gap-2">
              <HardHat className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-bold text-muted-foreground">
                <span className="text-foreground">{filteredArticles.length}</span> inwestycji
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredArticles.map((article, index) => (
                <InvestmentCard key={article._id} article={article} index={index} />
              ))}
            </div>
          </>
        )}
      </div>

      <BackToTop />
      <Footer />
    </div>
  );
}
