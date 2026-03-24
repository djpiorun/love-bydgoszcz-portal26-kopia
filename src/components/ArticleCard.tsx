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

const categoryListShells: Record<string, string> = {
  miasto: "border-blue-100/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(239,246,255,0.92))] dark:border-blue-400/20 dark:bg-[linear-gradient(180deg,rgba(14,30,58,0.86),rgba(4,12,24,0.78))]",
  rozrywka: "border-fuchsia-100/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(253,244,255,0.92))] dark:border-fuchsia-400/20 dark:bg-[linear-gradient(180deg,rgba(44,18,58,0.78),rgba(12,8,24,0.78))]",
  kultura: "border-amber-100/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(255,251,235,0.92))] dark:border-amber-400/20 dark:bg-[linear-gradient(180deg,rgba(56,34,16,0.72),rgba(15,10,8,0.78))]",
  biznes: "border-emerald-100/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(236,253,245,0.92))] dark:border-emerald-400/20 dark:bg-[linear-gradient(180deg,rgba(10,52,42,0.76),rgba(5,16,18,0.78))]",
  gastronomia: "border-orange-100/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(255,247,237,0.92))] dark:border-orange-400/20 dark:bg-[linear-gradient(180deg,rgba(64,30,16,0.76),rgba(18,10,8,0.78))]",
  bydgoszczanie: "border-rose-100/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(255,241,242,0.92))] dark:border-rose-400/20 dark:bg-[linear-gradient(180deg,rgba(72,20,40,0.76),rgba(16,8,18,0.78))]",
  medyczna: "border-cyan-100/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(236,254,255,0.92))] dark:border-cyan-400/20 dark:bg-[linear-gradient(180deg,rgba(10,44,52,0.76),rgba(4,14,22,0.78))]",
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
  wide?: boolean;
  wideCompact?: boolean;
  compact?: boolean;
  list?: boolean;
}

function formatPublicationLabel(ts: number) {
  const diff = Date.now() - ts;
  const date = new Date(ts);
  const minutes = Math.floor(diff / 60000);
  const timeString = date.toLocaleTimeString("pl-PL", { hour: '2-digit', minute: '2-digit' });

  if (minutes < 15) {
    return "Przed chwilą dodano";
  }

  if (minutes < 60) {
    return `${minutes} minut temu`;
  }

  const dateString = date.toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return `${dateString} o ${timeString}`;
}

function timeAgo(ts: number) {
  return formatPublicationLabel(ts);
}

function formatDateTime(ts: number) {
  return formatPublicationLabel(ts);
}

