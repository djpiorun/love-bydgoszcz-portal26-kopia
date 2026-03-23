import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion, AnimatePresence } from "framer-motion";
import { Users, ArrowRight, ChevronLeft, ChevronRight, UserRound } from "lucide-react";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";

export default function BydgoszczanieSlider() {
  const articles = useQuery(api.articles.list, { category: "bydgoszczanie" as any, limit: 10 });
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);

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
    <section className="relative py-6">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.75rem] border border-rose-100/80 bg-[linear-gradient(135deg,rgba(255,241,242,0.96),rgba(255,255,255,0.98)_48%,rgba(255,247,250,0.94))] px-5 py-5 shadow-[0_24px_80px_rgba(190,24,93,0.08)] sm:px-7 sm:py-6">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-rose-300/70 to-transparent" />
            <div className="absolute -left-10 top-10 h-48 w-48 rounded-full bg-rose-200/45 blur-3xl" />
            <div className="absolute bottom-6 right-12 h-56 w-56 rounded-full bg-pink-200/35 blur-3xl" />
          </div>

          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div className="flex items-start gap-4">
              <div className="mt-0.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/20">
                <Users className="h-7 w-7" />
              </div>
              <div>
                <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Bydgoszczanie</h2>
                <p className="mt-0.5 text-lg font-medium text-slate-500">Poznaj niezwykłych ludzi z naszego miasta</p>
              </div>
            </div>

            {articles.length > 1 && (
              <div className="flex gap-2 sm:pt-1">
                <button onClick={prevSlide} className="flex h-12 w-12 items-center justify-center rounded-full border border-rose-100 bg-white text-rose-600 shadow-sm transition-all hover:scale-105 hover:bg-rose-50">
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button onClick={nextSlide} className="flex h-12 w-12 items-center justify-center rounded-full border border-rose-100 bg-white text-rose-600 shadow-sm transition-all hover:scale-105 hover:bg-rose-50">
                  <ChevronRight className="h-6 w-6" />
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
                className="group flex cursor-pointer flex-col overflow-hidden rounded-[2.5rem] border border-white/90 bg-white/92 p-3 shadow-[0_18px_60px_rgba(15,23,42,0.08)] backdrop-blur md:flex-row sm:p-4"
                onClick={() => navigate(`/${(currentArticle as any).slug || currentArticle._id}`)}
              >
                <div className="relative h-72 shrink-0 overflow-hidden rounded-3xl md:h-auto md:w-2/5">
                  {currentArticle.imageUrl ? (
                    <img
                      src={currentArticle.imageUrl}
                      alt={currentArticle.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full bg-rose-100" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent md:hidden" />

                  <div className="absolute right-0 bottom-0 left-0 p-6 md:hidden">
                    {currentArticle.personName && (
                      <div className="mb-3 inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/15 px-3 py-2 backdrop-blur-md">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white">
                          <UserRound className="h-4 w-4" />
                        </span>
                        <span className="text-sm font-black tracking-wide text-white">{currentArticle.personName}</span>
                      </div>
                    )}
                    <h3 className="text-2xl font-extrabold leading-tight text-white drop-shadow-md">{currentArticle.title}</h3>
                  </div>
                </div>

                <div className="relative hidden flex-1 flex-col justify-center rounded-3xl bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(255,247,250,0.94))] p-6 md:flex md:p-10">
                  <div className="pointer-events-none absolute top-0 right-0 h-64 w-64 rounded-full bg-rose-50 opacity-60 blur-3xl -mr-32 -mt-32" />

                  {currentArticle.personName && (
                    <div className="mb-6">
                      <div className="inline-flex items-center gap-3 rounded-[1.5rem] border border-rose-200/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(255,241,242,0.92))] px-4 py-3 shadow-[0_16px_32px_rgba(190,24,93,0.08)]">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                          <UserRound className="h-5 w-5" />
                        </span>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black uppercase tracking-[0.24em] text-rose-500">Dzisiejszy bohater</span>
                          <span className="text-lg font-black text-slate-900">{currentArticle.personName}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <h3 className="mb-4 text-3xl font-extrabold leading-tight text-slate-900 transition-colors group-hover:text-rose-600 lg:text-4xl">
                    {currentArticle.title}
                  </h3>
                  <p className="mb-8 line-clamp-[8] text-lg leading-relaxed text-slate-600">{currentArticle.excerpt}</p>

                  <div className="mt-auto flex justify-end pt-4">
                    <button className="group/btn inline-flex items-center justify-center gap-3 rounded-2xl bg-rose-50 px-6 py-3 text-sm font-bold uppercase tracking-wider text-rose-600 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:bg-rose-600 hover:text-white hover:shadow-xl">
                      Poznaj historię
                      <ArrowRight className="h-5 w-5 transition-transform group-hover/btn:translate-x-2" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {articles.length > 1 && (
              <div className="mt-7 flex justify-center gap-2">
                {articles.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${idx === currentIndex ? "w-8 bg-rose-500" : "w-2 bg-rose-200 hover:bg-rose-300"}`}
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
