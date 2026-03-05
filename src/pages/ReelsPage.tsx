import { useState, useEffect, useRef } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Heart, MessageCircle, Share2, ArrowLeft, MoreVertical } from "lucide-react";
import { useNavigate } from "react-router";
import { motion } from "framer-motion";

export default function ReelsPage() {
  const articles = useQuery(api.articles.getReels, { limit: 20 });
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [liked, setLiked] = useState<Record<string, boolean>>({});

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

  if (articles === undefined) {
    return (
      <div className="fixed inset-0 w-full bg-black flex items-center justify-center z-50">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 w-full bg-black overflow-hidden z-50">
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-50 p-4 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-black/20 backdrop-blur-md text-white hover:bg-black/40 transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-white font-bold text-lg tracking-wider">Rolki</h1>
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
            {/* Desktop constraint container */}
            <div className="w-full max-w-md h-full relative bg-black shadow-2xl">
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
              <div className="absolute bottom-0 left-0 right-0 p-6 pb-8 flex items-end justify-between z-10">
                <div className="flex-1 pr-12">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xs">
                      {article.author.charAt(0)}
                    </div>
                    <span className="text-white font-semibold text-sm drop-shadow-md">{article.author}</span>
                    <span className="text-white/80 text-xs">• Obserwuj</span>
                  </div>
                  
                  <h2 className="text-white font-bold text-xl mb-2 leading-tight drop-shadow-lg">
                    {article.title}
                  </h2>
                  
                  <p className="text-white/90 text-sm line-clamp-2 mb-4 drop-shadow-md">
                    {article.excerpt}
                  </p>

                  <button 
                    onClick={() => navigate(`/artykul/${article._id}`)}
                    className="bg-white/20 hover:bg-white/30 backdrop-blur-md text-white px-5 py-2 rounded-full text-sm font-semibold transition-colors"
                  >
                    Czytaj artykuł
                  </button>
                </div>

                {/* Right Actions Sidebar */}
                <div className="flex flex-col items-center gap-6 pb-4">
                  <button 
                    onClick={() => toggleLike(article._id)}
                    className="flex flex-col items-center gap-1 group"
                  >
                    <div className="w-12 h-12 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-black/40 transition-colors">
                      <Heart className={`w-6 h-6 transition-colors ${liked[article._id] ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                    </div>
                    <span className="text-white text-xs font-medium">{liked[article._id] ? '124' : '123'}</span>
                  </button>

                  <button className="flex flex-col items-center gap-1 group">
                    <div className="w-12 h-12 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-black/40 transition-colors">
                      <MessageCircle className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-white text-xs font-medium">45</span>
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
                    <div className="w-12 h-12 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-black/40 transition-colors">
                      <Share2 className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-white text-xs font-medium">Udostępnij</span>
                  </button>

                  <button className="flex flex-col items-center gap-1 group mt-2">
                    <MoreVertical className="w-5 h-5 text-white/80" />
                  </button>
                </div>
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
    </div>
  );
}
