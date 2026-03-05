import { useParams, useNavigate } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { Calendar, User, ArrowLeft, Tag, Star } from "lucide-react";

const categoryColors: Record<string, string> = {
  miasto: "bg-blue-500",
  rozrywka: "bg-purple-500",
  kultura: "bg-amber-500",
  biznes: "bg-emerald-500",
  gastronomia: "bg-orange-500",
};

const categoryLabels: Record<string, string> = {
  miasto: "Miasto",
  rozrywka: "Rozrywka",
  kultura: "Kultura",
  biznes: "Biznes",
  gastronomia: "Gastronomia",
};

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function ArticlePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const article = useQuery(api.articles.get, { id: id as Id<"articles"> });

  if (article === undefined) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-pulse flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-muted-foreground">Ładowanie artykułu...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (article === null) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center flex-col text-center px-4">
          <h1 className="text-4xl font-black mb-4">Nie znaleziono artykułu</h1>
          <p className="text-muted-foreground mb-8">Przepraszamy, ale artykuł, którego szukasz, nie istnieje lub został usunięty.</p>
          <button onClick={() => navigate("/")} className="bg-primary text-primary-foreground px-6 py-3 rounded-full font-bold hover:bg-primary/90 transition-colors">
            Wróć na stronę główną
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-16">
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
              {article.isPatronage && (
                <span className="flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white uppercase tracking-wider shadow-md shadow-amber-500/20">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  Patronat Redakcji
                </span>
              )}
              <span className={`text-xs font-bold px-3 py-1 rounded-full text-white ${categoryColors[article.category]} uppercase tracking-wider`}>
                {categoryLabels[article.category]}
              </span>
              <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {formatDate(article.publishedAt)}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black leading-tight mb-6 text-foreground">
              {article.title}
            </h1>

            <div className="flex items-center gap-4 mb-10 pb-10 border-b border-border">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <User className="w-6 h-6 text-muted-foreground" />
              </div>
              <div>
                <p className="font-bold text-foreground">{article.author}</p>
                <p className="text-sm text-muted-foreground">Autor</p>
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
