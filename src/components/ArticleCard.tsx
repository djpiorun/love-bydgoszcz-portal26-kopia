import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { User, ArrowRight, Clock, Star, AlertCircle, AlertTriangle, Newspaper, Info, PenLine, BookOpen, Mic, BarChart2, FileText, Lightbulb, Users, Send, DollarSign } from "lucide-react";
import { useNavigate } from "react-router";

const categoryLabels: Record<string, string> = {
  miasto: "Miasto",
  rozrywka: "Rozrywka",
  kultura: "Kultura",
  biznes: "Biznes",
  gastronomia: "Gastronomia",
  bydgoszczanie: "Bydgoszczanie",
  medyczna: "Medyczna Bydgoszcz",
};

const categoryColors: Record<string, string> = {
  miasto: "bg-blue-500",
  rozrywka: "bg-purple-500",
  kultura: "bg-amber-500",
  biznes: "bg-emerald-500",
  gastronomia: "bg-orange-500",
  bydgoszczanie: "bg-rose-500",
  medyczna: "bg-teal-500",
};

const categoryTextColors: Record<string, string> = {
  miasto: "group-hover:text-blue-500",
  rozrywka: "group-hover:text-purple-500",
  kultura: "group-hover:text-amber-500",
  biznes: "group-hover:text-emerald-500",
  gastronomia: "group-hover:text-orange-500",
  bydgoszczanie: "group-hover:text-rose-500",
  medyczna: "group-hover:text-teal-500",
};

const categoryHoverBg: Record<string, string> = {
  miasto: "group-hover:bg-blue-500 group-hover:border-blue-500 group-hover:text-white",
  rozrywka: "group-hover:bg-purple-500 group-hover:border-purple-500 group-hover:text-white",
  kultura: "group-hover:bg-amber-500 group-hover:border-amber-500 group-hover:text-white",
  biznes: "group-hover:bg-emerald-500 group-hover:border-emerald-500 group-hover:text-white",
  gastronomia: "group-hover:bg-orange-500 group-hover:border-orange-500 group-hover:text-white",
  bydgoszczanie: "group-hover:bg-rose-500 group-hover:border-rose-500 group-hover:text-white",
  medyczna: "group-hover:bg-teal-500 group-hover:border-teal-500 group-hover:text-white",
};

const categoryGroupHoverBg: Record<string, string> = {
  miasto: "group-hover:bg-blue-500 group-hover:text-white group-hover:border-blue-500",
  rozrywka: "group-hover:bg-purple-500 group-hover:text-white group-hover:border-purple-500",
  kultura: "group-hover:bg-amber-500 group-hover:text-white group-hover:border-amber-500",
  biznes: "group-hover:bg-emerald-500 group-hover:text-white group-hover:border-emerald-500",
  gastronomia: "group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-500",
  bydgoszczanie: "group-hover:bg-rose-500 group-hover:text-white group-hover:border-rose-500",
  medyczna: "group-hover:bg-teal-500 group-hover:text-white group-hover:border-teal-500",
};

const categoryBorderColors: Record<string, string> = {
  miasto: "border-blue-500 text-blue-600",
  rozrywka: "border-purple-500 text-purple-600",
  kultura: "border-amber-500 text-amber-600",
  biznes: "border-emerald-500 text-emerald-600",
  gastronomia: "border-orange-500 text-orange-600",
  bydgoszczanie: "border-rose-500 text-rose-600",
  medyczna: "border-teal-500 text-teal-600",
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
    isPatronage?: boolean;
    slug?: string;
    personName?: string;
    labelUrgent?: boolean;
    labelImportant?: boolean;
    labelOurNews?: boolean;
    labelMustKnow?: boolean;
    labelAuthorArticle?: boolean;
    label18Plus?: boolean;
    articleType?: string;
  };
  featured?: boolean;
  index?: number;
  large?: boolean;
  compact?: boolean;
  list?: boolean;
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

