import { useParams, Link, useNavigate, Navigate } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Comments from "@/components/Comments";
import { motion } from "framer-motion";
import {
  Calendar, User, ArrowLeft,
  BookmarkPlus, Star, Tag, Zap, AlertTriangle, Info, PenTool,
  Newspaper, Mic, BarChart2, FileText, Lightbulb, Users, Send,
  DollarSign, ExternalLink, BookOpen, ChevronDown, ChevronUp,
  RefreshCw, MessageSquare, Link2
} from "lucide-react";
import { useState } from "react";

const categoryColors: Record<string, string> = {
  miasto: "bg-blue-500",
  rozrywka: "bg-purple-500",
  kultura: "bg-amber-500",
  biznes: "bg-emerald-500",
  gastronomia: "bg-orange-500",
  bydgoszczanie: "bg-rose-500",
  medyczna: "bg-teal-500",
};

const categoryLabels: Record<string, string> = {
  miasto: "Miasto",
  rozrywka: "Rozrywka",
  kultura: "Kultura",
  biznes: "Biznes",
  gastronomia: "Gastronomia",
  bydgoszczanie: "Bydgoszczanie",
  medyczna: "Medyczna",
};

const articleTypeLabels: Record<string, { label: string; icon: any; color: string }> = {
  news: { label: "Wiadomość", icon: Newspaper, color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300" },
  interview: { label: "Wywiad", icon: Mic, color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300" },
  analysis: { label: "Analiza", icon: BarChart2, color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300" },
  report: { label: "Reportaż", icon: FileText, color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300" },
  opinion: { label: "Opinia", icon: Lightbulb, color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300" },
  dialog: { label: "Dialog", icon: Users, color: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300" },
  press_release: { label: "Komunikat", icon: Send, color: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300" },
  sponsored: { label: "Sponsorowany", icon: DollarSign, color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" },
};

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(ts: number) {
  return new Date(ts).toLocaleString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function AuthorAvatar({ name, image, slug }: { name: string; image?: string; slug?: string }) {
  const authorSlug = slug || name.toLowerCase().replace(/\s+/g, "-");
  return (
    <Link to={`/autor/${authorSlug}`} className="flex items-center gap-3 group">
      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center overflow-hidden ring-2 ring-border group-hover:ring-primary/50 transition-all">
        {image ? (
          <img src={image} alt={name} className="w-full h-full object-cover" />
        ) : (
          <User className="w-6 h-6 text-muted-foreground" />
        )}
      </div>
      <div>
        <p className="font-bold text-foreground group-hover:text-primary transition-colors">{name}</p>
        <p className="text-xs text-muted-foreground">Autor</p>
      </div>
    </Link>
  );
}

export default function ArticlePage() {
  const params = useParams<{ id?: string, slug?: string }>();
  const id = params.id || params.slug;
  const navigate = useNavigate();
  const [updatesOpen, setUpdatesOpen] = useState(true);

  const isValidId = id && id.length >= 32;
  const article = useQuery(api.articles.get, isValidId ? { id: id! } : "skip");
  const updates = useQuery(
    api.articles.getUpdates,
    isValidId && article?._id ? { articleId: article._id as Id<"articles"> } : "skip"
  );
  const commentCount = useQuery(
    api.comments.countByTarget,
    isValidId && article?._id ? { targetId: article._id, targetType: "article" } : "skip"
  );

  if (!isValidId) {
    return <Navigate to="/404" />;
  }

  if (article === undefined) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-pulse flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-muted-foreground font-medium">Ładowanie artykułu...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (article === null) {
    return <Navigate to="/404" />;
  }

  const articleTypeInfo = article.articleType ? articleTypeLabels[article.articleType] : null;
  const hasLabels = article.labelUrgent || article.labelImportant || article.labelOurNews || article.labelMustKnow || article.labelAuthorArticle;
  const hasPartner = article.partnerName || article.partnerLogoUrl;
  const hasFooter = article.bibliography || article.sources || article.footerInfo;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO
        title={article.seoTitle || article.title}
        description={article.seoDescription || article.excerpt}
        image={article.imageUrl}
      />
      <Navbar />

      {/* Patronage Top Banner */}
      {article.isPatronage && (
        <div className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-2 mt-16 z-40 relative shadow-md">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center gap-2 text-xs sm:text-sm font-black uppercase tracking-widest">
            <Star className="w-4 h-4 fill-current" />
            Patronat Redakcji Love Bydgoszcz
            <Star className="w-4 h-4 fill-current" />
          </div>
        </div>
      )}

      <main className={`flex-1 ${article.isPatronage ? 'pt-8' : 'pt-24'} pb-16`}>
        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Wróć
          </button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Labels row */}
            {hasLabels && (
              <div className="flex flex-wrap gap-2 mb-4">
                {article.labelUrgent && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 uppercase tracking-wide">
                    <Zap className="w-3 h-3" /> Pilne
                  </span>
                )}
                {article.labelImportant && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 uppercase tracking-wide">
                    <AlertTriangle className="w-3 h-3" /> Ważne
                  </span>
                )}
                {article.labelOurNews && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 uppercase tracking-wide">
                    <Info className="w-3 h-3" /> Nasze
                  </span>
                )}
                {article.labelMustKnow && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 uppercase tracking-wide">
                    <BookmarkPlus className="w-3 h-3" /> Musisz wiedzieć
                  </span>
                )}
                {article.labelAuthorArticle && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300 uppercase tracking-wide">
                    <PenTool className="w-3 h-3" /> Artykuł autorski
                  </span>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className={`text-xs font-bold px-3 py-1 rounded-full text-white ${categoryColors[article.category]} uppercase tracking-wider`}>
                {categoryLabels[article.category]}
              </span>
              {articleTypeInfo && (
                <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${articleTypeInfo.color}`}>
                  <articleTypeInfo.icon className="w-3 h-3" />
                  {articleTypeInfo.label}
                </span>
              )}
              <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {formatDate(article.publishedAt)}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black leading-tight mb-6 text-foreground">
              {article.category === 'bydgoszczanie' && article.personName && (
                <span className="block text-rose-600 text-2xl sm:text-3xl mb-2 uppercase tracking-widest">{article.personName}</span>
              )}
              {article.title}
            </h1>

            <div className="flex flex-wrap items-center gap-6 mb-10 pb-10 border-b border-border">
              <AuthorAvatar name={article.author} />
              {article.coauthor && (
                <>
                  <span className="text-muted-foreground text-sm">i</span>
                  <AuthorAvatar name={article.coauthor} />
                </>
              )}
              {article.allowComments !== false && commentCount !== undefined && commentCount > 0 && (
                <a
                  href="#comments"
                  className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors ml-auto"
                >
                  <MessageSquare className="w-4 h-4" />
                  {commentCount} {commentCount === 1 ? "komentarz" : commentCount < 5 ? "komentarze" : "komentarzy"}
                </a>
              )}
            </div>
          </motion.div>

          {article.imageUrl && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="w-full h-[400px] sm:h-[500px] rounded-[2rem] overflow-hidden mb-12 shadow-2xl"
            >
              <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover" />
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="prose prose-lg dark:prose-invert max-w-none"
          >
            <p className="text-xl sm:text-2xl font-medium text-muted-foreground leading-relaxed mb-8">
              {article.excerpt}
            </p>
            <div
              className="text-foreground leading-relaxed article-content"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
          </motion.div>

          {/* Source info for non-medical articles */}
          {article.category !== "medyczna" && (article.sourceName || article.sourceUrl) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.43 }}
              className="mt-8 flex flex-wrap items-center gap-3 p-4 rounded-2xl border border-border bg-muted/30"
            >
              <Link2 className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span className="text-sm font-semibold text-muted-foreground">Źródło:</span>
              {article.sourceName && !article.sourceUrl && (
                <span className="text-sm text-foreground font-medium">{article.sourceName}</span>
              )}
              {article.sourceUrl && (
                <a
                  href={article.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-primary hover:underline font-medium flex items-center gap-1"
                >
                  {article.sourceName || article.sourceUrl}
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </motion.div>
          )}

          {/* Expert quote / medical source */}
          {article.category === "medyczna" && (article.sourceName || article.sourceUrl || article.expertQuote) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.45 }}
              className="mt-10 p-6 sm:p-8 rounded-3xl border border-teal-200/50 bg-teal-50/60 dark:bg-teal-500/10"
            >
              <h3 className="text-xl font-black text-foreground mb-4">Źródło i komentarz eksperta</h3>
              <div className="space-y-3 text-sm sm:text-base text-muted-foreground">
                {article.sourceName && (
                  <p><strong className="text-foreground">Źródło:</strong> {article.sourceName}</p>
                )}
                {article.sourceUrl && (
                  <p>
                    <strong className="text-foreground">Link:</strong>{" "}
                    <a className="text-teal-600 hover:underline" href={article.sourceUrl} target="_blank" rel="noreferrer">
                      {article.sourceUrl}
                    </a>
                  </p>
                )}
                {article.expertQuote && (
                  <blockquote className="border-l-4 border-teal-400 pl-4 italic text-foreground/80">
                    "{article.expertQuote}"
                  </blockquote>
                )}
              </div>
            </motion.div>
          )}

          {/* Article Updates */}
          {article.showUpdates && updates && updates.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="mt-10 rounded-3xl border border-border overflow-hidden"
            >
              <button
                onClick={() => setUpdatesOpen(o => !o)}
                className="w-full flex items-center justify-between p-5 bg-muted/40 hover:bg-muted/60 transition-colors"
              >
                <div className="flex items-center gap-2 font-bold text-foreground">
                  <RefreshCw className="w-4 h-4 text-primary" />
                  Aktualizacje artykułu
                  <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full font-bold">{updates.length}</span>
                </div>
                {updatesOpen ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
              </button>
              {updatesOpen && (
                <div className="divide-y divide-border">
                  {updates.map((upd) => (
                    <div key={upd._id} className="p-5">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <h4 className="font-bold text-foreground">{upd.title}</h4>
                        <span className="text-xs text-muted-foreground whitespace-nowrap flex-shrink-0">{formatDateTime(upd.publishedAt)}</span>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{upd.content}</p>
                      <p className="text-xs text-muted-foreground mt-2">— {upd.author}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Patronage block */}
          {article.isPatronage && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.55 }}
              className="mt-12 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none" />
              <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/30 rotate-3">
                  <Star className="w-8 h-8 text-white fill-current" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-foreground mb-2">Patronat Medialny</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Redakcja Love Bydgoszcz objęła patronat medialny nad wydarzeniem/projektem: <strong className="text-foreground">{article.title}</strong>.
                    Patronat świadczy o weryfikacji partnera oraz jego projektów, gwarantując najwyższą jakość i rzetelność informacji.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Partner / Sponsor block */}
          {hasPartner && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.58 }}
              className="mt-8 p-5 rounded-2xl border border-border bg-muted/30 flex items-center gap-4"
            >
              {article.partnerLogoUrl && (
                <img src={article.partnerLogoUrl} alt={article.partnerName || "Partner"} className="h-10 object-contain flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold mb-0.5">
                  {article.partnerLabel || "Partner"}
                </p>
                {article.partnerName && (
                  <p className="font-bold text-foreground">{article.partnerName}</p>
                )}
              </div>
              {article.partnerUrl && (
                <a href={article.partnerUrl} target="_blank" rel="noreferrer"
                  className="flex items-center gap-1 text-sm text-primary hover:underline font-semibold flex-shrink-0"
                >
                  Odwiedź <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </motion.div>
          )}

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="mt-12 pt-8 border-t border-border flex flex-wrap gap-2 items-center"
            >
              <Tag className="w-5 h-5 text-muted-foreground mr-2" />
              {article.tags.map(tag => (
                <Link
                  key={tag}
                  to={`/szukaj?q=${encodeURIComponent(tag)}`}
                  className="bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary px-3 py-1 rounded-full text-sm font-medium transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </motion.div>
          )}

          {/* Bibliography / Sources / Footer Info */}
          {hasFooter && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.65 }}
              className="mt-10 pt-8 border-t border-border space-y-5"
            >
              {article.bibliography && (
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-bold text-foreground mb-2 uppercase tracking-widest">
                    <BookOpen className="w-4 h-4" /> Bibliografia
                  </h4>
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{article.bibliography}</p>
                </div>
              )}
              {article.sources && (
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-bold text-foreground mb-2 uppercase tracking-widest">
                    <FileText className="w-4 h-4" /> Źródła
                  </h4>
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{article.sources}</p>
                </div>
              )}
              {article.footerInfo && (
                <div className="p-4 rounded-xl bg-muted/40 border border-border">
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{article.footerInfo}</p>
                </div>
              )}
            </motion.div>
          )}

          {/* Comments */}
          {article.allowComments !== false && (
            <motion.div
              id="comments"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="mt-12 pt-8 border-t border-border"
            >
              <h3 className="flex items-center gap-2 text-xl font-black text-foreground mb-6">
                <MessageSquare className="w-5 h-5 text-primary" />
                Komentarze
                {commentCount !== undefined && commentCount > 0 && (
                  <span className="text-sm font-bold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">{commentCount}</span>
                )}
              </h3>
              <Comments targetId={article._id} targetType="article" />
            </motion.div>
          )}
        </article>
      </main>

      <Footer />
    </div>
  );
}