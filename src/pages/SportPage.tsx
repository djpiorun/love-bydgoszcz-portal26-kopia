import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";
import BackToTop from "@/components/BackToTop";
import { Trophy, TrendingUp, Flame, Target, Award, Zap, ChevronRight, Clock, Star } from "lucide-react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useState, useRef } from "react";
import { useCountUp } from "@/hooks/useCountUp";
import { useNavigate } from "react-router";

const SPORT_FILTERS = [
  { id: "all", label: "Wszystkie", emoji: "🏆", color: "from-blue-600 to-indigo-600", shadow: "shadow-blue-500/30" },
  { id: "pilka_nozna", label: "Piłka nożna", emoji: "⚽", color: "from-green-600 to-emerald-600", shadow: "shadow-green-500/30" },
  { id: "zuzel", label: "Żużel", emoji: "🏍️", color: "from-orange-600 to-red-600", shadow: "shadow-orange-500/30" },
  { id: "siatkowka", label: "Siatkówka", emoji: "🏐", color: "from-amber-600 to-yellow-600", shadow: "shadow-amber-500/30" },
  { id: "inne", label: "Inne", emoji: "🥊", color: "from-purple-600 to-pink-600", shadow: "shadow-purple-500/30" },
];

function SportSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="h-[520px] animate-pulse bg-gradient-to-br from-blue-900/40 via-indigo-900/30 to-blue-950/40" />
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

function SportArticleCard({ article, index }: { article: any; index: number }) {
  const nav = useNavigate();
  const slug = article.slug || article._id;
  const img = article.imageUrl;
  const sportType = article.sport?.sportType;
  const sportEmoji = sportType === "pilka_nozna" ? "⚽" : sportType === "zuzel" ? "🏍️" : sportType === "siatkowka" ? "🏐" : "🏆";

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.06, 0.4), duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -6 }}
      className="group cursor-pointer"
      onClick={() => nav(`/${slug}`)}
    >
      <div className="relative overflow-hidden rounded-3xl border border-border/40 bg-card shadow-sm transition-all duration-300 group-hover:border-blue-400/50 group-hover:shadow-xl group-hover:shadow-blue-500/10">
        {/* Image */}
        {img && (
          <div className="relative h-48 overflow-hidden">
            <img src={img} alt={article.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            {/* Sport badge */}
            <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 backdrop-blur-sm">
              <span className="text-sm">{sportEmoji}</span>
              <span className="text-[10px] font-black uppercase tracking-wider text-white">
                {sportType === "pilka_nozna" ? "Piłka" : sportType === "zuzel" ? "Żużel" : sportType === "siatkowka" ? "Siatkówka" : "Sport"}
              </span>
            </div>
            {article.featured && (
              <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-yellow-500 px-2.5 py-1">
                <Star className="h-3 w-3 text-yellow-900" />
                <span className="text-[10px] font-black text-yellow-900">HOT</span>
              </div>
            )}
          </div>
        )}
        <div className="p-5">
          <h3 className="mb-2 line-clamp-2 text-base font-black leading-tight text-foreground group-hover:text-blue-600 transition-colors">{article.title}</h3>
          {article.excerpt && <p className="mb-3 line-clamp-2 text-sm text-muted-foreground leading-relaxed">{article.excerpt}</p>}
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{article.author || "Love Bydgoszcz"}</span>
            <div className="flex items-center gap-1 text-xs font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
              Czytaj <ChevronRight className="h-3 w-3" />
            </div>
          </div>
        </div>
        {/* Bottom accent line */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
      </div>
    </motion.div>
  );
}

