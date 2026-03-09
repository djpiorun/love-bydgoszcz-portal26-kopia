import { useParams } from "react-router";
import { usePaginatedQuery, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";
import { motion } from "framer-motion";
import { User, FileText, ShieldCheck, Mail, Phone, Globe, Facebook, Instagram, Twitter } from "lucide-react";

export default function AuthorPage() {
  const params = useParams<{ name?: string, slug?: string }>();
  const name = params.name || params.slug;
  const decodedName = name ? decodeURIComponent(name) : "";

  const author = useQuery(api.users.getByName, { name: decodedName });

  const { results, status, loadMore } = usePaginatedQuery(
    api.articles.getByAuthor,
    { author: decodedName },
    { initialNumItems: 13 } // 3 featured + 10 list
  );

  const latestArticles = results.slice(0, 3);
  const otherArticles = results.slice(3);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      {/* Author Hero */}
      <div className="relative pt-20 pb-0 overflow-hidden bg-muted/10 border-b border-border">
        {/* Cover Image */}
        <div className="h-48 sm:h-64 md:h-80 w-full bg-muted relative">
          {author?.coverImage ? (
            <img src={author.coverImage} alt="Cover" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 -mt-24 sm:-mt-32 pb-16">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col md:flex-row gap-8 items-center md:items-end"
          >
            {/* Avatar */}
            <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-card border-4 border-background shadow-xl flex items-center justify-center overflow-hidden shrink-0">
              {author?.image ? (
                <img src={author.image} alt={decodedName} className="w-full h-full object-cover" />
              ) : (
                <User className="w-16 h-16 text-muted-foreground" />
              )}
            </div>
            
            {/* Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center gap-3 mb-2 justify-center md:justify-start">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-foreground">
                  {decodedName}
                </h1>
                {author?.isLoveBydgoszczTeam && (
                  <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                    <ShieldCheck className="w-4 h-4" />
                    Zespół Love Bydgoszcz
                  </div>
                )}
              </div>
              
              {author?.subtitle && (
                <p className="text-xl text-primary font-medium mb-3">
                  {author.subtitle}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-4">
                {author?.status && (
                  <span className="px-3 py-1 bg-muted text-muted-foreground text-sm font-semibold rounded-lg">
                    {author.status}
                  </span>
                )}
                <span className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                  <FileText className="w-4 h-4" />
                  {results.length} publikacji
                </span>
              </div>

              {author?.description && (
                <p className="text-muted-foreground max-w-3xl text-base leading-relaxed mb-6">
                  {author.description}
                </p>
              )}

              {/* Social & Contact Links */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                {author?.facebookUrl && (
                  <a href={author.facebookUrl} target="_blank" rel="noreferrer" className="p-2.5 bg-card border border-border rounded-full text-foreground hover:text-primary hover:border-primary transition-colors">
                    <Facebook className="w-5 h-5" />
                  </a>
                )}
                {author?.instagramUrl && (
                  <a href={author.instagramUrl} target="_blank" rel="noreferrer" className="p-2.5 bg-card border border-border rounded-full text-foreground hover:text-primary hover:border-primary transition-colors">
                    <Instagram className="w-5 h-5" />
                  </a>
                )}
                {author?.twitterUrl && (
                  <a href={author.twitterUrl} target="_blank" rel="noreferrer" className="p-2.5 bg-card border border-border rounded-full text-foreground hover:text-primary hover:border-primary transition-colors">
                    <Twitter className="w-5 h-5" />
                  </a>
                )}
                {author?.websiteUrl && (
                  <a href={author.websiteUrl} target="_blank" rel="noreferrer" className="p-2.5 bg-card border border-border rounded-full text-foreground hover:text-primary hover:border-primary transition-colors">
                    <Globe className="w-5 h-5" />
                  </a>
                )}
                {author?.contactEmail && (
                  <a href={`mailto:${author.contactEmail}`} className="flex items-center gap-2 px-4 py-2.5 bg-card border border-border rounded-full text-sm font-semibold text-foreground hover:text-primary hover:border-primary transition-colors">
                    <Mail className="w-4 h-4" />
                    {author.contactEmail}
                  </a>
                )}
                {author?.contactPhone && (
                  <a href={`tel:${author.contactPhone}`} className="flex items-center gap-2 px-4 py-2.5 bg-card border border-border rounded-full text-sm font-semibold text-foreground hover:text-primary hover:border-primary transition-colors">
                    <Phone className="w-4 h-4" />
                    {author.contactPhone}
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Articles Section */}
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        
        {status === "LoadingFirstPage" ? (
          <div className="flex flex-col gap-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-[400px] rounded-[2.5rem] bg-muted animate-pulse border border-border" />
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
          <div className="space-y-16">
            {/* Latest 3 Articles - Featured Grid */}
            {latestArticles.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
                  Najnowsze publikacje
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {latestArticles.map((article, i) => (
                    <motion.div
                      key={article._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: i * 0.1 }}
                    >
                      <ArticleCard article={article} index={i} />
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Rest of the articles - List */}
            {otherArticles.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
                  Pozostałe artykuły
                </h2>
                <div className="flex flex-col gap-6">
                  {otherArticles.map((article, i) => (
                    <motion.div
                      key={article._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: i * 0.1 }}
                    >
                      <ArticleCard article={article} index={i} list />
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
            
            {status === "CanLoadMore" && (
              <div className="flex justify-center mt-12">
                <button
                  onClick={() => loadMore(10)}
                  className="bg-background text-foreground font-bold px-8 py-3 rounded-full transition-all border-2 border-border hover:border-foreground flex items-center gap-2"
                >
                  Załaduj więcej
                </button>
              </div>
            )}
            {status === "LoadingMore" && (
              <div className="flex justify-center mt-12">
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