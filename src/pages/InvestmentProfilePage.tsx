import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useParams, Link, useNavigate } from "react-router";
import { motion } from "framer-motion";
import { HardHat, MapPin, Calendar, ChevronLeft, FileText, Building2, Activity, CheckCircle2, Clock, AlertCircle, BarChart3, Wrench } from "lucide-react";
import { getArticleHref } from "@/lib/articleRouting";
import { useResolvedArticles } from "@/hooks/use-resolved-articles";

const STATUS_CONFIG = {
  planowana: { label: "Planowana", Icon: Clock, cls: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-300 dark:border-blue-800" },
  w_trakcie: { label: "W trakcie", Icon: Activity, cls: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800" },
  zakonczona: { label: "Zakończona", Icon: CheckCircle2, cls: "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/30 dark:text-green-300 dark:border-green-800" },
  wstrzymana: { label: "Wstrzymana", Icon: AlertCircle, cls: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-300 dark:border-red-800" },
};

export default function InvestmentProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const nav = useNavigate();
  const investment = useQuery(api.investments.get, slug ? { slug } : "skip");
  const allArticles = useQuery(api.articles.list, { category: "inwestycje", limit: 100 });
  const resolvedArticles = useResolvedArticles(allArticles);

  // Filter articles related to this investment
  const relatedArticles = resolvedArticles?.filter(a => {
    const inv = (a as any).investment;
    if (!inv) return false;
    const invId = investment?._id;
    if (inv.linkedInvestmentId === invId || inv.linkedInvestmentId === slug) return true;
    if (inv.investmentIds?.includes(invId) || inv.investmentIds?.includes(slug)) return true;
    // Name match fallback
    if (investment?.projectName && inv.projectName === investment.projectName) return true;
    return false;
  }).slice(0, 8) || [];

  if (investment === undefined) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-32">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  if (investment === null) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="mx-auto max-w-2xl px-4 py-32 text-center">
          <HardHat className="mx-auto mb-4 h-16 w-16 text-muted-foreground/40" />
          <h1 className="mb-2 text-2xl font-black text-foreground">Inwestycja nie znaleziona</h1>
          <Link to="/inwestycje" className="text-primary hover:underline">Wróć do inwestycji</Link>
        </div>
      </div>
    );
  }

  const statusKey = investment.projectStatus as keyof typeof STATUS_CONFIG;
  const statusCfg = STATUS_CONFIG[statusKey] || STATUS_CONFIG.planowana;
  const StatusIcon = statusCfg.Icon;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-orange-600 via-amber-700 to-orange-800 dark:from-[#1a0800] dark:via-[#251200] dark:to-[#1a0800] pt-24 pb-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:3rem_3rem]" />
        <div className="absolute right-0 top-0 h-[500px] w-[500px] -translate-y-1/3 translate-x-1/3 rounded-full bg-white/10 blur-[120px]" />

        {investment.mainImageUrl && (
          <div className="absolute inset-0 overflow-hidden">
            <img src={investment.mainImageUrl} alt={investment.projectName} className="h-full w-full object-cover opacity-20" />
            <div className="absolute inset-0 bg-gradient-to-b from-orange-700/80 via-orange-800/90 to-orange-900" />
          </div>
        )}

        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pb-10">
          <Link to="/inwestycje" className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-white/60 hover:text-white transition-colors">
            <ChevronLeft className="h-4 w-4" />
            Inwestycje
          </Link>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <div className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-black uppercase tracking-wider ${statusCfg.cls}`}>
                <StatusIcon className="h-3.5 w-3.5" />
                {statusCfg.label}
              </div>
              {investment.location && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-bold text-white/80">
                  <MapPin className="h-3.5 w-3.5" />
                  {investment.location}
                </div>
              )}
            </div>

            <h1 className="mb-4 text-4xl font-black leading-tight text-white md:text-5xl">{investment.projectName}</h1>

            {investment.description && (
              <p className="mb-6 max-w-2xl text-base leading-relaxed text-white/70">{investment.description}</p>
            )}

            {/* Progress bar */}
            {investment.progressPercent !== undefined && (
              <div className="max-w-md">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-white/60">Postęp realizacji</span>
                  <span className="text-lg font-black text-white">{investment.progressPercent}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/20">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${investment.progressPercent}%` }}
                    transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
                    className="h-full rounded-full bg-white"
                  />
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Wave */}
        <div className="relative z-10">
          <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="h-12 w-full block">
            <path d="M0,30 C360,60 720,0 1080,30 C1260,45 1380,15 1440,30 L1440,60 L0,60 Z" className="fill-background" />
          </svg>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Key parameters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[
            { label: "Inwestor", value: investment.investor, Icon: Building2, show: !!investment.investor },
            { label: "Wykonawca", value: investment.contractor, Icon: Wrench, show: !!investment.contractor },
            { label: "Budżet", value: investment.budget, Icon: BarChart3, show: !!investment.budget },
            { label: "Lokalizacja", value: investment.location, Icon: MapPin, show: !!investment.location },
            { label: "Planowany start", value: investment.startDate, Icon: Calendar, show: !!investment.startDate },
            { label: "Planowane zakończenie", value: investment.endDate, Icon: Calendar, show: !!investment.endDate },
          ].filter(d => d.show).map((detail, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className="rounded-2xl border border-border/50 bg-card p-5"
            >
              <div className="mb-2 flex items-center gap-2">
                <detail.Icon className="h-4 w-4 text-orange-500 dark:text-orange-400" />
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{detail.label}</p>
              </div>
              <p className="text-base font-black text-foreground">{detail.value}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Timeline if available */}
        {(investment as any).timeline && (investment as any).timeline.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-10"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 shadow-lg">
                <Calendar className="h-5 w-5 text-white" />
              </div>
              <h2 className="text-2xl font-black text-foreground">Harmonogram</h2>
            </div>
            <div className="space-y-3">
              {(investment as any).timeline.map((phase: any, i: number) => (
                <div key={i} className="flex gap-4 rounded-2xl border border-border/50 bg-card p-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-950/30 text-xs font-black text-orange-700 dark:text-orange-300">{i + 1}</div>
                  <div>
                    <p className="font-bold text-foreground">{phase.title || phase.phase}</p>
                    {phase.description && <p className="mt-1 text-sm text-muted-foreground">{phase.description}</p>}
                    {phase.date && <p className="mt-1 text-xs text-muted-foreground/70">{phase.date}</p>}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Related articles */}
        {relatedArticles.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 shadow-lg">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-foreground">Artykuły o inwestycji</h2>
                <p className="text-xs text-muted-foreground">{relatedArticles.length} materiałów</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {relatedArticles.map((article, i) => (
                <motion.div
                  key={article._id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.06 }}
                  onClick={() => nav(getArticleHref(article))}
                  className="group flex cursor-pointer gap-4 rounded-2xl border border-border/50 bg-card p-4 hover:border-orange-400/40 hover:shadow-md transition-all"
                >
                  {article.imageUrl ? (
                    <img src={article.imageUrl} alt={article.title} className="h-16 w-20 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-orange-50 dark:bg-orange-950/30">
                      <HardHat className="h-7 w-7 text-orange-400" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="line-clamp-2 text-sm font-bold text-foreground group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">{article.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{new Date(article.publishedAt).toLocaleDateString("pl-PL")}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="rounded-3xl border border-dashed border-border/60 bg-muted/30 py-16 text-center"
          >
            <HardHat className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
            <p className="text-sm font-bold text-muted-foreground">Brak artykułów powiązanych z tą inwestycją</p>
            <Link to="/inwestycje" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:underline">
              <ChevronLeft className="h-3 w-3" />
              Wróć do inwestycji
            </Link>
          </motion.div>
        )}
      </div>

      <Footer />
    </div>
  );
}
