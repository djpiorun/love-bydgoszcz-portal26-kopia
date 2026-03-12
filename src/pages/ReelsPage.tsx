import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Heart, ArrowLeft, ArrowUp, ArrowDown, X } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import Comments from "@/components/Comments";
import ReelItem from "@/components/ReelItem";

const categoryLabels: Record<string, string> = {
  miasto: "Miasto",
  rozrywka: "Rozrywka",
  kultura: "Kultura",
  biznes: "Biznes",
  gastronomia: "Gastronomia",
};

export default function ReelsPage() {
  const { category } = useParams<{ category?: string }>();
  const articles = useQuery(api.articles.getReels, { 
    limit: 20, 
    category: category as any 
  });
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
        containerRef.current.scrollTo({
          top: nextIndex * containerRef.current.clientHeight,
          behavior: "smooth"
        });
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
      setLiked({ ...liked, [id]: isCurrentlyLiked });
      localStorage.setItem('reels_liked_articles', JSON.stringify({ ...liked, [id]: isCurrentlyLiked }));
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedText(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const scrollNext = () => {
    if (containerRef.current && articles) {
      const nextIndex = Math.min(activeIndex + 1, articles.length - 1);
      containerRef.current.scrollTo({ top: nextIndex * containerRef.current.clientHeight, behavior: "smooth" });
    }
  };

  const scrollPrev = () => {
    if (containerRef.current && articles) {
      const prevIndex = Math.max(activeIndex - 1, 0);
      containerRef.current.scrollTo({ top: prevIndex * containerRef.current.clientHeight, behavior: "smooth" });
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
    <div
      className="fixed inset-0 w-full bg-slate-50 overflow-hidden z-50 flex justify-center items-center"
      style={{ touchAction: 'none' }}
    >
      {/* Desktop Background */}
      <div className="hidden md:block absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:32px_32px] opacity-50" />
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-gradient-to-br from-violet-400/40 to-fuchsia-400/40 blur-[120px] mix-blend-multiply animate-blob" />
        <div className="absolute top-[20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-gradient-to-br from-cyan-400/40 to-blue-400/40 blur-[120px] mix-blend-multiply animate-blob animation-delay-2000" />
        <div className="absolute bottom-[-20%] left-[20%] w-[70%] h-[70%] rounded-full bg-gradient-to-br from-pink-400/40 to-rose-400/40 blur-[120px] mix-blend-multiply animate-blob animation-delay-4000" />

        {/* Decorative left card */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="absolute left-[8%] top-[25%] flex items-center gap-4"
          style={{ animation: 'bounce-slow 4s ease-in-out infinite' }}
        >
          <div className="bg-white/60 backdrop-blur-xl px-6 py-4 rounded-3xl shadow-lg border border-white/80">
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
        </motion.div>

        {/* Decorative right card */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="absolute right-[8%] top-[45%] flex items-center gap-4"
        >
          <div className="bg-white/60 backdrop-blur-xl px-6 py-4 rounded-3xl shadow-lg border border-white/80">
            <div className="flex flex-col gap-2">
              <span className="inline-block px-4 py-1.5 rounded-full bg-gradient-to-r from-orange-400 to-pink-500 text-white font-bold text-sm shadow-md w-fit">
                {articles[activeIndex]?.category ? categoryLabels[articles[activeIndex].category] || articles[activeIndex].category : 'Kategorie'}
              </span>
              <p className="text-slate-600 font-medium">Aktualny temat</p>
            </div>
          </div>
        </motion.div>

        {/* Decorative bottom card */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="absolute left-[15%] bottom-[15%] flex flex-col items-center gap-4"
        >
          <div className="bg-white/60 backdrop-blur-xl px-6 py-4 rounded-3xl shadow-lg border border-white/80">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <ArrowDown className="w-5 h-5 text-blue-600" strokeWidth={2.5} />
              </div>
              <p className="text-md font-bold text-slate-700">Przewiń w dół</p>
            </div>
          </div>
        </motion.div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600;1,700&display=swap');
        .font-lifestyle { font-family: 'Playfair Display', serif; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob { animation: blob 7s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(-5%); }
          50% { transform: translateY(5%); }
        }
      `}</style>

      {/* Desktop Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="hidden md:flex fixed top-8 left-8 z-50 items-center gap-2 px-5 py-2.5 rounded-full bg-white/90 backdrop-blur-md shadow-lg border border-white text-slate-800 hover:bg-white hover:scale-105 transition-all duration-300 font-bold cursor-pointer"
      >
        <ArrowLeft className="w-5 h-5" />
        Powrót
      </button>

      {/* Desktop Navigation Arrows */}
      <div className="hidden md:flex absolute z-40 flex-col gap-6" style={{ left: 'calc(50% - 320px)', top: '50%', transform: 'translateY(-50%)' }}>
        <button
          onClick={scrollPrev}
          disabled={activeIndex === 0}
          className="w-14 h-14 rounded-full bg-white/80 backdrop-blur-md shadow-lg border border-white flex items-center justify-center text-purple-600 hover:bg-white hover:scale-110 transition-all duration-300 disabled:opacity-40 disabled:hover:scale-100"
        >
          <ArrowUp className="w-6 h-6" strokeWidth={2.5} />
        </button>
        <button
          onClick={scrollNext}
          disabled={activeIndex === (articles?.length || 1) - 1}
          className="w-14 h-14 rounded-full bg-white/80 backdrop-blur-md shadow-lg border border-white flex items-center justify-center text-pink-600 hover:bg-white hover:scale-110 transition-all duration-300 disabled:opacity-40 disabled:hover:scale-100"
        >
          <ArrowDown className="w-6 h-6" strokeWidth={2.5} />
        </button>
      </div>

      {/* Main Phone Container */}
      <div
        className="relative bg-black z-10 overflow-hidden w-full h-full md:w-[460px] md:rounded-[48px] md:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] md:ring-1 md:ring-white/10"
        style={{ maxHeight: '100%' }}
      >
        {/* Header */}
        <div
          className="absolute top-0 left-0 right-0 z-50 p-4 pt-8 md:pt-8 flex items-center justify-between pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0) 100%)' }}
        >
          <button
            onClick={() => navigate(-1)}
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-md text-white hover:bg-white/20 transition-colors border border-white/10 cursor-pointer pointer-events-auto"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="hidden md:block w-10" />
          <h1 className="text-white font-lifestyle italic text-3xl md:text-4xl tracking-wide drop-shadow-lg">
            {category ? `Rolka - ${categoryLabels[category] || category}` : 'Rolka'}
          </h1>
          <div className="w-10" />
        </div>

        {/* Reels Scroll Container */}
        <div
          ref={containerRef}
          className="absolute inset-0 overflow-y-scroll snap-y snap-mandatory hide-scrollbar"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}
        >
          {articles.map((article, index) => (
            <div key={article._id} style={{ height: '100%', width: '100%', flexShrink: 0 }}>
              <ReelItem
                article={article}
                index={index}
                activeIndex={activeIndex}
                isLiked={!!liked[article._id]}
                expandedText={!!expandedText[article._id]}
                onToggleLike={toggleLike}
                onToggleExpand={toggleExpand}
                onShowComments={setShowComments}
              />
            </div>
          ))}

          {articles.length === 0 && (
            <div className="flex items-center justify-center text-white" style={{ height: '100%' }}>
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
                className="absolute inset-0 bg-black/60 z-50 backdrop-blur-sm pointer-events-auto"
              />
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 flex flex-col shadow-[0_-10px_40px_rgba(0,0,0,0.3)] pointer-events-auto"
                style={{ height: '75%' }}
              >
                <div className="flex items-center justify-between p-5 border-b border-slate-100">
                  <h3 className="font-bold text-lg text-slate-800">Komentarze</h3>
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