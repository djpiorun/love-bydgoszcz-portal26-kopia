import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import ArticleCard from "@/components/ArticleCard";
import { Heart, Sparkles, Users, Target, Award, ChevronRight, Megaphone, Handshake, Lightbulb, Star } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useState, useRef } from "react";
import { useNavigate } from "react-router";

const ACTION_FILTERS = [
  { id: "all", label: "Wszystkie", Icon: Sparkles, color: "from-rose-600 to-pink-600", shadow: "shadow-rose-500/30" },
  { id: "akcja", label: "Akcje", Icon: Target, color: "from-red-600 to-rose-600", shadow: "shadow-red-500/30" },
  { id: "projekt", label: "Projekty", Icon: Lightbulb, color: "from-pink-600 to-rose-600", shadow: "shadow-pink-500/30" },
  { id: "kampania", label: "Kampanie", Icon: Megaphone, color: "from-amber-600 to-orange-600", shadow: "shadow-amber-500/30" },
  { id: "wspolpraca", label: "Współpraca", Icon: Handshake, color: "from-cyan-600 to-blue-600", shadow: "shadow-cyan-500/30" },
];

function OurActionsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="h-[520px] animate-pulse bg-gradient-to-br from-rose-950/30 via-pink-950/20 to-rose-950/30" />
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

const ACTION_TYPE_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  akcja: { label: "AKCJA", color: "text-red-600 dark:text-red-400", bg: "bg-red-500/10 border-red-200 dark:border-red-800" },
  projekt: { label: "PROJEKT", color: "text-pink-600 dark:text-pink-400", bg: "bg-pink-500/10 border-pink-200 dark:border-pink-800" },
  kampania: { label: "KAMPANIA", color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-500/10 border-amber-200 dark:border-amber-800" },
  wspolpraca: { label: "WSPÓŁPRACA", color: "text-cyan-600 dark:text-cyan-400", bg: "bg-cyan-500/10 border-cyan-200 dark:border-cyan-800" },
};

