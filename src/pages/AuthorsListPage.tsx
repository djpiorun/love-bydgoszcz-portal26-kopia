import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Search, User, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";

export default function AuthorsListPage() {
  const authors = useQuery(api.users.getAuthors);
  const [searchQuery, setSearchQuery] = useState("");
  const isMobile = useIsMobile();

  const filteredAuthors = authors?.filter(author => {
    const searchLower = searchQuery.toLowerCase();
    return (
      author.name?.toLowerCase().includes(searchLower) ||
      author.subtitle?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <div className={`${isMobile ? "pt-24" : ""}`}>
        {/* Decorative Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-100 to-white dark:from-slate-900 dark:to-background z-0" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] z-0" />
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary opacity-20 blur-[100px]" />

        <div className={`${isMobile ? "mx-auto max-w-md px-4" : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"}`}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className={`${isMobile ? "rounded-[1.9rem] border border-border/60 bg-card/96 px-4 py-5 text-left shadow-lg backdrop-blur-xl" : "text-center py-20"}`}
          >
            <h1 className={`${isMobile ? "text-3xl" : "text-4xl sm:text-5xl md:text-6xl"} font-black mb-4 tracking-tight text-foreground`}>
              Nasi <span className="text-primary">Autorzy</span>
            </h1>
            <p className={`${isMobile ? "text-sm max-w-none mb-6" : "text-lg md:text-xl max-w-2xl mx-auto mb-10"} text-muted-foreground`}>
              Poznaj zespół redakcyjny oraz twórców współpracujących z Love Bydgoszcz.
            </p>
            
            <div className={`${isMobile ? "mt-0" : "max-w-xl mx-auto relative group mt-8"}`}>
              <div className="relative flex items-center w-full">
                <div className="absolute left-6 flex items-center pointer-events-none">
                  <Search className="h-6 w-6 text-slate-400 group-focus-within:text-primary transition-colors" />
                </div>
                <input
                  type="text"
                  placeholder="Szukaj autora..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full pl-16 pr-8 py-4 rounded-full border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-primary focus:ring-4 focus:ring-primary/20 outline-none transition-all text-lg shadow-lg placeholder:text-slate-400 text-foreground"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className={`${isMobile ? "mx-auto max-w-md px-4 py-5 pb-28 w-full" : "flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full"}`}>
        {!authors ? (
          <div className={`grid ${isMobile ? "grid-cols-1 gap-4" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"}`}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`${isMobile ? "h-[220px] rounded-[1.7rem]" : "h-[400px] rounded-3xl"} bg-muted animate-pulse border border-border`} />
            ))}
          </div>
        ) : filteredAuthors?.length === 0 ? (
          <div className={`${isMobile ? "rounded-[1.75rem] py-16" : "py-24 rounded-3xl"} text-center bg-card border border-border`}>
            <User className="w-16 h-16 mx-auto mb-4 opacity-20 text-primary" />
            <h3 className="text-2xl font-bold mb-2">Brak wyników</h3>
            <p className="text-muted-foreground">Nie znaleziono autorów pasujących do wyszukiwania.</p>
          </div>
        ) : (
          <div className={`grid ${isMobile ? "grid-cols-1 gap-4" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"}`}>
            {filteredAuthors?.map((author, i) => (
              <motion.div
                key={author._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <Link to={`/autor/${author.slug || (author.name ? author.name.toLowerCase().replace(/\s+/g, '-') : "nieznany")}`} className="block group h-full">
                  <div className={`${isMobile ? "rounded-[1.7rem] shadow-lg" : "rounded-3xl"} bg-card border border-border overflow-hidden hover:shadow-xl transition-all duration-300 h-full flex flex-col`}>
                    <div className={`${isMobile ? "px-4 pt-5 pb-4" : "px-6 pt-8 pb-6"} flex-1 flex flex-col relative items-center text-center justify-start`}>
                      <div className={`${isMobile ? "w-20 h-20 mb-4" : "w-28 h-28 mb-6"} rounded-full border-4 border-background bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center shadow-lg relative z-10 shrink-0`}>
                        {author.image ? (
                          <img src={author.image} alt={author.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        ) : (
                          <User className="w-12 h-12 text-slate-400 group-hover:scale-110 transition-transform duration-500" />
                        )}
                      </div>
                      
                      <div className="flex-1 w-full flex flex-col items-center justify-start">
                        <div className="flex flex-col items-center gap-2 mb-3">
                          <h3 className="text-xl font-bold text-foreground group-hover:text-primary group-hover:scale-105 transition-all duration-300 line-clamp-1">
                            {author.name}
                          </h3>
                          {author.isLoveBydgoszczTeam && (
                            <div className="flex items-center gap-1 bg-primary/10 text-primary px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0">
                              <ShieldCheck className="w-3 h-3" />
                              Zespół
                            </div>
                          )}
                        </div>
                        
                        {author.subtitle ? (
                          <p className="text-sm font-medium text-primary mb-3">{author.subtitle}</p>
                        ) : (
                          <p className="text-sm font-medium text-muted-foreground mb-3">Autor</p>
                        )}
                        
                        {author.status && (
                          <span className="inline-block px-3 py-1 bg-muted/50 text-muted-foreground text-xs font-semibold rounded-lg mb-3 border border-border/50">
                            {author.status}
                          </span>
                        )}
                        
                        {author.description ? (
                          <p className="text-sm text-muted-foreground line-clamp-3 mb-4 px-2">
                            {author.description}
                          </p>
                        ) : (
                          <p className="text-sm text-muted-foreground/50 italic line-clamp-3 mb-4 px-2">
                            Brak opisu profilu.
                          </p>
                        )}
                      </div>
                      
                      <div className={`${isMobile ? "pt-3" : "pt-4"} border-t border-border/50 mt-auto w-full flex items-center justify-center text-sm font-semibold text-muted-foreground group-hover:text-primary transition-colors`}>
                        <span>Zobacz profil</span>
                        <span className="ml-2 group-hover:translate-x-1 transition-transform">&rarr;</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}