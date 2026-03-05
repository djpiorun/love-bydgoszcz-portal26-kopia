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

function formatDateTime(ts: number) {
  const date = new Date(ts);
  const diff = Date.now() - ts;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  const timeString = date.toLocaleTimeString("pl-PL", { hour: '2-digit', minute: '2-digit' });
  
  if (days === 0) {
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return `przed chwilą`;
    return `${hours}h temu o ${timeString}`;
  }
  if (days < 7) {
    if (days === 1) return `wczoraj o ${timeString}`;
    return `${days} dni temu o ${timeString}`;
  }
  
  return `${date.toLocaleDateString("pl-PL", { day: "numeric", month: "short" })} o ${timeString}`;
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
        className="group relative overflow-hidden rounded-3xl bg-white border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-500 cursor-pointer flex flex-col"
      >
        {/* Image Section */}
        <div className="relative w-full h-[350px] sm:h-[450px] bg-slate-100 overflow-hidden shrink-0">
          {article.imageUrl && (
            <img
              src={article.imageUrl}
              alt={article.title}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
          )}
          
          {/* Category Badge - Top Right */}
          <div className="absolute top-4 right-4 z-20">
            <span 
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/kategoria/${article.category}`);
              }}
              className={`inline-block text-[11px] font-bold px-4 py-1.5 rounded-full text-white ${categoryColors[article.category]} shadow-md uppercase tracking-wider hover:scale-105 transition-transform cursor-pointer`}
            >
              {categoryLabels[article.category] || article.category}
            </span>
          </div>

          {/* Gradient Overlay for Title - extended to prevent line */}
          <div 
            className="absolute -bottom-[2px] left-0 right-0 h-[200px] sm:h-[250px] z-10 pointer-events-none"
            style={{ background: 'linear-gradient(to top, rgba(255,255,255,1) 0%, rgba(255,255,255,0.9) 40%, rgba(255,255,255,0) 100%)' }}
          />

          {/* Title on Gradient */}
          <div className="absolute bottom-0 left-0 right-0 px-5 sm:px-6 pb-2 z-20">
            <h3 className={`font-extrabold text-2xl sm:text-3xl text-slate-900 leading-tight transition-colors line-clamp-3 ${categoryTextColors[article.category] || "group-hover:text-primary"}`}>
              {article.title}
            </h3>
          </div>
        </div>

        {/* Content Section */}
        <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 flex flex-col flex-1 bg-white relative z-20 -mt-[1px]">
          {/* Excerpt */}
          <p className="text-slate-600 text-sm sm:text-base mb-6 leading-relaxed" style={{ display: '-webkit-box', WebkitLineClamp: 8, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {article.excerpt.length > 450 ? article.excerpt.substring(0, 450) + '...' : article.excerpt}
          </p>
          
          {/* Footer: Author, Date, Read Button */}
          <div className="mt-auto pt-4 border-t border-slate-100 flex flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center shrink-0 border border-slate-200">
                <User className="w-4 h-4 text-slate-500" />
              </div>
              <div className="flex flex-col">
                <span 
                  className="text-sm font-bold text-slate-900 hover:text-primary transition-colors cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/autor/${encodeURIComponent(article.author)}`);
                  }}
                >
                  {article.author}
                </span>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                  <Clock className="w-3 h-3" />
                  {formatDateTime(article.publishedAt)}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-slate-900 group-hover:text-primary transition-colors bg-slate-50 group-hover:bg-primary/5 px-4 py-2 rounded-full">
              <span className="text-xs font-bold uppercase tracking-wider">
                Czytaj
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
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
      className="group relative overflow-hidden rounded-[1.5rem] bg-card border border-border shadow-sm hover:shadow-xl transition-all duration-500 cursor-pointer flex flex-col h-full"
    >
      {article.imageUrl && (
        <div className={`relative overflow-hidden shrink-0 ${large ? "h-64 sm:h-72" : "h-48 sm:h-56"}`}>
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          <div 
            className="absolute inset-0 opacity-80 group-hover:opacity-100 transition-opacity duration-500"
            style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0) 100%)' }}
          />
          
          {/* Category badge */}
          <div className="absolute top-3 left-3">
            <span className={`text-[9px] font-bold px-2.5 py-1 rounded-full text-white ${categoryColors[article.category]} shadow-md backdrop-blur-md bg-opacity-90 uppercase tracking-wider`}>
              {categoryLabels[article.category]}
            </span>
          </div>

          {/* Favorite button */}
          <button
            className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full backdrop-blur-md transition-all duration-300 ${
              isFavorite ? "bg-primary text-white shadow-md shadow-primary/30" : "bg-white/20 text-white hover:bg-white/40"
            }`}
            onClick={(e) => { e.stopPropagation(); setIsFavorite(!isFavorite); }}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorite ? "fill-white" : ""}`} />
          </button>

          {/* Content overlay for large cards */}
          {large && (
            <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
              <h3 className="font-black text-xl sm:text-2xl leading-tight mb-2 drop-shadow-md">
                {article.title}
              </h3>
              <div className="flex items-center gap-3 text-[10px] text-white/80 font-medium">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {timeAgo(article.publishedAt)}
                </span>
                <span 
                  className="flex items-center gap-1 hover:text-primary transition-colors cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/autor/${encodeURIComponent(article.author)}`);
                  }}
                >
                  <User className="w-3 h-3" />
                  {article.author}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Content below image (only for non-large cards) */}
      {!large && (
        <div className="p-4 flex flex-col flex-1">
          <div className="flex items-center gap-2 text-[9px] text-muted-foreground font-semibold uppercase tracking-wider mb-2">
            <span className="flex items-center gap-1">
              <Clock className="w-2.5 h-2.5" />
              {timeAgo(article.publishedAt)}
            </span>
            <span>•</span>
            <span 
              className="hover:text-primary transition-colors cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/autor/${encodeURIComponent(article.author)}`);
              }}
            >
              {article.author}
            </span>
          </div>
          <h3 className={`font-bold text-base leading-tight mb-2 transition-colors line-clamp-2 ${categoryTextColors[article.category] || "group-hover:text-primary"}`}>
            {article.title}
          </h3>
          <p className="text-muted-foreground text-xs line-clamp-2 mb-4 flex-1 leading-relaxed">
            {article.excerpt}
          </p>
          <div className="mt-auto pt-3 border-t border-border">
            <span className="text-xs text-foreground font-bold flex items-center gap-1.5 group-hover:gap-2 transition-all">
              Przeczytaj <ArrowRight className="w-3.5 h-3.5 text-primary" />
            </span>
          </div>
        </div>
      )}
    </motion.article>
  );
}