function formatShortDate(ts: number) {
  return new Date(ts).toLocaleDateString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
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

export default function ArticleCard({ article, featured = false, index = 0, large = false, wide = false, wideCompact = false, compact = false, list = false }: ArticleCardProps) {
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
        className={`group relative overflow-hidden rounded-3xl border shadow-sm hover:shadow-xl transition-all duration-500 cursor-pointer flex flex-col ${
          article.labelUrgent
            ? 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-500/30'
            : article.labelImportant
              ? 'bg-yellow-50 border-yellow-200 dark:bg-amber-950/20 dark:border-amber-500/30'
              : `${categoryListShells[article.category] || 'border-white/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(255,252,247,0.96))] dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.82),rgba(2,6,23,0.72))]'} shadow-[0_20px_45px_-30px_rgba(15,23,42,0.3)] dark:shadow-[0_25px_50px_-30px_rgba(8,145,178,0.35)]`
        }`}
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
            <div className="absolute inset-0 bg-[linear-gradient(135deg,#e2e8f0,#f8fafc)] dark:bg-[linear-gradient(135deg,rgba(30,41,59,0.95),rgba(15,23,42,0.75))]" />
          )}
          <div className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,rgba(255,255,255,0),rgba(255,255,255,0.16))] opacity-80 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0),rgba(15,23,42,0.24))]" />
          
          {article.isPatronage && (
            <div className="absolute top-3 left-3 z-20">
              <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2.5 py-1 rounded-full bg-amber-500 text-white shadow-sm uppercase tracking-wider">
                <Star className="w-2.5 h-2.5 fill-current" />
                Patronat Redakcji
              </span>
            </div>
          )}

          <div className="absolute top-4 left-4 z-20">
            <ArticleTypeBadge article={article} />
          </div>

          <div className="absolute top-4 right-4 z-20">
            <span 
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/${article.category}`);
              }}
              className={`inline-block rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white ${categoryColors[article.category]} shadow-[0_10px_25px_-12px_rgba(15,23,42,0.55)] ring-1 ring-white/35 backdrop-blur-sm transition-transform hover:scale-105 cursor-pointer`}
            >
              {categoryLabels[article.category] || article.category}
            </span>
          </div>
        </div>

        {/* Content Section */}
        <div className="relative flex flex-1 flex-col overflow-hidden px-5 pb-3 pt-3">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.18),transparent_54%),radial-gradient(circle_at_top_right,rgba(56,189,248,0.16),transparent_46%)] opacity-90 dark:bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.08),transparent_46%),radial-gradient(circle_at_top_right,rgba(34,211,238,0.12),transparent_42%)]" />
          <div className="pointer-events-none absolute inset-x-5 top-0 h-px bg-[linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,0.82),rgba(255,255,255,0))] dark:bg-[linear-gradient(90deg,rgba(34,211,238,0),rgba(34,211,238,0.28),rgba(34,211,238,0))]" />
          <div className="pointer-events-none absolute inset-x-4 bottom-1 h-px bg-[linear-gradient(90deg,rgba(148,163,184,0),rgba(148,163,184,0.45),rgba(148,163,184,0))] dark:bg-[linear-gradient(90deg,rgba(56,189,248,0),rgba(56,189,248,0.24),rgba(56,189,248,0))]" />

          <div className="relative z-10 mb-1.5 flex flex-wrap gap-1.5">
            <ArticleLabels article={article} />
          </div>

          {article.personName && (
            <span className="relative z-10 mb-0.5 block text-xs font-black uppercase tracking-wider text-rose-500 dark:text-primary">
              {article.personName}
            </span>
          )}
          <h3 className={`relative z-10 mb-1.5 line-clamp-2 text-xl font-extrabold leading-tight text-slate-900 transition-colors sm:text-2xl dark:text-slate-50 ${categoryTextColors[article.category] || "group-hover:text-primary dark:group-hover:text-cyan-300"}`}>
            {article.title}
          </h3>

          <p className="relative z-10 mb-2.5 text-[15px] leading-relaxed text-slate-700 line-clamp-3 dark:text-slate-300">
            {article.excerpt}
          </p>
          
          <div className="pointer-events-none absolute bottom-0 right-0 h-32 w-32 opacity-[0.05] dark:opacity-[0.08]" style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '8px 8px' }} />
          
          <div className="relative z-10 mt-auto flex flex-row items-end justify-between gap-3 border-t border-slate-200/80 pt-3 dark:border-white/10">
            <ArticleAuthorMeta authorName={article.author} publishedAt={article.publishedAt} />
            
            <div className={`mb-0.5 flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/88 px-4 py-2 text-slate-600 shadow-[0_10px_25px_-18px_rgba(15,23,42,0.35)] backdrop-blur-md transition-all duration-300 dark:border-[color:var(--border-soft)] dark:bg-[color:var(--bg-surface)] dark:text-[color:var(--text-secondary)] ${categoryHoverBg[article.category] || "group-hover:border-primary group-hover:text-primary dark:group-hover:border-primary/60 dark:group-hover:text-[color:var(--text-primary)]"}`}>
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
      className={`group relative overflow-hidden border transition-all duration-500 cursor-pointer flex flex-col ${
        large || wide || wideCompact
          ? `${article.labelUrgent ? 'bg-red-50 border-red-200' : article.labelImportant ? 'bg-yellow-50 border-yellow-200' : 'bg-card border-border'} self-start rounded-[1.5rem] shadow-sm hover:shadow-xl`
          : `${article.labelUrgent ? 'bg-red-50 border-red-200' : article.labelImportant ? 'bg-yellow-50 border-yellow-200' : 'border-slate-200/80 bg-[linear-gradient(180deg,#ffffff,#fffdf9)]'} h-full rounded-[1.75rem] shadow-[0_14px_34px_rgba(15,23,42,0.06)] hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(15,23,42,0.10)]`
      }`}
    >
      <div className={`relative overflow-hidden shrink-0 ${large ? "h-64 sm:h-72" : wide ? "h-56 sm:h-60 lg:h-64" : wideCompact ? "h-40 sm:h-44 lg:h-48" : "h-56"}`}>
        <div className={`relative h-full w-full overflow-hidden ${large || wide || wideCompact ? "" : "rounded-t-[1.75rem] bg-slate-100"}`}>
          {article.imageUrl ? (
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
          ) : (
            <div className="h-full w-full bg-[linear-gradient(135deg,#e2e8f0,#f8fafc)]" />
          )}
          <div 
            className="absolute inset-0 opacity-80 group-hover:opacity-100 transition-opacity duration-500"
            style={{ background: large || wide || wideCompact ? 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0) 100%)' : 'linear-gradient(to top, rgba(15,23,42,0.72) 0%, rgba(15,23,42,0.16) 52%, rgba(15,23,42,0.04) 100%)' }}
          />
          
          <div className={`absolute left-3 flex flex-col gap-1.5 items-start ${large ? "top-3" : "top-3.5"}`}>
            <ArticleTypeBadge article={article} />
            {article.isPatronage && (
              <span className="flex items-center gap-1 text-[9px] font-bold px-2.5 py-1 rounded-full bg-amber-500 text-white shadow-sm uppercase tracking-wider">
                <Star className="w-2.5 h-2.5 fill-current" />
                Patronat Redakcji
              </span>
            )}
          </div>

          <div className={`absolute right-3 flex flex-col gap-1.5 items-end ${large ? "top-3" : "bottom-3.5"}`}>
            <span className={`text-[9px] font-bold px-2.5 py-1 rounded-full text-white ${categoryColors[article.category]} shadow-md uppercase tracking-wider`}>
              {categoryLabels[article.category]}
            </span>
          </div>

          {(large || wide || wideCompact) && (
            <div className={`absolute bottom-0 left-0 right-0 text-white ${large ? "p-5" : wideCompact ? "p-4 sm:p-5" : "p-5 sm:p-6"}`}>
              <div className="flex flex-wrap gap-1 mb-2">
                <ArticleLabels article={article} />
              </div>
              <h3 className={`font-black leading-tight mb-2 drop-shadow-md line-clamp-2 ${large ? "text-xl sm:text-2xl" : wideCompact ? "text-base sm:text-lg" : "text-xl sm:text-2xl"}`}>
                {article.title}
              </h3>
              <div className={`flex items-center gap-3 text-white/80 font-medium ${wideCompact ? "text-[9px]" : "text-[10px]"}`}>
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
      </div>
      
      {/* Content below image (only for non-large cards) */}
      {!large && !wide && !wideCompact && (
        <div className="flex flex-1 flex-col px-4 pb-4 pt-2">
          <h3 className={`font-black text-[1.02rem] leading-tight text-slate-900 mb-1 transition-colors line-clamp-2 ${categoryTextColors[article.category] || "group-hover:text-primary"}`}>
            {article.title}
          </h3>
          <p className="text-[13px] leading-relaxed text-slate-600 line-clamp-2">
            {article.excerpt}
          </p>
          <div className="mt-auto">
            <div className="flex items-center justify-between pt-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                {formatShortDate(article.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-900 opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                Przeczytaj
                <ArrowRight className="w-3.5 h-3.5 text-primary transition-all duration-300 group-hover:translate-x-1" />
              </span>
            </div>
            <div className="mt-0.5 border-b border-slate-200" />
          </div>
        </div>
      )}
    </motion.article>
  );
}
