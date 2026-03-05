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
    <div className="relative w-full h-[450px] flex items-center justify-center perspective-[1000px]">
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
              y: isFront ? -10 : visualIndex * 12 - 10,
              scale: isFront ? 1.02 : 1 - visualIndex * 0.06 + 0.02,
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
            className="absolute w-[85%] h-[360px] rounded-[2rem] overflow-hidden shadow-2xl border-[6px] border-white bg-card cursor-pointer origin-bottom"
            onClick={(e) => {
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
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
            
            {/* Decorative elements for the "card" look */}
            <div className="absolute top-4 right-4 w-10 h-10 border-2 border-white/30 rounded-full flex items-center justify-center backdrop-blur-md bg-black/20">
              <span className="text-white font-black text-lg">{visualIndex + 1}</span>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
              <span className="inline-block px-3 py-1.5 bg-primary text-white text-[10px] font-black rounded-full mb-3 uppercase tracking-widest shadow-lg">
                {article.category}
              </span>
              <h3 className="text-2xl sm:text-3xl font-black leading-tight mb-3 line-clamp-2 drop-shadow-lg">
                {article.title}
              </h3>
              <p className="text-sm text-white/90 line-clamp-2 font-medium drop-shadow-md">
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