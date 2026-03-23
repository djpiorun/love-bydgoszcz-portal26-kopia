import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion, AnimatePresence } from "framer-motion";
import { Users, ArrowRight, ChevronLeft, ChevronRight, User } from "lucide-react";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";

export default function BydgoszczanieSlider() {
  const articles = useQuery(api.articles.list, { category: "bydgoszczanie" as any, limit: 10 });
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto slide
  useEffect(() => {
    if (!articles || articles.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % articles.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [articles]);

  if (!articles || articles.length === 0) return null;

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % articles.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + articles.length) % articles.length);
  };

  const currentArticle = articles[currentIndex];

  return (
    <section className="relative py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="relative overflow-hidden rounded-[2.75rem] border border-rose-100/80 bg-[linear-gradient(135deg,rgba(255,241,242,0.96),rgba(255,255,255,0.98)_48%,rgba(255,247,250,0.94))] px-5 py-7 shadow-[0_24px_80px_rgba(190,24,93,0.08)] sm:px-7 sm:py-9">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-rose-300/70 to-transparent" />
            <div className="absolute -left-10 top-10 h-48 w-48 rounded-full bg-rose-200/45 blur-3xl" />
            <div className="absolute right-8 top-8 h-32 w-32 rounded-full border border-white/70 bg-white/40" />
            <div className="absolute bottom-6 right-12 h-56 w-56 rounded-full bg-pink-200/35 blur-3xl" />
            <div className="absolute inset-y-8 right-[24%] w-px bg-gradient-to-b from-transparent via-rose-200/60 to-transparent" />
          </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center text-white shadow-lg shadow-rose-500/20 transform -rotate-3">
              <Users className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">Bydgoszczanie</h2>
              <p className="text-slate-500 font-medium mt-1 text-lg">Poznaj niezwykłych ludzi z naszego miasta</p>
            </div>
          </div>
          
          {articles.length > 1 && (
            <div className="flex gap-2">
              <button onClick={prevSlide} className="w-12 h-12 rounded-full bg-white border border-rose-100 flex items-center justify-center text-rose-600 hover:bg-rose-50 hover:scale-105 transition-all shadow-sm">
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button onClick={nextSlide} className="w-12 h-12 rounded-full bg-white border border-rose-100 flex items-center justify-center text-rose-600 hover:bg-rose-50 hover:scale-105 transition-all shadow-sm">
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          )}
        </div>

        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="bg-white/92 backdrop-blur rounded-[2.5rem] border border-white/90 shadow-[0_18px_60px_rgba(15,23,42,0.08)] overflow-hidden flex flex-col md:flex-row cursor-pointer group p-3 sm:p-4"
              onClick={() => navigate(`/${(currentArticle as any).slug || currentArticle._id}`)}
            >
              <div className="md:w-2/5 relative h-72 md:h-auto overflow-hidden shrink-0 rounded-3xl">
                {currentArticle.imageUrl ? (
                  <img src={currentArticle.imageUrl} alt={currentArticle.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                ) : (
                  <div className="w-full h-full bg-rose-100" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent md:hidden" />
                
                {/* Mobile overlay text */}
                <div className="absolute bottom-0 left-0 right-0 p-6 md:hidden">
                  {currentArticle.personName && (
                    <div className="mb-3 inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-black/35 px-3 py-2 backdrop-blur-md">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white">
                        <User className="w-4 h-4" />
                      </span>
                      <span className="text-sm font-black tracking-wide text-white">
                        {currentArticle.personName}
                      </span>
                    </div>
                  )}
                  <h3 className="text-2xl font-extrabold text-white leading-tight drop-shadow-md">
                    {currentArticle.title}
                  </h3>
                </div>
              </div>
              
              <div className="p-6 md:p-10 flex flex-col justify-center flex-1 relative hidden md:flex bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(255,247,250,0.94))] rounded-3xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-rose-50 rounded-full blur-3xl -mr-32 -mt-32 opacity-60 pointer-events-none" />
                
                {currentArticle.personName && (
                  <div className="mb-6">
                    <div className="inline-flex items-center gap-3 rounded-[1.25rem] border border-rose-200 bg-white px-4 py-3 shadow-sm">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                        <User className="w-5 h-5" />
                      </span>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase tracking-[0.24em] text-rose-500">Bydgoszczanie</span>
                        <span className="text-lg font-black text-slate-900">{currentArticle.personName}</span>
                      </div>
                    </div>
                  </div>
                )}
                <h3 className="text-3xl lg:text-4xl font-extrabold text-slate-900 mb-4 leading-tight group-hover:text-rose-600 transition-colors">
                  {currentArticle.title}
                </h3>
                <p className="text-slate-600 text-lg mb-8 line-clamp-[8] leading-relaxed">
                  {currentArticle.excerpt}
                </p>
                
                <div className="mt-auto flex justify-end pt-4">
                  <button className="inline-flex items-center justify-center gap-3 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white px-6 py-3 rounded-2xl font-bold uppercase tracking-wider text-sm transition-all duration-300 group/btn shadow-sm hover:shadow-xl hover:-translate-y-1">
                    Poznaj historię <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-2 transition-transform" />
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
          
          {/* Indicators */}
        {articles.length > 1 && (
            <div className="flex justify-center gap-2 mt-7">
              {articles.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-8 bg-rose-500' : 'w-2 bg-rose-200 hover:bg-rose-300'}`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>
        </div>
      </div>
    </section>
  );
}