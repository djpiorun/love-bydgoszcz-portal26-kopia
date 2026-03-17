import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowRight, Calendar, Sparkles, BookOpen, Mic, BarChart2, FileText, Lightbulb, Users, Send, DollarSign } from "lucide-react";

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
    <div className="relative w-full h-[500px] perspective-[1200px]">
      <div className="absolute inset-0 overflow-hidden rounded-[2.75rem] border border-fuchsia-200/70 bg-[linear-gradient(145deg,rgba(253,242,248,0.95),rgba(255,255,255,0.98)_44%,rgba(245,243,255,0.96))] shadow-[0_30px_90px_rgba(168,85,247,0.14)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(217,70,239,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.10),transparent_32%)]" />
        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-fuchsia-300/80 to-transparent" />
        <div className="absolute left-6 top-6 h-28 w-28 rounded-[2rem] border border-white/70 bg-white/45 shadow-sm" />
        <div className="absolute right-8 top-10 h-44 w-44 rounded-full bg-fuchsia-200/40 blur-3xl" />
        <div className="absolute bottom-8 left-8 h-36 w-36 rounded-full bg-sky-200/35 blur-3xl" />
        <div className="absolute inset-[18px] rounded-[2.2rem] border border-white/70" />
        <div className="absolute inset-x-12 bottom-6 h-20 rounded-full bg-fuchsia-900/12 blur-3xl" />
      </div>

      <div className="absolute left-6 right-6 top-6 z-10 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-fuchsia-500">Aktualnie czytane</p>
          <p className="mt-2 text-sm font-semibold text-slate-600">Przesuwaj karty lub kliknij, aby otworzyć materiał.</p>
        </div>
        <div className="rounded-full border border-white/80 bg-white/70 px-4 py-2 text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 shadow-sm">
          {latestArticles.length} kart
        </div>
      </div>

      <div className="relative z-20 flex h-full items-center justify-center">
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
            className="absolute h-[360px] w-[82%] origin-bottom cursor-pointer overflow-hidden rounded-[2rem] border border-white/70 bg-card shadow-[0_24px_60px_-18px_rgba(15,23,42,0.48)]"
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
    </div>
  );
}

export default function HeroSection() {
  return (
    <section className="relative min-h-[70vh] overflow-hidden bg-[linear-gradient(180deg,#fff8fc_0%,#ffffff_45%,#faf7ff_100%)] pt-16">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-8%] top-20 h-72 w-72 rounded-full bg-fuchsia-200/35 blur-3xl" />
        <div className="absolute right-[-6%] top-24 h-80 w-80 rounded-full bg-sky-200/30 blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-fuchsia-300/70 to-transparent" />
      </div>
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
            className="inline-flex items-center gap-2 bg-muted text-foreground text-[10px] font-bold px-3 py-1.5 rounded-full mb-6 border border-border uppercase tracking-wider"
          >
            <Sparkles className="w-3 h-3 text-primary" />
            Nowy wymiar miasta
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
              onClick={() => document.getElementById("wydarzenia")?.scrollIntoView({ behavior: "smooth" })}
              className="bg-background text-foreground font-bold px-6 py-3 rounded-full transition-all border-2 border-border hover:border-foreground flex items-center gap-2 text-sm"
            >
              <Calendar className="w-4 h-4" />
              Wydarzenia
            </motion.button>
          </div>
        </motion.div>

        <div className="relative hidden lg:block lg:pl-6">
          <HeroCardStack />
        </div>
      </div>
    </section>
  );
}
