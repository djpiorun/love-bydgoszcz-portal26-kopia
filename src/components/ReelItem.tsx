import { motion } from "framer-motion";
import { Heart, MessageCircle, Share2, ArrowRight, BookOpen, Mic, BarChart2, FileText, Lightbulb, Users, Send, DollarSign } from "lucide-react";
import { useNavigate } from "react-router";

const categoryLabels: Record<string, string> = {
  miasto: "Miasto",
  rozrywka: "Rozrywka",
  kultura: "Kultura",
  biznes: "Biznes",
  gastronomia: "Gastronomia",
};

const articleTypeLabels: Record<string, { label: string; icon: any; className: string }> = {
  quiz: { label: "QUIZ", icon: BookOpen, className: "bg-fuchsia-500/80 text-white border-fuchsia-300/40" },
  interview: { label: "WYWIAD", icon: Mic, className: "bg-purple-500/80 text-white border-purple-300/40" },
  analysis: { label: "ANALIZA", icon: BarChart2, className: "bg-indigo-500/80 text-white border-indigo-300/40" },
  report: { label: "REPORTAZ", icon: FileText, className: "bg-amber-500/80 text-white border-amber-300/40" },
  opinion: { label: "OPINIA", icon: Lightbulb, className: "bg-cyan-500/80 text-white border-cyan-300/40" },
  dialog: { label: "DIALOG", icon: Users, className: "bg-violet-500/80 text-white border-violet-300/40" },
  press_release: { label: "KOMUNIKAT", icon: Send, className: "bg-blue-500/80 text-white border-blue-300/40" },
  sponsored: { label: "SPONSOROWANY", icon: DollarSign, className: "bg-rose-500/80 text-white border-rose-300/40" },
};

interface ReelItemProps {
  article: {
    _id: string;
    slug?: string;
    title: string;
    excerpt: string;
    category: string;
    articleType?: string;
    imageUrl?: string;
    author: string;
    publishedAt: number;
    likes?: number;
  };
  index: number;
  activeIndex: number;
  isLiked: boolean;
  expandedText: boolean;
  onToggleLike: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onShowComments: (id: string) => void;
}