function OurActionsCard({ article, index }: { article: any; index: number }) {
  const nav = useNavigate();
  const slug = article.slug || article._id;
  const action = (article as any).ourActions;
  const actionType = action?.actionType;
  const typeCfg = actionType ? ACTION_TYPE_CONFIG[actionType] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: Math.min(index * 0.06, 0.4), duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -8, scale: 1.01 }}
      className="group cursor-pointer"
      onClick={() => nav(`/${slug}`)}
    >
      <div className="relative overflow-hidden rounded-3xl border border-rose-100/60 bg-card shadow-sm transition-all duration-300 group-hover:border-rose-300/60 group-hover:shadow-2xl group-hover:shadow-rose-500/15 dark:border-rose-900/30 dark:group-hover:border-rose-700/40">
        {article.imageUrl && (
          <div className="relative h-48 overflow-hidden">
            <img src={article.imageUrl} alt={article.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            {typeCfg && (
              <div className={`absolute left-3 top-3 rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider backdrop-blur-sm ${typeCfg.bg} ${typeCfg.color}`}>
                {typeCfg.label}
              </div>
            )}
            {article.featured && (
              <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-rose-500 px-2.5 py-1">
                <Heart className="h-3 w-3 text-white" />
                <span className="text-[10px] font-black text-white">Wyróżnione</span>
              </div>
            )}
          </div>
        )}
        <div className="p-5">
          <h3 className="mb-2 line-clamp-2 text-base font-black leading-tight text-foreground group-hover:text-rose-600 transition-colors">{article.title}</h3>
          {article.excerpt && <p className="mb-3 line-clamp-2 text-sm text-muted-foreground leading-relaxed">{article.excerpt}</p>}
          {action?.results && (
            <div className="mb-3 rounded-xl bg-rose-50/60 border border-rose-100 px-3 py-2 dark:bg-rose-950/20 dark:border-rose-900/30">
              <p className="text-xs text-rose-700 dark:text-rose-300 line-clamp-1 font-medium">{action.results}</p>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-border/30 pt-3">
            <div className="flex items-center gap-1.5">
              <Heart className="h-3 w-3 text-rose-400" />
              <span className="text-xs text-muted-foreground">Redakcja LB</span>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity">
              Czytaj <ChevronRight className="h-3 w-3" />
            </div>
          </div>
        </div>
        {/* Bottom accent */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-rose-500 to-pink-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
      </div>
    </motion.div>
  );
}

export default function OurActionsPage() {
  const articles = useQuery(api.articles.list, { category: "nasze_dzialania", limit: 50 });
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const filteredArticles = articles?.filter(a => typeFilter === "all" || (a as any).ourActions?.actionType === typeFilter);

  const getCount = (type: string) => {
    if (!articles) return 0;
    if (type === "all") return articles.length;
    return articles.filter(a => (a as any).ourActions?.actionType === type).length;
  };

  if (articles === undefined) return <OurActionsSkeleton />;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div ref={heroRef} className="relative overflow-hidden bg-[#120408] pt-24 pb-0">
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#f43f5e15_0%,transparent_70%)]" />
          <div className="absolute right-0 top-0 h-[700px] w-[700px] -translate-y-1/4 translate-x-1/4 rounded-full bg-rose-600/15 blur-[160px]" />
          <div className="absolute bottom-0 left-0 h-[500px] w-[500px] -translate-x-1/4 translate-y-1/4 rounded-full bg-pink-600/10 blur-[130px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[200px] w-[200px] rounded-full bg-rose-400/8 blur-[60px]" />
        </motion.div>

        {/* Floating icons */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { Icon: Heart, top: "18%", left: "7%", dur: 5, delay: 0 },
            { Icon: Star, top: "28%", right: "9%", dur: 7, delay: 1 },
            { Icon: Sparkles, bottom: "30%", left: "11%", dur: 6, delay: 0.5 },
            { Icon: Award, bottom: "22%", right: "13%", dur: 8, delay: 1.5 },
          ].map(({ Icon, dur, delay, ...pos }, i) => (
            <motion.div
              key={i}
              animate={{ y: [0, -14, 0], scale: [1, 1.1, 1], opacity: [0.08, 0.16, 0.08] }}
              transition={{ duration: dur, repeat: Infinity, ease: "easeInOut", delay }}
              className="absolute text-rose-400"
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
            className="pb-16 text-center"
          >
            {/* Brand badge */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.6 }}
              className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-5 py-2.5 backdrop-blur-sm"
            >
              <motion.div
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Heart className="h-4 w-4 text-rose-400 fill-rose-400" />
              </motion.div>
              <span className="text-sm font-black uppercase tracking-widest text-rose-200">Nasze Działania</span>
            </motion.div>

            {/* Title */}
            <h1 className="mb-5 text-6xl font-black leading-[0.92] tracking-[-0.04em] text-white md:text-8xl">
              Działamy
              <br />
              <span className="bg-gradient-to-r from-rose-400 via-pink-300 to-rose-400 bg-clip-text text-transparent">
                dla Bydgoszczy
              </span>
            </h1>

            <p className="mx-auto mb-10 max-w-xl text-base leading-relaxed text-rose-200/60">
              Inicjatywy, kampanie i projekty redakcji Love Bydgoszcz. Razem tworzymy lepsze miasto.
            </p>

            {/* Action type stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="mx-auto flex max-w-2xl flex-wrap justify-center gap-3"
            >
              {[
                { type: "all", label: "Wszystkich", Icon: Sparkles, color: "text-rose-300" },
                { type: "akcja", label: "Akcji", Icon: Target, color: "text-red-300" },
                { type: "projekt", label: "Projektów", Icon: Lightbulb, color: "text-pink-300" },
                { type: "kampania", label: "Kampanii", Icon: Megaphone, color: "text-amber-300" },
              ].map(({ type, label, Icon, color }) => (
                <motion.div
                  key={type}
                  whileHover={{ scale: 1.06, y: -2 }}
                  className="flex items-center gap-3 rounded-2xl border border-rose-500/15 bg-rose-500/8 px-5 py-3 backdrop-blur-sm cursor-pointer"
                  onClick={() => setTypeFilter(type)}
                >
                  <Icon className={`h-4 w-4 ${color}`} />
                  <div className="text-left">
                    <p className="text-2xl font-black text-white leading-none">{getCount(type)}</p>
                    <p className={`text-[10px] font-bold uppercase tracking-wider ${color} opacity-70`}>{label}</p>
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
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 shadow-md">
              <Heart className="h-4 w-4 text-white" />
            </div>
            <div className="flex gap-2">
              {ACTION_FILTERS.map(f => (
                <motion.button
                  key={f.id}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setTypeFilter(f.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all duration-200 ${
                    typeFilter === f.id
                      ? `bg-gradient-to-r ${f.color} text-white shadow-lg ${f.shadow}`
                      : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                  }`}
                >
                  <f.Icon className="h-3.5 w-3.5" />
                  {f.label}
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── CONTENT ───────────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Featured brand cards */}
        {filteredArticles && filteredArticles.some(a => a.featured) && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 shadow-lg">
                <Heart className="h-5 w-5 text-white fill-white" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-foreground">Nasze inicjatywy</h2>
                <p className="text-xs text-muted-foreground">Wyróżnione działania redakcji</p>
              </div>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {filteredArticles.filter(a => a.featured).slice(0, 2).map((article, index) => {
                const slug = article.slug || article._id;
                const action = (article as any).ourActions;
                return (
                  <motion.div
                    key={article._id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, y: -5 }}
                    className="group relative cursor-pointer overflow-hidden rounded-3xl bg-gradient-to-br from-[#1a0408] via-[#200610] to-[#1a0408] p-7 shadow-2xl border border-rose-500/20"
                    onClick={() => window.location.href = `/${slug}`}
                  >
                    <div className="absolute top-0 right-0 h-48 w-48 rounded-full bg-rose-500/10 blur-3xl" />
                    <div className="absolute bottom-0 left-0 h-32 w-32 rounded-full bg-pink-500/8 blur-2xl" />
                    <div className="relative z-10">
                      <div className="mb-4 flex items-center gap-2">
                        <div className="flex items-center gap-1.5 rounded-full bg-rose-500/20 border border-rose-500/30 px-3 py-1">
                          <Heart className="h-3 w-3 text-rose-400 fill-rose-400" />
                          <span className="text-xs font-black uppercase text-rose-300">Inicjatywa</span>
                        </div>
                        {action?.actionType && ACTION_TYPE_CONFIG[action.actionType] && (
                          <div className={`rounded-full border px-3 py-1 text-xs font-black uppercase backdrop-blur-sm ${ACTION_TYPE_CONFIG[action.actionType].bg} ${ACTION_TYPE_CONFIG[action.actionType].color}`}>
                            {ACTION_TYPE_CONFIG[action.actionType].label}
                          </div>
                        )}
                      </div>
                      <h3 className="mb-3 text-xl font-black leading-tight text-white">{article.title}</h3>
                      <p className="mb-4 text-sm leading-relaxed text-rose-200/50">{article.excerpt}</p>
                      {action?.results && (
                        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-3">
                          <p className="text-xs font-bold text-rose-300">{action.results}</p>
                        </div>
                      )}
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
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-rose-100 to-pink-100 dark:from-rose-900/20 dark:to-pink-900/20">
              <Heart className="h-12 w-12 text-rose-600 dark:text-rose-400" />
            </div>
            <h3 className="mb-2 text-2xl font-black text-foreground">Brak działań</h3>
            <p className="text-muted-foreground">Nie znaleziono działań wybranego typu.</p>
          </motion.div>
        )}

        {/* Grid */}
        {filteredArticles && filteredArticles.length > 0 && (
          <>
            <div className="mb-6 flex items-center gap-2">
              <Heart className="h-4 w-4 text-rose-400" />
              <p className="text-sm font-bold text-muted-foreground">
                <span className="text-foreground">{filteredArticles.length}</span> działań
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredArticles.map((article, index) => (
                <OurActionsCard key={article._id} article={article} index={index} />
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