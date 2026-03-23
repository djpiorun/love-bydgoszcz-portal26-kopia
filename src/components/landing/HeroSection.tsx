import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowRight, Sparkles, BookOpen, Mic, BarChart2, FileText, Lightbulb, Users, Send, DollarSign } from "lucide-react";

const articleTypeBadgeMap: Record<string, { label: string; icon: any; className: string }> = {
  quiz: { label: "QUIZ", icon: BookOpen, className: "bg-fuchsia-500/90 text-white" },
  interview: { label: "WYWIAD", icon: Mic, className: "bg-purple-500/90 text-white" },
  analysis: { label: "ANALIZA", icon: BarChart2, className: "bg-indigo-500/90 text-white" },
  report: { label: "REPORTAZ", icon: FileText, className: "bg-amber-500/90 text-white" },
  opinion: { label: "OPINIA", icon: Lightbulb, className: "bg-cyan-500/90 text-white" },
  dialog: { label: "DIALOG", icon: Users, className: "bg-violet-500/90 text-white" },
  press_release: { label: "KOMUNIKAT", icon: Send, className: "bg-blue-500/90 text-white" },
  sponsored: { label: "SPONSOROWANY", icon: DollarSign, className: "bg-rose-500/90 text-white" },
};

const categoryLabels: Record<string, string> = {
  miasto: "Miasto",
  rozrywka: "Rozrywka",
  kultura: "Kultura",
  biznes: "Biznes",
  gastronomia: "Gastronomia",
  bydgoszczanie: "Bydgoszczanie",
  medyczna: "Medyczna",
};

