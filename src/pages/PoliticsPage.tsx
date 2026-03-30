import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import ArticleCard from "@/components/ArticleCard";
import { Building2, FileText, Users, ChevronRight, BookOpen, Scale, Landmark, Globe, TrendingUp } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useState, useRef } from "react";
import { useNavigate } from "react-router";

function PoliticsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="h-[480px] animate-pulse bg-gradient-to-br from-slate-900/60 via-slate-800/40 to-slate-900/60" />
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-80 rounded-2xl bg-muted animate-pulse" style={{ animationDelay: `${i * 80}ms` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function PoliticsArticleCard({ article, index }: { article: any; index: number }) {
  const nav = useNavigate();
  const slug = article.slug || article._id;
  const img = article.imageUrl;
  const party = (article as any).politics?.politicians?.[0]?.party;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.06, 0.4), duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className="group cursor-pointer"
      onClick={() => nav(`/${slug}`)}
    >
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/60 bg-card shadow-sm transition-all duration-300 group-hover:border-slate-400/60 group-hover:shadow-lg dark:border-slate-800/60 dark:group-hover:border-slate-600/60">
        {img && (
          <div className="relative h-44 overflow-hidden">
            <img src={img} alt={article.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 grayscale-[20%] group-hover:grayscale-0" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            {party && (
              <div className="absolute left-3 bottom-3 rounded-full border border-white/20 bg-black/60 px-2.5 py-1 backdrop-blur-sm">
                <span className="text-[10px] font-black uppercase tracking-wider text-white">{party}</span>
              </div>
            )}
          </div>
        )}
        <div className="p-5">
          {/* Editorial label */}
          <div className="mb-2 flex items-center gap-2">
            <div className="h-px flex-1 bg-border/50" />
            <span className="text-[9px] font-black uppercase tracking-[0.15em] text-muted-foreground">Polityka</span>
            <div className="h-px flex-1 bg-border/50" />
          </div>
          <h3 className="mb-2 line-clamp-2 text-base font-black leading-tight text-foreground group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">{article.title}</h3>
          {article.excerpt && <p className="mb-3 line-clamp-2 text-sm text-muted-foreground leading-relaxed">{article.excerpt}</p>}
          <div className="flex items-center justify-between border-t border-border/30 pt-3">
            <span className="text-xs text-muted-foreground">{article.author || "Redakcja"}</span>
            <div className="flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
              Czytaj <ChevronRight className="h-3 w-3" />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function PoliticsPage() {
  const articles = useQuery(api.articles.list, { category: "polityka", limit: 50 });
  const politicians = useQuery(api.politicians.list, {});
  const [partyFilter, setPartyFilter] = useState<string>("all");
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "35%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const parties = [...new Set(articles?.flatMap(a => (a as any).politics?.politicians?.map((p: any) => p.party).filter(Boolean) || []) || [])];
  const filteredArticles = articles?.filter(a => partyFilter === "all" || (a as any).politics?.politicians?.some((p: any) => p.party === partyFilter));

  if (articles === undefined) return <PoliticsSkeleton />;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div ref={heroRef} className="relative overflow-hidden bg-[#0c0e14] pt-24 pb-0">
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="pointer-events-none absolute inset-0">
          {/* Subtle texture */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#94a3b820_1px,transparent_1px),linear-gradient(to_bottom,#94a3b820_1px,transparent_1px)] bg-[size:5rem_5rem]" />
          <div className="absolute right-0 top-0 h-[600px] w-[600px] -translate-y-1/4 translate-x-1/4 rounded-full bg-slate-600/15 blur-[160px]" />
          <div className="absolute bottom-0 left-0 h-[400px] w-[400px] -translate-x-1/4 translate-y-1/4 rounded-full bg-slate-500/10 blur-[120px]" />
        </motion.div>

        {/* Floating editorial icons */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { Icon: Scale, top: "20%", left: "7%", dur: 7, delay: 0 },
            { Icon: Landmark, top: "35%", right: "8%", dur: 9, delay: 1 },
            { Icon: Globe, bottom: "30%", left: "10%", dur: 8, delay: 0.5 },
            { Icon: BookOpen, bottom: "25%", right: "12%", dur: 6, delay: 1.5 },
          ].map(({ Icon, dur, delay, ...pos }, i) => (
            <motion.div
              key={i}
              animate={{ y: [0, -12, 0], opacity: [0.06, 0.12, 0.06] }}
              transition={{ duration: dur, repeat: Infinity, ease: "easeInOut", delay }}
              className="absolute text-slate-400"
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
            {/* Editorial badge */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.6 }}
              className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-slate-600/40 bg-slate-800/50 px-5 py-2.5 backdrop-blur-sm"
            >
              <Landmark className="h-4 w-4 text-slate-300" />
              <span className="text-sm font-black uppercase tracking-widest text-slate-300">Sekcja Polityczna</span>
            </motion.div>

            {/* Title — editorial style */}
            <h1 className="mb-5 text-6xl font-black leading-[0.92] tracking-[-0.04em] text-white md:text-8xl">
              Polityka
              <br />
              <span className="text-slate-400">Bydgoszczy</span>
            </h1>

            <p className="mx-auto mb-10 max-w-xl text-base leading-relaxed text-slate-400/80">
              Analizy, komentarze i relacje z życia politycznego miasta. Rzetelnie i bez emocji.
            </p>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="mx-auto flex max-w-lg flex-wrap justify-center gap-3"
            >
              {[
                { value: articles?.length || 0, label: "Artykułów", Icon: FileText },
                { value: politicians?.length || 0, label: "Polityków", Icon: Users },
                { value: parties.length, label: "Partii", Icon: Building2 },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  whileHover={{ scale: 1.05, y: -2 }}
                  className="flex items-center gap-3 rounded-2xl border border-slate-700/50 bg-slate-800/40 px-5 py-3 backdrop-blur-sm"
                >
                  <stat.Icon className="h-5 w-5 text-slate-400" />
                  <div className="text-left">
                    <p className="text-2xl font-black text-white leading-none">{stat.value}</p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{stat.label}</p>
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

      {/* ── POLITICIANS STRIP ─────────────────────────────────────────────── */}
      {politicians && politicians.length > 0 && (
        <div className="border-b border-border/40 bg-muted/20 py-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-4 flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">Politycy w artykułach</span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {politicians.slice(0, 8).map((p, i) => (
                <motion.div
                  key={p._id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ y: -3 }}
                  className="flex shrink-0 flex-col items-center gap-2 cursor-pointer"
                  onClick={() => setPartyFilter(p.party || "all")}
                >
                  {p.photo ? (
                    <img src={p.photo} alt={p.fullName} className="h-14 w-14 rounded-full object-cover border-2 border-border/50 transition-all hover:border-primary/50" />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-slate-600 to-slate-800 text-xl font-black text-white border-2 border-border/50">
                      {p.fullName[0]}
                    </div>
                  )}
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-foreground leading-tight max-w-[72px] truncate">{p.fullName.split(" ")[0]}</p>
                    {p.party && <p className="text-[9px] text-muted-foreground truncate max-w-[72px]">{p.party}</p>}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── STICKY FILTER BAR ─────────────────────────────────────────────── */}
      <div className="sticky top-16 z-40 border-b border-border/40 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 overflow-x-auto py-4 scrollbar-hide">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800 shadow-md dark:bg-slate-700">
              <Scale className="h-4 w-4 text-slate-200" />
            </div>
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setPartyFilter("all")}
                className={`shrink-0 rounded-xl px-4 py-2 text-sm font-bold transition-all duration-200 ${
                  partyFilter === "all"
                    ? "bg-slate-900 text-white shadow-lg dark:bg-slate-100 dark:text-slate-900"
                    : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                }`}
              >
                Wszystkie
              </motion.button>
              {parties.map(party => (
                <motion.button
                  key={party}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setPartyFilter(party)}
                  className={`shrink-0 rounded-xl px-4 py-2 text-sm font-bold transition-all duration-200 ${
                    partyFilter === party
                      ? "bg-slate-900 text-white shadow-lg dark:bg-slate-100 dark:text-slate-900"
                      : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                  }`}
                >
                  {party}
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── CONTENT ───────────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Featured editorial */}
        {filteredArticles && filteredArticles.some(a => a.featured) && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
            <div className="mb-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-border/50" />
              <span className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">Artykuły wyróżnione</span>
              <div className="h-px flex-1 bg-border/50" />
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {filteredArticles.filter(a => a.featured).slice(0, 2).map((article, index) => {
                const slug = article.slug || article._id;
                const party = (article as any).politics?.politicians?.[0]?.party;
                return (
                  <motion.div
                    key={article._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -4 }}
                    className="group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-200/60 bg-card shadow-md transition-all duration-300 hover:shadow-xl dark:border-slate-800/60"
                    onClick={() => window.location.href = `/${slug}`}
                  >
                    {article.imageUrl && (
                      <div className="relative h-52 overflow-hidden">
                        <img src={article.imageUrl} alt={article.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 grayscale-[30%] group-hover:grayscale-0" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                        {party && (
                          <div className="absolute left-4 bottom-4 rounded-full border border-white/20 bg-black/70 px-3 py-1 backdrop-blur-sm">
                            <span className="text-xs font-black uppercase tracking-wider text-white">{party}</span>
                          </div>
                        )}
                        <div className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 dark:bg-slate-900/90">
                          <span className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">Wyróżnione</span>
                        </div>
                      </div>
                    )}
                    <div className="p-6">
                      <h3 className="mb-2 text-xl font-black leading-tight text-foreground">{article.title}</h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">{article.excerpt}</p>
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
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
              <Building2 className="h-12 w-12 text-slate-400" />
            </div>
            <h3 className="mb-2 text-2xl font-black text-foreground">Brak artykułów</h3>
            <p className="text-muted-foreground">Nie znaleziono artykułów dla wybranego filtru.</p>
          </motion.div>
        )}

        {/* Grid */}
        {filteredArticles && filteredArticles.length > 0 && (
          <>
            <div className="mb-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-border/30" />
              <span className="text-xs font-bold text-muted-foreground">{filteredArticles.length} artykułów</span>
              <div className="h-px flex-1 bg-border/30" />
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredArticles.map((article, index) => (
                <PoliticsArticleCard key={article._id} article={article} index={index} />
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