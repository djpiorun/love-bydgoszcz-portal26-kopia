import { motion } from "framer-motion";
import { Heart, MessageCircle, ArrowRight, BookOpen, Mic, BarChart2, FileText, Lightbulb, Users, Send, DollarSign } from "lucide-react";
import { useNavigate } from "react-router";

const categoryLabels: Record<string, string> = {
  miasto: "Miasto", rozrywka: "Rozrywka", kultura: "Kultura",
  biznes: "Biznes", gastronomia: "Gastronomia", bydgoszczanie: "Bydgoszczanie", medyczna: "Medycyna",
};

const categoryBadgeClasses: Record<string, string> = {
  miasto: "bg-blue-500 text-white",
  rozrywka: "bg-rose-500 text-white",
  kultura: "bg-amber-500 text-black",
  biznes: "bg-emerald-500 text-white",
  gastronomia: "bg-orange-500 text-white",
  bydgoszczanie: "bg-violet-500 text-white",
  medyczna: "bg-teal-500 text-white",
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
    _id: string; slug?: string; title: string; excerpt: string;
    category: string; articleType?: string; imageUrl?: string;
    author: string; publishedAt: number; likes?: number;
  };
  index: number; activeIndex: number; isLiked: boolean; expandedText: boolean;
  onToggleLike: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onShowComments: (id: string) => void;
}

export default function ReelItem({
  article, index, activeIndex, isLiked, expandedText, onToggleLike, onToggleExpand, onShowComments,
}: ReelItemProps) {
  const navigate = useNavigate();
  const isActive = index === activeIndex;
  const likeCount = Math.max(0, (article.likes ?? 0) + (isLiked ? 1 : 0));

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      {/* ── Background: sharp image + blurred ambient layer ── */}
      <div className="absolute inset-0">
        {article.imageUrl ? (
          <>
            <motion.img
              initial={{ scale: 1 }}
              animate={{ scale: isActive ? 1.06 : 1 }}
              transition={{ duration: 10, ease: "linear" }}
              src={article.imageUrl}
              alt={article.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
            {/* Blurred ambient layer behind the sharp image for depth */}
            <img
              src={article.imageUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full scale-110 object-cover blur-3xl opacity-35"
            />
          </>
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-slate-800 to-slate-950" />
        )}
        {/* Strong bottom gradient for text readability */}
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.72) 65%, rgba(0,0,0,0.97) 100%)" }}
        />
      </div>

      {/* ── Progress bar ── */}
      {isActive && (
        <div className="absolute inset-x-0 top-0 z-20 h-[3px] bg-white/15">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 8, ease: "linear" }}
            className="h-full bg-white/70"
          />
        </div>
      )}

      {/* ── Bottom content area ── */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex items-end gap-3 px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
        {/* Left: text */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: isActive ? 1 : 0.6, y: isActive ? 0 : 14 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 min-w-0"
        >
          {/* Category + type badges */}
          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[0.14em] shadow-sm ${categoryBadgeClasses[article.category] ?? "bg-white/20 text-white"}`}>
              {categoryLabels[article.category] || article.category}
            </span>
            {article.articleType && article.articleType !== "news" && articleTypeLabels[article.articleType] ? (
              <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider backdrop-blur-md ${articleTypeLabels[article.articleType].className}`}>
                {(() => { const Icon = articleTypeLabels[article.articleType].icon; return <Icon className="h-3 w-3" />; })()}
                {articleTypeLabels[article.articleType].label}
              </span>
            ) : null}
          </div>

          {/* Title */}
          <h2 className="text-[1.2rem] font-black leading-snug text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
            {article.title}
          </h2>

          {/* Excerpt */}
          <div className="mt-2">
            <p className={`text-[12.5px] leading-relaxed text-white/85 drop-shadow-md ${expandedText ? "" : "line-clamp-2"}`}>
              {article.excerpt}
            </p>
          </div>

          {/* Author + read more row */}
          <div className="mt-3 flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20 text-[9px] font-bold text-white">
                {article.author.charAt(0)}
              </div>
              <span className="text-[11px] font-semibold text-white/70">{article.author}</span>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/${article.slug || article._id}`)}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-white/18 px-3.5 py-1.5 text-[11px] font-black text-white backdrop-blur-sm active:scale-95 transition"
            >
              Czytaj więcej <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </motion.div>

        {/* Right: action sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: isActive ? 1 : 0, x: isActive ? 0 : 16 }}
          transition={{ duration: 0.38, delay: 0.12 }}
          className="flex shrink-0 flex-col items-center gap-4 pb-1"
        >
          {/* Like */}
          <button
            type="button"
            onClick={() => onToggleLike(article._id)}
            className="flex flex-col items-center gap-1 active:scale-90 transition"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-black/30 backdrop-blur-sm border border-white/15">
              <Heart className={`h-5 w-5 transition-colors ${isLiked ? "fill-rose-500 text-rose-500" : "text-white"}`} />
            </div>
            <span className="text-[10px] font-bold text-white drop-shadow-md">{likeCount}</span>
          </button>

          {/* Comment */}
          <button
            type="button"
            onClick={() => onShowComments(article._id)}
            className="flex flex-col items-center gap-1 active:scale-90 transition"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-black/30 backdrop-blur-sm border border-white/15">
              <MessageCircle className="h-5 w-5 text-white" />
            </div>
            <span className="text-[10px] font-bold text-white drop-shadow-md">Komentuj</span>
          </button>
        </motion.div>
      </div>
    </div>
  );
}