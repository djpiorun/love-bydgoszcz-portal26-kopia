import { useParams, Link, useNavigate, Navigate } from "react-router";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { motion } from "framer-motion";
import { Calendar, Clock, User, ArrowLeft, Share2, Heart, MessageSquare, BookmarkPlus, Star, Tag } from "lucide-react";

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

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function ArticlePage() {
  const params = useParams<{ id?: string, slug?: string }>();
  const id = params.id || params.slug;
  const navigate = useNavigate();
  
  const isValidId = id && id.length >= 32;
  const article = useQuery(api.articles.get, isValidId ? { id: id! } : "skip");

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

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO 
        title={article.title} 
        description={article.excerpt} 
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
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className={`text-xs font-bold px-3 py-1 rounded-full text-white ${categoryColors[article.category]} uppercase tracking-wider`}>
                {categoryLabels[article.category]}
              </span>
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

            <div className="flex items-center gap-4 mb-10 pb-10 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                  <User className="w-6 h-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-bold text-foreground">{article.author}</p>
                  {article.coauthor && (
                    <p className="text-sm text-muted-foreground">
                      i <span className="font-semibold text-foreground">{article.coauthor}</span>
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground">{article.coauthor ? "Autorzy" : "Autor"}</p>
                </div>
              </div>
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
            <div className="text-foreground leading-relaxed space-y-6">
              {article.content.split('\n').map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </motion.div>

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

          {article.isPatronage && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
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

          {article.tags && article.tags.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="mt-12 pt-8 border-t border-border flex flex-wrap gap-2"
            >
              <Tag className="w-5 h-5 text-muted-foreground mr-2" />
              {article.tags.map(tag => (
                <span key={tag} className="bg-muted text-muted-foreground px-3 py-1 rounded-full text-sm font-medium">
                  #{tag}
                </span>
              ))}
            </motion.div>
          )}
        </article>
      </main>

      <Footer />
    </div>
  );
}