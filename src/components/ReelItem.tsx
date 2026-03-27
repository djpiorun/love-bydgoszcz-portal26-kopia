import { motion } from "framer-motion";
import { Heart, MessageCircle, ArrowRight, BookOpen, Mic, BarChart2, FileText, Lightbulb, Users, Send, DollarSign } from "lucide-react";
import { useNavigate } from "react-router";

const categoryLabels: Record<string, string> = {
  miasto: "Miasto",
  rozrywka: "Rozrywka",
  kultura: "Kultura",
  biznes: "Biznes",
  gastronomia: "Gastronomia",
};

const categoryBadgeClasses: Record<string, string> = {
  miasto: "bg-blue-500 text-white",
  rozrywka: "bg-rose-500 text-white",
  kultura: "bg-amber-500 text-black",
  biznes: "bg-emerald-500 text-white",
  gastronomia: "bg-orange-500 text-white",
};

const articleTypeLabels: Record<string, { label: string; icon: any; className: string }> = {
  quiz: { label: "QUIZ", icon: BookOpen, className: "bg-fuchsia-500/80 text-white border-fuchsia-300/40" },
  interview: { label: "WYWIAD", icon: Mic, className: "bg-purple-500/80 text-white border-purple-300/40" },
  analysis: { label: "ANALIZA", icon: BarChart2, className: "bg-indigo-500/80 text-white border-indigo-300/40" },
  report: { label: "REPORTAŻ", icon: FileText, className: "bg-amber-500/80 text-white border-amber-300/40" },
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
  const likeCount = Math.max(0, (article.likes ?? 0) + (isLiked ? 1 : 0));

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-black">
      {/* Blurred background image */}
      <div className="absolute inset-0">
        {article.imageUrl ? (
          <>
            {/* Sharp foreground image */}
            <motion.img
              initial={{ scale: 1 }}
              animate={{ scale: isActive ? 1.05 : 1 }}
              transition={{ duration: 10, ease: "linear" }}
              src={article.imageUrl}
              alt={article.title}
              className="absolute inset-0 h-full w-full object-cover opacity-90"
            />
            {/* Blurred background layer for depth */}
            <img
              src={article.imageUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl opacity-30"
            />
          </>
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-purple-900/40 to-pink-900/40" />
        )}
        {/* Strong bottom gradient for text readability */}
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.95) 100%)' }}
        />
      </div>

      {/* Progress bar */}
      {isActive && (
        <div className="absolute inset-x-0 top-0 z-20 h-1 bg-white/10">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 8, ease: "linear" }}
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
          />
        </div>
      )}

      {/* Content overlay — bottom left text + right sidebar actions */}
      <div
        className="absolute bottom-0 left-0 right-0 z-10 flex items-end justify-between p-4 pb-6 pt-40"
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.8) 40%, rgba(0,0,0,0) 100%)' }}
      >
        {/* Left: text content */}
        <div className="flex-1 pr-4">
          {/* Category badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-3 flex flex-wrap items-center gap-2"
          >
            <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] shadow-lg ${categoryBadgeClasses[article.category] ?? "bg-white/20 text-white"}`}>
              {categoryLabels[article.category] || article.category}
            </span>
            {article.articleType && article.articleType !== "news" && articleTypeLabels[article.articleType] ? (
              <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-wider shadow-lg backdrop-blur-md ${articleTypeLabels[article.articleType].className}`}>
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
            className="mb-2 text-lg font-extrabold leading-tight text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
          >
            {article.title}
          </motion.h2>

          {/* Excerpt */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mb-3"
          >
            <p className={`text-xs text-white/90 drop-shadow-md transition-all duration-300 ${expandedText ? "" : "line-clamp-2"}`}>
              {article.excerpt}
            </p>
            <button
              type="button"
              onClick={() => onToggleExpand(article._id)}
              className="mt-2 cursor-pointer py-1 text-xs font-bold uppercase tracking-wider text-white/80 transition-colors hover:text-white"
            >
              {expandedText ? "Zwiń" : "Czytaj więcej"}
            </button>
          </motion.div>

          {/* Author */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mb-4 flex items-center gap-2"
          >
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 text-[10px] font-bold text-white shadow-[0_0_10px_rgba(236,72,153,0.5)]">
              {article.author.charAt(0)}
            </div>
            <span className="text-xs font-bold text-white drop-shadow-md">{article.author}</span>
          </motion.div>

          {/* Read more button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <button
              type="button"
              onClick={() => navigate(`/${article.slug || article._id}`)}
              className="flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-2.5 text-xs font-bold text-white shadow-[0_0_20px_rgba(236,72,153,0.4)] transition-all hover:scale-105 hover:shadow-[0_0_25px_rgba(236,72,153,0.6)] active:scale-95"
            >
              Przeczytaj <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        </div>

        {/* Right: action sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: isActive ? 1 : 0, x: isActive ? 0 : 20 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="flex flex-col items-center gap-3 pb-1"
        >
          {/* Like */}
          <button
            type="button"
            onClick={() => onToggleLike(article._id)}
            className="group flex cursor-pointer flex-col items-center gap-1"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/20 backdrop-blur-sm transition-all duration-300 group-active:scale-90 group-hover:bg-black/40">
              <Heart className={`h-5 w-5 transition-colors duration-300 ${isLiked ? "fill-red-500 text-red-500 scale-110" : "text-white group-hover:text-red-400"}`} />
            </div>
            <span className="text-[10px] font-bold text-white drop-shadow-md">{likeCount}</span>
          </button>

          {/* Comment */}
          <button
            type="button"
            onClick={() => onShowComments(article._id)}
            className="group flex cursor-pointer flex-col items-center gap-1"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/20 backdrop-blur-sm transition-all duration-300 group-active:scale-90 group-hover:bg-black/40">
              <MessageCircle className="h-5 w-5 text-white transition-colors group-hover:text-blue-400" />
            </div>
            <span className="text-[10px] font-bold text-white drop-shadow-md">Komentarze</span>
          </button>
        </motion.div>
      </div>
    </div>
  );
}