export default function ReelItem({
  article,
  index,
  activeIndex,
  isLiked,
  expandedText,
  onToggleLike,
  onToggleExpand,
  onShowComments,
}: ReelItemProps) {
  const navigate = useNavigate();
  const isActive = index === activeIndex;

  return (
    <div
      className="w-full snap-start snap-always relative flex justify-center bg-zinc-900 shrink-0 overflow-hidden"
      style={{ height: '100%' }}
    >
      {/* Background Image */}
      <div className="absolute inset-0">
        {article.imageUrl ? (
          <motion.img
            initial={{ scale: 1 }}
            animate={{ scale: isActive ? 1.05 : 1 }}
            transition={{ duration: 10, ease: "linear" }}
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover opacity-90"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-900/40 to-pink-900/40" />
        )}
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.95) 100%)' }}
        />
      </div>

      {/* Progress Bar */}
      {isActive && (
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
      <div
        className="absolute bottom-0 left-0 right-0 p-4 pb-6 md:p-5 md:pb-6 flex items-end justify-between z-20 pt-40"
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.8) 40%, rgba(0,0,0,0) 100%)' }}
      >
        <div className="flex-1 pr-4">
          {/* Category Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-3 flex flex-wrap items-center gap-2"
          >
            <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-[10px] md:text-xs font-bold uppercase tracking-wider shadow-lg">
              {categoryLabels[article.category] || article.category}
            </span>
            {article.articleType && article.articleType !== "news" && articleTypeLabels[article.articleType] ? (
              <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[10px] md:text-xs font-black uppercase tracking-wider shadow-lg backdrop-blur-md ${articleTypeLabels[article.articleType].className}`}>
                {(() => {
                  const Icon = articleTypeLabels[article.articleType].icon;
                  return <Icon className="h-3 w-3" />;
                })()}
                {articleTypeLabels[article.articleType].label}
              </span>
            ) : null}
          </motion.div>

          {/* Title */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-white font-extrabold text-lg md:text-xl mb-2 leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
          >
            {article.title}
          </motion.h2>

          {/* Excerpt */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mb-3 md:mb-4"
          >
            <p className={`text-white/90 text-xs md:text-sm drop-shadow-md transition-all duration-300 ${expandedText ? '' : 'line-clamp-2'}`}>
              {article.excerpt}
            </p>
            <button
              onClick={() => onToggleExpand(article._id)}
              className="text-white/80 text-xs font-bold mt-2 hover:text-white transition-colors uppercase tracking-wider cursor-pointer py-1"
            >
              {expandedText ? 'Zwiń' : 'Czytaj więcej'}
            </button>
          </motion.div>

          {/* Author Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex items-center gap-2 md:gap-3 mb-4 md:mb-5"
          >
            <div className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-[10px] md:text-xs border border-white shadow-[0_0_10px_rgba(236,72,153,0.5)] shrink-0">
              {article.author.charAt(0)}
            </div>
            <span className="text-white font-bold text-xs md:text-sm drop-shadow-md">{article.author}</span>
          </motion.div>

          {/* Action Buttons Row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="flex items-center gap-2 md:gap-3"
          >
            <button
              onClick={() => navigate(`/${article.slug || article._id}`)}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white px-6 py-2.5 rounded-full text-xs md:text-sm font-bold transition-all shadow-[0_0_20px_rgba(236,72,153,0.4)] hover:shadow-[0_0_25px_rgba(236,72,153,0.6)] hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2"
            >
              Przeczytaj <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>

        {/* Right Actions Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: isActive ? 1 : 0, x: isActive ? 0 : 20 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="flex flex-col items-center gap-3 md:gap-4 pb-1 md:pb-2"
        >
          <button
            onClick={() => onToggleLike(article._id)}
            className="flex flex-col items-center gap-1 group cursor-pointer"
          >
            <div className="p-2 md:p-2.5 rounded-full bg-black/20 backdrop-blur-sm border border-white/10 flex items-center justify-center group-active:scale-90 transition-all duration-300 group-hover:bg-black/40">
              <Heart className={`w-5 h-5 transition-colors duration-300 ${isLiked ? 'fill-red-500 text-red-500 scale-110' : 'text-white group-hover:text-red-400'}`} />
            </div>
            <span className="text-white text-[10px] font-bold drop-shadow-md">
              {article.likes || 0}
            </span>
          </button>

          <button
            onClick={() => onShowComments(article._id)}
            className="flex flex-col items-center gap-1 group cursor-pointer"
          >
            <div className="p-2 md:p-2.5 rounded-full bg-black/20 backdrop-blur-sm border border-white/10 flex items-center justify-center group-active:scale-90 transition-all duration-300 group-hover:bg-black/40">
              <MessageCircle className="w-5 h-5 text-white group-hover:text-blue-400 transition-colors" />
            </div>
            <span className="text-white text-[10px] font-bold drop-shadow-md">Komentarze</span>
          </button>

          <button
            onClick={() => {
              const url = `${window.location.origin}/${article.slug || article._id}`;
              if (navigator.share) {
                navigator.share({
                  title: article.title,
                  text: article.excerpt,
                  url: url,
                }).catch(console.error);
              } else {
                navigator.clipboard.writeText(url);
              }
            }}
            className="flex flex-col items-center gap-1 group cursor-pointer"
          >
            <div className="p-2 md:p-2.5 rounded-full bg-black/20 backdrop-blur-sm border border-white/10 flex items-center justify-center group-active:scale-90 transition-all duration-300 group-hover:bg-black/40">
              <Share2 className="w-5 h-5 text-white group-hover:text-green-400 transition-colors" />
            </div>
            <span className="text-white text-[10px] font-bold drop-shadow-md">Udostępnij</span>
          </button>
        </motion.div>
      </div>
    </div>
  );
}
