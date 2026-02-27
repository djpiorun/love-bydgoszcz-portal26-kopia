import { motion } from "framer-motion";
import { Calendar, User, Heart, ArrowRight, Clock } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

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

const categoryTextColors: Record<string, string> = {
  miasto: "group-hover:text-blue-500",
  rozrywka: "group-hover:text-purple-500",
  kultura: "group-hover:text-amber-500",
  biznes: "group-hover:text-emerald-500",
  gastronomia: "group-hover:text-orange-500",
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
  list?: boolean;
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

export default function ArticleCard({ article, featured = false, index = 0, large = false, compact = false, list = false }: ArticleCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const navigate = useNavigate();

  // Compact list style (sidebar)
  if (compact) {
    return (
      <motion.article
        onClick={() => navigate(`/artykul/${article._id}`)}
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
          <h4 className={`font-semibold text-xs leading-tight line-clamp-2 transition-colors ${categoryTextColors[article.category] || "group-hover:text-primary"}`}>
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

  // List style (Aktualności)
  if (list) {
    return (
      <motion.article
        onClick={() => navigate(`/artykul/${article._id}`)}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        className="group relative overflow-hidden rounded-[2rem] bg-card border border-border shadow-sm hover:shadow-xl transition-all duration-500 cursor-pointer flex flex-col sm:flex-row"
      >
        {article.imageUrl && (
          <div className="relative w-full sm:w-5/12 h-64 sm:h-auto shrink-0 overflow-hidden">
            <img
              src={article.imageUrl}
              alt={article.title}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute top-4 left-4">
              <span className={`text-[10px] font-bold px-3 py-1.5 rounded-full text-white ${categoryColors[article.category]} shadow-lg backdrop-blur-md bg-opacity-90 uppercase tracking-wider`}>
                {categoryLabels[article.category]}
              </span>
            </div>
          </div>
        )}
        <div className="p-6 sm:p-8 flex flex-col flex-1 bg-gradient-to-br from-background to-muted/20">
          <div className="flex items-center gap-4 text-[11px] text-muted-foreground font-semibold uppercase tracking-wider mb-3">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {timeAgo(article.publishedAt)}
            </span>
            <span className="w-1 h-1 rounded-full bg-border" />
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {formatDate(article.publishedAt)}
            </span>
          </div>
          <h3 className={`font-black text-2xl sm:text-3xl text-foreground leading-tight mb-4 transition-colors line-clamp-2 ${categoryTextColors[article.category] || "group-hover:text-primary"}`}>
            {article.title}
          </h3>
          <p className="text-muted-foreground text-base line-clamp-3 mb-6 leading-relaxed">
            {article.excerpt}
          </p>
          
          {article.tags && article.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {article.tags.slice(0, 3).map(tag => (
                <span key={tag} className="text-[10px] font-bold px-2.5 py-1 rounded-md bg-muted text-muted-foreground uppercase tracking-wider">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="mt-auto pt-5 border-t border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary/20 to-primary/10 border border-primary/10 overflow-hidden flex items-center justify-center">
                <User className="w-5 h-5 text-primary/70" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-foreground leading-none">{article.author}</span>
                <span className="text-[10px] text-muted-foreground mt-1">Redakcja Love Bydgoszcz</span>
              </div>
            </div>
            <span className="text-sm text-foreground font-bold flex items-center gap-2 group-hover:gap-3 transition-all bg-muted/50 px-4 py-2 rounded-full group-hover:bg-primary/10 group-hover:text-primary">
              Przeczytaj <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </motion.article>
    );
  }

  // Featured card (Magazine Style)
  return (
    <motion.article
      onClick={() => navigate(`/artykul/${article._id}`)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group relative overflow-hidden rounded-[2rem] bg-card border border-border shadow-sm hover:shadow-2xl transition-all duration-500 cursor-pointer flex flex-col h-full"
    >
      {article.imageUrl && (
        <div className={`relative overflow-hidden shrink-0 ${large ? "h-80 sm:h-96" : "h-56 sm:h-64"}`}>
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-500" />
          
          {/* Category badge */}
          <div className="absolute top-4 left-4">
            <span className={`text-[10px] font-bold px-3 py-1.5 rounded-full text-white ${categoryColors[article.category]} shadow-lg backdrop-blur-md bg-opacity-90 uppercase tracking-wider`}>
              {categoryLabels[article.category]}
            </span>
          </div>

          {/* Favorite button */}
          <button
            className={`absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full backdrop-blur-md transition-all duration-300 ${
              isFavorite ? "bg-primary text-white shadow-lg shadow-primary/30" : "bg-white/20 text-white hover:bg-white/40"
            }`}
            onClick={(e) => { e.stopPropagation(); setIsFavorite(!isFavorite); }}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? "fill-white" : ""}`} />
          </button>

          {/* Content overlay for large cards */}
          {large && (
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <h3 className="font-black text-2xl sm:text-3xl leading-tight mb-2 drop-shadow-md">
                {article.title}
              </h3>
              <div className="flex items-center gap-4 text-xs text-white/80 font-medium">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {timeAgo(article.publishedAt)}
                </span>
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  {article.author}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Content below image (only for non-large cards) */}
      {!large && (
        <div className="p-5 flex flex-col flex-1">
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-3">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {timeAgo(article.publishedAt)}
            </span>
            <span>•</span>
            <span>{article.author}</span>
          </div>
          <h3 className={`font-bold text-lg leading-tight mb-3 transition-colors line-clamp-2 ${categoryTextColors[article.category] || "group-hover:text-primary"}`}>
            {article.title}
          </h3>
          <p className="text-muted-foreground text-sm line-clamp-2 mb-5 flex-1 leading-relaxed">
            {article.excerpt}
          </p>
          <div className="mt-auto pt-4 border-t border-border">
            <span className="text-sm text-foreground font-bold flex items-center gap-2 group-hover:gap-3 transition-all">
              Przeczytaj <ArrowRight className="w-4 h-4 text-primary" />
            </span>
          </div>
        </div>
      )}
    </motion.article>
  );
}