function ArticleLabels({ article }: { article: ArticleCardProps["article"] }) {
  return (
    <>
      {article.labelUrgent && (
        <span className="inline-flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-full bg-red-600 text-white uppercase tracking-wider shadow-sm">
          <AlertCircle className="w-2.5 h-2.5" />
          PILNE
        </span>
      )}
      {article.labelImportant && (
        <span className="inline-flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-full bg-yellow-500 text-white uppercase tracking-wider shadow-sm">
          <AlertTriangle className="w-2.5 h-2.5" />
          WAŻNE
        </span>
      )}
      {article.labelOurNews && (
        <span className="inline-flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-full bg-blue-600 text-white uppercase tracking-wider shadow-sm">
          <Newspaper className="w-2.5 h-2.5" />
          NASZ TEKST
        </span>
      )}
      {article.labelMustKnow && (
        <span className="inline-flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-full bg-green-600 text-white uppercase tracking-wider shadow-sm">
          <Info className="w-2.5 h-2.5" />
          MUSISZ WIEDZIEĆ
        </span>
      )}
      {article.labelAuthorArticle && (
        <span className="inline-flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-full bg-purple-600 text-white uppercase tracking-wider shadow-sm">
          <PenLine className="w-2.5 h-2.5" />
          ARTYKUŁ AUTORA
        </span>
      )}
      {article.label18Plus && (
        <span className="inline-flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-full bg-red-700 text-white uppercase tracking-wider shadow-sm">
          18+
        </span>
      )}
    </>
  );
}

