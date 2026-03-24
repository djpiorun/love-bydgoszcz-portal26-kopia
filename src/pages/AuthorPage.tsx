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

  const author = useQuery(api.users.getBySlugOrName, { identifier: decodedName });

  const { results, status, loadMore } = usePaginatedQuery(
    api.articles.getByAuthor,
    { author: author?.name || (author === null ? decodedName.replace(/-/g, ' ') : "") },
    { initialNumItems: 13 } // 3 featured + 10 list
  );

  const latestArticles = results.slice(0, 3);
  const otherArticles = results.slice(3);

  return (
    <div className="min-h-screen flex flex-col bg-background dark:bg-[color:var(--bg-base)]">
      <Navbar />
      
      {/* Author Hero */}
      <div className="relative pt-32 pb-20 overflow-hidden border-b border-border bg-slate-50/50 dark:border-[color:var(--border-soft)] dark:bg-[color:var(--bg-section)]">
        {/* Decorative Background */}
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-slate-100 to-white dark:from-[color:var(--bg-section)] dark:to-[color:var(--bg-base)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] z-0" />
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary opacity-20 blur-[100px]" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col items-center text-center"
          >
            {/* Avatar */}
            <div className="relative mb-8 group">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl group-hover:bg-primary/30 transition-colors duration-500" />
              <div className="w-40 h-40 sm:w-56 sm:h-56 rounded-full bg-card border-4 border-background shadow-2xl flex items-center justify-center overflow-hidden shrink-0 relative z-10">
                {author?.image ? (
                  <img src={author.image} alt={author?.name || decodedName} className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
                ) : (
                  <User className="w-20 h-20 text-muted-foreground" />
                )}
              </div>
              {author?.isLoveBydgoszczTeam && (
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg flex items-center gap-1.5 z-20 whitespace-nowrap border-2 border-background">
                  <ShieldCheck className="w-4 h-4" />
                  Zespół Love Bydgoszcz
                </div>
              )}
            </div>
            
            {/* Info */}
            <div className="flex flex-col items-center w-full">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-foreground mb-3">
                {author?.name || decodedName}
              </h1>
              
              {author?.subtitle && (
                <p className="text-xl sm:text-2xl text-primary font-bold mb-6">
                  {author.subtitle}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
                {author?.status && (
                  <span className="px-4 py-1.5 bg-background border border-border shadow-sm text-foreground text-sm font-bold rounded-full flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    {author.status}
                  </span>
                )}
                <span className="flex items-center gap-2 px-4 py-1.5 bg-background border border-border shadow-sm text-foreground text-sm font-bold rounded-full">
                  <FileText className="w-4 h-4 text-primary" />
                  {results.length} publikacji
                </span>
              </div>

              {author?.description && (
                <div className="relative max-w-3xl mb-10">
                  <div className="absolute -top-4 -left-4 text-6xl text-primary/20 font-serif">"</div>
                  <div className="absolute -bottom-8 -right-4 text-6xl text-primary/20 font-serif">"</div>
                  <p className="text-muted-foreground text-lg sm:text-xl leading-relaxed relative z-10 font-medium italic">
                    {author.description}
                  </p>
                </div>
              )}

              {/* Social & Contact Links */}
              <div className="flex flex-wrap items-center justify-center gap-4">
                {author?.facebookUrl && (
                  <a href={author.facebookUrl} target="_blank" rel="noreferrer" className="p-3.5 bg-background border border-border rounded-full text-muted-foreground hover:text-blue-600 hover:border-blue-600 hover:bg-blue-50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
                    <Facebook className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  </a>
                )}
                {author?.instagramUrl && (
                  <a href={author.instagramUrl} target="_blank" rel="noreferrer" className="p-3.5 bg-background border border-border rounded-full text-muted-foreground hover:text-primary hover:border-primary hover:bg-primary/10 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group dark:bg-[color:var(--bg-surface)] dark:border-[color:var(--border-soft)] dark:text-[color:var(--text-secondary)]">
                    <Instagram className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  </a>
                )}
                {author?.twitterUrl && (
                  <a href={author.twitterUrl} target="_blank" rel="noreferrer" className="p-3.5 bg-background border border-border rounded-full text-muted-foreground hover:text-sky-500 hover:border-sky-500 hover:bg-sky-50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
                    <Twitter className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  </a>
                )}
                {author?.websiteUrl && (
                  <a href={author.websiteUrl} target="_blank" rel="noreferrer" className="p-3.5 bg-background border border-border rounded-full text-muted-foreground hover:text-primary hover:border-primary hover:bg-primary/5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
                    <Globe className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  </a>
                )}
                {author?.contactEmail && (
                  <a href={`mailto:${author.contactEmail}`} className="flex items-center gap-2.5 px-6 py-3.5 bg-background border border-border rounded-full text-sm font-bold text-muted-foreground hover:text-primary hover:border-primary hover:bg-primary/5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group dark:bg-[color:var(--bg-surface)] dark:border-[color:var(--border-soft)] dark:text-[color:var(--text-secondary)]">
                    <Mail className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    {author.contactEmail}
                  </a>
                )}
                {author?.contactPhone && (
                  <a href={`tel:${author.contactPhone}`} className="flex items-center gap-2.5 px-6 py-3.5 bg-background border border-border rounded-full text-sm font-bold text-muted-foreground hover:text-primary hover:border-primary hover:bg-primary/5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group dark:bg-[color:var(--bg-surface)] dark:border-[color:var(--border-soft)] dark:text-[color:var(--text-secondary)]">
                    <Phone className="w-4 h-4 group-hover:scale-110 transition-transform" />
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
            className="text-center py-24 bg-card rounded-[3rem] border border-border shadow-sm dark:bg-[color:var(--bg-section)] dark:border-[color:var(--border-soft)]"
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