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
  miasto: "bg-blue-500/85 text-white",
  rozrywka: "bg-rose-500/85 text-white",
  kultura: "bg-amber-500/90 text-black",
  biznes: "bg-emerald-500/85 text-white",
  gastronomia: "bg-orange-500/90 text-white",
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
    <div className="relative flex h-full w-full items-end justify-center overflow-hidden bg-black">
      <div className="absolute inset-0">
        {article.imageUrl ? (
          <>
            <motion.img
              initial={{ scale: 1.06 }}
              animate={{ scale: isActive ? 1.12 : 1.06 }}
              transition={{ duration: 8, ease: "easeOut" }}
              src={article.imageUrl}
              alt={article.title}
              className="h-full w-full object-cover"
            />
            <img
              src={article.imageUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full scale-110 object-cover blur-3xl opacity-45"
            />
          </>
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_top,hsl(var(--primary)/0.28),transparent_35%),linear-gradient(180deg,rgba(15,23,42,0.92),rgba(2,6,23,1))]" />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,23,0.08)_0%,rgba(2,6,23,0.24)_28%,rgba(2,6,23,0.82)_100%)]" />
      </div>

      {isActive && (
        <div className="absolute inset-x-0 top-0 z-20 h-1 bg-white/10">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 8, ease: "linear" }}
            className="h-full bg-primary"
          />
        </div>
      )}

      <div className="relative z-10 flex h-full w-full items-end p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: isActive ? 1 : 0.75, y: isActive ? 0 : 12 }}
          transition={{ duration: 0.35 }}
          className="w-full rounded-[2rem] border border-white/15 bg-black/28 p-4 text-white backdrop-blur-2xl shadow-[0_24px_80px_-30px_rgba(0,0,0,0.75)]"
        >
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] ${categoryBadgeClasses[article.category] ?? "bg-white/15 text-white"}`}>
              {categoryLabels[article.category] || article.category}
            </span>
            {article.articleType && article.articleType !== "news" && articleTypeLabels[article.articleType] ? (
              <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] backdrop-blur-md ${articleTypeLabels[article.articleType].className}`}>
                {(() => {
                  const Icon = articleTypeLabels[article.articleType].icon;
                  return <Icon className="h-3 w-3" />;
                })()}
                {articleTypeLabels[article.articleType].label}
              </span>
            ) : null}
          </div>

          <h2 className="text-[1.35rem] font-black leading-tight text-white">
            {article.title}
          </h2>

          <div className="mt-2">
            <p className={`text-[13px] leading-relaxed text-white/82 ${expandedText ? "" : "line-clamp-3"}`}>
              {article.excerpt}
            </p>
            {article.excerpt ? (
              <button
                type="button"
                onClick={() => onToggleExpand(article._id)}
                className="mt-2 text-[11px] font-black uppercase tracking-[0.14em] text-white/72"
              >
                {expandedText ? "Zwiń opis" : "Pokaż więcej"}
              </button>
            ) : null}
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate(`/${article.slug || article._id}`)}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[11px] font-black uppercase tracking-[0.16em] text-white active:scale-95"
            >
              Czytaj więcej
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleLike(article._id)}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-[11px] font-black text-white active:scale-95"
              >
                <Heart className={`h-4 w-4 ${isLiked ? "fill-rose-500 text-rose-500" : "text-white"}`} />
                <span>{likeCount}</span>
              </button>

              <button
                type="button"
                onClick={() => onShowComments(article._id)}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-[11px] font-black text-white active:scale-95"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Komentuj</span>
              </button>
            </div>
          </div>

          <div className="mt-3 text-[11px] font-medium text-white/60">
            {article.author}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
