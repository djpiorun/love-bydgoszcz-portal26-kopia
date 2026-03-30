import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import ArticleCard from "@/components/ArticleCard";
import { Building2, Users, FileText, TrendingUp, Scale, BadgeCheck } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router";

export default function PoliticsPage() {
  const articles = useQuery(api.articles.list, { category: "polityka", limit: 50 });
  const politicians = useQuery(api.politicians.list, {});
  const [partyFilter, setPartyFilter] = useState<string>("all");

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const filteredArticles = articles?.filter(article => {
    if (partyFilter === "all") return true;
    const politics = (article as any).politics;
    if (!politics?.politicians?.length) return false;
    return politics.politicians.some((p: any) => p.party === partyFilter);
  });

  const stats = {
    articles: articles?.length || 0,
    politicians: politicians?.length || 0,
    featured: articles?.filter(a => a.featured).length || 0,
  };

  const parties = ["Koalicja Obywatelska", "Prawo i Sprawiedliwość", "Trzecia Droga", "Lewica"];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section - Editorial Style */}
      <div ref={heroRef} className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 py-24 dark:from-slate-950 dark:via-slate-900 dark:to-gray-950">
        {/* Subtle Pattern Overlay */}
        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)] bg-[size:3rem_3rem] dark:bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)]" />
          <div className="absolute right-0 top-0 h-[400px] w-[400px] -translate-y-1/4 translate-x-1/4 rounded-full bg-slate-300/20 blur-[100px] dark:bg-slate-700/20" />
          <div className="absolute bottom-0 left-0 h-[300px] w-[300px] -translate-x-1/4 translate-y-1/4 rounded-full bg-gray-300/20 blur-[100px] dark:bg-gray-700/20" />
        </motion.div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Left Column - Main Content */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Badge */}
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-4 py-2 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/80"
              >
                <Scale className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                <span className="text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-slate-300">
                  Polityka Lokalna
                </span>
              </motion.div>

              {/* Title */}
              <h1 className="mb-6 text-5xl font-black leading-tight text-slate-900 dark:text-slate-50 md:text-6xl">
                Życie Polityczne
                <br />
                <span className="text-slate-600 dark:text-slate-400">Bydgoszczy</span>
              </h1>

              <p className="mb-8 text-lg leading-relaxed text-slate-600 dark:text-slate-400">
                Analiza decyzji samorządowych, profile polityków, relacje z sesji Rady Miasta i kluczowe wydarzenia polityczne w naszym mieście.
              </p>

              {/* CTA */}
              <Link to="/polityka/politycy">
                <Button
                  size="lg"
                  className="group gap-2 rounded-xl bg-slate-900 px-6 py-6 text-base font-bold shadow-lg shadow-slate-900/20 transition-all hover:bg-slate-800 hover:shadow-xl dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
                >
                  <Users className="h-5 w-5 transition-transform group-hover:scale-110" />
                  Baza Polityków
                </Button>
              </Link>
            </motion.div>

            {/* Right Column - Stats Cards */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-center gap-4"
            >
              {/* Stats Grid */}
              <div className="grid gap-4 sm:grid-cols-2">
                <motion.div
                  whileHover={{ y: -4 }}
                  className="rounded-2xl border border-slate-200 bg-white/80 p-6 backdrop-blur-sm transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/80"
                >
                  <FileText className="mb-3 h-8 w-8 text-slate-600 dark:text-slate-400" />
                  <p className="text-3xl font-black text-slate-900 dark:text-slate-50">{stats.articles}</p>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Artykułów</p>
                </motion.div>

                <motion.div
                  whileHover={{ y: -4 }}
                  className="rounded-2xl border border-slate-200 bg-white/80 p-6 backdrop-blur-sm transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/80"
                >
                  <Users className="mb-3 h-8 w-8 text-slate-600 dark:text-slate-400" />
                  <p className="text-3xl font-black text-slate-900 dark:text-slate-50">{stats.politicians}</p>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Polityków</p>
                </motion.div>

                <motion.div
                  whileHover={{ y: -4 }}
                  className="rounded-2xl border border-slate-200 bg-white/80 p-6 backdrop-blur-sm transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/80"
                >
                  <BadgeCheck className="mb-3 h-8 w-8 text-slate-600 dark:text-slate-400" />
                  <p className="text-3xl font-black text-slate-900 dark:text-slate-50">{stats.featured}</p>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Wyróżnionych</p>
                </motion.div>

                <motion.div
                  whileHover={{ y: -4 }}
                  className="rounded-2xl border border-slate-200 bg-white/80 p-6 backdrop-blur-sm transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/80"
                >
                  <TrendingUp className="mb-3 h-8 w-8 text-slate-600 dark:text-slate-400" />
                  <p className="text-3xl font-black text-slate-900 dark:text-slate-50">4</p>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Partie</p>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1200 80" preserveAspectRatio="none" className="h-12 w-full">
            <path
              d="M0,40 Q300,0 600,40 T1200,40 L1200,80 L0,80 Z"
              className="fill-background"
            />
          </svg>
        </div>
      </div>

      {/* Party Filter Bar */}
      <div className="sticky top-16 z-40 border-b border-border/50 bg-background/90 py-6 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
                <Building2 className="h-5 w-5 text-slate-600 dark:text-slate-400" />
              </div>
              <div>
                <h2 className="text-lg font-black text-foreground">Filtruj według partii</h2>
                <p className="text-xs text-muted-foreground">Wybierz opcję polityczną</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setPartyFilter("all")}
                className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                  partyFilter === "all"
                    ? "bg-slate-900 text-white shadow-lg shadow-slate-900/30 dark:bg-slate-100 dark:text-slate-900"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                Wszystkie
              </motion.button>

              {parties.map(party => (
                <motion.button
                  key={party}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setPartyFilter(party)}
                  className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                    partyFilter === party
                      ? "bg-slate-900 text-white shadow-lg shadow-slate-900/30 dark:bg-slate-100 dark:text-slate-900"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {party}
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {!filteredArticles ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.1 }}
                className="h-96 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="h-48 animate-pulse bg-slate-100 dark:bg-slate-800" />
                <div className="space-y-3 p-6">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                  <div className="h-4 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                  <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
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
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
              <Building2 className="h-12 w-12 text-slate-400" />
            </div>
            <h3 className="mb-2 text-2xl font-black text-foreground">Brak artykułów</h3>
            <p className="text-muted-foreground">
              {partyFilter === "all"
                ? "Nie ma jeszcze żadnych artykułów politycznych."
                : `Nie znaleziono artykułów związanych z partią: ${partyFilter}`}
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
                <FileText className="h-5 w-5 text-slate-400" />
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
                  whileHover={{ y: -6 }}
                  className="group"
                >
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:border-slate-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
                    <ArticleCard article={article} />
                    {/* Party Badge Overlay */}
                    {(article as any).politics?.politicians?.[0]?.party && (
                      <div className="absolute right-4 top-4 z-10">
                        <div className="rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-700 shadow-sm backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-300">
                          {(article as any).politics.politicians[0].party}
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
