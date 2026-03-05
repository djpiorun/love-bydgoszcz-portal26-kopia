import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowRight, Calendar, Sparkles } from "lucide-react";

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
    <div className="relative w-full h-[400px] flex items-center justify-center">
      {order.map((articleIndex, visualIndex) => {
        const article = latestArticles[articleIndex];
        if (!article) return null;
        
        const isFront = visualIndex === 0;
        
        return (
          <motion.div
            key={article._id}
            layout
            initial={false}
            animate={{
              scale: 1 - visualIndex * 0.05,
              y: visualIndex * 20,
              zIndex: order.length - visualIndex,
              opacity: visualIndex < 3 ? 1 - visualIndex * 0.2 : 0,
            }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="absolute w-4/5 h-[320px] rounded-[1.5rem] overflow-hidden shadow-2xl border-4 border-background bg-card cursor-pointer"
            onClick={() => {
              if (isFront) {
                window.location.href = `/artykul/${article._id}`;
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
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <span className="inline-block px-2.5 py-1 bg-primary text-white text-[10px] font-bold rounded-full mb-2 uppercase tracking-wider">
                {article.category}
              </span>
              <h3 className="text-xl sm:text-2xl font-black leading-tight mb-2 line-clamp-2">
                {article.title}
              </h3>
              <p className="text-xs sm:text-sm text-white/80 line-clamp-2">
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
    <section className="relative min-h-[70vh] flex items-center pt-16 overflow-hidden bg-background">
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

        <div className="relative hidden lg:block">
          <HeroCardStack />
        </div>
      </div>
    </section>
  );
}
