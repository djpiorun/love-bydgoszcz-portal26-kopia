import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import ArticleCard from "@/components/ArticleCard";
import { Target, Heart, Sparkles, Users, Lightbulb, Handshake, Megaphone, Rocket } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";

export default function OurActionsPage() {
  const articles = useQuery(api.articles.list, { category: "nasze_dzialania", limit: 50 });
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "35%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const filteredArticles = articles?.filter(article => {
    if (typeFilter === "all") return true;
    return (article as any).ourActions?.actionType === typeFilter;
  });

  const getTypeCount = (type: string) => {
    if (!articles) return 0;
    if (type === "all") return articles.length;
    return articles.filter(a => (a as any).ourActions?.actionType === type).length;
  };

  const stats = {
    all: getTypeCount("all"),
    actions: getTypeCount("akcja"),
    projects: getTypeCount("projekt"),
    campaigns: getTypeCount("kampania"),
    partnerships: getTypeCount("wspolpraca"),
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section - Storytelling/Brand Style */}
      <div ref={heroRef} className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-pink-50 to-red-50 py-24 dark:from-rose-950/30 dark:via-pink-950/20 dark:to-red-950/30">
        {/* Organic Pattern Overlay */}
        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(244,63,94,0.1),transparent_50%)] dark:bg-[radial-gradient(circle_at_50%_120%,rgba(244,63,94,0.2),transparent_50%)]" />
          <div className="absolute right-0 top-0 h-[600px] w-[600px] -translate-y-1/2 translate-x-1/3 rounded-full bg-rose-300/20 blur-[140px]" />
          <div className="absolute bottom-0 left-0 h-[500px] w-[500px] -translate-x-1/3 translate-y-1/2 rounded-full bg-pink-300/20 blur-[140px]" />
          <div className="absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-300/10 blur-[120px]" />
        </motion.div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="text-center"
          >
            {/* Badge */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.7 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/90 px-5 py-2.5 backdrop-blur-sm dark:border-rose-900 dark:bg-rose-950/50"
            >
              <Heart className="h-5 w-5 animate-pulse text-rose-500 dark:text-rose-400" />
              <span className="text-xs font-black uppercase tracking-widest text-rose-700 dark:text-rose-300">
                Razem dla Bydgoszczy
              </span>
            </motion.div>

            {/* Title with Sparkle */}
            <div className="relative mb-6">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.4, duration: 0.8, type: "spring" }}
                className="absolute -right-8 -top-4 md:-right-16 md:-top-8"
              >
                <Sparkles className="h-12 w-12 text-yellow-400 md:h-16 md:w-16" />
              </motion.div>
              <h1 className="text-5xl font-black leading-tight text-rose-950 dark:text-rose-50 md:text-7xl">
                Nasze Działania
                <br />
                <span className="bg-gradient-to-r from-rose-600 via-pink-600 to-red-600 bg-clip-text text-transparent dark:from-rose-400 dark:via-pink-400 dark:to-red-400">
                  Tworzą Zmiany
                </span>
              </h1>
            </div>

            <p className="mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-rose-800 dark:text-rose-200">
              Wspólnie organizujemy akcje, projekty i kampanie, które budują silniejszą społeczność lokalną. Dołącz do nas i zobacz realny wpływ naszych działań.
            </p>

            {/* Impact Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mx-auto mb-10 grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <motion.div
                whileHover={{ y: -6, scale: 1.03 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="group rounded-2xl border border-rose-200 bg-white/90 p-6 backdrop-blur-sm dark:border-rose-900 dark:bg-rose-950/50"
              >
                <div className="mb-3 flex items-center justify-center">
                  <div className="rounded-full bg-gradient-to-br from-rose-500 to-pink-600 p-3">
                    <Heart className="h-6 w-6 text-white" />
                  </div>
                </div>
                <p className="text-3xl font-black text-rose-950 dark:text-rose-50">{stats.all}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">Wszystkich</p>
              </motion.div>

              <motion.div
                whileHover={{ y: -6, scale: 1.03 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="rounded-2xl border border-red-200 bg-white/90 p-6 backdrop-blur-sm dark:border-red-900 dark:bg-red-950/50"
              >
                <div className="mb-3 flex items-center justify-center">
                  <div className="rounded-full bg-gradient-to-br from-red-500 to-rose-600 p-3">
                    <Target className="h-6 w-6 text-white" />
                  </div>
                </div>
                <p className="text-3xl font-black text-red-950 dark:text-red-50">{stats.actions}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">Akcji</p>
              </motion.div>

              <motion.div
                whileHover={{ y: -6, scale: 1.03 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="rounded-2xl border border-pink-200 bg-white/90 p-6 backdrop-blur-sm dark:border-pink-900 dark:bg-pink-950/50"
              >
                <div className="mb-3 flex items-center justify-center">
                  <div className="rounded-full bg-gradient-to-br from-pink-500 to-rose-600 p-3">
                    <Lightbulb className="h-6 w-6 text-white" />
                  </div>
                </div>
                <p className="text-3xl font-black text-pink-950 dark:text-pink-50">{stats.projects}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400">Projektów</p>
              </motion.div>

              <motion.div
                whileHover={{ y: -6, scale: 1.03 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="rounded-2xl border border-amber-200 bg-white/90 p-6 backdrop-blur-sm dark:border-amber-900 dark:bg-amber-950/50"
              >
                <div className="mb-3 flex items-center justify-center">
                  <div className="rounded-full bg-gradient-to-br from-amber-500 to-orange-600 p-3">
                    <Users className="h-6 w-6 text-white" />
                  </div>
                </div>
                <p className="text-3xl font-black text-amber-950 dark:text-amber-50">{stats.campaigns}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Kampanii</p>
              </motion.div>
            </motion.div>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7, duration: 0.5 }}
            >
              <Button
                size="lg"
                className="group gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 px-8 py-6 text-base font-bold shadow-xl shadow-rose-500/30 transition-all hover:from-rose-700 hover:to-pink-700 hover:shadow-2xl"
              >
                <Heart className="h-5 w-5 transition-transform group-hover:scale-110" />
                Dołącz do Akcji
              </Button>
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1200 100" preserveAspectRatio="none" className="h-16 w-full">
            <path
              d="M0,60 Q150,90 300,60 T600,60 T900,60 T1200,60 L1200,100 L0,100 Z"
              className="fill-background"
            />
          </svg>
        </div>
      </div>

      {/* Type Filter Bar - Community Style */}
      <div className="sticky top-16 z-40 border-b border-border/50 bg-background/90 py-6 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 shadow-lg">
                <Heart className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-black text-foreground">Rodzaj działania</h2>
                <p className="text-xs text-muted-foreground">Wybierz kategorię</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setTypeFilter("all")}
                className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                  typeFilter === "all"
                    ? "bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-lg shadow-rose-500/30"
                    : "border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300 dark:hover:bg-rose-950/50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  Wszystkie ({stats.all})
                </span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setTypeFilter("akcja")}
                className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                  typeFilter === "akcja"
                    ? "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-500/30"
                    : "border border-red-200 bg-white text-red-700 hover:bg-red-50 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300 dark:hover:bg-red-950/50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Akcje ({stats.actions})
                </span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setTypeFilter("projekt")}
                className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                  typeFilter === "projekt"
                    ? "bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-lg shadow-pink-500/30"
                    : "border border-pink-200 bg-white text-pink-700 hover:bg-pink-50 dark:border-pink-900 dark:bg-pink-950/30 dark:text-pink-300 dark:hover:bg-pink-950/50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Rocket className="h-4 w-4" />
                  Projekty ({stats.projects})
                </span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setTypeFilter("kampania")}
                className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                  typeFilter === "kampania"
                    ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-lg shadow-amber-500/30"
                    : "border border-amber-200 bg-white text-amber-700 hover:bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300 dark:hover:bg-amber-950/50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Megaphone className="h-4 w-4" />
                  Kampanie ({stats.campaigns})
                </span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setTypeFilter("wspolpraca")}
                className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                  typeFilter === "wspolpraca"
                    ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-500/30"
                    : "border border-cyan-200 bg-white text-cyan-700 hover:bg-cyan-50 dark:border-cyan-900 dark:bg-cyan-950/30 dark:text-cyan-300 dark:hover:bg-cyan-950/50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Handshake className="h-4 w-4" />
                  Współprace ({stats.partnerships})
                </span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Featured Actions Section */}
        {filteredArticles && filteredArticles.some(a => a.featured) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-16"
          >
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-600 to-pink-600 shadow-xl">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-black text-foreground">W centrum uwagi</h2>
                <p className="text-sm text-muted-foreground">Nasze najważniejsze inicjatywy</p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {filteredArticles
                .filter(a => a.featured)
                .slice(0, 2)
                .map((article, index) => {
                  const action = (article as any).ourActions;
                  return (
                    <motion.div
                      key={article._id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{
                        delay: index * 0.15,
                        type: "spring",
                        stiffness: 100
                      }}
                      whileHover={{ scale: 1.03, y: -6 }}
                      className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-500 via-pink-500 to-red-500 p-8 shadow-2xl"
                    >
                      {/* Animated Background Pattern */}
                      <div className="absolute inset-0 opacity-20">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_50%)]" />
                      </div>

                      {/* Sparkle Decoration */}
                      <motion.div
                        animate={{
                          scale: [1, 1.2, 1],
                          rotate: [0, 180, 360]
                        }}
                        transition={{
                          duration: 4,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                        className="absolute right-8 top-8 opacity-20"
                      >
                        <Sparkles className="h-16 w-16 text-white" />
                      </motion.div>

                      <div className="relative z-10">
                        <div className="mb-4 flex items-center gap-2">
                          <div className="rounded-full bg-white px-4 py-1.5 shadow-lg">
                            <span className="text-sm font-black uppercase text-rose-700">★ Wyróżnione</span>
                          </div>
                          {action?.actionType && (
                            <div className="rounded-full bg-white/30 px-3 py-1 backdrop-blur-sm">
                              <span className="text-xs font-bold uppercase text-white">
                                {action.actionType === "akcja" && "🎯 Akcja"}
                                {action.actionType === "projekt" && "🚀 Projekt"}
                                {action.actionType === "kampania" && "📢 Kampania"}
                                {action.actionType === "wspolpraca" && "🤝 Współpraca"}
                              </span>
                            </div>
                          )}
                        </div>

                        <h3 className="mb-3 text-2xl font-black leading-tight text-white">
                          {article.title}
                        </h3>

                        <p className="mb-4 leading-relaxed text-rose-50">{article.excerpt}</p>

                        {action?.results && (
                          <div className="rounded-2xl bg-white/20 p-4 backdrop-blur-sm">
                            <p className="text-sm font-bold text-white">{action.results}</p>
                          </div>
                        )}

                        <div className="mt-4 flex items-center gap-2 text-sm text-rose-100">
                          <Heart className="h-4 w-4" />
                          <span className="font-medium">Redakcja Love Bydgoszcz</span>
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
                className="h-96 overflow-hidden rounded-3xl border border-rose-200 bg-white dark:border-rose-900 dark:bg-rose-950/20"
              >
                <div className="h-48 animate-pulse bg-rose-100 dark:bg-rose-900/30" />
                <div className="space-y-3 p-6">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-rose-100 dark:bg-rose-900/30" />
                  <div className="h-4 w-full animate-pulse rounded bg-rose-100 dark:bg-rose-900/30" />
                  <div className="h-4 w-5/6 animate-pulse rounded bg-rose-100 dark:bg-rose-900/30" />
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
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-rose-100 to-pink-100 dark:from-rose-900/20 dark:to-pink-900/20">
              <Heart className="h-12 w-12 text-rose-600 dark:text-rose-400" />
            </div>
            <h3 className="mb-2 text-2xl font-black text-foreground">Brak działań</h3>
            <p className="text-muted-foreground">
              {typeFilter === "all"
                ? "Nie ma jeszcze żadnych artykułów o naszych działaniach."
                : "Nie znaleziono działań wybranego typu."}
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
                <Heart className="h-5 w-5 text-rose-500" />
                <p className="text-sm font-bold text-muted-foreground">
                  Znaleziono <span className="text-foreground">{filteredArticles.length}</span> {filteredArticles.length === 1 ? "działanie" : "działań"}
                </p>
              </div>
            </motion.div>

            {/* Articles Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredArticles.map((article, index) => (
                <motion.div
                  key={article._id}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    delay: index * 0.05,
                    duration: 0.5,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ y: -10, scale: 1.02 }}
                  className="group"
                >
                  <div className="relative overflow-hidden rounded-3xl border border-rose-200 bg-white shadow-sm transition-all duration-300 hover:border-rose-400 hover:shadow-2xl hover:shadow-rose-500/20 dark:border-rose-900 dark:bg-rose-950/20 dark:hover:border-rose-700">
                    <ArticleCard article={article} />
                    {/* Type Badge Overlay */}
                    {(article as any).ourActions?.actionType && (
                      <div className="absolute right-4 top-4 z-10">
                        <div className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-wider text-white shadow-lg ${
                          (article as any).ourActions.actionType === "akcja"
                            ? "bg-gradient-to-r from-red-600 to-rose-600"
                            : (article as any).ourActions.actionType === "projekt"
                            ? "bg-gradient-to-r from-pink-600 to-rose-600"
                            : (article as any).ourActions.actionType === "kampania"
                            ? "bg-gradient-to-r from-amber-600 to-orange-600"
                            : "bg-gradient-to-r from-cyan-600 to-blue-600"
                        }`}>
                          {(article as any).ourActions.actionType === "akcja" && "AKCJA"}
                          {(article as any).ourActions.actionType === "projekt" && "PROJEKT"}
                          {(article as any).ourActions.actionType === "kampania" && "KAMPANIA"}
                          {(article as any).ourActions.actionType === "wspolpraca" && "WSPÓŁPRACA"}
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
