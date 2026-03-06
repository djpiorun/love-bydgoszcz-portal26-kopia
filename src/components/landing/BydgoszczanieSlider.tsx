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
    <section className="py-16 bg-rose-50/30 border-y border-rose-100 overflow-hidden relative">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-rose-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[40rem] h-[40rem] bg-pink-200/30 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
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
              className="bg-white rounded-[2.5rem] border border-rose-100 shadow-xl shadow-rose-900/5 overflow-hidden flex flex-col md:flex-row cursor-pointer group p-3 sm:p-4"
              onClick={() => navigate(`/${currentArticle._id}`)}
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
                    <div className="mb-3 transform -rotate-2 origin-left inline-block">
                      <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-rose-500 to-pink-600 text-white px-3 py-1 rounded-lg font-black text-sm tracking-tight shadow-lg">
                        <User className="w-3.5 h-3.5" />
                        <span className="italic">{currentArticle.personName}</span>
                      </span>
                    </div>
                  )}
                  <h3 className="text-2xl font-extrabold text-white leading-tight drop-shadow-md">
                    {currentArticle.title}
                  </h3>
                </div>
              </div>
              
              <div className="p-6 md:p-10 flex flex-col justify-center flex-1 relative hidden md:flex bg-white rounded-3xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-rose-50 rounded-full blur-3xl -mr-32 -mt-32 opacity-50 pointer-events-none" />
                
                {currentArticle.personName && (
                  <div className="mb-6 transform -rotate-2 origin-left inline-block">
                    <span className="inline-flex items-center gap-2 bg-gradient-to-r from-rose-500 to-pink-600 text-white px-5 py-2 rounded-xl font-black text-xl tracking-tight shadow-lg shadow-rose-500/30">
                      <User className="w-5 h-5" />
                      <span className="italic">{currentArticle.personName}</span>
                    </span>
                  </div>
                )}
                <h3 className="text-3xl lg:text-4xl font-extrabold text-slate-900 mb-4 leading-tight group-hover:text-rose-600 transition-colors">
                  {currentArticle.title}
                </h3>
                <p className="text-slate-600 text-lg mb-8 line-clamp-6 leading-relaxed">
                  {currentArticle.excerpt}
                </p>
                
                <button className="mt-auto inline-flex items-center justify-center gap-3 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white px-6 py-3 rounded-2xl font-bold uppercase tracking-wider text-sm transition-all duration-300 group/btn shadow-sm hover:shadow-xl hover:-translate-y-1 w-fit">
                  Poznaj historię <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-2 transition-transform" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
          
          {/* Indicators */}
          {articles.length > 1 && (
            <div className="flex justify-center gap-2 mt-6">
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
    </section>
  );
}
