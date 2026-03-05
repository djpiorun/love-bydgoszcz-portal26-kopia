import { useState, useEffect, useRef } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Heart, MessageCircle, Share2, ArrowLeft, MoreVertical, ChevronUp, ChevronDown, Eye, X } from "lucide-react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import Comments from "@/components/Comments";

export default function ReelsPage() {
  const articles = useQuery(api.articles.getReels, { limit: 20 });
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [expandedText, setExpandedText] = useState<Record<string, boolean>>({});
  const [showComments, setShowComments] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const index = Math.round(container.scrollTop / container.clientHeight);
      if (index !== activeIndex && index >= 0 && index < (articles?.length || 0)) {
        setActiveIndex(index);
      }
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, [activeIndex, articles]);

  // Auto-advance every 8 seconds
  useEffect(() => {
    if (!articles || articles.length === 0) return;
    
    const timer = setInterval(() => {
      if (containerRef.current) {
        const nextIndex = (activeIndex + 1) % articles.length;
        const child = containerRef.current.children[nextIndex] as HTMLElement;
        if (child) {
          containerRef.current.scrollTo({
            top: child.offsetTop,
            behavior: "smooth"
          });
        }
      }
    }, 8000);

    return () => clearInterval(timer);
  }, [activeIndex, articles]);

  const toggleLike = (id: string) => {
    setLiked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleExpand = (id: string) => {
    setExpandedText(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const scrollNext = () => {
    if (containerRef.current && articles) {
      const nextIndex = Math.min(activeIndex + 1, articles.length - 1);
      const child = containerRef.current.children[nextIndex] as HTMLElement;
      if (child) {
        containerRef.current.scrollTo({ top: child.offsetTop, behavior: "smooth" });
      }
    }
  };

  const scrollPrev = () => {
    if (containerRef.current && articles) {
      const prevIndex = Math.max(activeIndex - 1, 0);
      const child = containerRef.current.children[prevIndex] as HTMLElement;
      if (child) {
        containerRef.current.scrollTo({ top: child.offsetTop, behavior: "smooth" });
      }
    }
  };

  if (articles === undefined) {
    return (
      <div className="fixed inset-0 w-full bg-black flex items-center justify-center z-50">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 w-full bg-slate-50 overflow-hidden z-50 flex justify-center">
      {/* Desktop Background Visualizations */}
      <div className="hidden md:block absolute inset-0 overflow-hidden pointer-events-none bg-gradient-to-br from-indigo-50 via-white to-pink-50">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-purple-400/20 blur-3xl mix-blend-multiply animate-blob" />
        <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-pink-400/20 blur-3xl mix-blend-multiply animate-blob animation-delay-2000" />
        <div className="absolute bottom-[-20%] left-[20%] w-[60%] h-[60%] rounded-full bg-blue-400/20 blur-3xl mix-blend-multiply animate-blob animation-delay-4000" />
        
        {/* Decorative Elements */}
        <div className="absolute left-[10%] top-[20%] flex items-center gap-4 animate-bounce-slow">
          <div className="bg-white/80 backdrop-blur-sm px-6 py-3 rounded-2xl shadow-xl border border-white/50">
            <p className="text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Warto być na bieżąco!
            </p>
          </div>
          <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-500 rotate-12">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </div>

        <div className="absolute right-[10%] top-[40%] flex items-center gap-4 animate-bounce-slow animation-delay-2000">
          <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-pink-500 rotate-[160deg]">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
          <div className="bg-white/80 backdrop-blur-sm px-6 py-3 rounded-2xl shadow-xl border border-white/50">
            <span className="inline-block px-4 py-1.5 rounded-full bg-gradient-to-r from-orange-400 to-pink-500 text-white font-bold text-sm shadow-md">
              Kategorie
            </span>
          </div>
        </div>

        <div className="absolute left-[15%] bottom-[20%] flex flex-col items-center gap-4 animate-bounce-slow animation-delay-4000">
          <div className="bg-white/80 backdrop-blur-sm px-6 py-3 rounded-2xl shadow-xl border border-white/50">
            <p className="text-md font-bold text-slate-700">
              Przejdź w dół, zobacz więcej
            </p>
          </div>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500 rotate-90">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </div>
      </div>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(-5%); }
          50% { transform: translateY(5%); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 4s ease-in-out infinite;
        }
      `}</style>

      {/* Desktop Navigation Arrows */}
      <div className="hidden md:flex absolute left-1/2 -translate-x-[320px] top-1/2 -translate-y-1/2 flex-col gap-4 z-40">
        <button 
          onClick={scrollPrev}
          disabled={activeIndex === 0}
          className="w-14 h-14 rounded-full bg-white shadow-xl flex items-center justify-center text-purple-600 hover:bg-purple-50 hover:scale-110 transition-all disabled:opacity-50 disabled:hover:scale-100 disabled:hover:bg-white"
        >
          <ChevronUp className="w-8 h-8" />
        </button>
        <button 
          onClick={scrollNext}
          disabled={activeIndex === (articles?.length || 1) - 1}
          className="w-14 h-14 rounded-full bg-white shadow-xl flex items-center justify-center text-pink-600 hover:bg-pink-50 hover:scale-110 transition-all disabled:opacity-50 disabled:hover:scale-100 disabled:hover:bg-white"
        >
          <ChevronDown className="w-8 h-8" />
        </button>
      </div>

      {/* Main Mobile/Desktop Container */}
      <div className="w-full max-w-md h-full relative bg-black shadow-2xl z-10 overflow-hidden sm:rounded-none md:rounded-2xl md:h-[90vh] md:my-auto md:border-4 md:border-white/20">
        
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-50 p-4 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent">
          <button 
            onClick={() => navigate(-1)}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-black/20 backdrop-blur-md text-white hover:bg-black/40 transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-white font-bold text-lg tracking-wider drop-shadow-md">Rolki</h1>
          <div className="w-10" /> {/* Spacer */}
        </div>

        {/* Reels Container */}
        <div 
          ref={containerRef}
          className="h-full w-full overflow-y-scroll snap-y snap-mandatory hide-scrollbar"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {articles.map((article, index) => (
            <div 
              key={article._id} 
              className="h-full w-full snap-start relative flex justify-center bg-zinc-900 shrink-0"
            >
              {/* Background Image */}
              <div className="absolute inset-0">
                {article.imageUrl ? (
                  <img 
                    src={article.imageUrl} 
                    alt={article.title}
                    className="w-full h-full object-cover opacity-80"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/40 to-purple-900/40" />
                )}
                <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/90" />
              </div>

              {/* Progress Bar */}
              {index === activeIndex && (
                <div className="absolute top-0 left-0 right-0 h-1 bg-white/20 z-50">
                  <motion.div 
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 8, ease: "linear" }}
                    className="h-full bg-white"
                  />
                </div>
              )}

              {/* Content Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-4 pb-8 flex items-end justify-between z-10 bg-gradient-to-t from-black via-black/60 to-transparent pt-32">
                <div className="flex-1 pr-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm border-2 border-white/20 shadow-lg">
                      {article.author.charAt(0)}
                    </div>
                    <span className="text-white font-bold text-sm drop-shadow-md">{article.author}</span>
                    <button className="text-white/90 text-xs font-semibold border border-white/40 rounded-full px-2 py-0.5 hover:bg-white/20 transition-colors">
                      Obserwuj
                    </button>
                  </div>
                  
                  <h2 className="text-white font-bold text-lg mb-1 leading-tight drop-shadow-lg">
                    {article.title}
                  </h2>
                  
                  <div className="mb-4">
                    <p className={`text-white/90 text-sm drop-shadow-md transition-all duration-300 ${expandedText[article._id] ? '' : 'line-clamp-2'}`}>
                      {article.excerpt}
                    </p>
                    <button 
                      onClick={() => toggleExpand(article._id)}
                      className="text-white/60 text-xs font-semibold mt-1 hover:text-white transition-colors"
                    >
                      {expandedText[article._id] ? 'Zwiń' : 'Czytaj więcej'}
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => navigate(`/artykul/${article._id}`)}
                      className="bg-white/20 hover:bg-white/30 backdrop-blur-md text-white px-5 py-2 rounded-full text-sm font-semibold transition-colors shadow-lg border border-white/10"
                    >
                      Pełny artykuł
                    </button>
                    <div className="flex items-center gap-1.5 text-white/70 text-xs font-medium bg-black/30 px-3 py-1.5 rounded-full backdrop-blur-sm">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{Math.floor(Math.random() * 5000) + 1000}</span>
                    </div>
                  </div>
                </div>

                {/* Right Actions Sidebar */}
                <div className="flex flex-col items-center gap-5 pb-2">
                  <button 
                    onClick={() => toggleLike(article._id)}
                    className="flex flex-col items-center gap-1 group"
                  >
                    <div className="p-1 flex items-center justify-center group-active:scale-90 transition-transform drop-shadow-lg">
                      <Heart className={`w-6 h-6 transition-colors ${liked[article._id] ? 'fill-red-500 text-red-500' : 'text-white group-hover:text-red-400'}`} />
                    </div>
                    <span className="text-white text-xs font-bold drop-shadow-md">{liked[article._id] ? '1,235' : '1,234'}</span>
                  </button>

                  <button 
                    onClick={() => setShowComments(article._id)}
                    className="flex flex-col items-center gap-1 group"
                  >
                    <div className="p-1 flex items-center justify-center group-active:scale-90 transition-transform drop-shadow-lg">
                      <MessageCircle className="w-6 h-6 text-white group-hover:text-blue-400 transition-colors" />
                    </div>
                    <span className="text-white text-xs font-bold drop-shadow-md">45</span>
                  </button>

                  <button 
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({
                          title: article.title,
                          text: article.excerpt,
                          url: `${window.location.origin}/artykul/${article._id}`,
                        }).catch(console.error);
                      }
                    }}
                    className="flex flex-col items-center gap-1 group"
                  >
                    <div className="p-1 flex items-center justify-center group-active:scale-90 transition-transform drop-shadow-lg">
                      <Share2 className="w-6 h-6 text-white group-hover:text-green-400 transition-colors" />
                    </div>
                    <span className="text-white text-xs font-bold drop-shadow-md">Udostępnij</span>
                  </button>

                  <button className="flex flex-col items-center gap-1 group mt-2">
                    <div className="p-1 flex items-center justify-center group-active:scale-90 transition-transform drop-shadow-lg">
                      <MoreVertical className="w-5 h-5 text-white/90 group-hover:text-white transition-colors" />
                    </div>
                  </button>
                </div>
              </div>
            </div>
          ))}
          
          {articles.length === 0 && (
            <div className="h-full w-full flex items-center justify-center text-white">
              Brak dostępnych rolek.
            </div>
          )}
        </div>

        {/* Comments Modal */}
        <AnimatePresence>
          {showComments && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowComments(null)}
                className="absolute inset-0 bg-black/60 z-50 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="absolute bottom-0 left-0 right-0 h-[60%] bg-white rounded-t-3xl z-50 flex flex-col shadow-2xl"
              >
                <div className="flex items-center justify-between p-4 border-b border-slate-100">
                  <h3 className="font-bold text-lg text-slate-800">Komentarze (45)</h3>
                  <button 
                    onClick={() => setShowComments(null)}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 transition-colors text-slate-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="flex-1 overflow-hidden">
                  <Comments targetId={showComments} targetType="reel" />
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
