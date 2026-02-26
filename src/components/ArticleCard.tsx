import { motion } from "framer-motion";
import { Calendar, User, Heart, ArrowRight, Clock } from "lucide-react";
import { useState } from "react";

const categoryLabels: Record<string, string> = {
  miasto: "Miasto",
  rozrywka: "Rozrywka",
  kultura: "Kultura",
  biznes: "Biznes",
  gastronomia: "Gastronomia",
};

const categoryColors: Record<string, string> = {
  miasto: "bg-blue-500",
  rozrywka: "bg-purple-500",
  kultura: "bg-amber-500",
  biznes: "bg-emerald-500",
  gastronomia: "bg-orange-500",
};

interface ArticleCardProps {
  article: {
    _id: string;
    title: string;
    excerpt: string;
    category: string;
    imageUrl?: string;
    author: string;
    publishedAt: number;
    tags?: string[];
  };
  featured?: boolean;
  index?: number;
  large?: boolean;
  compact?: boolean;
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "short",
  });
}

function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "przed chwilą";
  if (hours < 24) return `${hours}h temu`;
  const days = Math.floor(hours / 24);
  return `${days}d temu`;
}

export default function ArticleCard({ article, featured = false, index = 0, large = false, compact = false }: ArticleCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);

  // Compact list style (sidebar)
  if (compact) {
    return (
      <motion.article
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: index * 0.06 }}
        className="group flex gap-3 p-2.5 rounded-xl hover:bg-muted/60 transition-colors cursor-pointer"
      >
        {article.imageUrl && (
          <div className="w-16 h-14 rounded-lg overflow-hidden flex-shrink-0">
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className={`inline-block w-1.5 h-1.5 rounded-full ${categoryColors[article.category]} mb-1`} />
          <h4 className="font-semibold text-xs leading-tight line-clamp-2 group-hover:text-primary transition-colors">
            {article.title}
          </h4>
          <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
            <Clock className="w-2.5 h-2.5" />
            {timeAgo(article.publishedAt)}
          </p>
        </div>
      </motion.article>
    );
  }

  // Featured card
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="group relative overflow-hidden rounded-2xl bg-card border border-border shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col h-full"
    >
      {article.imageUrl && (
        <div className={`relative overflow-hidden shrink-0 ${large ? "h-72 sm:h-80" : "h-48 sm:h-52"}`}>
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          
          {/* Category badge */}
          <div className="absolute top-3 left-3">
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full text-white ${categoryColors[article.category]} shadow-lg`}>
              {categoryLabels[article.category]}
            </span>
          </div>

          {/* Favorite button */}
          <button
            className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full backdrop-blur-md transition-all ${
              isFavorite ? "bg-red-500 text-white" : "bg-white/20 text-white opacity-0 group-hover:opacity-100"
            }`}
            onClick={(e) => { e.stopPropagation(); setIsFavorite(!isFavorite); }}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorite ? "fill-white" : ""}`} />
          </button>

          {/* Time badge */}
          <div className="absolute bottom-3 left-3">
            <span className="text-[10px] text-white/80 flex items-center gap-1">
              <Clock className="w-2.5 h-2.5" />
              {timeAgo(article.publishedAt)}
            </span>
          </div>
        </div>
      )}
      <div className="p-4 flex flex-col flex-1">
        <h3 className={`font-bold leading-tight mb-2 group-hover:text-primary transition-colors line-clamp-2 ${large ? "text-xl" : "text-base"}`}>
          {article.title}
        </h3>
        <p className={`text-muted-foreground line-clamp-2 mb-4 flex-1 ${large ? "text-sm" : "text-xs"}`}>
          {article.excerpt}
        </p>
        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
              <User className="w-3 h-3" />
            </div>
            <span className="font-medium">{article.author}</span>
          </div>
          <span className="text-xs text-primary font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
            Czytaj <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </motion.article>
  );
}