import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowRight, Calendar, Sparkles, BookOpen, Mic, BarChart2, FileText, Lightbulb, Users, Send, DollarSign, Heart } from "lucide-react";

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
    return <div className="w-full h-[350px] bg-muted animate-pulse rounded-[1.5rem]"></div>;
  }

  return (
    <div className="relative w-full h-[520px] flex items-center justify-center perspective-[1000px]">
      {/* Gradient dolny - rozszerzony, nachodzi na sekcję poniżej */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-[40%] h-[280px] w-full">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center_top,rgba(49,46,129,0.32),rgba(168,85,247,0.22)_28%,rgba(147,51,234,0.12)_45%,rgba(126,34,206,0.06)_60%,rgba(255,255,255,0)_75%)] blur-[80px]" />
      </div>

      <div className="pointer-events-none absolute right-8 top-10 h-16 w-16 rounded-full bg-violet-400/12 blur-3xl" />
      <div className="pointer-events-none absolute bottom-16 left-10 h-20 w-20 rounded-full bg-fuchsia-400/10 blur-3xl" />
      {order.map((articleIndex, visualIndex) => {
        const article = latestArticles[articleIndex];
        if (!article) return null;
        
        const isFront = visualIndex === 0;
        
        // Calculate fan effect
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
              rotateZ: rotateZ,
              zIndex: order.length - visualIndex,
              opacity: visualIndex < 4 ? 1 : 0,
            }}
            whileHover={{
              y: isFront ? -8 : visualIndex * 12 - 8,
              scale: isFront ? 1.01 : 1 - visualIndex * 0.06 + 0.01,
            }}
            drag={isFront ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(e, { offset, velocity }) => {
              const swipe = Math.abs(offset.x) * velocity.x;
              if (swipe < -10000 || offset.x < -100) {
                // Swipe left - next card
                setOrder((prev) => {
                  const newOrder = [...prev];
                  const first = newOrder.shift();
                  if (first !== undefined) newOrder.push(first);
                  return newOrder;
                });
              } else if (swipe > 10000 || offset.x > 100) {
                // Swipe right - previous card
                setOrder((prev) => {
                  const newOrder = [...prev];
                  const last = newOrder.pop();
                  if (last !== undefined) newOrder.unshift(last);
                  return newOrder;
                });
              }
            }}
            transition={{ duration: 0.6, type: "spring", bounce: 0.3 }}
            className="absolute w-[85%] h-[360px] rounded-[2rem] overflow-hidden shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)] bg-card cursor-pointer origin-bottom"
            onClick={(e) => {
              if (isFront) {
                window.location.href = `/${(article as any).slug || article._id}`;
              } else {
                setOrder((prev) => {
                  const newOrder = [...prev];
                  const clickedIdx = newOrder.indexOf(articleIndex);
                  const moved = newOrder.splice(0, clickedIdx);
                  return [...newOrder, ...moved];
                });
              }
            }}
          >
            {article.imageUrl && (
              <img
                src={article.imageUrl}
                alt={article.title}
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
            
            {/* Decorative elements for the "card" look */}
            <div className="absolute top-4 right-4 w-10 h-10 border border-white/20 rounded-full flex items-center justify-center backdrop-blur-md bg-black/30">
              <span className="text-white/90 font-bold text-sm">{visualIndex + 1}</span>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="inline-block px-3 py-1 bg-primary/90 backdrop-blur-sm text-white text-[10px] font-bold rounded-full uppercase tracking-widest">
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
              <h3 className="text-2xl sm:text-3xl font-bold leading-tight mb-2 line-clamp-2">
                {article.title}
              </h3>
              <p className="text-sm text-white/80 line-clamp-2 font-medium">
                {article.excerpt}
              </p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

export default function HeroSection() {
  return (
    <section className="relative flex min-h-[68vh] items-center bg-transparent pt-6 sm:pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative z-10">
        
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
            className="inline-flex items-center gap-2 bg-muted text-foreground text-[10px] font-bold px-3 py-1.5 rounded-full mb-5 border border-border uppercase tracking-wider"
          >
            <Sparkles className="w-3 h-3 text-primary" />
            Od 10 lat z Wami
          </motion.div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-foreground leading-[1.1] mb-4 tracking-tight">
            Odkryj <br />
            <span className="gradient-text">Bydgoszcz</span> <br />
            na nowo.
          </h1>
          
          <p className="text-base sm:text-lg text-muted-foreground mb-8 leading-relaxed max-w-lg font-medium">
            Twój lifestylowy przewodnik po mieście. Najlepsze miejsca, inspirujące wydarzenia i kultura w jednym, eleganckim miejscu.
          </p>

          <div className="flex flex-wrap gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => document.getElementById("aktualnosci")?.scrollIntoView({ behavior: "smooth" })}
              className="bg-foreground text-background font-bold px-6 py-3 rounded-full transition-all flex items-center gap-2 shadow-xl shadow-black/10 hover:shadow-2xl hover:shadow-black/20 text-sm"
            >
              Czytaj magazyn <ArrowRight className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => window.location.href = "/nekrolog"}
              className="bg-background text-foreground font-bold px-6 py-3 rounded-full transition-all border border-border hover:border-primary hover:bg-muted/70 flex items-center gap-3 text-sm shadow-sm"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                <Heart className="w-4 h-4" />
              </span>
              <span className="flex flex-col items-start leading-none">
                <span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Strefa Pamięci</span>
                <span>Nekrologi i pożegnania</span>
              </span>
            </motion.button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="mt-6 flex flex-wrap gap-2"
          >
            <span className="rounded-full border border-border bg-background/80 px-4 py-2 text-[11px] font-black uppercase tracking-[0.2em] text-foreground shadow-sm backdrop-blur-sm">
              Aktualizacje na zywo
            </span>
            <span className="rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-[11px] font-black uppercase tracking-[0.2em] text-sky-700 shadow-sm">
              Wydarzenia i kultura
            </span>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-[11px] font-black uppercase tracking-[0.2em] text-amber-700 shadow-sm">
              Miasto bez przeladowan
            </span>
          </motion.div>
        </motion.div>

        <div className="relative hidden lg:block">
          <HeroCardStack />
        </div>
      </div>
    </section>
  );
}