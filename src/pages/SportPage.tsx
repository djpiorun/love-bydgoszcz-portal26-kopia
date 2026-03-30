import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";
import BackToTop from "@/components/BackToTop";
import { Trophy, TrendingUp, Filter, Flame, Target, Award } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useCountUp } from "@/hooks/useCountUp";

export default function SportPage() {
  const articles = useQuery(api.articles.list, { category: "sport", limit: 50 });
  const [sportFilter, setSportFilter] = useState<string>("all");
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);

  const filteredArticles = articles?.filter(article => {
    if (sportFilter === "all") return true;
    return (article as any).sport?.sportType === sportFilter;
  });

  const stats = {
    total: articles?.length || 0,
    pilka: articles?.filter(a => (a as any).sport?.sportType === "pilka_nozna").length || 0,
    zuzel: articles?.filter(a => (a as any).sport?.sportType === "zuzel").length || 0,
    siatkowka: articles?.filter(a => (a as any).sport?.sportType === "siatkowka").length || 0,
  };

  const animatedTotal = useCountUp(stats.total);
  const animatedPilka = useCountUp(stats.pilka);
  const animatedZuzel = useCountUp(stats.zuzel);
  const animatedSiatkowka = useCountUp(stats.siatkowka);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section - Dynamic Sports Style */}
      <div ref={heroRef} className="relative overflow-hidden bg-gradient-to-br from-blue-500 via-indigo-600 to-blue-700 py-24 dark:from-blue-900 dark:via-indigo-950 dark:to-blue-950">
        {/* Animated Background Pattern */}
        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:4rem_4rem]" />
          <div className="absolute right-0 top-0 h-[600px] w-[600px] -translate-y-1/3 translate-x-1/3 rounded-full bg-blue-400/20 blur-[120px]" />
          <div className="absolute bottom-0 left-0 h-[500px] w-[500px] -translate-x-1/3 translate-y-1/3 rounded-full bg-indigo-400/20 blur-[120px]" />

          {/* Floating Trophy Icons */}
          <motion.div
            animate={{
              y: [0, -20, 0],
              rotate: [0, 5, 0]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute left-[10%] top-[20%] opacity-10"
          >
            <Trophy className="h-24 w-24 text-white" />
          </motion.div>

          <motion.div
            animate={{
              y: [0, 15, 0],
              rotate: [0, -5, 0]
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }}
            className="absolute right-[15%] top-[60%] opacity-10"
          >
            <Award className="h-20 w-20 text-white" />
          </motion.div>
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
              className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 backdrop-blur-sm ring-1 ring-white/20"
            >
              <Flame className="h-5 w-5 text-yellow-300" />
              <span className="text-sm font-black uppercase tracking-widest text-white">
                Sport w Bydgoszczy
              </span>
            </motion.div>

            {/* Title */}
            <h1 className="mb-6 bg-gradient-to-b from-white to-blue-100 bg-clip-text text-5xl font-black leading-tight text-transparent md:text-7xl">
              Sportowe
              <br />
              Emocje Miasta
            </h1>

            <p className="mx-auto mb-8 max-w-2xl text-lg leading-relaxed text-blue-50">
              Relacje na żywo, wyniki meczów, składy drużyn i wszystko o sporcie w Bydgoszczy
            </p>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mx-auto flex max-w-3xl flex-wrap justify-center gap-4"
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="rounded-2xl bg-white/10 px-6 py-3 backdrop-blur-sm"
              >
                <p className="text-3xl font-black text-white">{animatedTotal}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-100">Artykułów</p>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="rounded-2xl bg-white/10 px-6 py-3 backdrop-blur-sm"
              >
                <p className="text-3xl font-black text-white">{animatedPilka}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-100">Piłka nożna</p>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="rounded-2xl bg-white/10 px-6 py-3 backdrop-blur-sm"
              >
                <p className="text-3xl font-black text-white">{animatedZuzel}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-100">Żużel</p>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="rounded-2xl bg-white/10 px-6 py-3 backdrop-blur-sm"
              >
                <p className="text-3xl font-black text-white">{animatedSiatkowka}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-100">Siatkówka</p>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="h-16 w-full">
            <path
              d="M0,0 C150,100 350,0 600,50 C850,100 1050,0 1200,50 L1200,120 L0,120 Z"
              className="fill-background"
            />
          </svg>
        </div>
      </div>

      {/* Filters - Sports Style */}
      <div className="sticky top-16 z-40 border-b border-border/50 bg-background/80 py-6 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg">
                <Trophy className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-black text-foreground">Wybierz dyscyplinę</h2>
                <p className="text-xs text-muted-foreground">Filtruj artykuły sportowe</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSportFilter("all")}
                className={`group relative overflow-hidden rounded-xl px-5 py-2.5 font-bold transition-all ${
                  sportFilter === "all"
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30"
                    : "bg-muted text-foreground hover:bg-muted/80"
                }`}
              >
                <span className="relative z-10 flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Wszystkie
                </span>
                {sportFilter === "all" && (
                  <motion.div
                    layoutId="sportFilter"
                    className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSportFilter("pilka_nozna")}
                className={`rounded-xl px-5 py-2.5 font-bold transition-all ${
                  sportFilter === "pilka_nozna"
                    ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg shadow-green-500/30"
                    : "bg-muted text-foreground hover:bg-muted/80"
                }`}
              >
                ⚽ Piłka nożna
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSportFilter("zuzel")}
                className={`rounded-xl px-5 py-2.5 font-bold transition-all ${
                  sportFilter === "zuzel"
                    ? "bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg shadow-orange-500/30"
                    : "bg-muted text-foreground hover:bg-muted/80"
                }`}
              >
                🏍️ Żużel
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSportFilter("siatkowka")}
                className={`rounded-xl px-5 py-2.5 font-bold transition-all ${
                  sportFilter === "siatkowka"
                    ? "bg-gradient-to-r from-amber-600 to-yellow-600 text-white shadow-lg shadow-amber-500/30"
                    : "bg-muted text-foreground hover:bg-muted/80"
                }`}
              >
                🏐 Siatkówka
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSportFilter("inne")}
                className={`rounded-xl px-5 py-2.5 font-bold transition-all ${
                  sportFilter === "inne"
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/30"
                    : "bg-muted text-foreground hover:bg-muted/80"
                }`}
              >
                🏆 Inne
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Content - Enhanced Grid */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Featured Section */}
        {filteredArticles && filteredArticles.some(a => a.featured) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-16"
          >
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-600 shadow-lg">
                <Flame className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-black text-foreground">Najgorętsze</h2>
                <p className="text-sm text-muted-foreground">Wyróżnione relacje sportowe</p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {filteredArticles
                .filter(a => a.featured)
                .slice(0, 2)
                .map((article, index) => (
                  <motion.div
                    key={article._id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, y: -4 }}
                    className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 p-8 shadow-2xl"
                  >
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItMnptMC0ydjItMnptLTItMmgyLTJ6bTAtMmgyLTJ6bS0yLTJoMi0yem0wLTJoMi0yem0tMi0yaDItMnptMC0yaDItMnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30" />

                    <div className="relative z-10">
                      <div className="mb-4 flex items-center gap-2">
                        <div className="rounded-full bg-yellow-400 px-3 py-1">
                          <span className="text-xs font-black uppercase text-blue-900">Wyróżnione</span>
                        </div>
                        {(article as any).sport?.sportType && (
                          <div className="rounded-full bg-white/20 px-3 py-1 backdrop-blur-sm">
                            <span className="text-xs font-bold text-white">
                              {(article as any).sport.sportType === "pilka_nozna" && "⚽ Piłka nożna"}
                              {(article as any).sport.sportType === "zuzel" && "🏍️ Żużel"}
                              {(article as any).sport.sportType === "siatkowka" && "🏐 Siatkówka"}
                              {(article as any).sport.sportType === "inne" && "🏆 Inne"}
                            </span>
                          </div>
                        )}
                      </div>

                      <h3 className="mb-3 text-2xl font-black leading-tight text-white">
                        {article.title}
                      </h3>

                      <p className="mb-4 text-blue-100">{article.excerpt}</p>

                      <div className="flex items-center gap-4 text-sm text-blue-100">
                        <span className="flex items-center gap-1">
                          <Trophy className="h-4 w-4" />
                          {article.author}
                        </span>
                        <span>•</span>
                        <span>{new Date(article.publishedAt).toLocaleDateString('pl-PL')}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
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
                className="h-96 overflow-hidden rounded-3xl bg-gradient-to-br from-muted via-muted/50 to-muted"
              >
                <div className="h-48 animate-pulse bg-muted-foreground/10" />
                <div className="space-y-3 p-6">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-muted-foreground/10" />
                  <div className="h-4 w-full animate-pulse rounded bg-muted-foreground/10" />
                  <div className="h-4 w-5/6 animate-pulse rounded bg-muted-foreground/10" />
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
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20">
              <Trophy className="h-12 w-12 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="mb-2 text-2xl font-black text-foreground">Brak artykułów</h3>
            <p className="text-muted-foreground">
              {sportFilter === "all"
                ? "Nie ma jeszcze żadnych artykułów sportowych."
                : "Nie znaleziono artykułów dla wybranego sportu."}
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
                <Award className="h-5 w-5 text-primary" />
                <p className="text-sm font-bold text-muted-foreground">
                  Znaleziono <span className="text-foreground">{filteredArticles.length}</span> {filteredArticles.length === 1 ? "artykuł" : "artykułów"}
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
                  <div className="relative overflow-hidden rounded-3xl border border-border/50 bg-card shadow-sm transition-all duration-300 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 dark:border-border/30">
                    <ArticleCard article={article} />
                    {/* Sport Badge Overlay */}
                    {(article as any).sport?.sportType && (
                      <div className="absolute right-4 top-4 z-10">
                        <div className="rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1 text-xs font-black uppercase tracking-wider text-white shadow-lg">
                          {(article as any).sport?.sportType === "pilka_nozna" && "⚽"}
                          {(article as any).sport?.sportType === "zuzel" && "🏍️"}
                          {(article as any).sport?.sportType === "siatkowka" && "🏐"}
                          {(article as any).sport?.sportType === "inne" && "🏆"}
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