function ArticleTypeBadge({ article }: { article: ArticleCardProps["article"] }) {
  if (!article.articleType || article.articleType === "news") return null;

  const typeMap: Record<string, { label: string; icon: any; className: string }> = {
    quiz: { label: "QUIZ", icon: BookOpen, className: "bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200" },
    interview: { label: "WYWIAD", icon: Mic, className: "bg-purple-100 text-purple-700 border-purple-200" },
    analysis: { label: "ANALIZA", icon: BarChart2, className: "bg-indigo-100 text-indigo-700 border-indigo-200" },
    report: { label: "REPORTAZ", icon: FileText, className: "bg-amber-100 text-amber-700 border-amber-200" },
    opinion: { label: "OPINIA", icon: Lightbulb, className: "bg-cyan-100 text-cyan-700 border-cyan-200" },
    dialog: { label: "DIALOG", icon: Users, className: "bg-violet-100 text-violet-700 border-violet-200" },
    press_release: { label: "KOMUNIKAT", icon: Send, className: "bg-blue-100 text-blue-700 border-blue-200" },
    sponsored: { label: "SPONSOROWANY", icon: DollarSign, className: "bg-rose-100 text-rose-700 border-rose-200" },
  };

  const type = typeMap[article.articleType];
  if (!type) return null;
  const Icon = type.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-black uppercase tracking-wider shadow-sm ${type.className}`}>
      <Icon className="h-2.5 w-2.5" />
      {type.label}
    </span>
  );
}

function buildAuthorHref(authorName: string, authorSlug?: string) {
  return `/autor/${authorSlug || authorName.toLowerCase().replace(/\s+/g, "-")}`;
}

function ArticleAuthorMeta({ authorName, publishedAt }: { authorName: string; publishedAt: number }) {
  const author = useQuery(api.users.getBySlugOrName, { identifier: authorName });
  const navigate = useNavigate();
  const displayName = author?.name || authorName;
  const authorHref = buildAuthorHref(authorName, author?.slug);
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="flex items-center gap-3.5 min-w-0">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          navigate(authorHref);
        }}
        className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center shrink-0 border border-slate-200 shadow-sm"
        aria-label={`Przejdz do autora ${displayName}`}
      >
        {author?.image ? (
          <img src={author.image} alt={displayName} className="w-full h-full object-cover" />
        ) : initials ? (
          <span className="text-xs font-black text-slate-700">{initials}</span>
        ) : (
          <User className="w-4 h-4 text-slate-500" />
        )}
      </button>
      <div className="flex flex-col min-w-0">
        <button
          type="button"
          className="text-sm font-bold text-slate-900 hover:text-primary transition-colors cursor-pointer text-left truncate"
          onClick={(e) => {
            e.stopPropagation();
            navigate(authorHref);
          }}
        >
          {displayName}
        </button>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
          <Clock className="w-3 h-3" />
          {formatDateTime(publishedAt)}
        </div>
      </div>
    </div>
  );
}

export default function ArticleCard({ article, featured = false, index = 0, large = false, compact = false, list = false }: ArticleCardProps) {
  const navigate = useNavigate();

  // Compact list style (sidebar)
  if (compact) {
    return (
      <motion.article
        onClick={() => navigate(`/${article.slug || article._id}`)}
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: index * 0.06 }}
        className={`group flex gap-4 p-3 rounded-2xl hover:bg-white hover:shadow-md border transition-all cursor-pointer bg-slate-50/50 ${article.labelUrgent ? 'border-red-200 bg-red-50/30' : article.labelImportant ? 'border-yellow-200 bg-yellow-50/30' : 'border-transparent hover:border-slate-200'}`}
      >
        {article.imageUrl && (
          <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 shadow-sm">
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        )}
        <div className="flex flex-col justify-center py-0.5 flex-1 min-w-0">
          {article.personName && (
            <span className="text-[10px] font-black text-rose-500 uppercase tracking-wider mb-0.5">
              {article.personName}
            </span>
          )}
          <div className="flex flex-wrap gap-1 mb-1">
            <ArticleLabels article={article} />
          </div>
          <h4 className={`font-bold text-sm text-slate-900 leading-snug line-clamp-2 mb-2 transition-colors ${categoryTextColors[article.category] || "group-hover:text-primary"}`}>
            {article.title}
          </h4>
          <div className="flex items-center justify-between gap-2 flex-wrap mt-auto">
            <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider transition-colors duration-300 border bg-transparent ${categoryBorderColors[article.category] || "border-slate-400 text-slate-600"} ${categoryGroupHoverBg[article.category] || "group-hover:bg-slate-600 group-hover:text-white"}`}>
              {categoryLabels[article.category] || article.category}
            </span>
            <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {timeAgo(article.publishedAt)}
            </span>
            </div>
            {article.isPatronage && (
              <span className="text-[9px] font-bold text-amber-500 uppercase tracking-wider flex items-center gap-1 ml-auto">
                <Star className="w-3 h-3 fill-current" />
              </span>
            )}
          </div>
        </div>
      </motion.article>
    );
  }

  // List style (Aktualności)
  if (list) {
    return (
      <motion.article
        onClick={() => navigate(`/${article.slug || article._id}`)}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        className={`group relative overflow-hidden rounded-3xl border shadow-sm hover:shadow-xl transition-all duration-500 cursor-pointer flex flex-col ${article.labelUrgent ? 'bg-red-50 border-red-200' : article.labelImportant ? 'bg-yellow-50 border-yellow-200' : 'bg-white border-slate-100'}`}
      >
        {/* Image Section */}
        <div className="relative w-full overflow-hidden shrink-0" style={{ height: '240px' }}>
          {article.imageUrl ? (
            <img
              src={article.imageUrl}
              alt={article.title}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
          ) : (
            <div className="absolute inset-0 bg-slate-200" />
          )}
          
          {/* Patronage Badge - Top Left */}
          {article.isPatronage && (
            <div className="absolute top-3 left-3 z-20">
              <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2.5 py-1 rounded-full bg-amber-500 text-white shadow-sm uppercase tracking-wider">
                <Star className="w-2.5 h-2.5 fill-current" />
                Patronat Redakcji
              </span>
            </div>
          )}

          {/* Type Badge - Top Left */}
          <div className="absolute top-4 left-4 z-20">
            <ArticleTypeBadge article={article} />
          </div>

          {/* Category Badge - Top Right */}
          <div className="absolute top-4 right-4 z-20">
            <span 
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/${article.category}`);
              }}
              className={`inline-block text-[11px] font-bold px-4 py-1.5 rounded-full text-white ${categoryColors[article.category]} shadow-md uppercase tracking-wider hover:scale-105 transition-transform cursor-pointer`}
            >
              {categoryLabels[article.category] || article.category}
            </span>
          </div>
        </div>

        {/* Content Section */}
        <div className="px-5 pb-3 pt-3 flex flex-col flex-1 relative">
          {/* Labels row */}
          <div className="flex flex-wrap gap-1.5 mb-1.5">
            <ArticleLabels article={article} />
          </div>

          {article.personName && (
            <span className="text-xs font-black text-rose-500 uppercase tracking-wider mb-0.5 block">
              {article.personName}
            </span>
          )}
          <h3 className={`font-extrabold text-xl sm:text-2xl text-slate-900 leading-tight mb-1.5 transition-colors line-clamp-2 ${categoryTextColors[article.category] || "group-hover:text-primary"}`}>
            {article.title}
          </h3>

          <p className="text-slate-700 text-[15px] mb-2.5 leading-relaxed relative z-10">
            {article.excerpt.length > 600 ? article.excerpt.substring(0, 600) + '...' : article.excerpt}
          </p>
          
          <div className="absolute bottom-0 right-0 w-32 h-32 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '8px 8px' }} />
          
          <div className="pt-3 border-t border-slate-200 flex flex-row items-end justify-between gap-3 mt-auto relative z-10">
            <ArticleAuthorMeta authorName={article.author} publishedAt={article.publishedAt} />
            
            <div className={`mb-0.5 flex items-center gap-2 text-slate-600 transition-all duration-300 bg-white px-4 py-2 rounded-full border border-slate-200 ${categoryHoverBg[article.category] || "group-hover:border-primary group-hover:text-primary"}`}>
              <span className="text-xs font-bold uppercase tracking-wider transition-colors">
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
      onClick={() => navigate(`/${article.slug || article._id}`)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className={`group relative overflow-hidden rounded-[1.5rem] border shadow-sm hover:shadow-xl transition-all duration-500 cursor-pointer flex flex-col h-full ${article.labelUrgent ? 'bg-red-50 border-red-200' : article.labelImportant ? 'bg-yellow-50 border-yellow-200' : 'bg-card border-border'}`}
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
          
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
            <ArticleTypeBadge article={article} />
            {article.isPatronage && (
              <span className="flex items-center gap-1 text-[9px] font-bold px-2.5 py-1 rounded-full bg-amber-500 text-white shadow-sm uppercase tracking-wider">
                <Star className="w-2.5 h-2.5 fill-current" />
                Patronat Redakcji
              </span>
            )}
          </div>

          {/* Category badge */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end">
            <span className={`text-[9px] font-bold px-2.5 py-1 rounded-full text-white ${categoryColors[article.category]} shadow-md uppercase tracking-wider`}>
              {categoryLabels[article.category]}
            </span>
          </div>

          {/* Content overlay for large cards */}
          {large && (
            <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
              <div className="flex flex-wrap gap-1 mb-2">
                <ArticleLabels article={article} />
              </div>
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
                    const slug = article.author.toLowerCase().replace(/\s+/g, '-');
                    navigate(`/autor/${slug}`);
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
                const slug = article.author.toLowerCase().replace(/\s+/g, '-');
                navigate(`/autor/${slug}`);
              }}
            >
              {article.author}
            </span>
          </div>
          <div className="flex flex-wrap gap-1 mb-2">
            <ArticleLabels article={article} />
          </div>
          {article.personName && (
            <span className="text-[10px] font-black text-rose-500 uppercase tracking-wider mb-1 block">
              {article.personName}
            </span>
          )}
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
