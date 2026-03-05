import { useParams } from "react-router";
import { usePaginatedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";
import { motion } from "framer-motion";
import { User, FileText } from "lucide-react";

export default function AuthorPage() {
  const params = useParams<{ name?: string, slug?: string }>();
  const name = params.name || params.slug;
  const decodedName = name ? decodeURIComponent(name) : "";

  const { results, status, loadMore } = usePaginatedQuery(
    api.articles.getByAuthor,
    { author: decodedName },
    { initialNumItems: 10 }
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      {/* Author Hero */}
      <div className="relative pt-32 pb-20 overflow-hidden bg-muted/30 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col items-center text-center"
          >
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 border-4 border-background shadow-xl flex items-center justify-center mb-6">
              <User className="w-10 h-10 text-primary" />
            </div>
            
            <h1 className="text-4xl sm:text-5xl font-black mb-4 tracking-tight text-foreground">
              {decodedName}
            </h1>
            
            <p className="text-lg text-muted-foreground max-w-2xl font-medium flex items-center justify-center gap-2">
              <FileText className="w-5 h-5" />
              Autor artykułów
            </p>
          </motion.div>
        </div>
      </div>

      {/* Articles Grid */}
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            Artykuły autora
          </h2>
        </div>

        {status === "LoadingFirstPage" ? (
          <div className="flex flex-col gap-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-[500px] rounded-[2.5rem] bg-muted animate-pulse border border-border" />
            ))}
          </div>
        ) : results.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24 bg-card rounded-[3rem] border border-border shadow-sm"
          >
            <FileText className="w-16 h-16 mx-auto mb-4 opacity-20 text-primary" />
            <h3 className="text-2xl font-bold mb-2">Brak artykułów</h3>
            <p className="text-muted-foreground">Ten autor nie opublikował jeszcze żadnych wpisów.</p>
          </motion.div>
        ) : (
          <div className="flex flex-col gap-8">
            {results.map((article, i) => (
              <motion.div
                key={article._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <ArticleCard article={article} index={i} list />
              </motion.div>
            ))}
            
            {status === "CanLoadMore" && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={() => loadMore(10)}
                  className="bg-background text-foreground font-bold px-8 py-3 rounded-full transition-all border-2 border-border hover:border-foreground flex items-center gap-2"
                >
                  Załaduj więcej
                </button>
              </div>
            )}
            {status === "LoadingMore" && (
              <div className="flex justify-center mt-8">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