function HeroCardStack() {
  const latestArticles = useQuery(api.articles.getLatest, { limit: 5 });
  const [order, setOrder] = useState<number[]>([]);

  useEffect(() => {
    if (latestArticles && order.length === 0) {
      setOrder(latestArticles.map((_, i) => i));
    }
  }, [latestArticles, order.length]);

  useEffect(() => {
    if (order.length === 0) return;
    const interval = setInterval(() => {
      setOrder((prev) => {
        const newOrder = [...prev];
        const first = newOrder.shift();
        if (first !== undefined) newOrder.push(first);
        return newOrder;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [order.length]);

  if (!latestArticles) {
    return <div className="h-[350px] w-full animate-pulse rounded-[1.5rem] bg-muted" />;
  }

  return (
    <div className="relative flex h-[520px] w-full items-center justify-center perspective-[1000px]">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-[40%] h-[280px] w-full">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center_top,rgba(49,46,129,0.32),rgba(168,85,247,0.22)_28%,rgba(147,51,234,0.12)_45%,rgba(126,34,206,0.06)_60%,rgba(255,255,255,0)_75%)] blur-[80px]" />
      </div>

      <div className="pointer-events-none absolute right-8 top-10 h-16 w-16 rounded-full bg-violet-400/12 blur-3xl" />
      <div className="pointer-events-none absolute bottom-16 left-10 h-20 w-20 rounded-full bg-fuchsia-400/10 blur-3xl" />

      {order.map((articleIndex, visualIndex) => {
        const article = latestArticles[articleIndex];
        if (!article) return null;

        const isFront = visualIndex === 0;
        const rotateZ = isFront ? 0 : visualIndex % 2 === 0 ? visualIndex * 3 : -visualIndex * 3;
        const xOffset = isFront ? 0 : visualIndex % 2 === 0 ? visualIndex * 15 : -visualIndex * 15;

        return (
          <motion.div
            key={article._id}
            layout
            initial={false}
            animate={{
              scale: isFront ? 1 : 1 - visualIndex * 0.06,
              y: isFront ? 0 : visualIndex * 12,
              x: xOffset,
              rotateZ,
              zIndex: order.length - visualIndex,
              opacity: visualIndex < 4 ? 1 : 0,
            }}
            whileHover={{
              y: isFront ? -8 : visualIndex * 12 - 8,
              scale: isFront ? 1.01 : 1 - visualIndex * 0.06 + 0.01,
            }}
            drag={isFront ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, { offset, velocity }) => {
              const swipe = Math.abs(offset.x) * velocity.x;
              if (swipe < -10000 || offset.x < -100) {
                setOrder((prev) => {
                  const newOrder = [...prev];
                  const first = newOrder.shift();
                  if (first !== undefined) newOrder.push(first);
                  return newOrder;
                });
              } else if (swipe > 10000 || offset.x > 100) {
                setOrder((prev) => {
                  const newOrder = [...prev];
                  const last = newOrder.pop();
                  if (last !== undefined) newOrder.unshift(last);
                  return newOrder;
                });
              }
            }}
            transition={{ duration: 0.6, type: "spring", bounce: 0.3 }}
            className="absolute h-[360px] w-[85%] origin-bottom cursor-pointer overflow-hidden rounded-[2rem] bg-card shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)]"
            onClick={() => {
              if (isFront) {
                window.location.href = `/${(article as any).slug || article._id}`;
                return;
              }
              setOrder((prev) => {
                const newOrder = [...prev];
                const clickedIdx = newOrder.indexOf(articleIndex);
                const moved = newOrder.splice(0, clickedIdx);
                return [...newOrder, ...moved];
              });
            }}
          >
            {article.imageUrl && (
              <img src={article.imageUrl} alt={article.title} className="h-full w-full object-cover" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

            <div className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/30 backdrop-blur-md">
              <span className="text-sm font-bold text-white/90">{visualIndex + 1}</span>
            </div>

            <div className="absolute right-0 bottom-0 left-0 p-8 text-white">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="inline-block rounded-full bg-primary/90 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white backdrop-blur-sm">
                  {categoryLabels[article.category] || article.category}
                </span>
                {article.articleType && article.articleType !== "news" && articleTypeBadgeMap[article.articleType] ? (
                  <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest shadow-lg ${articleTypeBadgeMap[article.articleType].className}`}>
                    {(() => {
                      const Icon = articleTypeBadgeMap[article.articleType].icon;
                      return <Icon className="h-3 w-3" />;
                    })()}
                    {articleTypeBadgeMap[article.articleType].label}
                  </span>
                ) : null}
              </div>
              <h3 className="mb-2 line-clamp-2 text-2xl font-bold leading-tight sm:text-3xl">{article.title}</h3>
              <p className="line-clamp-2 text-sm font-medium text-white/80">{article.excerpt}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

export default function HeroSection() {
  return (
    <section className="relative flex min-h-[46vh] items-start overflow-hidden bg-transparent pt-0">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[320px] bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.12),transparent_42%),radial-gradient(circle_at_80%_18%,rgba(251,191,36,0.12),transparent_30%),linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,250,252,0.62)_55%,rgba(255,255,255,0))]" />
      <div className="pointer-events-none absolute left-[8%] top-6 h-24 w-24 rounded-full bg-sky-200/30 blur-3xl" />
      <div className="pointer-events-none absolute right-[12%] top-10 h-20 w-20 rounded-full bg-amber-200/30 blur-3xl" />
      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-start gap-4 px-4 pt-2 sm:px-6 sm:pt-3 lg:grid-cols-2 lg:gap-8 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-white/88 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-foreground shadow-sm backdrop-blur"
          >
            <Sparkles className="h-3 w-3 text-primary" />
            Od 10 lat z Wami
          </motion.div>

          <h1 className="mb-4 text-5xl font-black leading-[1.1] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            Odkryj <br />
            <span className="gradient-text">Bydgoszcz</span> <br />
            na nowo.
          </h1>

          <p className="mb-8 max-w-lg text-base font-medium leading-relaxed text-muted-foreground sm:text-lg">
            Twój lifestylowy przewodnik po mieście. Najlepsze miejsca, inspirujące wydarzenia i kultura w jednym, eleganckim miejscu.
          </p>

          <div className="flex flex-wrap gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => document.getElementById("aktualnosci")?.scrollIntoView({ behavior: "smooth" })}
              className="flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-bold text-background shadow-xl shadow-black/10 transition-all hover:shadow-2xl hover:shadow-black/20"
            >
              Czytaj magazyn <ArrowRight className="h-4 w-4" />
            </motion.button>
          </div>
        </motion.div>

        <div className="relative hidden lg:block">
          <HeroCardStack />
        </div>
      </div>
    </section>
  );
}
