import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import ArticleCard from "@/components/ArticleCard";
import { HardHat, TrendingUp, Activity, CheckCircle2, Clock, AlertCircle, BarChart3, MapPin, ChevronRight, Wrench, Building } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router";

const STATUS_CONFIG = {
  all: { label: "Wszystkie", color: "from-orange-600 to-amber-600", shadow: "shadow-orange-500/30", Icon: BarChart3, dot: "bg-orange-500" },
  w_trakcie: { label: "W trakcie", color: "from-blue-600 to-cyan-600", shadow: "shadow-blue-500/30", Icon: Activity, dot: "bg-blue-500" },
  planowana: { label: "Planowane", color: "from-amber-600 to-yellow-600", shadow: "shadow-amber-500/30", Icon: Clock, dot: "bg-amber-500" },
  zakonczona: { label: "Zakończone", color: "from-green-600 to-emerald-600", shadow: "shadow-green-500/30", Icon: CheckCircle2, dot: "bg-green-500" },
};

function InvestmentSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="h-[500px] animate-pulse bg-gradient-to-br from-orange-950/30 via-amber-950/20 to-yellow-950/30" />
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
  const slug = article.slug || article._id;
  const investment = (article as any).investment;
  const status = investment?.projectStatus;
  const progress = investment?.progressPercent;

  const statusLabel = status === "w_trakcie" ? "W REALIZACJI" : status === "planowana" ? "PLANOWANA" : status === "zakonczona" ? "ZAKOŃCZONA" : null;
  const statusColor = status === "w_trakcie" ? "bg-blue-500/15 text-blue-600 border-blue-200 dark:border-blue-800 dark:text-blue-400" :
    status === "planowana" ? "bg-amber-500/15 text-amber-600 border-amber-200 dark:border-amber-800 dark:text-amber-400" :
    status === "zakonczona" ? "bg-green-500/15 text-green-600 border-green-200 dark:border-green-800 dark:text-green-400" : "";
  const progressColor = status === "w_trakcie" ? "bg-blue-500" : status === "zakonczona" ? "bg-green-500" : "bg-amber-500";

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.06, 0.4), duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -5 }}
      className="group cursor-pointer"
      onClick={() => nav(`/${slug}`)}
    >
      <div className="relative overflow-hidden rounded-3xl border border-orange-100/60 bg-card shadow-sm transition-all duration-300 group-hover:border-orange-300/60 group-hover:shadow-xl group-hover:shadow-orange-500/10 dark:border-orange-900/30 dark:group-hover:border-orange-700/40">
        {/* Image */}
        {article.imageUrl && (
          <div className="relative h-44 overflow-hidden">
            <img src={article.imageUrl} alt={article.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            {statusLabel && (
              <div className={`absolute left-3 top-3 rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider backdrop-blur-sm ${statusColor}`}>
                {statusLabel}
              </div>
            )}
          </div>
        )}

        <div className="p-5">
          {/* Progress bar */}
          {progress !== undefined && (
            <div className="mb-4">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Postęp</span>
                <span className="text-sm font-black text-foreground">{progress}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1, delay: index * 0.1, ease: "easeOut" }}
                  className={`h-full rounded-full ${progressColor}`}
                />
              </div>
            </div>
          )}

          <h3 className="mb-2 line-clamp-2 text-base font-black leading-tight text-foreground group-hover:text-orange-600 transition-colors">{article.title}</h3>
          {article.excerpt && <p className="mb-3 line-clamp-2 text-sm text-muted-foreground leading-relaxed">{article.excerpt}</p>}

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-2 border-t border-border/30 pt-3">
            {investment?.location && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                <span className="truncate max-w-[120px]">{investment.location}</span>
              </div>
            )}
            {investment?.estimatedCost && (
              <div className="ml-auto text-xs font-bold text-orange-600 dark:text-orange-400">{investment.estimatedCost}</div>
            )}
          </div>
        </div>

        {/* Bottom accent */}
        <div className={`absolute bottom-0 left-0 right-0 h-0.5 ${progressColor} scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left`} />
      </div>
    </motion.div>
  );
}

