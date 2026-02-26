import { motion } from "framer-motion";
import { Calendar, User, Tag, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const categoryLabels: Record<string, string> = {
  miasto: "Miasto",
  rozrywka: "Rozrywka",
  kultura: "Kultura",
  biznes: "Biznes",
  gastronomia: "Gastronomia",
};

const categoryColors: Record<string, string> = {
  miasto: "bg-blue-100 text-blue-700",
  rozrywka: "bg-purple-100 text-purple-700",
  kultura: "bg-amber-100 text-amber-700",
  biznes: "bg-green-100 text-green-700",
  gastronomia: "bg-orange-100 text-orange-700",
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
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function ArticleCard({ article, featured = false, index = 0, large = false }: ArticleCardProps & { large?: boolean }) {
  const [isFavorite, setIsFavorite] = useState(false);

  if (featured) {
    return (
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.1 }}
        className="group relative overflow-hidden rounded-2xl bg-card border border-border shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col h-full"
      >
        {article.imageUrl && (
          <div className={`relative overflow-hidden shrink-0 ${large ? "h-64 sm:h-80 lg:h-[28rem]" : "h-48 sm:h-52"}`}>
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-3 left-3">
              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${categoryColors[article.category]} shadow-md`}>
                {categoryLabels[article.category]}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-3 right-3 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => {
                e.stopPropagation();
                setIsFavorite(!isFavorite);
              }}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
            </Button>
          </div>
        )}
        <div className="p-4 flex flex-col flex-1">
          <h3 className={`font-bold leading-tight mb-2 group-hover:text-primary transition-colors line-clamp-2 ${large ? "text-xl sm:text-2xl" : "text-lg"}`}>
            {article.title}
          </h3>
          <p className={`text-muted-foreground line-clamp-2 mb-4 flex-1 ${large ? "text-base" : "text-sm"}`}>{article.excerpt}</p>
          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-auto">
            <span className="flex items-center gap-1">
              <User className="w-3 h-3" />
              {article.author}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formatDate(article.publishedAt)}
            </span>
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.08 }}
      className="group flex gap-3 p-3 rounded-xl hover:bg-accent transition-colors cursor-pointer border border-transparent hover:border-border"
    >
      {article.imageUrl && (
        <div className="w-20 h-16 rounded-lg overflow-hidden flex-shrink-0">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <span className={`text-xs font-semibold px-1.5 py-0.5 rounded ${categoryColors[article.category]}`}>
          {categoryLabels[article.category]}
        </span>
        <h4 className="font-semibold text-sm mt-1 leading-tight line-clamp-2 group-hover:text-primary transition-colors">
          {article.title}
        </h4>
        <p className="text-xs text-muted-foreground mt-0.5">{formatDate(article.publishedAt)}</p>
      </div>
    </motion.article>
  );
}
