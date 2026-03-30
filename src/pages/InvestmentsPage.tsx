import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import ArticleCard from "@/components/ArticleCard";
import { HardHat, TrendingUp, Activity, CheckCircle2, Clock, AlertCircle, BarChart3 } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router";

export default function InvestmentsPage() {
  const articles = useQuery(api.articles.list, { category: "inwestycje", limit: 50 });
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const filteredArticles = articles?.filter(article => {
    if (statusFilter === "all") return true;
    return (article as any).investment?.projectStatus === statusFilter;
  });

  const getStatusCount = (status: string) => {
    if (!articles) return 0;
    if (status === "all") return articles.length;
    return articles.filter(a => (a as any).investment?.projectStatus === status).length;
  };

  const stats = {
    all: getStatusCount("all"),
    active: getStatusCount("w_trakcie"),
    planned: getStatusCount("planowana"),
    completed: getStatusCount("zakonczona"),
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section - Technical/Construction Style */}
      <div ref={heroRef} className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 py-24 dark:from-orange-950/30 dark:via-amber-950/20 dark:to-yellow-950/30">
        {/* Technical Grid Pattern */}
        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#f97316_1px,transparent_1px),linear-gradient(to_bottom,#f97316_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-[0.03] dark:opacity-[0.08]" />
          <div className="absolute right-0 top-0 h-[500px] w-[500px] -translate-y-1/3 translate-x-1/3 rounded-full bg-orange-400/20 blur-[120px]" />
          <div className="absolute bottom-0 left-0 h-[400px] w-[400px] -translate-x-1/3 translate-y-1/3 rounded-full bg-amber-400/20 blur-[120px]" />
        </motion.div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-center"
          >
            {/* Badge */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-5 py-2.5 backdrop-blur-sm dark:border-orange-900 dark:bg-orange-950/50"
            >
              <HardHat className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              <span className="text-xs font-black uppercase tracking-widest text-orange-700 dark:text-orange-300">
                Rozwój Infrastruktury
              </span>
            </motion.div>

            {/* Title */}
            <h1 className="mb-6 text-5xl font-black leading-tight text-orange-950 dark:text-orange-50 md:text-7xl">
              Inwestycje
              <br />
              <span className="text-orange-600 dark:text-orange-400">w Liczbach</span>
            </h1>

            <p className="mx-auto mb-8 max-w-2xl text-lg leading-relaxed text-orange-800 dark:text-orange-200">
              Śledź postęp projektów budowlanych, modernizacji i rozwoju infrastruktury miasta w czasie rzeczywistym
            </p>

            {/* Stats Dashboard */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <motion.div
                whileHover={{ y: -4, scale: 1.02 }}
                className="rounded-2xl border border-orange-200 bg-white/80 p-6 backdrop-blur-sm dark:border-orange-900 dark:bg-orange-950/50"
              >
                <BarChart3 className="mb-3 h-8 w-8 text-orange-600 dark:text-orange-400" />
                <p className="text-3xl font-black text-orange-950 dark:text-orange-50">{stats.all}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">Wszystkich</p>
              </motion.div>

              <motion.div
                whileHover={{ y: -4, scale: 1.02 }}
                className="rounded-2xl border border-blue-200 bg-white/80 p-6 backdrop-blur-sm dark:border-blue-900 dark:bg-blue-950/50"
              >
                <Activity className="mb-3 h-8 w-8 text-blue-600 dark:text-blue-400" />
                <p className="text-3xl font-black text-blue-950 dark:text-blue-50">{stats.active}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">W trakcie</p>
              </motion.div>

              <motion.div
                whileHover={{ y: -4, scale: 1.02 }}
                className="rounded-2xl border border-amber-200 bg-white/80 p-6 backdrop-blur-sm dark:border-amber-900 dark:bg-amber-950/50"
              >
                <Clock className="mb-3 h-8 w-8 text-amber-600 dark:text-amber-400" />
                <p className="text-3xl font-black text-amber-950 dark:text-amber-50">{stats.planned}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Planowanych</p>
              </motion.div>

              <motion.div
                whileHover={{ y: -4, scale: 1.02 }}
                className="rounded-2xl border border-green-200 bg-white/80 p-6 backdrop-blur-sm dark:border-green-900 dark:bg-green-950/50"
              >
                <CheckCircle2 className="mb-3 h-8 w-8 text-green-600 dark:text-green-400" />
                <p className="text-3xl font-black text-green-950 dark:text-green-50">{stats.completed}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-green-600 dark:text-green-400">Zakończonych</p>
              </motion.div>
            </motion.div>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-8"
            >
              <Link to="/inwestycje/tracking">
                <Button
                  size="lg"
                  className="group gap-2 rounded-xl bg-orange-600 px-6 py-6 text-base font-bold shadow-lg shadow-orange-600/30 transition-all hover:bg-orange-700 hover:shadow-xl dark:bg-orange-500 dark:hover:bg-orange-600"
                >
                  <TrendingUp className="h-5 w-5 transition-transform group-hover:scale-110" />
                  Panel Monitoringu
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1200 100" preserveAspectRatio="none" className="h-16 w-full">
            <path
              d="M0,50 C200,80 400,20 600,50 C800,80 1000,20 1200,50 L1200,100 L0,100 Z"
              className="fill-background"
            />
          </svg>
        </div>
      </div>

      {/* Status Filter Bar - Technical Dashboard Style */}
      <div className="sticky top-16 z-40 border-b border-border/50 bg-background/90 py-6 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 shadow-lg">
                <HardHat className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-black text-foreground">Status projektu</h2>
                <p className="text-xs text-muted-foreground">Filtruj według postępu</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setStatusFilter("all")}
                className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                  statusFilter === "all"
                    ? "bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-lg shadow-orange-500/30"
                    : "border border-orange-200 bg-white text-orange-700 hover:bg-orange-50 dark:border-orange-900 dark:bg-orange-950/30 dark:text-orange-300 dark:hover:bg-orange-950/50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Wszystkie ({stats.all})
                </span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setStatusFilter("w_trakcie")}
                className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                  statusFilter === "w_trakcie"
                    ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/30"
                    : "border border-blue-200 bg-white text-blue-700 hover:bg-blue-50 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-300 dark:hover:bg-blue-950/50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  W trakcie ({stats.active})
                </span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setStatusFilter("planowana")}
                className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                  statusFilter === "planowana"
                    ? "bg-gradient-to-r from-amber-600 to-yellow-600 text-white shadow-lg shadow-amber-500/30"
                    : "border border-amber-200 bg-white text-amber-700 hover:bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300 dark:hover:bg-amber-950/50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Planowane ({stats.planned})
                </span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setStatusFilter("zakonczona")}
                className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                  statusFilter === "zakonczona"
                    ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg shadow-green-500/30"
                    : "border border-green-200 bg-white text-green-700 hover:bg-green-50 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300 dark:hover:bg-green-950/50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  Zakończone ({stats.completed})
                </span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Featured Projects Section */}
        {filteredArticles && filteredArticles.some(a => a.featured) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-16"
          >
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-600 to-red-600 shadow-lg">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-black text-foreground">Inwestycje priorytetowe</h2>
                <p className="text-sm text-muted-foreground">Najważniejsze projekty w mieście</p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {filteredArticles
                .filter(a => a.featured)
                .slice(0, 2)
                .map((article, index) => {
                  const investment = (article as any).investment;
                  return (
                    <motion.div
                      key={article._id}
                      initial={{ opacity: 0, x: index === 0 ? -20 : 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1, duration: 0.5 }}
                      whileHover={{ scale: 1.02, y: -4 }}
                      className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-600 via-amber-600 to-yellow-600 p-8 shadow-2xl"
                    >
                      {/* Progress Bar Background */}
                      <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/5 to-white/0" />

                      <div className="relative z-10">
                        <div className="mb-4 flex items-center justify-between">
                          <div className="rounded-full bg-white px-4 py-1.5 shadow-lg">
                            <span className="text-sm font-black uppercase text-orange-700">Priorytet</span>
                          </div>
                          {investment?.progressPercent !== undefined && (
                            <div className="flex items-center gap-2">
                              <div className="h-2 w-24 overflow-hidden rounded-full bg-white/30">
                                <div
                                  className="h-full bg-white transition-all duration-1000"
                                  style={{ width: `${investment.progressPercent}%` }}
                                />
                              </div>
                              <span className="text-lg font-black text-white">{investment.progressPercent}%</span>
                            </div>
                          )}
                        </div>

                        <h3 className="mb-3 text-2xl font-black leading-tight text-white">
                          {article.title}
                        </h3>

                        <p className="mb-4 text-orange-100">{article.excerpt}</p>

                        <div className="flex flex-wrap gap-2">
                          {investment?.projectStatus && (
                            <div className="rounded-full bg-white/20 px-3 py-1 backdrop-blur-sm">
                              <span className="text-xs font-bold uppercase tracking-wider text-white">
                                {investment.projectStatus === "w_trakcie" && "W REALIZACJI"}
                                {investment.projectStatus === "planowana" && "PLANOWANA"}
                                {investment.projectStatus === "zakonczona" && "ZAKOŃCZONA"}
                              </span>
                            </div>
                          )}
                          {investment?.location && (
                            <div className="rounded-full bg-white/20 px-3 py-1 backdrop-blur-sm">
                              <span className="text-xs font-bold text-white">{investment.location}</span>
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

        {!filteredArticles ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.1 }}
                className="h-96 overflow-hidden rounded-3xl border border-orange-200 bg-white dark:border-orange-900 dark:bg-orange-950/20"
              >
                <div className="h-48 animate-pulse bg-orange-100 dark:bg-orange-900/30" />
                <div className="space-y-3 p-6">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-orange-100 dark:bg-orange-900/30" />
                  <div className="h-4 w-full animate-pulse rounded bg-orange-100 dark:bg-orange-900/30" />
                  <div className="h-4 w-5/6 animate-pulse rounded bg-orange-100 dark:bg-orange-900/30" />
                </div>
              </motion.div>
            ))}
          </div>
        ) : filteredArticles.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-20 text-center"
          >
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-orange-100 to-amber-100 dark:from-orange-900/20 dark:to-amber-900/20">
              <AlertCircle className="h-12 w-12 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="mb-2 text-2xl font-black text-foreground">Brak inwestycji</h3>
            <p className="text-muted-foreground">
              {statusFilter === "all"
                ? "Nie ma jeszcze żadnych artykułów o inwestycjach."
                : "Nie znaleziono inwestycji dla wybranego statusu."}
            </p>
          </motion.div>
        ) : (
          <>
            {/* Results Count */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <HardHat className="h-5 w-5 text-orange-500" />
                <p className="text-sm font-bold text-muted-foreground">
                  Znaleziono <span className="text-foreground">{filteredArticles.length}</span> {filteredArticles.length === 1 ? "projekt" : "projektów"}
                </p>
              </div>
            </motion.div>

            {/* Articles Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredArticles.map((article, index) => (
                <motion.div
                  key={article._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: index * 0.05,
                    duration: 0.5,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ y: -8 }}
                  className="group"
                >
                  <div className="relative overflow-hidden rounded-3xl border border-orange-200 bg-white shadow-sm transition-all duration-300 hover:border-orange-400 hover:shadow-xl hover:shadow-orange-500/10 dark:border-orange-900 dark:bg-orange-950/20 dark:hover:border-orange-700">
                    <ArticleCard article={article} />
                    {/* Status Badge Overlay */}
                    {(article as any).investment?.projectStatus && (
                      <div className="absolute left-4 top-4 z-10">
                        <div className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-wider text-white shadow-lg ${
                          (article as any).investment.projectStatus === "w_trakcie"
                            ? "bg-gradient-to-r from-blue-600 to-cyan-600"
                            : (article as any).investment.projectStatus === "planowana"
                            ? "bg-gradient-to-r from-amber-600 to-yellow-600"
                            : (article as any).investment.projectStatus === "zakonczona"
                            ? "bg-gradient-to-r from-green-600 to-emerald-600"
                            : "bg-gradient-to-r from-gray-600 to-slate-600"
                        }`}>
                          {(article as any).investment.projectStatus === "w_trakcie" && "W TRAKCIE"}
                          {(article as any).investment.projectStatus === "planowana" && "PLANOWANA"}
                          {(article as any).investment.projectStatus === "zakonczona" && "ZAKOŃCZONA"}
                          {(article as any).investment.projectStatus === "wstrzymana" && "WSTRZYMANA"}
                        </div>
                      </div>
                    )}
                    {/* Progress Badge */}
                    {(article as any).investment?.progressPercent !== undefined && (
                      <div className="absolute right-4 top-4 z-10">
                        <div className="rounded-full border border-orange-200 bg-white/90 px-3 py-1 text-xs font-black text-orange-700 shadow-sm backdrop-blur-sm dark:border-orange-700 dark:bg-orange-900/90 dark:text-orange-300">
                          {(article as any).investment.progressPercent}%
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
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