export default function InvestmentsPage() {
  const articles = useQuery(api.articles.list, { category: "inwestycje", limit: 50 });
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const filteredArticles = articles?.filter(a => statusFilter === "all" || (a as any).investment?.projectStatus === statusFilter);

  const getCount = (status: string) => {
    if (!articles) return 0;
    if (status === "all") return articles.length;
    return articles.filter(a => (a as any).investment?.projectStatus === status).length;
  };

  if (articles === undefined) return <InvestmentSkeleton />;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div ref={heroRef} className="relative overflow-hidden bg-[#0f0a04] pt-24 pb-0">
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="pointer-events-none absolute inset-0">
          {/* Technical grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#f9731620_1px,transparent_1px),linear-gradient(to_bottom,#f9731620_1px,transparent_1px)] bg-[size:4rem_4rem]" />
          <div className="absolute right-0 top-0 h-[600px] w-[600px] -translate-y-1/4 translate-x-1/4 rounded-full bg-orange-600/15 blur-[140px]" />
          <div className="absolute bottom-0 left-0 h-[400px] w-[400px] -translate-x-1/4 translate-y-1/4 rounded-full bg-amber-600/10 blur-[120px]" />
        </motion.div>

        {/* Floating construction icons */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { Icon: HardHat, top: "18%", left: "7%", dur: 6, delay: 0 },
            { Icon: Building, top: "30%", right: "9%", dur: 8, delay: 1 },
            { Icon: Wrench, bottom: "28%", left: "11%", dur: 7, delay: 0.5 },
            { Icon: TrendingUp, bottom: "22%", right: "13%", dur: 9, delay: 1.5 },
          ].map(({ Icon, dur, delay, ...pos }, i) => (
            <motion.div
              key={i}
              animate={{ y: [0, -14, 0], rotate: [0, i % 2 === 0 ? 6 : -6, 0], opacity: [0.07, 0.14, 0.07] }}
              transition={{ duration: dur, repeat: Infinity, ease: "easeInOut", delay }}
              className="absolute text-orange-400"
              style={pos as any}
            >
              <Icon className="h-16 w-16" />
            </motion.div>
          ))}
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="pb-16 text-center"
          >
            {/* Badge */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.6 }}
              className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-5 py-2.5 backdrop-blur-sm"
            >
              <HardHat className="h-4 w-4 text-orange-300" />
              <span className="text-sm font-black uppercase tracking-widest text-orange-200">Tracker Inwestycji</span>
            </motion.div>

            {/* Title */}
            <h1 className="mb-5 text-6xl font-black leading-[0.92] tracking-[-0.04em] text-white md:text-8xl">
              Inwestycje
              <br />
              <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-orange-400 bg-clip-text text-transparent">
                Bydgoszczy
              </span>
            </h1>

            <p className="mx-auto mb-10 max-w-xl text-base leading-relaxed text-orange-200/60">
              Śledź postęp projektów budowlanych, modernizacji i rozwoju infrastruktury miasta
            </p>

            {/* Status dashboard */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="mx-auto grid max-w-3xl gap-3 grid-cols-2 sm:grid-cols-4"
            >
              {[
                { status: "all", label: "Wszystkich", Icon: BarChart3, color: "text-orange-300", border: "border-orange-500/20", bg: "bg-orange-500/10" },
                { status: "w_trakcie", label: "W trakcie", Icon: Activity, color: "text-blue-300", border: "border-blue-500/20", bg: "bg-blue-500/10" },
                { status: "planowana", label: "Planowane", Icon: Clock, color: "text-amber-300", border: "border-amber-500/20", bg: "bg-amber-500/10" },
                { status: "zakonczona", label: "Zakończone", Icon: CheckCircle2, color: "text-green-300", border: "border-green-500/20", bg: "bg-green-500/10" },
              ].map(({ status, label, Icon, color, border, bg }) => (
                <motion.div
                  key={status}
                  whileHover={{ y: -3, scale: 1.03 }}
                  className={`rounded-2xl border ${border} ${bg} p-4 backdrop-blur-sm cursor-pointer`}
                  onClick={() => setStatusFilter(status)}
                >
                  <Icon className={`mb-2 h-6 w-6 ${color}`} />
                  <p className="text-2xl font-black text-white leading-none">{getCount(status)}</p>
                  <p className={`text-[10px] font-bold uppercase tracking-wider ${color} mt-1`}>{label}</p>
                </motion.div>
              ))}
            </motion.div>

            {/* CTA */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-8">
              <Link to="/inwestycje/tracking">
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="inline-flex items-center gap-2 rounded-2xl bg-orange-600 px-6 py-3 text-sm font-black text-white shadow-lg shadow-orange-600/30 transition-all hover:bg-orange-500"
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
              {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                <motion.button
                  key={key}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setStatusFilter(key)}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all duration-200 ${
                    statusFilter === key
                      ? `bg-gradient-to-r ${cfg.color} text-white shadow-lg ${cfg.shadow}`
                      : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                  }`}
                >
                  <cfg.Icon className="h-3.5 w-3.5" />
                  {cfg.label} ({getCount(key)})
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
            <div className="grid gap-5 lg:grid-cols-2">
              {filteredArticles.filter(a => a.featured).slice(0, 2).map((article, index) => {
                const slug = article.slug || article._id;
                const investment = (article as any).investment;
                return (
                  <motion.div
                    key={article._id}
                    initial={{ opacity: 0, x: index === 0 ? -20 : 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, y: -4 }}
                    className="group relative cursor-pointer overflow-hidden rounded-3xl bg-gradient-to-br from-[#1a0e04] via-[#1f1208] to-[#1a0e04] p-7 shadow-2xl border border-orange-500/20"
                    onClick={() => window.location.href = `/${slug}`}
                  >
                    <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-orange-500/10 blur-3xl" />
                    <div className="relative z-10">
                      <div className="mb-4 flex items-center justify-between">
                        <div className="rounded-full bg-orange-500/20 border border-orange-500/30 px-3 py-1">
                          <span className="text-xs font-black uppercase text-orange-300">Priorytet</span>
                        </div>
                        {investment?.progressPercent !== undefined && (
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/10">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${investment.progressPercent}%` }}
                                transition={{ duration: 1.2, ease: "easeOut" }}
                                className="h-full bg-orange-400 rounded-full"
                              />
                            </div>
                            <span className="text-sm font-black text-orange-300">{investment.progressPercent}%</span>
                          </div>
                        )}
                      </div>
                      <h3 className="mb-3 text-xl font-black leading-tight text-white">{article.title}</h3>
                      <p className="mb-4 text-sm leading-relaxed text-orange-200/50">{article.excerpt}</p>
                      <div className="flex flex-wrap gap-2">
                        {investment?.projectStatus && (
                          <div className="rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-orange-300">
                              {investment.projectStatus === "w_trakcie" ? "W REALIZACJI" : investment.projectStatus === "planowana" ? "PLANOWANA" : "ZAKOŃCZONA"}
                            </span>
                          </div>
                        )}
                        {investment?.location && (
                          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1">
                            <MapPin className="h-3 w-3 text-orange-300/60" />
                            <span className="text-xs text-orange-200/60">{investment.location}</span>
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
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-orange-100 to-amber-100 dark:from-orange-900/20 dark:to-amber-900/20">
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
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-bold text-muted-foreground">
                <span className="text-foreground">{filteredArticles.length}</span> projektów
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