import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "convex/react";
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
  const updateLikeMutation = useMutation(api.articles.updateLike);

  useEffect(() => {
    const savedLikes = localStorage.getItem('reels_liked_articles');
    if (savedLikes) {
      try {
        setLiked(JSON.parse(savedLikes));
      } catch (e) {
        console.error("Failed to parse likes", e);
      }
    }
  }, []);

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

  const toggleLike = async (id: string) => {
    const isCurrentlyLiked = liked[id];
    const newLikedState = !isCurrentlyLiked;
    
    const newLiked = { ...liked, [id]: newLikedState };
    setLiked(newLiked);
    localStorage.setItem('reels_liked_articles', JSON.stringify(newLiked));

    try {
      await updateLikeMutation({ id: id as any, isLiked: newLikedState });
    } catch (error) {
      console.error("Failed to update like", error);
      const revertedLiked = { ...liked, [id]: isCurrentlyLiked };
      setLiked(revertedLiked);
      localStorage.setItem('reels_liked_articles', JSON.stringify(revertedLiked));
    }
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
    <div className="fixed inset-0 w-full bg-slate-50 overflow-hidden z-50 flex justify-center items-center">
      {/* Desktop Background Visualizations */}
      <div className="hidden md:block absolute inset-0 overflow-hidden pointer-events-none">
        {/* Subtle dot pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:32px_32px] opacity-50" />
        {/* Animated gradient orbs */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-gradient-to-br from-violet-400/40 to-fuchsia-400/40 blur-[120px] mix-blend-multiply animate-blob" />
        <div className="absolute top-[20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-gradient-to-br from-cyan-400/40 to-blue-400/40 blur-[120px] mix-blend-multiply animate-blob animation-delay-2000" />
        <div className="absolute bottom-[-20%] left-[20%] w-[70%] h-[70%] rounded-full bg-gradient-to-br from-pink-400/40 to-rose-400/40 blur-[120px] mix-blend-multiply animate-blob animation-delay-4000" />
        
        {/* Decorative Elements */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="absolute left-[8%] top-[25%] flex items-center gap-4 animate-bounce-slow"
        >
          <div className="bg-white/60 backdrop-blur-xl px-6 py-4 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/80">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-inner">
                <Heart className="w-5 h-5 text-white fill-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Bądź na bieżąco</p>
                <p className="text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Odkrywaj nowości!
                </p>
              </div>
            </div>
          </div>
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-purple-400/60 rotate-12">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="absolute right-[8%] top-[45%] flex items-center gap-4 animate-bounce-slow animation-delay-2000"
        >
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-pink-400/60 rotate-[160deg]">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
          <div className="bg-white/60 backdrop-blur-xl px-6 py-4 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/80">
            <div className="flex flex-col gap-2">
              <span className="inline-block px-4 py-1.5 rounded-full bg-gradient-to-r from-orange-400 to-pink-500 text-white font-bold text-sm shadow-md w-fit">
                Kategorie
              </span>
              <p className="text-slate-600 font-medium">Przeglądaj tematycznie</p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="absolute left-[15%] bottom-[15%] flex flex-col items-center gap-4 animate-bounce-slow animation-delay-4000"
        >
          <div className="bg-white/60 backdrop-blur-xl px-6 py-4 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/80">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <ChevronDown className="w-6 h-6 text-blue-600" />
              </div>
              <p className="text-md font-bold text-slate-700">
                Przewiń w dół
              </p>
            </div>
          </div>
        </motion.div>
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
      <div className="hidden md:flex absolute left-1/2 -translate-x-[340px] top-1/2 -translate-y-1/2 flex-col gap-6 z-40">
        <button 
          onClick={scrollPrev}
          disabled={activeIndex === 0}
          className="w-16 h-16 rounded-full bg-white/80 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.1)] border border-white flex items-center justify-center text-purple-600 hover:bg-white hover:scale-110 hover:shadow-[0_8px_30px_rgb(147,51,234,0.2)] transition-all duration-300 disabled:opacity-40 disabled:hover:scale-100 disabled:hover:bg-white/80 disabled:hover:shadow-[0_8px_30px_rgb(0,0,0,0.1)]"
        >
          <ChevronUp className="w-8 h-8" />
        </button>
        <button 
          onClick={scrollNext}
          disabled={activeIndex === (articles?.length || 1) - 1}
          className="w-16 h-16 rounded-full bg-white/80 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.1)] border border-white flex items-center justify-center text-pink-600 hover:bg-white hover:scale-110 hover:shadow-[0_8px_30px_rgb(236,72,153,0.2)] transition-all duration-300 disabled:opacity-40 disabled:hover:scale-100 disabled:hover:bg-white/80 disabled:hover:shadow-[0_8px_30px_rgb(0,0,0,0.1)]"
        >
          <ChevronDown className="w-8 h-8" />
        </button>
      </div>

      {/* Main Mobile/Desktop Container */}
      <div className="w-full h-[100dvh] md:h-[85vh] relative bg-black z-10 overflow-hidden md:w-[380px] md:max-h-[850px] md:rounded-[3rem] md:border-[12px] md:border-slate-900 md:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] md:my-auto">
        
        {/* Desktop Phone Notch */}
        <div className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-slate-900 rounded-b-3xl z-[60]">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-1.5 bg-slate-800 rounded-full"></div>
        </div>

        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-50 p-4 pt-8 md:pt-8 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/40 to-transparent">
          <button 
            onClick={() => navigate(-1)}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-md text-white hover:bg-white/20 transition-colors border border-white/10"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-white font-bold text-lg tracking-widest drop-shadow-md uppercase">ROLKI</h1>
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
              className="h-full w-full snap-start relative flex justify-center bg-zinc-900 shrink-0 overflow-hidden"
            >
              {/* Background Image with subtle zoom animation */}
              <div className="absolute inset-0">
                {article.imageUrl ? (
                  <motion.img 
                    initial={{ scale: 1 }}
                    animate={{ scale: index === activeIndex ? 1.05 : 1 }}
                    transition={{ duration: 10, ease: "linear" }}
                    src={article.imageUrl} 
                    alt={article.title}
                    className="w-full h-full object-cover opacity-90"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/40 to-purple-900/40" />
                )}
                <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/95" />
              </div>

              {/* Progress Bar */}
              {index === activeIndex && (
                <div className="absolute top-0 left-0 right-0 h-1 bg-white/10 z-50">
                  <motion.div 
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 8, ease: "linear" }}
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                  />
                </div>
              )}

              {/* Content Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-4 pb-10 md:p-5 md:pb-10 flex items-end justify-between z-10 bg-gradient-to-t from-black via-black/80 to-transparent pt-40">
                <div className="flex-1 pr-4">
                  {/* Author Info */}
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: index === activeIndex ? 1 : 0, y: index === activeIndex ? 0 : 20 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4"
                  >
                    <div className="relative">
                      <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xs md:text-sm border-2 border-white shadow-[0_0_15px_rgba(236,72,153,0.5)]">
                        {article.author.charAt(0)}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 md:w-4 md:h-4 bg-blue-500 rounded-full border-2 border-black flex items-center justify-center">
                        <svg className="w-2 h-2 md:w-2.5 md:h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
                      </div>
                    </div>
                    <span className="text-white font-bold text-xs md:text-sm drop-shadow-md">{article.author}</span>
                    <button className="text-white text-[10px] md:text-xs font-bold bg-white/20 backdrop-blur-md border border-white/30 rounded-full px-2.5 py-1 md:px-3 md:py-1 hover:bg-white/30 transition-colors">
                      Obserwuj
                    </button>
                  </motion.div>
                  
                  {/* Title */}
                  <motion.h2 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: index === activeIndex ? 1 : 0, y: index === activeIndex ? 0 : 20 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="text-white font-extrabold text-lg md:text-xl mb-2 leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
                  >
                    {article.title}
                  </motion.h2>
                  
                  {/* Excerpt */}
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: index === activeIndex ? 1 : 0, y: index === activeIndex ? 0 : 20 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="mb-4 md:mb-5"
                  >
                    <p className={`text-white/90 text-xs md:text-sm drop-shadow-md transition-all duration-300 ${expandedText[article._id] ? '' : 'line-clamp-2'}`}>
                      {article.excerpt}
                    </p>
                    <button 
                      onClick={() => toggleExpand(article._id)}
                      className="text-white/70 text-[10px] md:text-xs font-bold mt-1 hover:text-white transition-colors uppercase tracking-wider"
                    >
                      {expandedText[article._id] ? 'Zwiń' : 'Czytaj więcej'}
                    </button>
                  </motion.div>

                  {/* Action Buttons Row */}
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: index === activeIndex ? 1 : 0, y: index === activeIndex ? 0 : 20 }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                    className="flex items-center gap-2 md:gap-3"
                  >
                    <button 
                      onClick={() => navigate(`/artykul/${article._id}`)}
                      className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white px-5 md:px-6 py-2 md:py-2.5 rounded-full text-xs md:text-sm font-bold transition-all shadow-[0_0_20px_rgba(236,72,153,0.4)] hover:shadow-[0_0_25px_rgba(236,72,153,0.6)] hover:scale-105 active:scale-95"
                    >
                      Pełny artykuł
                    </button>
                    <div className="flex items-center gap-1.5 text-white/90 text-xs font-bold bg-white/10 border border-white/20 px-3 md:px-4 py-2 md:py-2.5 rounded-full backdrop-blur-md">
                      <Eye className="w-3.5 h-3.5 md:w-4 md:h-4" />
                      <span>{Math.floor(Math.random() * 5000) + 1000}</span>
                    </div>
                  </motion.div>
                </div>

                {/* Right Actions Sidebar */}
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: index === activeIndex ? 1 : 0, x: index === activeIndex ? 0 : 20 }}
                  transition={{ duration: 0.5, delay: 0.6 }}
                  className="flex flex-col items-center gap-4 md:gap-6 pb-2 md:pb-4"
                >
                  <button 
                    onClick={() => toggleLike(article._id)}
                    className="flex flex-col items-center gap-1 md:gap-1.5 group"
                  >
                    <div className="p-2.5 md:p-3 rounded-full bg-black/20 backdrop-blur-sm border border-white/10 flex items-center justify-center group-active:scale-90 transition-all duration-300 group-hover:bg-black/40">
                      <Heart className={`w-6 h-6 md:w-7 md:h-7 transition-colors duration-300 ${liked[article._id] ? 'fill-red-500 text-red-500 scale-110' : 'text-white group-hover:text-red-400'}`} />
                    </div>
                    <span className="text-white text-[10px] md:text-xs font-bold drop-shadow-md">
                      {article.likes || 0}
                    </span>
                  </button>

                  <button 
                    onClick={() => setShowComments(article._id)}
                    className="flex flex-col items-center gap-1 md:gap-1.5 group"
                  >
                    <div className="p-2.5 md:p-3 rounded-full bg-black/20 backdrop-blur-sm border border-white/10 flex items-center justify-center group-active:scale-90 transition-all duration-300 group-hover:bg-black/40">
                      <MessageCircle className="w-6 h-6 md:w-7 md:h-7 text-white group-hover:text-blue-400 transition-colors" />
                    </div>
                    <span className="text-white text-[10px] md:text-xs font-bold drop-shadow-md">45</span>
                  </button>

                  <button 
                    onClick={() => {
                      const url = `${window.location.origin}/artykul/${article._id}`;
                      if (navigator.share) {
                        navigator.share({
                          title: article.title,
                          text: article.excerpt,
                          url: url,
                        }).catch(console.error);
                      } else {
                        navigator.clipboard.writeText(url);
                        alert("Link skopiowany do schowka!");
                      }
                    }}
                    className="flex flex-col items-center gap-1 md:gap-1.5 group"
                  >
                    <div className="p-2.5 md:p-3 rounded-full bg-black/20 backdrop-blur-sm border border-white/10 flex items-center justify-center group-active:scale-90 transition-all duration-300 group-hover:bg-black/40">
                      <Share2 className="w-6 h-6 md:w-7 md:h-7 text-white group-hover:text-green-400 transition-colors" />
                    </div>
                    <span className="text-white text-[10px] md:text-xs font-bold drop-shadow-md">Udostępnij</span>
                  </button>

                  <button className="flex flex-col items-center gap-1 md:gap-1.5 group mt-1 md:mt-2">
                    <div className="p-2 rounded-full bg-black/20 backdrop-blur-sm border border-white/10 flex items-center justify-center group-active:scale-90 transition-all duration-300 group-hover:bg-black/40">
                      <MoreVertical className="w-5 h-5 text-white/90 group-hover:text-white transition-colors" />
                    </div>
                  </button>
                </motion.div>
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
                className="absolute bottom-0 left-0 right-0 h-[75%] md:h-[65%] bg-white rounded-t-3xl z-50 flex flex-col shadow-[0_-10px_40px_rgba(0,0,0,0.3)]"
              >
                <div className="flex items-center justify-between p-5 border-b border-slate-100">
                  <h3 className="font-bold text-lg text-slate-800">Komentarze (45)</h3>
                  <button 
                    onClick={() => setShowComments(null)}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 transition-colors text-slate-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="flex-1 overflow-hidden bg-slate-50/50">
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