export default function SportPage() {
  const articles = useQuery(api.articles.list, { category: "sport", limit: 50 });
  const [sportFilter, setSportFilter] = useState<string>("all");
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const filteredArticles = articles?.filter(a => sportFilter === "all" || (a as any).sport?.sportType === sportFilter);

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

  if (articles === undefined) return <SportSkeleton />;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div ref={heroRef} className="relative overflow-hidden bg-[#0a0f1e] pt-24 pb-0">
        {/* Animated grid */}
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#3b82f620_1px,transparent_1px),linear-gradient(to_bottom,#3b82f620_1px,transparent_1px)] bg-[size:3rem_3rem]" />
          <div className="absolute right-0 top-0 h-[700px] w-[700px] -translate-y-1/4 translate-x-1/4 rounded-full bg-blue-600/20 blur-[140px]" />
          <div className="absolute bottom-0 left-0 h-[500px] w-[500px] -translate-x-1/4 translate-y-1/4 rounded-full bg-indigo-600/15 blur-[120px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[300px] w-[300px] rounded-full bg-blue-400/10 blur-[80px]" />
        </motion.div>

        {/* Floating sport icons */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { emoji: "⚽", top: "18%", left: "8%", size: "text-5xl", dur: 5, delay: 0 },
            { emoji: "🏆", top: "30%", right: "10%", size: "text-6xl", dur: 7, delay: 1 },
            { emoji: "🏍️", bottom: "30%", left: "12%", size: "text-4xl", dur: 6, delay: 0.5 },
            { emoji: "🏐", bottom: "20%", right: "15%", size: "text-5xl", dur: 8, delay: 1.5 },
          ].map(({ emoji, size, dur, delay, ...pos }, i) => (
            <motion.div
              key={i}
              animate={{ y: [0, -16, 0], rotate: [0, i % 2 === 0 ? 8 : -8, 0] }}
              transition={{ duration: dur, repeat: Infinity, ease: "easeInOut", delay }}
              className={`absolute ${size} opacity-[0.12]`}
              style={pos as any}
            >
              {emoji}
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
            {/* Live badge */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.6 }}
              className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-5 py-2.5 backdrop-blur-sm"
            >
              <motion.div
                animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="h-2 w-2 rounded-full bg-blue-400"
              />
              <Flame className="h-4 w-4 text-blue-300" />
              <span className="text-sm font-black uppercase tracking-widest text-blue-200">Sport w Bydgoszczy</span>
            </motion.div>

            {/* Title */}
            <h1 className="mb-5 text-6xl font-black leading-[0.95] tracking-[-0.04em] text-white md:text-8xl">
              Sportowe
              <br />
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent">
                Emocje
              </span>
            </h1>

            <p className="mx-auto mb-10 max-w-xl text-base leading-relaxed text-blue-200/70">
              Relacje na żywo, wyniki meczów, składy drużyn i wszystko o sporcie w Bydgoszczy
            </p>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="mx-auto flex max-w-2xl flex-wrap justify-center gap-3"
            >
              {[
                { value: animatedTotal, label: "Artykułów", icon: "📰" },
                { value: animatedPilka, label: "Piłka nożna", icon: "⚽" },
                { value: animatedZuzel, label: "Żużel", icon: "🏍️" },
                { value: animatedSiatkowka, label: "Siatkówka", icon: "🏐" },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  whileHover={{ scale: 1.06, y: -2 }}
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 backdrop-blur-sm"
                >
                  <span className="text-xl">{stat.icon}</span>
                  <div className="text-left">
                    <p className="text-2xl font-black text-white leading-none">{stat.value}</p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-300/70">{stat.label}</p>
                  </div>
                </motion.div>
              ))}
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
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md">
              <Trophy className="h-4 w-4 text-white" />
            </div>
            <div className="flex gap-2">
              {SPORT_FILTERS.map(f => (
                <motion.button
                  key={f.id}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setSportFilter(f.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all duration-200 ${
                    sportFilter === f.id
                      ? `bg-gradient-to-r ${f.color} text-white shadow-lg ${f.shadow}`
                      : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                  }`}
                >
                  <span>{f.emoji}</span>
                  {f.label}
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
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-600 shadow-lg">
                <Flame className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-foreground">Najgorętsze</h2>
                <p className="text-xs text-muted-foreground">Wyróżnione relacje sportowe</p>
              </div>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {filteredArticles.filter(a => a.featured).slice(0, 2).map((article, index) => {
                const slug = article.slug || article._id;
                return (
                  <motion.div
                    key={article._id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, y: -4 }}
                    className="group relative cursor-pointer overflow-hidden rounded-3xl bg-gradient-to-br from-[#0a1628] via-[#0d1f3c] to-[#0a1628] p-7 shadow-2xl border border-blue-500/20"
                    onClick={() => window.location.href = `/${slug}`}
                  >
                    {/* Glow */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-transparent to-indigo-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />

                    <div className="relative z-10">
                      <div className="mb-4 flex items-center gap-2">
                        <div className="rounded-full bg-yellow-400/90 px-3 py-1">
                          <span className="text-xs font-black uppercase text-yellow-900">⚡ Wyróżnione</span>
                        </div>
                        {(article as any).sport?.sportType && (
                          <div className="rounded-full border border-white/10 bg-white/10 px-3 py-1 backdrop-blur-sm">
                            <span className="text-xs font-bold text-white/80">
                              {(article as any).sport.sportType === "pilka_nozna" && "⚽ Piłka nożna"}
                              {(article as any).sport.sportType === "zuzel" && "🏍️ Żużel"}
                              {(article as any).sport.sportType === "siatkowka" && "🏐 Siatkówka"}
                              {(article as any).sport.sportType === "inne" && "🏆 Inne"}
                            </span>
                          </div>
                        )}
                      </div>
                      <h3 className="mb-3 text-xl font-black leading-tight text-white">{article.title}</h3>
                      <p className="mb-4 text-sm leading-relaxed text-blue-200/60">{article.excerpt}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-blue-300/50">{article.author}</span>
                        <div className="flex items-center gap-1 rounded-full border border-blue-400/30 bg-blue-500/10 px-3 py-1.5 text-xs font-bold text-blue-300 opacity-0 group-hover:opacity-100 transition-opacity">
                          Czytaj <ChevronRight className="h-3 w-3" />
                        </div>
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
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20">
              <Trophy className="h-12 w-12 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="mb-2 text-2xl font-black text-foreground">Brak artykułów</h3>
            <p className="text-muted-foreground">Nie znaleziono artykułów dla wybranego sportu.</p>
          </motion.div>
        )}

        {/* Grid */}
        {filteredArticles && filteredArticles.length > 0 && (
          <>
            <div className="mb-6 flex items-center gap-2">
              <Award className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-bold text-muted-foreground">
                <span className="text-foreground">{filteredArticles.length}</span> artykułów
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredArticles.map((article, index) => (
                <SportArticleCard key={article._id} article={article} index={index} />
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